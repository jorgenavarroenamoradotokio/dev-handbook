---
id: "jenkins-07"
title: "Integraciones Kubernetes y Cloud"
technology: "jenkins"
category: "infrastructure"
type: "module"
module: 7
versions: []
content: "in_progress"
technical_review: "pending"
validation: "pending"
freshness: "unknown"
---

[Índice de la serie](README.md)

# Jenkins — Módulo 07: Integraciones Kubernetes y Cloud

> **Requisito:** Módulos 01-06 completados. Versión de referencia: Jenkins `2.568.2` LTS · Plugin Kubernetes `4437.v3a_18554d3f32` (verificado). Los plugins de cloud (Amazon EC2, Azure VM Agents, Google Compute Engine) cambian de versión frecuentemente — **verifica siempre la versión exacta contra `updates.jenkins.io` antes de fijarla en `plugins.txt`**; no repito aquí números que no verifiqué en vivo.

## 1. 🎯 El Gran Cuadro (The Big Picture)

Hasta el Módulo 02 usamos Kubernetes solo para *ejecutar* builds (agentes efímeros). Este módulo cierra el círculo: cómo el propio pipeline **despliega** a Kubernetes al final del proceso, y cómo Jenkins puede aprovisionar agentes en clouds públicos cuando no tienes un clúster K8s propio disponible.

**El problema que resuelve:** un pipeline que compila y testea pero no despliega automáticamente sigue dejando el "último kilómetro" como proceso manual — exactamente el punto donde más errores humanos ocurren (el típico "olvidé actualizar el tag de la imagen en el manifest").

**Analogía:** si el Módulo 03 (Pipelines as Code) es la receta y el Módulo 02 son los cocineros efímeros, este módulo es **el camarero que entrega el plato exactamente en la mesa correcta (el clúster/entorno correcto), en el momento correcto** — no antes de que el plato esté listo, no en la mesa equivocada.

## 2. 🧱 Arquitectura y Componentes (Para Profesionales)

Despliegue desde Jenkins a Kubernetes tiene dos enfoques con implicaciones muy distintas:

| Enfoque | Cómo funciona | Cuándo es apropiado |
|---|---|---|
| **Push desde el pipeline** (`kubectl apply` / `helm upgrade` directo desde el Jenkinsfile) | El pipeline tiene credenciales con acceso directo al clúster de destino | Equipos pequeños, pocos entornos, control centralizado en Jenkins |
| **GitOps (Jenkins solo actualiza un manifest en Git, un operador como ArgoCD aplica el cambio)** | El pipeline **nunca** tiene acceso directo al clúster — solo escribe en un repo | **Recomendado en 2026** para producción: separa "quién construye" de "quién tiene acceso al clúster", reduciendo la superficie de ataque si Jenkins se compromete |

**❌ MAL:** Credenciales de `kubectl` con permisos de cluster-admin sobre producción almacenadas directamente en Jenkins, usadas por `kubectl apply` en el mismo pipeline que compila código de un contribuidor externo.
**✅ BIEN (GitOps):** Jenkins solo hace `git commit` del nuevo tag de imagen en un repo de manifests; ArgoCD, con sus propias credenciales *dentro* del clúster, detecta el cambio y aplica. Jenkins nunca toca el clúster directamente.

## 3. 🛠️ Implementación Paso a Paso (Hands-On)

### 3.1 Despliegue directo con Helm (cuando GitOps no es viable aún)

```groovy
pipeline {
    agent { kubernetes { label 'maven-jdk21' } }
    stages {
        stage('Build & Push Image') {
            steps {
                container('maven') {
                    sh '''
                        docker build -t registry.miempresa.com/mi-servicio:${BUILD_NUMBER} .
                        docker push registry.miempresa.com/mi-servicio:${BUILD_NUMBER}
                    '''
                }
            }
        }
        stage('Deploy vía Helm') {
            steps {
                container('helm') {
                    withCredentials([file(credentialsId: 'kubeconfig-staging', variable: 'KUBECONFIG')]) {
                        sh '''
                            helm upgrade --install mi-servicio ./chart \
                              --namespace staging \
                              --set image.tag=${BUILD_NUMBER} \
                              --wait --timeout 5m
                        '''
                    }
                }
            }
        }
    }
}
```

