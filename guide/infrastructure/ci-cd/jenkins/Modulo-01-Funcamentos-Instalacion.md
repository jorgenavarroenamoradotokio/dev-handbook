---
id: "jenkins-01"
title: "Funcamentos Instalacion"
technology: "jenkins"
category: "infrastructure"
type: "module"
module: 1
versions: []
content: "in_progress"
technical_review: "pending"
validation: "pending"
freshness: "unknown"
---

[Índice de la serie](README.md)

# Jenkins — Módulo 01: Fundamentos e Instalación Production-Ready

> **Versión de referencia de este módulo:** Jenkins LTS `2.568.2` (agosto 2026) · Java `21` o `25` (Java 17 dejó de soportarse desde Jenkins `2.555.1`, abril 2026).

## 1. 🎯 El Gran Cuadro (The Big Picture)

Jenkins es un **servidor de automatización open source** que orquesta la ejecución de tareas definidas como código (compilar, testear, escanear, empaquetar, desplegar) cada vez que ocurre un evento en tu sistema de control de versiones. No es "un script que corre cosas": es el sistema nervioso central de la cadena de entrega de software.

**El problema que resuelve:** sin un orquestador, cada desarrollador construye y despliega "a mano" en su máquina, con su propia versión de dependencias. Eso significa bugs que "en mi máquina funcionan", despliegues inconsistentes y ningún punto de control de calidad antes de producción. Jenkins centraliza ese proceso y lo hace repetible, auditable y automático.

**Analogía:** Jenkins es la **torre de control de un aeropuerto**. Un avión (tu código) no despega solo porque el piloto quiera — necesita autorización de la torre, que verifica clima, pista libre y checklist de seguridad. Jenkins hace lo mismo con cada `commit`: no deja que el código llegue a producción hasta que pasó build, tests y validaciones. El controller es la torre; los agentes son las pistas donde realmente ocurre el trabajo.

## 2. 🧱 Arquitectura y Componentes (Para Profesionales)

Jenkins tiene una arquitectura **controller-agent** (el término "master-slave" está deprecado desde 2020 por el propio proyecto, no lo uses en documentación nueva ni en nombres de plugin).

- **Controller**: aloja la UI, el scheduler, el almacén de configuración (`JENKINS_HOME`) y coordina el trabajo. **Nunca debe ejecutar builds directamente en producción** — solo orquesta.
- **Agent (antes "slave")**: proceso que ejecuta el trabajo real (compilar, testear). Se conecta al controller vía SSH, JNLP4 (Java Web Start) o, en arquitecturas modernas, como pod efímero de Kubernetes.
- **Executor**: slot de ejecución dentro de un agente. Un agente con 4 executors puede correr 4 builds en paralelo.
- **JENKINS_HOME**: directorio con toda la configuración, credenciales cifradas, historial de builds y jobs. Es el único estado que realmente importa — todo lo demás es efímero.

### Comparativa: métodos de conexión de agentes

| Método | Cuándo usarlo | Riesgo/Coste |
|---|---|---|
| **SSH** | Agentes Linux persistentes y estables (VMs dedicadas) | Requiere gestión de claves SSH; agente siempre encendido = coste fijo |
| **JNLP4 (inbound)** | Agentes detrás de NAT/firewall que no aceptan conexiones entrantes | El agente inicia la conexión hacia el controller; útil en redes restringidas |
| **Kubernetes Plugin (pods efímeros)** | Cargas variables, microservicios, equipos con clúster K8s existente | **Estándar recomendado en 2026**: coste solo mientras el pod vive, aislamiento total por build, sin "contaminación" entre ejecuciones |

**❌ MAL:** Mantener 10 agentes SSH encendidos 24/7 "por si acaso", pagando cómputo ocioso el 90% del tiempo.
**✅ BIEN:** Kubernetes Plugin con `podTemplate` que crea el agente al iniciar el build y lo destruye al terminar.

## 3. 🛠️ Implementación Paso a Paso (Hands-On)

### Requisitos previos

- Docker Engine 24+ y Docker Compose v2.
- Mínimo 4 GB RAM / 2 vCPU para el controller en un entorno de prueba (8 GB+ en producción moderada).
- Java NO se instala manualmente si usas la imagen oficial — ya viene con el runtime correcto.

### 3.1 Despliegue del controller (Docker, con persistencia real)

**❌ MAL — el error más común en producción:**
```yaml
# NUNCA hagas esto: JENKINS_HOME vive dentro del contenedor
services:
  jenkins:
    image: jenkins/jenkins:lts
    ports:
      - "8080:8080"
```
Si el contenedor se destruye o se re-crea (deploy, crash, migración de nodo), **pierdes toda la configuración, credenciales e historial de builds**. No hay volumen, no hay backup.

