---
id: "maven-05"
title: "Reactor"
technology: "maven"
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

# Bloque 5: Proyectos Multi-Módulo

## 1. 🎯 El Gran Cuadro

Un proyecto multi-módulo es una **estructura de un único repositorio (o monorepo) dividida en varios artefactos Maven independientes**, coordinados por un POM padre de tipo `pom` que no genera código por sí mismo, solo orquesta a sus hijos.

**Por qué importa en el mundo real:** a partir de cierto tamaño, un proyecto monolítico en un solo `pom.xml` se vuelve insostenible — compilar todo para cambiar una línea, tests que tardan 40 minutos, equipos que se pisan los cambios en el mismo módulo. Dividir en módulos permite compilar, testear y versionar partes del sistema de forma independiente, sin renunciar a la coordinación centralizada.

> 🧠 **Analogía:** Un proyecto multi-módulo es como una **editorial que publica una colección de libros**. La editorial (el POM padre, `packaging=pom`) no escribe ningún libro ella misma; define el formato común (tamaño de página, tipografía, normas de estilo = propiedades y `dependencyManagement` heredados), pero cada libro (módulo) tiene su propio autor, su propio contenido y se puede reimprimir o corregir de forma independiente sin reeditar toda la colección.

---

## 2. 🧱 Arquitectura y Componentes

### Anatomía de un proyecto multi-módulo

```
mi-proyecto/                  <- POM padre, packaging=pom
├── pom.xml
├── core/                     <- Módulo de lógica de negocio
│   └── pom.xml
├── api/                      <- Módulo de exposición REST (depende de core)
│   └── pom.xml
├── persistence/              <- Módulo de acceso a datos (depende de core)
│   └── pom.xml
└── app/                      <- Módulo ensamblador final (depende de api + persistence)
    └── pom.xml
```

```xml
<!-- mi-proyecto/pom.xml (padre) -->
<project>
    <modelVersion>4.0.0</modelVersion>
    <groupId>com.example</groupId>
    <artifactId>mi-proyecto</artifactId>
    <version>1.0.0</version>
    <packaging>pom</packaging> <!-- el padre NO produce un JAR -->

    <modules>
        <module>core</module>
        <module>persistence</module>
        <module>api</module>
        <module>app</module>
    </modules>
</project>
```

```xml
<!-- mi-proyecto/api/pom.xml (hijo) -->
<project>
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>com.example</groupId>
        <artifactId>mi-proyecto</artifactId>
        <version>1.0.0</version>
    </parent>

    <artifactId>api</artifactId>
    <packaging>jar</packaging>

    <dependencies>
        <dependency>
            <groupId>com.example</groupId>
            <artifactId>core</artifactId>
            <version>${project.version}</version>
        </dependency>
    </dependencies>
</project>
```

> 🚨 **Distinción que el documento original no marcaba con claridad:** `<modules>` (en el padre) y `<parent>` (en el hijo) son **relaciones distintas y no necesariamente acopladas**:
> - `<modules>` le dice a Maven **qué carpetas construir y en qué orden** cuando ejecutas el build desde la raíz (relación de *agregación* — el llamado **reactor**).
> - `<parent>` le dice a un módulo concreto **de quién hereda configuración** (relación de *herencia*).
>
> En el 90% de los proyectos coinciden (el padre que agrega también es el padre del que se hereda), pero **no es obligatorio**. Puedes tener un POM agregador que no sea el padre de herencia de sus módulos, y viceversa. Confundir agregación con herencia es la causa de bastantes POMs mal diseñados en proyectos grandes.

### El Reactor: cómo Maven decide el orden de construcción

Cuando ejecutas `mvn install` desde la raíz de un proyecto multi-módulo, Maven no construye los módulos en el orden en que aparecen en `<modules>`. Construye un **grafo de dependencias entre módulos** (el *reactor*) y determina el orden topológicamente correcto: si `api` depende de `core`, `core` se construye primero, sin que tengas que ordenarlo tú a mano en el XML.

```bash
# Ver el orden real que el reactor calculará, sin ejecutar nada
mvn validate -pl api -am
```

> 💡 El flag `-am` (*also make*) le dice a Maven: "construye también los módulos de los que `api` depende". El flag `-pl` (*project list*) limita la ejecución a módulos concretos — esencial en monorepos grandes donde reconstruir todo en cada cambio sería absurdamente lento.

---

## 3. 🛠️ Implementación Paso a Paso (Hands-On)

### Diseño: separación de responsabilidades por capa

Estructura recomendada para un servicio típico, con responsabilidad clara de cada módulo:

| Módulo | Responsabilidad | Depende de |
|---|---|---|
| `core` (o `domain`) | Lógica de negocio pura, entidades, sin frameworks. | Nada (o solo librerías de utilidad). |
| `persistence` | Implementación de acceso a datos (JPA, repositorios). | `core` |
| `api` | Controladores REST, DTOs, serialización. | `core` |
| `app` | Módulo ensamblador: arranca la aplicación, junta `api` + `persistence`. | `api`, `persistence` |

