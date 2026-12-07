---
id: "maven-07"
title: "Perfiles"
technology: "maven"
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

# Bloque 7: Perfiles

## 1. 🎯 El Gran Cuadro

Un perfil (`<profile>`) es un **bloque de configuración condicional** dentro de Maven: un conjunto de propiedades, dependencias, plugins o repositorios que solo se activan si se cumple cierta condición (un flag manual, una propiedad de sistema, el sistema operativo, la presencia de un archivo...).

**Por qué existen:** sin perfiles, cualquier diferencia entre entornos (dev, test, producción) te obligaría a mantener varios `pom.xml` distintos, o a editar el mismo archivo cada vez que cambias de contexto — ambas opciones son frágiles y propensas a errores humanos.

> 🧠 **Analogía:** Un perfil es como un **interruptor de modo en una cámara de fotos**. La cámara (el POM base) es la misma, pero seleccionar "modo retrato" o "modo paisaje" (el perfil activo) cambia automáticamente apertura, ISO y velocidad de obturación (propiedades, dependencias, configuraciones) sin que tengas que ajustar cada parámetro manualmente cada vez.

---

## 2. 🧱 Arquitectura y Componentes

### Dos ubicaciones posibles, con alcance muy distinto

| | Perfil en `pom.xml` | Perfil en `settings.xml` |
|---|---|---|
| **Alcance** | Específico de ESTE proyecto. Se versiona en Git, lo ve todo el equipo. | Específico de ESTA máquina/usuario. No se versiona, no lo ve nadie más. |
| **Caso de uso típico** | Cambiar dependencias o plugins según el entorno de build (`dev` vs `prod`). | Credenciales personales, rutas locales, configuración de proxy de un desarrollador concreto. |
| **¿Debería contener secretos?** | **Nunca** — se sube a Git. | Es el lugar correcto, combinado con cifrado nativo (ver Bloque 6). |

> 🚨 **Error conceptual frecuente que el original no aclaraba:** mezclar ambos alcances es una fuente típica de bugs de "funciona en mi máquina". Si un perfil que debería ser **del proyecto** (p. ej., qué base de datos usar en `test`) se define solo en el `settings.xml` personal de un desarrollador, **nadie más en el equipo lo tendrá**, y el build fallará de forma inconsistente entre máquinas. Regla simple: si afecta a cómo se construye el proyecto, va en `pom.xml`; si afecta solo a credenciales o configuración personal de la máquina, va en `settings.xml`.

### Mecanismos de activación

| Mecanismo | Ejemplo | Activación |
|---|---|---|
| Manual, por línea de comandos | `<id>prod</id>` | `mvn install -Pprod` |
| Propiedad de sistema | `<activation><property><name>env</name><value>test</value></property></activation>` | `mvn install -Denv=test` |
| Activo por defecto | `<activation><activeByDefault>true</activeByDefault></activation>` | Se activa solo si **ningún otro perfil** se activa explícitamente. |
| Presencia de un archivo | `<activation><file><exists>src/main/resources/prod.yml</exists></file></activation>` | Automático, sin flags — útil para detectar configuraciones de entorno ya presentes. |
| Sistema operativo | `<activation><os><family>windows</family></os></activation>` | Automático, según el SO donde corre el build. |

> ⚠️ **Trampa común con `activeByDefault`:** este perfil **deja de activarse en cuanto activas cualquier otro perfil manualmente**, incluso si no tienen relación entre sí. Si tu perfil `development` tiene `activeByDefault=true` y alguien ejecuta `mvn install -PotroPerfilCualquiera`, `development` se desactiva silenciosamente — no es aditivo, es excluyente por defecto salvo que se diseñe explícitamente para coexistir.

---

## 3. 🛠️ Implementación Paso a Paso (Hands-On)

### Perfiles por entorno en el POM (caso de uso más común)

