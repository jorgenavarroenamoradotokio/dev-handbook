---
id: "maven-03"
title: "Dependencias"
technology: "maven"
category: "infrastructure"
type: "module"
module: 3
versions: []
content: "in_progress"
technical_review: "pending"
validation: "pending"
freshness: "unknown"
---

[Índice de la serie](README.md)

# Bloque 3: Gestión de Dependencias

## 1. 🎯 El Gran Cuadro

Una dependencia es cualquier librería externa que tu código necesita para compilar, testear o ejecutarse. El problema real no es declararlas — eso es trivial. El problema es que **cada dependencia trae sus propias dependencias** (las *transitivas*), y cuando dos de ellas exigen versiones distintas de una misma librería, tienes un conflicto que puede romper tu aplicación en tiempo de ejecución sin que el compilador se queje.

**Por qué es crítico en producción:** un conflicto de versiones mal resuelto no siempre falla al compilar. A menudo falla con un `NoSuchMethodError` o `ClassNotFoundException` en tiempo de ejecución, en producción, porque Maven eligió silenciosamente una versión incompatible con lo que tu código espera.

> 🧠 **Analogía:** Gestionar dependencias transitivas es como **organizar una cena con invitados que tienen alergias cruzadas**. Invitas a A (necesita gambas) y a B (necesita maní), pero A es alérgico al maní y B es alérgico al marisco. Si no decides explícitamente el menú (las versiones), cada invitado intentará imponer el suyo y alguien se va a la urgencia (tu aplicación a producción con un `ClassNotFoundException`).

---

## 2. 🧱 Arquitectura y Componentes

### El `scope`: cuándo y dónde vive cada dependencia

El `scope` no es metadata decorativa — determina en qué fases del ciclo de vida una dependencia está disponible, y si viaja o no en el artefacto final.

| Scope | Disponible en compilación | Disponible en test | Disponible en runtime | ¿Va en el JAR/WAR final? | Caso de uso típico |
|---|---|---|---|---|---|
| `compile` (default) | ✅ | ✅ | ✅ | ✅ | Librerías que tu código usa siempre: Jackson, Apache Commons. |
| `provided` | ✅ | ✅ | ❌ (la aporta el entorno) | ❌ | Servlet API en una app desplegada en Tomcat — el contenedor ya la trae. |
| `runtime` | ❌ | ✅ | ✅ | ✅ | Driver JDBC: tu código compila contra una interfaz (`java.sql.Driver`), no contra la implementación concreta. |
| `test` | ❌ | ✅ | ❌ | ❌ | JUnit, Mockito. |
| `system` | ✅ | ✅ | ❌ | ❌ | JARs locales fuera de cualquier repositorio (uso desaconsejado: rompe la reproducibilidad). |
| `import` | — | — | — | — | Solo válido dentro de `dependencyManagement`, para importar BOMs. |

> 🚨 **Error de producción muy común:** declarar el driver de base de datos (p. ej. `postgresql`) con scope `compile` cuando debería ser `runtime`. Consecuencia práctica: ningún error visible, pero estás permitiendo que el código de la aplicación importe directamente clases del driver concreto en lugar de programar contra la interfaz JDBC estándar — acoplamiento que dificulta cambiar de base de datos el día de mañana.

### Dependencias transitivas: cómo Maven decide qué versión "gana"

Cuando dos rutas de dependencias transitivas chocan en la misma librería con distinta versión, Maven aplica la **regla de la ruta más cercana** (*nearest definition wins*): gana la versión declarada al nivel de profundidad más bajo en el árbol de dependencias. Si hay igualdad de profundidad, gana la que aparece primero declarada en el POM.

> ⚠️ **Esto NO es lo mismo que "la versión más reciente gana".** Es una trampa frecuente: Maven no es Gradle por defecto en este punto — no resuelve por "mayor versión semántica", resuelve por cercanía en el árbol. Si necesitas control explícito, no confíes en esta regla implícita: usa `dependencyManagement` para fijar la versión que realmente quieres.

### Dependencias opcionales

```xml
<dependency>
    <groupId>com.example</groupId>
    <artifactId>some-library</artifactId>
    <version>1.0.0</version>
    <optional>true</optional>
</dependency>
```

`optional=true` significa: "esta dependencia es necesaria para *algunas* funcionalidades de mi librería, pero no la propago automáticamente a quien me consuma a mí". Si publicas una librería interna y la usa otro equipo, ellos tendrán que declarar explícitamente esta dependencia opcional si necesitan esa funcionalidad concreta.

### Exclusiones: cortando dependencias transitivas no deseadas

```xml
<dependency>
    <groupId>com.example</groupId>
    <artifactId>parent-library</artifactId>
    <version>2.0.0</version>
    <exclusions>
        <exclusion>
            <groupId>com.unwanted</groupId>
            <artifactId>unwanted-library</artifactId>
        </exclusion>
    </exclusions>
</dependency>
```

Casos de uso reales para excluir:
- Una librería transitiva tiene una **vulnerabilidad de seguridad conocida** (CVE) y quieres forzar otra versión o eliminarla.
- Conflicto de logging: `commons-logging` vs `slf4j` es el ejemplo clásico — casi todo proyecto Spring termina excluyendo `commons-logging` de alguna dependencia transitiva.
- Reducir el tamaño del artefacto final eliminando transitivas que nunca se usan.

---

## 3. 🛠️ Implementación Paso a Paso (Hands-On)

### Visualizar el árbol de dependencias

```bash
mvn dependency:tree
```

Salida típica (interpretación línea por línea):

