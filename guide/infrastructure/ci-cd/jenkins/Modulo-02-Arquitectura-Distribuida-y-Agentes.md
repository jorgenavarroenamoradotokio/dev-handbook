---
id: "jenkins-02"
title: "Arquitectura Distribuida y Agentes"
technology: "jenkins"
category: "infrastructure"
type: "module"
module: 2
versions: []
content: "in_progress"
technical_review: "pending"
validation: "pending"
freshness: "unknown"
---

[Índice de la serie](README.md)

# Jenkins — Módulo 02: Arquitectura Distribuida y Agentes

> **Requisito:** Módulo 01 completado (controller desplegado con JCasC habilitado). Versión de referencia: Jenkins `2.568.2` LTS · Plugin Kubernetes `4437.v3a_18554d3f32` (verificado contra updates.jenkins.io, julio 2026).

## 1. 🎯 El Gran Cuadro (The Big Picture)

Un controller que también ejecuta builds es como un director de orquesta que además toca el violín: en cuanto la partitura se complica, todo colapsa. La arquitectura distribuida separa **quién decide** (controller) de **quién trabaja** (agentes), permitiendo escalar el trabajo horizontalmente sin tocar el cerebro del sistema.

**El problema que resuelve:** sin agentes, cada build compite por el mismo CPU/RAM que sirve la UI a todos los usuarios. Un build pesado de compilación C++ puede literalmente colgar el Jenkins de toda la organización.

**Analogía:** el controller es la **cocina central de un restaurante con delivery**: recibe el pedido (el evento de Git), decide la receta (el Jenkinsfile) y lo despacha. Los agentes Kubernetes son **cocineros freelance que aparecen solo cuando hay un pedido, cocinan exactamente ese plato, y se van** — no les pagas por estar sentados esperando. Un agente SSH persistente, en cambio, es un cocinero de planta fija: siempre disponible, pero cobrando aunque no haya pedidos.

## 2. 🧱 Arquitectura y Componentes (Para Profesionales)

El **Kubernetes Plugin** no lanza "un contenedor" — lanza un **Pod completo** por build, con uno o más containers dentro (uno por herramienta que necesites: `maven`, `docker`, `node`, etc.), todos compartiendo el mismo filesystem de workspace vía `emptyDir`.

Componentes clave:

- **Cloud config**: la definición de *a qué clúster K8s conectarse* y con qué credenciales. Vive en JCasC, no en la UI.
- **PodTemplate**: la "receta" del agente — qué imagen, cuántos recursos, qué `serviceAccount`, qué volúmenes.
- **Container `jnlp`**: inyectado automáticamente por el plugin; es el que mantiene la conexión JNLP4 hacia el controller. No lo definas tú manualmente salvo que necesites overridearlo.
- **Retención**: por defecto el pod muere apenas termina el build (`idleMinutes: 0`). Puedes fijar `idleMinutes > 0` para reusar el pod en builds consecutivos del mismo tipo — trade-off velocidad vs aislamiento.

### Comparativa: agente estático (SSH) vs agente dinámico (K8s)

| Criterio | Agente SSH estático | Agente Kubernetes efímero |
|---|---|---|
| Aislamiento entre builds | Bajo (comparte estado si no limpias workspace) | Total — pod nuevo, filesystem nuevo |
| Coste en reposo | Fijo (VM encendida 24/7) | Cero (no existe hasta que hay build) |
| Tiempo de arranque | Instantáneo (ya está corriendo) | Segundos (pull de imagen + scheduling) — mitigable con `imagePullPolicy: IfNotPresent` y registry cache |
| Caso de uso ideal | Hardware especial no contenerizable (ej. Mac mini para iOS, licencias por MAC address) | Todo lo demás en 2026 |

**❌ MAL:** Definir agentes Kubernetes desde la UI de Jenkins (`Manage Jenkins > Clouds`), sin versionar la config.
**✅ BIEN:** Toda la `cloud` de Kubernetes definida en `casc.yaml`, versionada en Git junto al resto de la infraestructura.