**❌ MAL:** `helm upgrade --install` sin `--wait --timeout`. Si el despliegue falla silenciosamente (pod en `CrashLoopBackOff`), el pipeline marca éxito porque el comando `helm` retornó, aunque el pod nunca llegó a `Ready`.
**✅ BIEN:** `--wait --timeout` fuerza a Helm a esperar y verificar el estado real de los recursos antes de reportar éxito.

### 3.2 Enfoque GitOps — el pipeline solo actualiza el manifest

```groovy
stage('Actualizar manifest (GitOps)') {
    steps {
        withCredentials([usernamePassword(credentialsId: 'gitops-repo-creds',
                                           usernameVariable: 'GIT_USER',
                                           passwordVariable: 'GIT_TOKEN')]) {
            sh '''
                git clone https://${GIT_USER}:${GIT_TOKEN}@github.com/mi-org/gitops-manifests.git
                cd gitops-manifests
                yq eval -i '.image.tag = "'${BUILD_NUMBER}'"' apps/mi-servicio/values.yaml
                git commit -am "mi-servicio: bump a build ${BUILD_NUMBER}"
                git push
            '''
        }
    }
}
```
De aquí, ArgoCD (fuera de Jenkins) detecta el commit y aplica el cambio al clúster — Jenkins nunca tuvo un `kubeconfig` de producción.

### 3.3 Agentes en cloud pública sin clúster K8s propio

Cuando no hay Kubernetes disponible, los plugins nativos (Amazon EC2, Azure VM Agents, Google Compute Engine) permiten aprovisionar VMs bajo demanda como agentes — mismo principio de "pagar solo mientras se usa" que vimos con Kubernetes en el Módulo 02, pero a nivel de VM completa en vez de pod.

```yaml
# casc.d/06-cloud-aws.yaml — patrón, verificar sintaxis exacta contra la doc del plugin instalado
jenkins:
  clouds:
    - amazonEC2:
        name: "aws-agents"
        region: "eu-west-1"
        templates:
          - ami: "ami-0abcdef1234567890"
            instanceType: "t3.medium"
            labelString: "aws-linux-agent"
            idleTerminationMinutes: "10"    # termina la VM tras 10 min sin uso — evita coste ocioso
```

**❌ MAL:** VMs de cloud como agentes sin `idleTerminationMinutes` configurado — vuelves al mismo problema de coste ocioso que el Kubernetes Plugin resolvía en el Módulo 02.
**✅ BIEN:** Terminación automática por inactividad siempre configurada; si el volumen de builds es alto y constante, evalúa si K8s no es en realidad la opción más eficiente antes de ir por VMs cloud.

## 4. 🚨 Errores Comunes y Buenas Prácticas (Troubleshooting)

| Síntoma | Causa raíz | Solución |
|---|---|---|
| `helm upgrade` reporta éxito pero la app no responde | Falta `--wait --timeout`, Helm no verificó el estado real de los pods | Añadir siempre `--wait` con timeout explícito |
| Jenkins comprometido = clúster de producción comprometido | Credenciales de `kubectl`/`kubeconfig` de producción almacenadas directamente en Jenkins | Migrar a GitOps (Jenkins nunca toca el clúster directamente) |
| VMs de agentes cloud generan factura inesperada a fin de mes | `idleTerminationMinutes` no configurado o mal ajustado | Configurar terminación por inactividad y revisar métricas de uso real (Módulo 06) para dimensionar |
| Deploy a producción disparado accidentalmente desde una rama de feature | Falta de restricción de `when { branch 'main' }` en el stage de deploy | Condicionar explícitamente el stage de deploy a la rama/tag correcto |

---
**Siguiente módulo:** `Modulo-08-Casos-de-Uso-y-Troubleshooting.md` — microservicios vs monolitos vs apps móviles, y consolidación final de errores de producción con causa raíz.