---
id: "maven-08"
title: "Configuracion"
technology: "maven"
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

# Bloque 8: La Carpeta `target/` y `settings.xml`

## 1. 🎯 El Gran Cuadro

`target/` es el directorio donde Maven deposita **todo lo generado durante el build**: clases compiladas, artefactos empaquetados, reportes, logs. Es completamente desechable y regenerable — nunca debería contener nada que necesites conservar manualmente. `settings.xml`, en cambio, es donde vive la configuración **del entorno de Maven en esa máquina**: rutas, proxies, credenciales, perfiles activos — todo lo que no pertenece al proyecto en sí, sino a cómo *ese desarrollador o ese servidor de CI* ejecuta Maven.

**Por qué la distinción importa:** confundir "configuración del proyecto" (POM) con "configuración del entorno" (`settings.xml`) es la causa de buena parte de los problemas de portabilidad entre máquinas de un equipo.

> 🧠 **Analogía:** `target/` es la **mesa de trabajo de un taller de carpintería** — llena de virutas, piezas a medio montar y el mueble final, pero que se barre y queda vacía cada vez que empiezas un mueble nuevo. `settings.xml` es la **caja de herramientas personal** del carpintero: sus propias llaves de acceso al almacén de materiales, configurada una vez, que usa para *cualquier* mueble que construya, no solo para el actual.

---

## 2. 🧱 Arquitectura y Componentes

### Estructura real de `target/`

```
target/
├── classes/              # .class compilados de src/main/java
├── test-classes/         # .class compilados de src/test/java
├── generated-sources/    # código generado por plugins (p. ej. anotaciones)
├── maven-status/         # metadatos internos de Maven sobre el estado del build
├── maven-archiver/       # metadatos del manifiesto del JAR/WAR generado
├── surefire-reports/     # resultados de tests unitarios (XML + texto)
├── site/                 # documentación generada por 'mvn site'
└── mi-proyecto-1.0.0.jar # el artefacto final empaquetado
```

> ⚠️ **Corrección respecto al original:** el documento original listaba una carpeta `logs/` dentro de `target/` como si fuera estándar — **no lo es**. Maven no genera una carpeta `logs/` por defecto; lo que sí existe de forma estándar es `surefire-reports/` (resultados de test) y, si usas JaCoCo, `site/jacoco/`. Si ves logs ahí, es porque algún plugin específico (o tu propia configuración de logging de aplicación) los está escribiendo ahí, no porque sea un comportamiento nativo de Maven.

> 🚨 **Regla no negociable:** `target/` **nunca** debe subirse a control de versiones. Si tu `.gitignore` no excluye esta carpeta, cualquier compañero que clone el repo arrastrará binarios obsoletos que pueden enmascarar errores reales de compilación.
> ```gitignore
> target/
> ```

### `settings.xml`: global vs local, y cómo se combinan

| | Configuración global | Configuración local (usuario) |
|---|---|---|
| **Ubicación** | `<directorio-instalación-maven>/conf/settings.xml` | `~/.m2/settings.xml` |
| **Afecta a** | Todos los usuarios de esa máquina. | Solo al usuario actual. |
| **Prioridad si hay conflicto** | Menor — el local la sobrescribe. | **Mayor** — siempre gana sobre la global si ambas definen la misma propiedad. |

Las propiedades configurables principales:

| Propiedad | Función |
|---|---|
| `localRepository` | Ruta del repositorio local (por defecto `~/.m2/repository`). |
| `offline` | Si `true`, Maven nunca intenta contactar repositorios remotos — falla si falta algo en local. |
| `proxies` | Configuración de proxy HTTP/HTTPS corporativo. |
| `mirrors` | Redirige peticiones de repositorio (ver Bloque 6). |
| `servers` | Credenciales de autenticación por `id` de repositorio. |
| `profiles` / `activeProfiles` | Perfiles específicos del usuario (ver Bloque 7). |

---

## 3. 🛠️ Implementación Paso a Paso (Hands-On)

### Modificar la ubicación del repositorio local

Útil cuando el disco del sistema tiene poco espacio, o en entornos CI donde quieres apuntar el repositorio local a un volumen persistente cacheado entre builds.

```xml
<!-- ~/.m2/settings.xml -->
<settings xmlns="http://maven.apache.org/SETTINGS/1.0.0"
          xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
          xsi:schemaLocation="http://maven.apache.org/SETTINGS/1.0.0
                              http://maven.apache.org/xsd/settings-1.0.xsd">
    <localRepository>/data/maven-repo</localRepository>
</settings>
```

> 💡 **Aplicación real en CI/CD:** en pipelines de GitLab CI o GitHub Actions, es común sobreescribir esta ruta vía variable de entorno o flag, en lugar de editar `settings.xml`, para apuntar a un volumen de caché entre ejecuciones del pipeline:
> ```bash
> mvn install -Dmaven.repo.local=/cache/.m2/repository
> ```
> Esto evita que cada ejecución del pipeline tenga que re-descargar todas las dependencias desde cero, acelerando drásticamente los tiempos de CI.

### Configurar Maven detrás de un proxy corporativo

```xml
<proxies>
    <proxy>
        <id>proxy-corporativo</id>
        <active>true</active>
        <protocol>http</protocol>
        <host>proxy.miempresa.com</host>
        <port>8080</port>
        <username>${env.PROXY_USER}</username>
        <password>${env.PROXY_PASSWORD}</password>
        <nonProxyHosts>localhost|*.miempresa.com</nonProxyHosts>
    </proxy>
</proxies>
```

> 🚨 **Misma corrección de seguridad que en bloques anteriores:** nunca texto plano. Variables de entorno o cifrado nativo (`mvn --encrypt-password`), siempre.

### Ubicaciones predeterminadas, por sistema operativo

| | Repositorio local | `settings.xml` |
|---|---|---|
| Linux/macOS | `~/.m2/repository` | `~/.m2/settings.xml` |
| Windows | `C:\Users\<usuario>\.m2\repository` | `C:\Users\<usuario>\.m2\settings.xml` |

---

## 4. 🚨 Errores Comunes y Buenas Prácticas

| Problema en producción | Causa raíz | Solución |
|---|---|---|
| `target/` ocupa varios GB y ralentiza operaciones de Git/IDE. | Carpeta no excluida de `.gitignore`, o herramientas del IDE indexándola innecesariamente. | Excluir `target/` en `.gitignore` y en la configuración de indexación del IDE. |
| Un build "limpio" (`mvn clean install`) sigue mostrando comportamiento de un build anterior. | Algún plugin de terceros escribe fuera de `target/` (caché propia, fuera del control de `maven-clean-plugin`). | Identificar qué plugin genera ese estado persistente y limpiarlo explícitamente, o configurar `maven-clean-plugin` con `<filesets>` adicionales. |
| El pipeline de CI tarda 10+ minutos solo descargando dependencias, en cada ejecución. | El repositorio local (`~/.m2`) no persiste entre ejecuciones del runner de CI — cada build empieza desde cero. | Configurar caché del pipeline (`cache:` en GitLab CI, `actions/cache` en GitHub Actions) apuntando al directorio del repositorio local. |
| Maven falla con error de conexión en una red corporativa, pese a tener internet. | Falta configuración de proxy en `settings.xml`, o el proxy está mal configurado y Maven intenta ir directo a Internet. | Configurar `<proxies>` correctamente; verificar con `mvn -X` (modo debug) qué URL exacta está intentando contactar. |
