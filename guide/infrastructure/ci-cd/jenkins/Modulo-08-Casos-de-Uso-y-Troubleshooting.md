---
id: "jenkins-08"
title: "Casos de Uso y Troubleshooting"
technology: "jenkins"
category: "infrastructure"
type: "module"
module: 8
versions: []
content: "in_progress"
technical_review: "pending"
validation: "pending"
freshness: "unknown"
---

[Índice de la serie](README.md)

# Jenkins — Módulo 08: Casos de Uso y Troubleshooting

> **Requisito:** Módulos 01-07 completados. Este módulo cierra el set: aplica todo lo anterior a tres arquitecturas reales distintas y consolida el troubleshooting de toda la guía en una única referencia.

## 1. 🎯 El Gran Cuadro (The Big Picture)

No existe "un" pipeline de Jenkins universal — un pipeline de microservicios, uno de monolito y uno de app móvil tienen restricciones de tiempo, dependencias y riesgo completamente distintas. Aplicar la misma plantilla a los tres es la causa más común de pipelines lentos o frágiles.

**Analogía:** no usas el mismo protocolo de aterrizaje para un caza (microservicio: rápido, ágil, aterriza y despega constantemente) que para un avión de carga (monolito: lento, pesado, pero una vez en el aire lleva mucho volumen) que para un helicóptero (app móvil: requiere infraestructura y certificaciones completamente distintas — pista propia, firma de código, tienda de aplicaciones).

## 2. 🧱 Arquitectura y Componentes — tres casos de uso

### Microservicios
Cada servicio tiene su propio Jenkinsfile y su propio ciclo de vida independiente. El riesgo real no es "el pipeline", es la **compatibilidad entre servicios** desplegados en versiones distintas simultáneamente.

### Monolito
Un único pipeline pero con tiempos de build largos (a veces 20-40 min de compilación). El riesgo es que un pipeline lento reduce la frecuencia de feedback — nadie hace commits pequeños si esperar el resultado toma 40 minutos.

### Aplicaciones móviles
Requiere firma de código, gestión de certificados y, para iOS, hardware específico de Apple (no hay forma legal de compilar iOS en hardware no-Apple). Es el único de los tres casos donde el agente Kubernetes efímero (Módulo 02) **no aplica igual** — necesitas agentes macOS dedicados.

## 3. 🛠️ Implementación Paso a Paso (Hands-On)

### 3.1 Microservicios — pruebas de contrato antes de desplegar

**❌ MAL:** Desplegar el Servicio A a producción confiando en que "los tests unitarios pasaron", sin verificar que su contrato de API sigue siendo compatible con el Servicio B que ya está en producción.
**✅ BIEN:** Test de contrato (ej. Pact) como stage obligatorio antes del deploy:
```groovy
stage('Contract Test') {
    steps {
        container('maven') {
            sh 'mvn pact:verify -Dpact.verifier.publishResults=true'
        }
    }
}
stage('Deploy') {
    when { expression { currentBuild.result == null } }   // solo si el contract test no falló
    steps { /* ... */ }
}
```

### 3.2 Monolito — paralelismo agresivo + SonarQube como quality gate real

```groovy
stage('Análisis Estático') {
    steps {
        container('maven') {
            withSonarQubeEnv('sonar-server') {
                sh 'mvn sonar:sonar'
            }
        }
    }
}
stage('Quality Gate') {
    steps {
        timeout(time: 5, unit: 'MINUTES') {
            waitForQualityGate abortPipeline: true   // detiene el pipeline si SonarQube reprueba
        }
    }
}
```

**❌ MAL:** Ejecutar SonarQube y solo *reportar* el resultado sin `abortPipeline: true` — el análisis se vuelve decorativo, nadie lo mira hasta que ya es tarde.
**✅ BIEN:** `abortPipeline: true` convierte el quality gate en una barrera real, no un dashboard que se ignora.

### 3.3 Apps móviles — agente macOS + Fastlane

```groovy
pipeline {
    agent { label 'macos-xcode' }   // agente físico/VM macOS, no Kubernetes
    stages {
        stage('Build & Sign iOS') {
            steps {
                withCredentials([file(credentialsId: 'ios-signing-cert', variable: 'CERT_PATH')]) {
                    sh 'bundle exec fastlane ios build_and_sign'
                }
            }
        }
        stage('Upload a TestFlight') {
            steps {
                sh 'bundle exec fastlane ios upload_testflight'
            }
        }
    }
}
```
**❌ MAL:** Certificados de firma de iOS almacenados como archivos sueltos en el filesystem del agente macOS, sin rotación ni control de acceso.
**✅ BIEN:** Certificados gestionados vía `withCredentials` (Módulo 04) igual que cualquier otro secreto — el hecho de que sea "solo para iOS" no exime del mismo estándar de seguridad.

## 4. 🚨 Troubleshooting Consolidado — toda la guía en una tabla

| Área | Síntoma | Causa raíz | Módulo de referencia |
|---|---|---|---|
| Instalación | Controller no arranca tras upgrade | Java incompatible con la LTS instalada | Módulo 01 |
| Agentes | Pod en `Pending` indefinido | Límite de `containerCapStr` o recursos del clúster agotados | Módulo 02 |
| Pipelines | Build "cuelga" sin fallar nunca | Falta `timeout()` en `options` | Módulo 03 |
| Seguridad | Secretos visibles en logs | Interpolación directa en vez de `withCredentials` | Módulo 04 |
| JCasC | Config no se aplica tras reinicio | Se editó también desde la UI, generando drift | Módulo 05 |
| Observabilidad | Alertas que nadie atiende | Alertas sin acción clara asociada | Módulo 06 |
| Cloud/K8s | Deploy "exitoso" pero app caída | Falta `--wait --timeout` en Helm | Módulo 07 |
| Microservicios | Incompatibilidad entre servicios en producción | Sin tests de contrato antes de desplegar | Módulo 08 |
| Monolito | Quality gate ignorado | `abortPipeline` no configurado | Módulo 08 |
| Móvil | Certificados de firma expuestos | Gestión de secretos ad-hoc fuera del estándar del Módulo 04 | Módulo 08 |

---
**Guía completa.** Esto cierra el set de 8 módulos de Jenkins (`infrastructure/ci-cd/jenkins/`). Pendiente de integración al repo: actualizar `README.md` del módulo (ver archivo adjunto), índice general del repo y `scripts/update-stats.ps1`.

## Medir la espera de un agente

Distingue el tiempo en cola del tiempo ejecutando etapas. Ante una espera prolongada, comprueba la etiqueta solicitada, la disponibilidad de ejecutores y la capacidad del aprovisionador antes de ajustar concurrencia. Una espera de capacidad y un fallo del proceso requieren respuestas distintas.

[Referencia oficial](https://www.jenkins.io/doc/book/managing/nodes/)