```
[INFO] com.example:advanced-project:jar:1.0.0
[INFO] +- org.springframework.boot:spring-boot-starter:jar:3.3.5:compile
[INFO] |  +- org.springframework.boot:spring-boot:jar:3.3.5:compile
[INFO] |  \- org.slf4j:slf4j-api:jar:2.0.16:compile
[INFO] \- org.apache.commons:commons-lang3:jar:3.17.0:compile
```

- El símbolo `+-` indica una dependencia directa o transitiva en una rama.
- La indentación (`|  +-`) indica profundidad: cuanto más anidado, más "lejana" es la dependencia transitiva.
- Si ves la **misma librería dos veces con versiones distintas** en la salida, ahí tienes tu conflicto — Maven habrá elegido una por la regla de cercanía, pero conviene fijarla explícitamente con `dependencyManagement` en lugar de confiar en la resolución implícita.

Para detectar conflictos de forma más dirigida, filtra por el artefacto sospechoso:

```bash
mvn dependency:tree -Dincludes=com.fasterxml.jackson.core:jackson-databind
```

### Detectar dependencias mal declaradas

```bash
mvn dependency:analyze
```

Esto reporta dos categorías de problemas, ambos relevantes para mantener un POM limpio:

```
[WARNING] Used undeclared dependencies found:
[WARNING]    com.google.guava:guava:jar:33.0.0:compile
[WARNING] Unused declared dependencies found:
[WARNING]    org.apache.commons:commons-io:jar:2.16.1:compile
```

- **"Used undeclared"**: tu código usa una clase de esa librería, pero no la declaraste directamente — la estás obteniendo "gratis" como transitiva de otra dependencia. **Riesgo real:** si esa dependencia padre cambia de versión y deja de traer esa transitiva, tu build se rompe sin aviso previo. Decláralo explícitamente.
- **"Unused declared"**: la declaraste pero no la usas. Elimínala — reduce superficie de ataque de seguridad y tiempo de build.

> 💡 **Para resolución completa de versiones, no solo análisis de uso:**
> ```bash
> mvn dependency:analyze-dep-mgt
> ```
> Detecta discrepancias entre lo que declaras en `dependencyManagement` y las versiones realmente resueltas — útil para verificar que tu centralización de versiones está funcionando como crees.

### Versionado semántico (SemVer) aplicado a tu estrategia de dependencias

Formato `MAJOR.MINOR.PATCH`:

| Cambio | Significado | Riesgo al actualizar |
|---|---|---|
| `PATCH` (1.2.**3** → 1.2.**4**) | Corrección de bugs, sin cambios de API. | Bajo — actualización segura casi siempre. |
| `MINOR` (1.**2**.3 → 1.**3**.0) | Funcionalidad nueva, compatible hacia atrás. | Bajo-medio — revisar changelog por deprecaciones. |
| `MAJOR` (**1**.2.3 → **2**.0.0) | Cambios incompatibles en la API pública. | Alto — requiere revisión de código, no solo cambiar el número. |

> 🚨 **Práctica de producción que el documento original no mencionaba:** evita rangos de versión abiertos (`[1.0,)`, `LATEST`, `RELEASE`) en proyectos de producción. Son **enemigos directos de la reproducibilidad de builds**: el mismo `pom.xml`, ejecutado en dos fechas distintas, puede resolver dos versiones distintas de la misma dependencia sin que cambies una sola línea. Para builds reproducibles, fija siempre versiones exactas y delega la *actualización controlada* al `versions-maven-plugin`:

```bash
# Detecta qué dependencias tienen versión más reciente disponible, SIN tocar nada
mvn versions:display-dependency-updates

# Solo entonces, decide manualmente o vía pipeline automatizado, actualizar
mvn versions:use-latest-releases
```

---

## 4. 🚨 Errores Comunes y Buenas Prácticas

| Síntoma | Causa raíz | Solución |
|---|---|---|
| `NoSuchMethodError` en producción, el código compiló sin problema. | Conflicto de versión transitiva resuelto silenciosamente por la regla de "ruta más cercana"; la versión elegida no tiene el método que tu código espera. | Ejecutar `mvn dependency:tree` para localizar el conflicto y fijar la versión correcta en `dependencyManagement`. |
| El build de hoy usa una versión distinta de una librería que el build de la semana pasada, sin cambios en el código. | Uso de rangos de versión abiertos (`LATEST`, `RELEASE`, `[1.0,)`). | Fijar siempre versiones exactas. Usar `versions-maven-plugin` para actualizaciones deliberadas y auditables. |
| Conflictos de logging (`commons-logging` vs `slf4j`, mensajes duplicados o `ClassCastException` en frameworks de logging). | Una dependencia transitiva arrastra una implementación de logging distinta a la que usa el resto del proyecto. | Excluir la transitiva conflictiva con `<exclusions>` y declarar explícitamente la implementación de logging deseada. |
| Vulnerabilidad de seguridad reportada en una librería que nunca declaraste a propósito. | Es una dependencia transitiva de tercer o cuarto nivel, invisible si solo miras tus `<dependencies>` directas. | `mvn dependency:tree` regularmente (o integrado en CI) + herramientas de SCA (Dependabot, Snyk, OWASP Dependency-Check) para detectar CVEs en transitivas. |
| El proyecto tiene 40 dependencias declaradas y nadie sabe cuáles se usan realmente. | Nunca se ejecutó limpieza con `dependency:analyze`. | Incorporar `mvn dependency:analyze` al pipeline de CI como check de calidad, fallando el build si hay "unused declared" sin justificación documentada. |