## 3. 🛠️ Implementación Paso a Paso (Hands-On)

### 3.1 Configurar la nube Kubernetes vía JCasC

Añade esto al `casc.yaml` que ya montaste en el Módulo 01 (`CASC_JENKINS_CONFIG`):

```yaml
jenkins:
  clouds:
    - kubernetes:
        name: "k8s-agents"
        serverUrl: "https://kubernetes.default.svc"   # si Jenkins corre dentro del propio clúster
        namespace: "jenkins-agents"
        jenkinsUrl: "http://jenkins-controller.jenkins.svc.cluster.local:8080"
        jenkinsTunnel: "jenkins-controller.jenkins.svc.cluster.local:50000"
        containerCapStr: "20"          # máximo de pods agente simultáneos — pon límite real, no infinito
        podRetention: "never"          # el pod muere al terminar el build
        templates:
          - name: "maven-builder"
            label: "maven-jdk21"       # este label es lo que referencia tu Jenkinsfile
            containers:
              - name: "maven"
                image: "maven:3.9-eclipse-temurin-21"
                command: "sleep"
                args: "infinity"
                resourceRequestCpu: "500m"
                resourceLimitCpu: "2"
                resourceRequestMemory: "1Gi"
                resourceLimitMemory: "3Gi"
```

**❌ MAL:** Omitir `resourceLimitMemory`. Un build con fuga de memoria se come el nodo entero del clúster y afecta a otros pods (incluido el controller si comparten nodo).
**✅ BIEN:** `requests` y `limits` explícitos siempre, en cada container del `podTemplate`.

### 3.2 Consumir el agente desde un Jenkinsfile

```groovy
pipeline {
    agent {
        kubernetes {
            label 'maven-jdk21'   // matchea el template definido arriba
        }
    }
    stages {
        stage('Build') {
            steps {
                container('maven') {
                    sh 'mvn -B clean package'
                }
            }
        }
    }
}
```

### 3.3 Etiquetado para dirigir cargas específicas

Si necesitas hardware especial (ej. un agente Windows para .NET, o un nodo con GPU para ML), etiquétalo de forma descriptiva y exclusiva:

```groovy
agent { label 'windows && dotnet8' }
```

**❌ MAL:** Etiquetas genéricas como `agent` o `build` que no describen capacidades — obligan a adivinar o a documentar aparte qué agente hace qué.
**✅ BIEN:** Etiquetas compuestas y explícitas (`linux && docker && arm64`) que documentan el requisito en el propio Jenkinsfile.

## 4. 🚨 Errores Comunes y Buenas Prácticas (Troubleshooting)

| Síntoma | Causa raíz | Solución |
|---|---|---|
| Pod agente queda en `Pending` indefinidamente | `containerCapStr` alcanzado, o el clúster no tiene recursos disponibles para el `resourceRequest` pedido | Revisar `kubectl describe pod` del agente; ajustar cap o escalar el node pool |
| Build falla con `error: unable to recognize container` | Se referencia un `container('nombre')` que no existe en el `podTemplate` usado por ese label | Verificar que el nombre del container en el Jenkinsfile coincida exactamente con el definido en JCasC |
| Agentes JNLP se desconectan aleatoriamente | Timeout de red entre agente y controller (puerto 50000 bloqueado por NetworkPolicy o firewall) | Verificar conectividad explícita al puerto JNLP, no asumir que "está en el mismo clúster = conectividad libre" |
| Workspace "sucio" entre builds con `podRetention` distinto de `never` | Reutilización de pod sin limpieza de workspace | Añadir `cleanWs()` en un bloque `post` si decides retener pods por performance |

---
**Siguiente módulo:** `Modulo-03-Pipelines-as-Code.md` — Declarative vs Scripted en profundidad, Shared Libraries, multibranch y paralelismo real con ejemplos completos.