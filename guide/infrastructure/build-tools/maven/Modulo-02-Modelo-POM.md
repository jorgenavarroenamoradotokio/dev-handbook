---
id: "maven-02"
title: "Modelo POM"
technology: "maven"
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

# Bloque 2: El Archivo POM en Profundidad

## 1. 🎯 El Gran Cuadro

El `pom.xml` (**Project Object Model**) es el único archivo que Maven necesita leer para saber qué es tu proyecto, qué necesita y cómo construirlo. Todo lo demás —dependencias, plugins, perfiles, propiedades— vive ahí dentro, declarado, nunca en un script imperativo.

**¿Por qué importa tanto entenderlo bien?** Porque la mayoría de los problemas de producción en Maven ("funciona en mi máquina, falla en CI", "versión incorrecta de una librería en runtime", "conflictos de dependencias en proyectos multi-módulo") no son bugs de Maven — son POMs mal diseñados.

> 🧠 **Analogía:** El POM es la **receta de cocina**, no el plato. No contiene la comida (el código compilado), contiene la lista exacta de ingredientes (dependencias), las cantidades (versiones) y el orden de los pasos (ciclo de vida + plugins). Si la receta dice "harina" sin especificar cuánta, cada cocinero (cada módulo del proyecto) decidirá una cantidad distinta — y ahí empiezan los conflictos de versión.

---

## 2. 🧱 Arquitectura y Componentes

### Anatomía mínima de un POM

| Elemento | Función | Obligatorio |
|---|---|---|
| `modelVersion` | Versión del esquema XML del POM. Hoy siempre `4.0.0`. | Sí |
| `groupId` | Identificador de la organización, en notación de dominio inverso (`com.empresa.proyecto`). | Sí |
| `artifactId` | Nombre único del artefacto dentro del `groupId`. | Sí |
| `version` | Versión del propio proyecto (`1.0.0`, `1.0-SNAPSHOT`). | Sí |
| `packaging` | Formato de salida: `jar`, `war`, `pom`, `ear`... Por defecto `jar`. | No |
| `dependencies` | Librerías que el código necesita para compilar, testear o ejecutarse. | No, pero casi siempre presente |
| `parent` | POM padre del que se heredan configuraciones, propiedades y gestión de versiones. | No |
| `modules` | Lista de submódulos en un proyecto multi-módulo. | No |
| `properties` | Variables reutilizables, referenciables con `${nombre}`. | No |
| `build > plugins` | Configuración de los plugins que ejecutan la lógica de construcción. | No |

> 🚨 **Distinción crítica que el original no aclaraba bien:** `groupId:artifactId:version` (las "coordenadas GAV") identifican de forma **única e inequívoca** un artefacto en cualquier repositorio Maven del mundo. Si dos equipos publican el mismo `groupId:artifactId` con distinta versión, no hay conflicto — son artefactos distintos por definición. El conflicto real aparece cuando dos *dependencias transitivas* exigen versiones diferentes del *mismo* GA. Eso se resuelve con `dependencyManagement` (lo vemos abajo) o con `<exclusions>`.

### `parent` POM vs BOM: la confusión que casi todo el mundo tiene

Esta es la distinción conceptual que el documento original omitía y que cualquier arquitecto debe tener clarísima:

| | **Parent POM** | **BOM (Bill of Materials)** |
|---|---|---|
| **Qué es** | Un POM completo del que se **hereda todo**: plugins, propiedades, perfiles, `dependencyManagement`. | Un POM especial (`packaging=pom`) que **solo** declara versiones en `dependencyManagement`. No aporta plugins ni herencia de configuración. |
| **Relación** | `<parent>` — solo puedes tener **un único padre**. | `<dependencyManagement><dependency><scope>import</scope></dependency>` — puedes **importar varios BOMs**. |
| **Caso de uso típico** | Estandarizar el `build` de todos los proyectos de tu empresa (mismo compilador, mismos plugins de calidad). | Fijar de forma centralizada las versiones de un ecosistema de librerías (todas las de Spring Boot, todas las de un módulo Jackson). |
| **Ejemplo real** | Un `company-parent-pom` interno con versión fija de `maven-compiler-plugin`, `checkstyle`, etc. | `spring-boot-dependencies`, `aws-java-sdk-bom`. |