```xml
<profiles>
    <profile>
        <id>development</id>
        <activation>
            <activeByDefault>true</activeByDefault>
        </activation>
        <properties>
            <db.url>jdbc:h2:mem:dev</db.url>
            <logging.level>DEBUG</logging.level>
        </properties>
    </profile>

    <profile>
        <id>production</id>
        <properties>
            <db.url>jdbc:postgresql://prod-db-server:5432/prod</db.url>
            <logging.level>WARN</logging.level>
        </properties>
        <build>
            <plugins>
                <!-- Plugins de calidad/seguridad que solo quieres
                     ejecutar (y que ralenticen el build) en release real -->
                <plugin>
                    <groupId>org.apache.maven.plugins</groupId>
                    <artifactId>maven-enforcer-plugin</artifactId>
                    <version>3.6.3</version>
                    <executions>
                        <execution>
                            <goals>
                                <goal>enforce</goal>
                            </goals>
                            <configuration>
                                <rules>
                                    <requireReleaseDeps/>
                                </rules>
                            </configuration>
                        </execution>
                    </executions>
                </plugin>
            </plugins>
        </build>
    </profile>
</profiles>
```

```bash
# Build normal de desarrollo (activeByDefault se aplica solo)
mvn clean install

# Build de producción explícito
mvn clean install -Pproduction
```

### Perfiles a nivel de `settings.xml` (credenciales y configuración local)

```xml
<!-- ~/.m2/settings.xml -->
<settings>
    <profiles>
        <profile>
            <id>nexus-empresa</id>
            <repositories>
                <repository>
                    <id>empresa-releases</id>
                    <url>https://nexus.miempresa.com/repository/releases/</url>
                </repository>
            </repositories>
        </profile>
    </profiles>

    <activeProfiles>
        <activeProfile>nexus-empresa</activeProfile>
    </activeProfiles>
</settings>
```

> 💡 Nota la diferencia con el POM: en `settings.xml` puedes forzar la activación con `<activeProfiles>` directamente, sin depender de flags de línea de comandos — útil para que un perfil esté **siempre** activo para un desarrollador concreto, en todos sus proyectos.

### Combinar perfiles con ejecución condicional de plugins

```xml
<profile>
    <id>skip-tests-fast-build</id>
    <properties>
        <skipTests>true</skipTests>
    </properties>
</profile>
```

```bash
mvn install -Pskip-tests-fast-build
```

> 🚨 **Advertencia de buena práctica, no en el original:** un perfil que salta tests es razonable para iteración local rápida, pero **nunca debería poder activarse por accidente en un pipeline de CI/CD que construye un artefacto de release**. Si necesitas builds rápidos en CI para feedback temprano, sepáralos claramente en etapas distintas del pipeline (build rápido sin tests → build completo con tests → release), nunca dependas de que alguien "se olvide" de pasar el flag.

---

## 4. 🚨 Errores Comunes y Buenas Prácticas

| Problema en producción | Causa raíz | Solución |
|---|---|---|
| El perfil de desarrollo deja de aplicarse sin que nadie cambiara nada en el POM. | Alguien activó otro perfil con `-P` en el comando de build, lo que desactiva silenciosamente el `activeByDefault`. | Documentar explícitamente qué perfiles son mutuamente excluyentes; considerar nombrar los perfiles de forma que su propósito sea inequívoco en logs de CI. |
| Un desarrollador nuevo en el equipo no consigue compilar el proyecto: "falta una propiedad". | El perfil necesario está definido solo en el `settings.xml` personal de otro desarrollador, nunca se documentó ni se subió al repositorio. | Mover cualquier perfil que afecte al *build* del proyecto (no a credenciales personales) al `pom.xml`, versionado en Git. |
| Un build de "producción" se ejecutó accidentalmente con tests deshabilitados. | Un perfil de conveniencia (`skip-tests`) quedó disponible sin restricción en el mismo pipeline que genera artefactos de release. | Separar etapas de CI/CD claramente; no dejar perfiles de "atajo" accesibles en pipelines de release; usar `maven-enforcer-plugin` para bloquear builds con `skipTests=true` en la rama de producción si es necesario. |
| Dos perfiles definen la misma propiedad con valores distintos y ambos se activan a la vez. | Activación simultánea por distintos mecanismos (uno por `-P`, otro por `activeByDefault` que no se desactivó como se esperaba en alguna versión de Maven). | Evitar solapamiento de propiedades entre perfiles que puedan coexistir; si dos perfiles son mutuamente excluyentes por diseño, verificarlo explícitamente en el pipeline (`mvn help:active-profiles`). |

---
