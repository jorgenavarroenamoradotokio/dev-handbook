---
id: "jenkins-05"
title: "Configuration as Code JCasC"
technology: "jenkins"
category: "infrastructure"
type: "module"
module: 5
versions: []
content: "in_progress"
technical_review: "pending"
validation: "pending"
freshness: "unknown"
---

[Índice de la serie](README.md)

# Jenkins — Módulo 05: Configuration as Code (JCasC)

> **Requisito:** Módulos 01-04 completados (ya venís usando fragmentos de `casc.yaml` desde el Módulo 01). Versión de referencia: Jenkins `2.568.2` LTS · Plugin Configuration as Code `1930.v031b_79647a_1e`.

## 1. 🎯 El Gran Cuadro (The Big Picture)

Hasta ahora tratamos JCasC como "un archivo YAML que resuelve un problema puntual" en cada módulo. Este módulo lo trata como lo que realmente es: **la fuente única de verdad de todo el controller**, versionada en Git, revisada por Pull Request, y aplicada sin que un humano toque un solo botón de la UI.

**El problema que resuelve:** sin JCasC, la configuración de Jenkins vive en `config.xml` y decenas de archivos internos que solo cambian vía clics en la UI. No hay historial de "quién cambió qué y por qué", no hay revisión de pares, y reconstruir un Jenkins desde cero tras un desastre significa reconfigurar todo a mano, de memoria.

**Analogía:** JCasC convierte a Jenkins de una **casa amueblada a mano, mueble por mueble, sin planos** en una **casa prefabricada con planos arquitectónicos versionados**. Si se incendia, no reconstruyes "a ojo" — reconstruyes exactamente igual, porque el plano existe y está en Git.

## 2. 🧱 Arquitectura y Componentes (Para Profesionales)

JCasC no reemplaza al `Jenkinsfile` — son capas distintas:

| | Jenkinsfile | `casc.yaml` |
|---|---|---|
| Qué configura | El **pipeline de un proyecto** (qué hace un build) | El **propio controller** (seguridad, nubes, credenciales, plugins configurados) |
| Vive en | El repo del proyecto | Un repo dedicado de infraestructura de Jenkins |
| Se aplica | En cada ejecución de build | Al arrancar el controller (o vía recarga en caliente) |

El plugin lee `CASC_JENKINS_CONFIG` al arrancar y aplica esa configuración de forma **idempotente**: si vuelves a arrancar el controller con el mismo YAML, el resultado es exactamente el mismo estado — esto es lo que hace posible tratar Jenkins como infraestructura desechable y reconstruible.

## 3. 🛠️ Implementación Paso a Paso (Hands-On)

### 3.1 Estructura recomendada — dividir por dominio, no un archivo gigante

**❌ MAL:** Un único `casc.yaml` de 800 líneas con seguridad, nubes, credenciales y jobs mezclados. Nadie revisa bien un PR así, y los conflictos de merge son constantes.

**✅ BIEN:** Múltiples archivos, combinados por el plugin (acepta un directorio completo):
```
jenkins-config/
├── casc.d/
│   ├── 01-security.yaml
│   ├── 02-clouds.yaml
│   ├── 03-credentials.yaml
│   └── 04-jobs.yaml
```
```yaml
# docker-compose.yml — ajuste del Módulo 01
environment:
  CASC_JENKINS_CONFIG: "/var/jenkins_home/casc.d"   # directorio, no archivo único
volumes:
  - ./casc.d:/var/jenkins_home/casc.d:ro
```

### 3.2 Credenciales en JCasC sin exponer secretos en Git — vía variables de entorno

```yaml
# 03-credentials.yaml
credentials:
  system:
    domainCredentials:
      - credentials:
          - usernamePassword:
              scope: GLOBAL
              id: "registry-creds"
              username: "${REGISTRY_USER}"
              password: "${REGISTRY_PASS}"    # se resuelve desde variable de entorno del proceso, NUNCA en texto plano en el YAML
```
```bash
# El valor real vive en un secret manager (Vault, AWS Secrets Manager), inyectado como env var al contenedor
docker compose --env-file .env.production up -d
```

**❌ MAL:** `password: "MiPasswordReal123"` escrito literal en el YAML versionado en Git — el historial de Git es para siempre, incluso si borras el commit después.
**✅ BIEN:** El YAML solo referencia `${VARIABLE}`; el valor real nunca toca el repositorio.

### 3.3 Validar el YAML en CI antes de aplicarlo — el paso que casi nadie hace

```groovy
// Jenkinsfile del propio repo de infraestructura de Jenkins (meta, pero necesario)
pipeline {
    agent { kubernetes { label 'maven-jdk21' } }
    stages {
        stage('Validar JCasC') {
            steps {
                sh '''
                    docker run --rm -v $(pwd)/casc.d:/casc \
                      jenkins/jenkins:2.568.2-lts-jdk21 \
                      java -jar /usr/share/jenkins/jenkins.war \
                      --httpPort=-1 \
                      -Dcasc.jenkins.config=/casc \
                      2>&1 | grep -i "casc" || true
                '''
            }
        }
    }
}
```
El objetivo: que un YAML mal formado o con un campo inexistente **falle en el Pull Request**, no en el arranque del controller de producción a las 3 AM.

## 4. 🚨 Errores Comunes y Buenas Prácticas (Troubleshooting)

| Síntoma | Causa raíz | Solución |
|---|---|---|
| El controller arranca pero ignora cambios del `casc.yaml` | Se editó la config también desde la UI después del arranque — la UI puede generar "drift" respecto al YAML | Bloquear edición manual vía UI (`Overall/Administer` restringido) una vez JCasC está en producción |
| Secretos aparecen en texto plano en el historial de Git | Se escribió el valor real directamente en el YAML en vez de referenciar una variable de entorno | Usar siempre `${VAR}` + secret manager externo; nunca el valor literal |
| YAML rechazado al arrancar sin mensaje de error claro | Falta un plugin cuyo esquema JCasC se está usando (ej. bloque `roleBased` sin el plugin Role Strategy instalado) | Verificar que `plugins.txt` (Módulo 01) incluya todos los plugins cuyos esquemas usás en el YAML |
| Conflictos de merge constantes en el `casc.yaml` | Un solo archivo monolítico editado por varios equipos a la vez | Dividir por dominio (`casc.d/`) como en 3.1 |

---
**Siguiente módulo:** `Modulo-06-Observabilidad.md` — métricas Prometheus/Grafana, logs centralizados y audit trail real, con configuración completa y alertas accionables.