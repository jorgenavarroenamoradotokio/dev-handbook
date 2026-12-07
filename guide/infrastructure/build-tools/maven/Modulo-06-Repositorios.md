---
id: "maven-06"
title: "Repositorios"
technology: "maven"
category: "infrastructure"
type: "module"
module: 6
versions: []
content: "in_progress"
technical_review: "pending"
validation: "pending"
freshness: "unknown"
---

[Índice de la serie](README.md)

# Bloque 6: Gestión de Repositorios

## 1. 🎯 El Gran Cuadro

Un repositorio Maven es un **almacén de artefactos** (JAR, WAR, POM, y sus metadatos) organizado según las coordenadas `groupId:artifactId:version`. Maven nunca "busca" una librería de forma ambigua: siempre resuelve una ruta exacta y predecible dentro de un repositorio, basada en esas coordenadas.

**Por qué importa a nivel de arquitectura:** la elección de qué repositorios usa tu organización —y en qué orden los consulta— determina la velocidad de tus builds, tu exposición a riesgos de cadena de suministro de software (*supply chain attacks*) y tu capacidad de operar sin depender de internet.

> 🧠 **Analogía:** Piensa en los repositorios como una jerarquía de **bibliotecas**. Tu repositorio **local** es la estantería de tu propia mesa de estudio — lo que ya tienes a mano, sin desplazarte. El repositorio **central** es la biblioteca pública nacional — inmensa, abierta a cualquiera, pero no la controlas tú. El repositorio **privado de empresa** es la biblioteca interna de tu compañía: tiene copias de la biblioteca pública (cacheadas, para no depender de internet) y además libros que solo existen ahí dentro (vuestras propias librerías internas).

---

## 2. 🧱 Arquitectura y Componentes

### Los cuatro niveles, y el orden real en que Maven los consulta

| Tipo | Ubicación | Quién lo gestiona | Maven lo consulta... |
|---|---|---|---|
| **Local** | `~/.m2/repository` (Unix/macOS) o `C:\Users\<usuario>\.m2\repository` (Windows) | Automáticamente, por Maven, en cada máquina. | **Primero, siempre.** Si el artefacto exacto ya está aquí, no se descarga nada. |
| **Remoto / Central** | `repo.maven.apache.org` (Maven Central). | La comunidad Apache / Sonatype. | Si no está en local, y no hay un repositorio privado configurado que lo intercepte. |
| **Privado de empresa** | Nexus, Artifactory, GitHub Packages — alojado por tu organización. | Tu equipo de plataforma/DevOps. | Depende de cómo se configure: como repositorio adicional, o como **mirror** que sustituye por completo el acceso directo a Central. |

> 🚨 **Matiz que el documento original no explicaba y es operativamente importante:** un repositorio privado puede configurarse de dos formas muy distintas, con implicaciones de seguridad opuestas:
> - **Como repositorio adicional** (`<repositories>`): Maven consulta primero el privado, y si no encuentra el artefacto, **va directamente a Internet** (Maven Central) sin pasar por tu empresa.
> - **Como mirror** (`<mirrors>` en `settings.xml`): Maven **nunca contacta directamente con Internet**; todo pasa por el repositorio interno, que a su vez actúa de *proxy* cacheado hacia Central.
>
> La segunda opción es la práctica estándar en cualquier empresa con políticas de seguridad serias: te permite **auditar y bloquear** artefactos antes de que lleguen a un desarrollador, y evita que un build dependa de que Maven Central esté disponible en ese instante.

### Repositorio local: más que una simple caché

```
~/.m2/repository/
└── org/
    └── apache/
        └── commons/
            └── commons-lang3/
                ├── 3.17.0/
                │   ├── commons-lang3-3.17.0.jar
                │   ├── commons-lang3-3.17.0.pom
                │   └── _remote.repositories
```

La ruta se construye determinísticamente desde las coordenadas GAV: `groupId` con los puntos convertidos en `/`, luego `artifactId`, luego `version`. Esto es lo que permite que `mvn install` simplemente copie el artefacto a la ruta calculada, sin necesidad de ningún índice adicional.

---

## 3. 🛠️ Implementación Paso a Paso (Hands-On)

### Configurar un repositorio privado como mirror (recomendado en empresa)

