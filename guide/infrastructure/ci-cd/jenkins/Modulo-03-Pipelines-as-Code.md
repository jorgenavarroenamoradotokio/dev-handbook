---
id: "jenkins-03"
title: "Pipelines as Code"
technology: "jenkins"
category: "infrastructure"
type: "module"
module: 3
versions: []
content: "in_progress"
technical_review: "pending"
validation: "pending"
freshness: "unknown"
---

[Índice de la serie](README.md)

> **Última actualización:** 2026-06
> **Nivel:** Principiante — se explican los conceptos desde cero

---
- [1. Pipelines as Code](#1-pipelines-as-code)
- [2. Arquitectura y Componentes](#2-arquitectura-y-componentes)
  - [Shared Libraries: el DRY de los Jenkinsfiles](#shared-libraries-el-dry-de-los-jenkinsfiles)
- [3. Implementación Paso a Paso (Hands-On)](#3-implementación-paso-a-paso-hands-on)
  - [Pipeline Declarative completo con paralelismo y post-actions](#pipeline-declarative-completo-con-paralelismo-y-post-actions)
  - [Shared Library — estructura mínima](#shared-library--estructura-mínima)
  - [Multibranch Pipeline](#multibranch-pipeline)
- [4. Errores Comunes y Buenas Prácticas (Troubleshooting)](#4-errores-comunes-y-buenas-prácticas-troubleshooting)
---

## 1. Pipelines as Code

Un pipeline es la **receta escrita** de todo lo que debe pasarle a tu código desde que haces `commit` hasta que llega a producción: compilar, testear, escanear, empaquetar, desplegar. "Pipeline as Code" significa que esa receta vive en un archivo (`Jenkinsfile`) versionado junto al código, no clickeada a mano en una UI que nadie recuerda cómo se configuró.

**El problema que resuelve:** sin esto, la configuración del build vive "en la cabeza" de quien la configuró, o en una UI sin historial de cambios. Si esa persona se va, o borras el job por error, pierdes el conocimiento completo de cómo se construye tu software.

**Analogía:** el Jenkinsfile es la **receta de cocina escrita**, no la memoria del chef. Cualquier cocinero (agente) que la lea puede reproducir exactamente el mismo plato, en cualquier cocina (entorno), sin tener que preguntarle al chef original cómo se hacía.

## 2. Arquitectura y Componentes

Existen dos sintaxis, y **no son intercambiables por capricho** — cada una resuelve un problema distinto:

| | Declarative | Scripted |
|---|---|---|
| Sintaxis | Estructurada, con bloques fijos (`pipeline`, `stages`, `stage`) | Groovy puro, control de flujo libre |
| Curva de aprendizaje | Baja — validación de sintaxis antes de ejecutar | Alta — errores solo aparecen en runtime |
| Cuándo usarla | **Por defecto, en el 95% de los casos** | Lógica condicional muy compleja que Declarative no puede expresar limpiamente (loops dinámicos sobre estructuras generadas en runtime, metaprogramación) |
| Mantenibilidad en equipo | Alta — cualquiera lee el flujo de un vistazo | Baja si no hay disciplina — se convierte en "spaghetti Groovy" |

**❌ MAL:** Usar Scripted "porque es más flexible" para un pipeline estándar de build→test→deploy. Ganas flexibilidad que no necesitas y pierdes legibilidad que sí necesitas.
**✅ BIEN:** Declarative por defecto; recurrir a bloques `script {}` *dentro* de Declarative solo para el fragmento puntual que lo requiera — no migrar el pipeline entero a Scripted por eso.

### Shared Libraries: el DRY de los Jenkinsfiles

Sin Shared Libraries, cada equipo copia y pega el mismo bloque de "publicar a Nexus" o "notificar a Slack" en 40 repositorios distintos. Cuando cambia el proceso, hay que tocar 40 archivos. Una Shared Library centraliza ese código reutilizable en un repositorio Git dedicado, versionado con tags/branches como cualquier librería.

## 3. Implementación Paso a Paso (Hands-On)

### Pipeline Declarative completo con paralelismo y post-actions

```groovy
pipeline {
    agent { kubernetes { label 'maven-jdk21' } }

    options {
        timeout(time: 30, unit: 'MINUTES')   // evita builds colgados consumiendo executors indefinidamente
        disableConcurrentBuilds()
    }

    stages {
        stage('Checkout') {
            steps { checkout scm }
        }

        stage('Build') {
            steps {
                container('maven') { sh 'mvn -B -DskipTests clean compile' }
            }
        }

        stage('Quality Gate') {
            parallel {
                stage('Unit Tests') {
                    steps { container('maven') { sh 'mvn test' } }
                }
                stage('Lint') {
                    steps { container('maven') { sh 'mvn checkstyle:check' } }
                }
                stage('Security Scan') {
                    steps { container('maven') { sh 'mvn org.owasp:dependency-check-maven:check' } }
                }
            }
        }

        stage('Package') {
            steps { container('maven') { sh 'mvn -B package -DskipTests' } }
        }
    }

    post {
        always {
            junit 'target/surefire-reports/*.xml'
            cleanWs()
        }
        failure {
            slackSend(channel: '#ci-alerts', color: 'danger',
                      message: "Build fallido: ${env.JOB_NAME} #${env.BUILD_NUMBER}")
        }
    }
}
```

**Por qué `parallel` aquí importa de verdad:** Unit Tests, Lint y Security Scan no dependen entre sí. Ejecutarlos en serie sería sumar sus tiempos; en paralelo, el stage completo dura lo que tarda el más lento de los tres — no la suma.

### Shared Library — estructura mínima

Repositorio dedicado `jenkins-shared-library`:
```
(root)
├── vars/
│   └── notifySlack.groovy
└── src/
    └── com/miempresa/ci/BuildUtils.groovy
```

```groovy
// vars/notifySlack.groovy
def call(String status) {
    def color = status == 'SUCCESS' ? 'good' : 'danger'
    slackSend(channel: '#ci-alerts', color: color,
              message: "${env.JOB_NAME} #${env.BUILD_NUMBER}: ${status}")
}
```

Consumo desde cualquier Jenkinsfile de cualquier repo:
```groovy
@Library('jenkins-shared-library@v1.2.0') _   // fijá versión con tag, nunca uses 'main'/'master'

pipeline {
    agent { kubernetes { label 'maven-jdk21' } }
    stages { stage('Build') { steps { sh 'mvn package' } } }
    post { always { notifySlack(currentBuild.currentResult) } }
}
```

**❌ MAL:** `@Library('jenkins-shared-library@main') _` — si alguien rompe `main` de la librería, rompe simultáneamente todos los pipelines de la organización que la consumen.
**✅ BIEN:** Fijar un tag semántico (`@v1.2.0`). Actualizar deliberadamente, no por accidente.

### Multibranch Pipeline

Configúralo vía JCasC en lugar de la UI:
```yaml
jenkins:
  jobs:
    - script: |
        multibranchPipelineJob('mi-servicio') {
            branchSources {
                github {
                    id('mi-servicio-github')
                    repoOwner('mi-org')
                    repository('mi-servicio')
                    scanCredentialsId('github-app-credentials')
                }
            }
            orphanedItemStrategy {
                discardOldItems {
                    daysToKeep(30)   // borra jobs de ramas eliminadas tras 30 días
                }
            }
        }
```

## 4. Errores Comunes y Buenas Prácticas (Troubleshooting)

| Síntoma | Causa raíz | Solución |
|---|---|---|
| `WorkflowScript: No such DSL method` | Falta el plugin correspondiente (ej. `slackSend` sin el plugin Slack Notification instalado) | Verificar `plugins.txt` antes de asumir que el step existe |
| Pipeline "cuelga" horas sin fallar | Sin `timeout()` en `options`, un proceso zombie retiene el executor indefinidamente | `options { timeout(time: X, unit: 'MINUTES') }` en todo pipeline, sin excepción |
| Shared Library rompe todos los pipelines a la vez | Librería referenciada por rama móvil (`@main`) | Versionar con tags inmutables |
| `parallel` no acelera nada | Los stages "paralelos" en realidad comparten el mismo container/recurso limitado (ej. mismo executor único) | Verificar que cada rama del `parallel` tenga su propio agente/container disponible |