**✅ BIEN — `docker-compose.yml` production-ready:**
```yaml
services:
  jenkins:
    image: jenkins/jenkins:2.568.2-lts-jdk21   # Pineá SIEMPRE la versión exacta, nunca "lts" a secas
    container_name: jenkins-controller
    restart: unless-stopped
    user: "1000:1000"                          # Nunca correr el controller como root
    ports:
      - "8080:8080"     # UI
      - "50000:50000"   # Puerto de agentes JNLP
    environment:
      JAVA_OPTS: "-Xmx4g -Xms2g -Djenkins.install.runSetupWizard=false"
      CASC_JENKINS_CONFIG: "/var/jenkins_home/casc.yaml"
    volumes:
      - jenkins_home:/var/jenkins_home
      - ./casc.yaml:/var/jenkins_home/casc.yaml:ro
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8080/login"]
      interval: 30s
      timeout: 10s
      retries: 5

volumes:
  jenkins_home:
    driver: local
```

Levantarlo:
```bash
docker compose up -d
docker compose logs -f jenkins   # espera a "Jenkins is fully up and running"
```

### 3.2 Instalación reproducible de plugins (sin clics en la UI)

**❌ MAL:** Instalar plugins manualmente desde `Manage Jenkins > Plugins` en cada entorno. No es reproducible, no es auditable, y cada instancia termina con un set de plugins distinto.

**✅ BIEN:** `plugins.txt` versionado + `jenkins-plugin-cli` en el build de la imagen:
```dockerfile
# Dockerfile
FROM jenkins/jenkins:2.568.2-lts-jdk21
COPY plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli --plugin-file /usr/share/jenkins/ref/plugins.txt
```
```text
# plugins.txt — versiones fijadas, no "latest"
git:5.7.0
workflow-aggregator:600.vb_57cdd26fdd7
credentials-binding:687.v620b_15b_2d5a_f
configuration-as-code:1930.v031b_79647a_1e
kubernetes:4437.v3a_18554d3f32
role-strategy:713.v4ff5d5192965
```
> ⚠️ **Nota de verificación:** solo la versión de `kubernetes` fue confirmada en vivo contra `updates.jenkins.io` al momento de redactar esta guía. Las demás (`git`, `workflow-aggregator`, `credentials-binding`, `configuration-as-code`, `role-strategy`) deben re-verificarse contra el update center antes de fijarlas en un `plugins.txt` real de producción — no las tomes como definitivas solo por aparecer aquí.

### 3.3 Verificación inicial

```bash
# Contraseña de admin inicial (solo aplica si NO usaste JCasC para desactivar el wizard)
docker exec jenkins-controller cat /var/jenkins_home/secrets/initialAdminPassword
```
Con `CASC_JENKINS_CONFIG` apuntando a un `casc.yaml` (ver Módulo 05), este paso desaparece por completo: el usuario admin, la estrategia de autorización y los plugins quedan definidos como código desde el primer arranque.

## 4. 🚨 Errores Comunes y Buenas Prácticas (Troubleshooting)

| Síntoma en producción | Causa raíz real | Solución |
|---|---|---|
| El controller no arranca tras upgrade de LTS | Java 17 en el host/imagen base, pero la LTS ≥2.555.1 exige Java 21/25 | Verificar `java -version` dentro del contenedor antes de cualquier upgrade; usar tags `-jdk21` explícitos |
| Se pierde toda la config tras un `docker compose down -v` | `JENKINS_HOME` no estaba en volumen nombrado, o se borró el volumen sin backup | Volumen nombrado + backup periódico a S3/GCS del `JENKINS_HOME` completo (no solo `config.xml`) |
| Fallos intermitentes de agentes Kubernetes | Pod eliminado por límite de recursos (`OOMKilled`) sin `resources.limits` definidos en el `podTemplate` | Definir `requests`/`limits` explícitos por contenedor del pod agente |
| "90% de los fallos son de permisos" (cita literal de la guía original) | Diagnóstico correcto pero sin causa raíz explicada | Casi siempre: el agente corre con un `user` distinto al dueño del workspace montado, o falta el `known_hosts` para el remoto Git por SSH |

---
**Siguiente módulo:** `Modulo-02-Arquitectura-Distribuida-y-Agentes.md` — pools de agentes Kubernetes con `podTemplate` completo, etiquetado, y estrategias de scaling.