> 🧠 **Analogía:** El **parent POM** es como heredar el ADN completo de un progenitor — apariencia, comportamiento, todo. El **BOM** es como una **lista de precios actualizada de un proveedor**: te dice "estas son las versiones recomendadas que funcionan bien juntas", pero no te obliga a comprar nada ni te impone cómo cocinas. Puedes usar varias listas de precios de proveedores distintos a la vez; solo puedes tener un padre.

### `dependencyManagement`: gobierna versiones sin forzar inclusión

```xml
<dependencyManagement>
    <dependencies>
        <!-- Importación de BOM: fija versiones de TODO el ecosistema Spring Boot -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-dependencies</artifactId>
            <version>3.3.5</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>

        <!-- Fijación de versión para una librería puntual,
             compartida por todos los módulos del proyecto -->
        <dependency>
            <groupId>org.apache.commons</groupId>
            <artifactId>commons-lang3</artifactId>
            <version>3.17.0</version>
        </dependency>
    </dependencies>
</dependencyManagement>
```

**Lo que hace exactamente, sin ambigüedad:**
1. **No añade ninguna dependencia al classpath.** Declarar algo aquí no lo incluye en tu proyecto — solo registra "si alguien pide esta librería, esta es la versión que se usará".
2. **Se propaga a módulos hijos** en proyectos multi-módulo: el padre centraliza, los hijos solo declaran `groupId` + `artifactId` (sin `version`) en su `<dependencies>` y heredan la versión correcta.
3. **Resuelve conflictos de dependencias transitivas**: si `libreria-A` exige `commons-lang3:3.10` y `libreria-B` exige `3.15`, lo que declares en `dependencyManagement` gana, sin importar la "regla del más cercano" por defecto de Maven.

> ❌ **MAL** — versión repetida en cada módulo, fuente garantizada de inconsistencias:
> ```xml
> <!-- módulo-a/pom.xml -->
> <dependency>
>   <groupId>org.apache.commons</groupId>
>   <artifactId>commons-lang3</artifactId>
>   <version>3.12.0</version>
> </dependency>
>
> <!-- módulo-b/pom.xml -->
> <dependency>
>   <groupId>org.apache.commons</groupId>
>   <artifactId>commons-lang3</artifactId>
>   <version>3.15.0</version> <!-- distinta sin querer -->
> </dependency>
> ```

> ✅ **BIEN** — versión centralizada en el padre, módulos sin riesgo de desincronía:
> ```xml
> <!-- pom.xml padre -->
> <dependencyManagement>
>   <dependencies>
>     <dependency>
>       <groupId>org.apache.commons</groupId>
>       <artifactId>commons-lang3</artifactId>
>       <version>3.17.0</version>
>     </dependency>
>   </dependencies>
> </dependencyManagement>
>
> <!-- módulo-a/pom.xml y módulo-b/pom.xml -->
> <dependency>
>   <groupId>org.apache.commons</groupId>
>   <artifactId>commons-lang3</artifactId>
>   <!-- sin version: hereda 3.17.0 automáticamente -->
> </dependency>
> ```

### Propiedades del POM

| Tipo | Prefijo | Ejemplo |
|---|---|---|
| Variables de entorno del SO | `env.` | `${env.HOME}` |
| Variables estándar del propio POM | `project.` | `${project.version}`, `${project.artifactId}` |
| Variables de configuración de Maven | `settings.` | `${settings.localRepository}` |
| Propiedades personalizadas | (ninguno) | `${java.version}` definida en `<properties>` |

```xml
<properties>
    <java.version>21</java.version>
    <maven.compiler.source>${java.version}</maven.compiler.source>
    <maven.compiler.target>${java.version}</maven.compiler.target>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
</properties>
```

> 💡 **Buena práctica de producción:** define `<maven.compiler.release>` en lugar de `source`/`target` por separado cuando uses Java 9+. Una sola propiedad, sin posibilidad de que `source` y `target` queden desincronizados:
> ```xml
> <properties>
>     <maven.compiler.release>21</maven.compiler.release>
> </properties>
> ```

---

## 3. 🛠️ Implementación Paso a Paso (Hands-On)

POM de producción completo, comentado, con versiones vigentes (verificadas a fecha de esta guía):