> ⚠️ **Regla de diseño que el original mencionaba en abstracto sin dar el criterio práctico:** si `core` empieza a depender de `persistence` o de `api`, tienes una **dependencia circular a nivel de arquitectura**, aunque Maven no te deje crear un ciclo real entre módulos (el reactor lo detectaría y fallaría). La señal de alarma es más sutil: significa que tu "núcleo de negocio" está acoplado a detalles de infraestructura, lo cual rompe el principio de que el dominio no debería saber cómo se persiste ni cómo se expone por HTTP.

### Construir solo un módulo y sus dependencias (sin reconstruir todo)

```bash
# Construye SOLO 'api' y los módulos de los que depende, sin tocar el resto
mvn install -pl api -am

# Construye 'api' y todos los módulos que DEPENDEN de 'api' (para validar impacto de un cambio)
mvn install -pl api -amd
```

> 🧠 **Analogía:** `-am` (*also make*) es "tráeme los ingredientes que necesito"; `-amd` (*also make dependents*) es "avísame a quién más le afecta si cambio esta receta". En un monorepo con 30 módulos, usar siempre `mvn install` sin filtros es como repintar la casa entera porque cambiaste el color de una puerta — funciona, pero es brutalmente ineficiente.

### Empaquetado y despliegue: las dos estrategias reales

```xml
<!-- Estrategia A: cada módulo se despliega como artefacto independiente -->
<!-- api/pom.xml -->
<packaging>jar</packaging>
<distributionManagement>
    <repository>
        <id>internal-releases</id>
        <url>https://nexus.miempresa.com/repository/releases/</url>
    </repository>
</distributionManagement>
```

```bash
mvn deploy -pl api    # solo despliega el módulo api, versionado de forma independiente
```

```xml
<!-- Estrategia B: ensamblado final único que empaqueta todo junto -->
<!-- app/pom.xml -->
<packaging>jar</packaging>
<dependencies>
    <dependency>
        <groupId>com.example</groupId>
        <artifactId>api</artifactId>
        <version>${project.version}</version>
    </dependency>
    <dependency>
        <groupId>com.example</groupId>
        <artifactId>persistence</artifactId>
        <version>${project.version}</version>
    </dependency>
</dependencies>
<!-- + maven-shade-plugin o spring-boot-maven-plugin para generar
     un único artefacto desplegable -->
```

| Estrategia | Cuándo usarla | Trade-off |
|---|---|---|
| **A — Módulos independientes** | Cuando otros equipos/proyectos consumen tus módulos como librerías (p. ej., `core` lo usa también otro microservicio). | Más flexible, pero requiere disciplina de versionado: si `core` rompe compatibilidad, todos sus consumidores se ven afectados. |
| **B — Ensamblado único** | Microservicio autocontenido que se despliega como una unidad (un solo JAR/contenedor). | Más simple operativamente, pero pierdes la capacidad de reutilizar módulos individuales fuera de este proyecto. |

### Versionado en proyectos multi-módulo

```xml
<!-- Todos los módulos hijos heredan automáticamente esta versión del padre -->
<parent>
    <groupId>com.example</groupId>
    <artifactId>mi-proyecto</artifactId>
    <version>1.4.0</version> <!-- cambia aquí, se propaga a todos -->
</parent>
```

Para actualizar la versión de TODOS los módulos a la vez sin editar cada `pom.xml` a mano:

```bash
mvn versions:set -DnewVersion=1.5.0
# Confirmada la actualización correcta:
mvn versions:commit
# Si algo salió mal, revertir:
mvn versions:revert
```

---

## 4. 🚨 Errores Comunes y Buenas Prácticas

| Problema en producción | Causa raíz | Solución |
|---|---|---|
| Cambiar una línea en un módulo dispara la reconstrucción de los 30 módulos del monorepo en CI, builds de 25+ minutos. | El pipeline de CI ejecuta `mvn install` desde la raíz sin filtros, ignorando el reactor de dependencias real. | Usar `-pl <módulo> -amd` para construir solo lo afectado; integrar detección de cambios (p. ej., comparando contra la rama base) para decidir qué módulos tocar. |
| El módulo `core` termina con un `import` de una clase de `persistence`, generando una dependencia circular conceptual. | Falta de disciplina arquitectónica: nadie revisó que la dirección de dependencias respetara la separación de capas. | Reforzar la regla con `maven-enforcer-plugin` y la regla `bannedDependencies`, o con herramientas de análisis de arquitectura como ArchUnit en los tests. |
| Dos módulos hermanos (`api` y `persistence`) declaran versiones distintas de la misma librería transitiva. | No existe `dependencyManagement` centralizado en el POM padre — cada módulo gestiona sus versiones por su cuenta. | Centralizar TODAS las versiones compartidas en `dependencyManagement` del padre (ver Bloque 2). |
| Tras un `mvn versions:set`, algunos módulos quedan con la versión antigua y otros con la nueva. | Edición manual parcial de versiones, o un módulo no estaba listado correctamente en `<modules>` del padre y quedó huérfano del proceso. | Usar siempre `versions-maven-plugin` para cambios de versión masivos, nunca editar a mano módulo por módulo; verificar con `mvn versions:commit` que el cambio se aplicó en TODOS los POMs antes de hacer commit en Git. |

---
