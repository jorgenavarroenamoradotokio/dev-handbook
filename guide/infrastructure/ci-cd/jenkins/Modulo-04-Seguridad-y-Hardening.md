---
id: "jenkins-04"
title: "Seguridad y Hardening"
technology: "jenkins"
category: "infrastructure"
type: "module"
module: 4
versions: []
content: "in_progress"
technical_review: "pending"
validation: "pending"
freshness: "unknown"
---

[Índice de la serie](README.md)

# Jenkins — Módulo 04: Seguridad y Hardening

> **Requisito:** Módulos 01-03 completados. Versión de referencia: Jenkins `2.568.2` LTS · Plugin Role-Based Authorization Strategy `713.v4ff5d5192965` · Plugin Credentials Binding `687.v620b_15b_2d5a_f`.

## 1. 🎯 El Gran Cuadro (The Big Picture)

Jenkins tiene, por diseño, acceso privilegiado a casi todo lo importante de tu organización: repositorios de código fuente, credenciales de cloud, claves de despliegue a producción, tokens de registries de contenedores. Es, en la práctica, **el sistema más peligroso de comprometer en toda tu infraestructura** — no porque Jenkins sea inseguro, sino porque concentra privilegios de todos los sistemas que toca.

**El problema que resuelve una configuración de seguridad seria:** un Jenkins mal asegurado no es "un servidor más" comprometido — es una llave maestra hacia producción, tus repos privados y tu cloud.

**Analogía:** Jenkins es la **sala de llaves de un edificio de oficinas**. No guarda una llave — guarda copia de *todas* las llaves (repos, cloud, registries). Si esa sala no tiene control de acceso serio, no importa cuán segura sea cada oficina individual: quien entre a la sala de llaves entra a todo el edificio.

## 2. 🧱 Arquitectura y Componentes (Para Profesionales)

Tres capas independientes que hay que asegurar por separado — confundirlas es el error de diseño más común:

1. **Autenticación**: ¿quién eres? (SSO/OIDC/LDAP — nunca usuarios locales de Jenkins en producción).
2. **Autorización (RBAC)**: ¿qué puedes hacer? (Role-Based Authorization Strategy, principio de mínimo privilegio).
3. **Gestión de secretos**: ¿cómo se guardan y usan las credenciales sin que aparezcan en logs ni en el propio código del Jenkinsfile?

Un punto crítico que la mayoría ignora: el **Groovy Sandbox**. Jenkins ejecuta Groovy en dos modos — *sandboxed* (restringido, seguro para pipelines de usuarios normales) y *sin sandbox* (acceso total a la JVM del controller, reservado a administradores de confianza absoluta vía Script Console). Confundir estos dos modos es la vía de escalada de privilegios más común en Jenkins comprometidos.

## 3. 🛠️ Implementación Paso a Paso (Hands-On)

### 3.1 RBAC vía JCasC (nunca clickeado en la UI)

```yaml
jenkins:
  authorizationStrategy:
    roleBased:
      roles:
        global:
          - name: "admin"
            permissions:
              - "Overall/Administer"
            assignments:
              - "grupo-devops"
          - name: "developer"
            permissions:
              - "Overall/Read"
              - "Job/Build"
              - "Job/Read"
              - "Job/Cancel"
            assignments:
              - "grupo-desarrollo"
        items:
          - name: "solo-lectura-produccion"
            pattern: "prod-.*"          # aplica solo a jobs cuyo nombre matchea este patrón
            permissions:
              - "Job/Read"
            assignments:
              - "grupo-desarrollo"
```

**❌ MAL:** Un único rol "developer" con permiso `Job/Build` sobre *todos* los jobs, incluyendo los de despliegue a producción.
**✅ BIEN:** Roles a nivel de `items` con patrones (`prod-.*` vs `dev-.*`) que separan explícitamente quién puede tocar qué entorno.

### 3.2 Gestión de secretos — Credentials Binding correcto

```groovy
pipeline {
    agent { kubernetes { label 'maven-jdk21' } }
    stages {
        stage('Deploy') {
            steps {
                withCredentials([
                    usernamePassword(credentialsId: 'registry-creds',
                                      usernameVariable: 'REG_USER',
                                      passwordVariable: 'REG_PASS')
                ]) {
                    sh '''
                        echo "$REG_PASS" | docker login registry.miempresa.com -u "$REG_USER" --password-stdin
                        docker push registry.miempresa.com/mi-servicio:${BUILD_NUMBER}
                    '''
                }
            }
        }
    }
}
```

**❌ MAL — fuga de secreto garantizada:**
```groovy
sh "docker login -u admin -p ${env.REG_PASS}"   // el valor queda expuesto en el log de consola sin enmascarar
```
Cuando interpolás una variable de credencial directamente en un string de `sh`, Jenkins **no la enmascara** en el log — queda en texto plano visible para cualquiera con `Job/Read`.

**✅ BIEN:** Pasar el secreto como variable de entorno dentro del bloque `withCredentials` (como el ejemplo de arriba) — el motor de enmascarado de Jenkins solo protege variables inyectadas así, no strings interpolados manualmente.

### 3.3 Hardening del Script Console

```yaml
jenkins:
  securityRealm:
    oic:                              # ejemplo con OIDC — nunca securityRealm local en producción
      clientId: "${OIDC_CLIENT_ID}"
      clientSecret: "${OIDC_CLIENT_SECRET}"
      wellKnownOpenIDConfigurationUrl: "https://sso.miempresa.com/.well-known/openid-configuration"
```

Restricción explícita de acceso al Script Console (`/script`), incluso para administradores, salvo casos justificados:

```yaml
jenkins:
  authorizationStrategy:
    roleBased:
      roles:
        global:
          - name: "admin-restringido"
            permissions:
              - "Overall/Administer"
              - "!Overall/RunScripts"    # revoca explícitamente ejecución de Groovy sin sandbox
            assignments:
              - "grupo-devops-junior"
```

## 4. 🚨 Errores Comunes y Buenas Prácticas (Troubleshooting)

| Síntoma / práctica de riesgo | Causa raíz | Solución |
|---|---|---|
| Secretos visibles en logs de consola pese a usar Credentials Binding | Interpolación directa (`"${env.SECRET}"`) en vez de variable de entorno dentro de `withCredentials` | Nunca interpolar secretos en strings de shell; usar siempre las variables inyectadas por el binding |
| Cualquier usuario autenticado puede ejecutar Groovy arbitrario | Script Console (`/script`) accesible sin restricción de permiso `Overall/RunScripts` | Revocar explícitamente ese permiso salvo a un grupo reducido y auditado |
| Credenciales de producción usadas desde pipelines de rama de desarrollo | Scope de credenciales global en vez de scoped por folder/proyecto | Definir credenciales a nivel de folder, no global, y restringir con RBAC de `items` |
| Autenticación local de Jenkins en producción | Migración a SSO nunca completada tras el PoC inicial | `securityRealm` vía OIDC/SAML desde el día uno, sin excepción para "mientras tanto" |

---
**Siguiente módulo:** `Modulo-05-Configuration-as-Code-JCasC.md` — el `casc.yaml` completo como fuente única de verdad, versionado y con validación en CI antes de aplicarse.