```xml
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <groupId>com.example</groupId>
    <artifactId>advanced-project</artifactId>
    <version>1.0.0</version>
    <packaging>jar</packaging>

    <!-- 1. Propiedades centralizadas: una sola fuente de verdad para versiones clave -->
    <properties>
        <maven.compiler.release>21</maven.compiler.release>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
        <project.reporting.outputEncoding>UTF-8</project.reporting.outputEncoding>
        <spring-boot.version>3.3.5</spring-boot.version>
    </properties>

    <!-- 2. dependencyManagement: gobierna versiones, no las incluye -->
    <dependencyManagement>
        <dependencies>
            <!-- Importación de BOM de Spring Boot: fija versiones de TODO su ecosistema -->
            <dependency>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-dependencies</artifactId>
                <version>${spring-boot.version}</version>
                <type>pom</type>
                <scope>import</scope>
            </dependency>
        </dependencies>
    </dependencyManagement>

    <!-- 3. Dependencias reales del proyecto -->
    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter</artifactId>
            <!-- Sin <version>: la resuelve el BOM importado arriba -->
        </dependency>

        <dependency>
            <groupId>org.junit.jupiter</groupId>
            <artifactId>junit-jupiter</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>

    <!-- 4. Perfiles: cambian propiedades según el entorno de ejecución -->
    <profiles>
        <profile>
            <id>development</id>
            <activation>
                <activeByDefault>true</activeByDefault>
            </activation>
            <properties>
                <db.url>jdbc:h2:mem:dev</db.url>
            </properties>
        </profile>
        <profile>
            <id>production</id>
            <properties>
                <db.url>jdbc:postgresql://prod-db-server:5432/prod</db.url>
            </properties>
        </profile>
    </profiles>

    <!-- 5. Plugins: SIEMPRE con versión explícita (ver nota de Enforcer abajo) -->
    <build>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-compiler-plugin</artifactId>
                <version>3.15.0</version>
            </plugin>

            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-enforcer-plugin</artifactId>
                <version>3.6.3</version>
                <executions>
                    <execution>
                        <id>enforce-rules</id>
                        <goals>
                            <goal>enforce</goal>
                        </goals>
                        <configuration>
                            <rules>
                                <!-- Bloquea SNAPSHOTs en builds de release: evita
                                     que un artefacto inestable llegue a producción -->
                                <requireReleaseDeps>
                                    <onlyWhenRelease>true</onlyWhenRelease>
                                </requireReleaseDeps>
                                <requireMavenVersion>
                                    <version>3.9.0</version>
                                </requireMavenVersion>
                                <requireJavaVersion>
                                    <version>21</version>
                                </requireJavaVersion>
                            </rules>
                            <fail>true</fail>
                        </configuration>
                    </execution>
                </executions>
            </plugin>
        </plugins>
    </build>
</project>
```

> 🚨 **`maven-enforcer-plugin` no estaba en el documento original y es estándar en cualquier organización seria.** Su función es hacer fallar el `build` ANTES de que un problema llegue a producción: versión de Java incorrecta, dependencias `SNAPSHOT` coladas en un release, versiones de plugin sin fijar. Es la diferencia entre detectar un problema en 30 segundos en tu máquina y detectarlo 3 horas después en un pipeline de CI compartido por todo el equipo.

---

## 4. 🚨 Errores Comunes y Buenas Prácticas

| Problema en producción | Causa raíz | Solución |
|---|---|---|
| Dos módulos del mismo proyecto compilan con versiones distintas de una librería compartida. | No se usó `dependencyManagement`; cada módulo fijó su propia versión. | Centralizar TODAS las versiones compartidas en el `dependencyManagement` del POM padre. |
| `mvn clean install` funciona en local pero falla en el pipeline de CI con un error de versión de plugin distinto. | El plugin no tiene `<version>` fijada — Maven resuelve "la más reciente disponible en ese momento", que cambia con el tiempo. | Fijar SIEMPRE versión explícita en cada plugin. Añadir `maven-enforcer-plugin` con `requirePluginVersions` para que el build falle si alguien olvida una versión. |
| Un `SNAPSHOT` de una dependencia interna acaba en un artefacto de producción. | No hay control sobre qué tipo de dependencias se permiten en un build de `release`. | Regla `requireReleaseDeps` del Enforcer, activa solo cuando el build es de release. |
| El BOM importado no parece aplicar la versión esperada a una dependencia. | Se declaró la dependencia con `<version>` explícita en el módulo, lo cual **siempre gana** sobre lo heredado del `dependencyManagement`/BOM. | Eliminar la versión explícita del módulo si quieres que la gobierne el BOM/padre — la ausencia de `<version>` es la señal de "hereda de arriba". |

---