```xml
<!-- ~/.m2/settings.xml -->
<settings xmlns="http://maven.apache.org/SETTINGS/1.0.0"
          xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
          xsi:schemaLocation="http://maven.apache.org/SETTINGS/1.0.0
                              http://maven.apache.org/xsd/settings-1.0.xsd">
    <mirrors>
        <mirror>
            <id>empresa-mirror</id>
            <!-- mirrorOf=* intercepta TODAS las peticiones, incluso a Central -->
            <mirrorOf>*</mirrorOf>
            <url>https://nexus.miempresa.com/repository/maven-public/</url>
        </mirror>
    </mirrors>

    <servers>
        <server>
            <id>empresa-mirror</id>
            <username>${env.NEXUS_USER}</username>
            <password>${env.NEXUS_PASSWORD}</password>
        </server>
    </servers>
</settings>
```

> 🚨 **Corrección de seguridad respecto al documento original:** el original mostraba credenciales en texto plano (`<password>prod-password</password>`) directamente en el XML. **Esto es una mala práctica grave** que nunca debería aparecer ni en un ejemplo educativo, porque normaliza un patrón peligroso. En su lugar:
> - Usa **variables de entorno** (`${env.NEXUS_PASSWORD}`), inyectadas por el sistema de CI/CD (GitHub Actions Secrets, Vault, etc.), nunca commiteadas en el repositorio Git.
> - Para credenciales gestionadas localmente, Maven ofrece **cifrado nativo** vía `settings-security.xml`:
> ```bash
> # Genera una contraseña maestra cifrada (una sola vez, por desarrollador)
> mvn --encrypt-master-password
> # Cifra la contraseña real de un servidor usando esa clave maestra
> mvn --encrypt-password
> ```
> El resultado se referencia en `settings.xml` como `{COQLCE6DU6GtcS5P=}`, nunca como texto plano.

### Configurar un repositorio privado como repositorio adicional (no mirror)

Útil cuando solo necesitas exponer artefactos internos sin interceptar el tráfico hacia Central:

```xml
<!-- pom.xml -->
<repositories>
    <repository>
        <id>empresa-releases</id>
        <url>https://nexus.miempresa.com/repository/releases/</url>
        <releases>
            <enabled>true</enabled>
        </releases>
        <snapshots>
            <enabled>false</enabled> <!-- evita resolver SNAPSHOTs en builds de release -->
        </snapshots>
    </repository>
</repositories>
```

### Publicar (`deploy`) en un repositorio privado

```xml
<!-- pom.xml -->
<distributionManagement>
    <repository>
        <id>empresa-releases</id>
        <url>https://nexus.miempresa.com/repository/releases/</url>
    </repository>
    <snapshotRepository>
        <id>empresa-snapshots</id>
        <url>https://nexus.miempresa.com/repository/snapshots/</url>
    </snapshotRepository>
</distributionManagement>
```

```bash
mvn deploy
```

> 💡 **Nota práctica:** el `id` usado en `<distributionManagement>` debe coincidir exactamente con el `id` de un `<server>` en `settings.xml` para que Maven sepa qué credenciales usar al publicar. Es una fuente común de error: si los IDs no coinciden, Maven intentará publicar sin autenticación y fallará con un 401.

---

## 4. 🚨 Errores Comunes y Buenas Prácticas

| Problema en producción | Causa raíz | Solución |
|---|---|---|
| El build falla en CI con "Could not resolve dependencies" pese a que el artefacto existe en Maven Central. | El repositorio interno está configurado como `mirrorOf=*` pero no tiene configurado un proxy/cache hacia Central, o ese proxy está caído. | Verificar la configuración del *proxy repository* en Nexus/Artifactory; tener un plan de contingencia (mirror secundario) documentado. |
| Credenciales de un repositorio privado expuestas en un repositorio Git público por error. | Contraseña en texto plano directamente en `pom.xml` o `settings.xml` versionado. | Nunca commitear `settings.xml` con credenciales reales; usar variables de entorno o el cifrado nativo de Maven (`settings-security.xml`); rotar la credencial expuesta inmediatamente. |
| Un build de "release" termina usando, sin que nadie se diera cuenta, una dependencia `SNAPSHOT` inestable. | El repositorio de snapshots está habilitado (`<snapshots><enabled>true</enabled></snapshots>`) en un contexto donde no debería estarlo. | Deshabilitar snapshots en los repositorios usados para builds de release; combinar con `maven-enforcer-plugin` y la regla `requireReleaseDeps` (ver Bloque 2). |
| `mvn deploy` falla con error 401 aunque las credenciales en `settings.xml` son correctas. | El `id` del `<server>` en `settings.xml` no coincide exactamente (mayúsculas, guiones) con el `id` declarado en `<distributionManagement>` del POM. | Verificar que ambos IDs sean idénticos carácter por carácter. |

---
