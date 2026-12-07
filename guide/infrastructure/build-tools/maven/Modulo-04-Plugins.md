---
id: "maven-04"
title: "Plugins"
technology: "maven"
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

# Bloque 4: Plugins Esenciales y Avanzados

## 1. 🎯 El Gran Cuadro

Maven Core, por sí solo, no compila nada, no ejecuta tests y no empaqueta nada. **Todo el trabajo real lo hacen los plugins.** Esto no es un detalle de implementación: es la razón por la que entender qué plugin hace qué, en qué fase, y con qué versión, es la habilidad más práctica que puedes tener trabajando con Maven a diario.

> 🧠 **Analogía:** Si el ciclo de vida es el guión de una obra de teatro (qué pasa y en qué orden), los plugins son los **actores que interpretan cada escena**. El guión dice "en la escena 3 (fase `test`) hay un combate"; el plugin Surefire es el actor que coreografía y ejecuta ese combate concretamente. Cambiar de plugin (o de versión) es como cambiar de actor para el mismo papel: el guión no cambia, pero la ejecución sí puede.

---

## 2. 🧱 Arquitectura y Componentes

### Mapa de los plugins esenciales y su fase de binding

| Plugin | Fase principal | Qué hace exactamente | Versión estable actual |
|---|---|---|---|
| `maven-clean-plugin` | `clean` | Elimina `target/`. | 3.4.1 |
| `maven-compiler-plugin` | `compile`, `test-compile` | Compila `.java` → `.class`. | **3.15.0** |
| `maven-surefire-plugin` | `test` | Ejecuta tests unitarios. | **3.5.6** |
| `maven-failsafe-plugin` | `integration-test`, `verify` | Ejecuta tests de integración. | **3.5.6** |
| `maven-resources-plugin` | `process-resources` | Copia recursos (`src/main/resources`) a `target/classes`. | **3.5.0** |
| `maven-jar-plugin` | `package` | Empaqueta `.class` + recursos en un `.jar`. | **3.5.0** |
| `maven-shade-plugin` | `package` | Crea un *uber-jar* (JAR con todas las dependencias incluidas). | **3.6.2** |
| `maven-dependency-plugin` | varias (manual) | Análisis y manipulación de dependencias. | **3.11.0** |
| `maven-enforcer-plugin` | `validate` (típico) | Bloquea el build si no se cumplen reglas de entorno/versiones. | **3.6.3** |

> 🚨 **Nota de seguridad operativa, aplicable a TODOS los plugins de esta tabla:** las versiones aquí indicadas son las vigentes en el momento de escribir esta guía. Los plugins de Maven se actualizan con frecuencia (parches de seguridad, soporte para nuevas versiones de Java). **Nunca copies un número de versión de una guía y lo dejes fijo para siempre.** Verifica periódicamente en [mvnrepository.com](https://mvnrepository.com) o ejecuta `mvn versions:display-plugin-updates` para saber si hay una versión más reciente.

### Surefire vs Failsafe: la distinción que el original simplificaba de menos

| | Surefire | Failsafe |
|---|---|---|
| **Fase de ejecución** | `test` | `integration-test` + `verify` |
| **Convención de nombres** | `*Test.java`, `Test*.java` | `*IT.java`, `IT*.java`, `*ITCase.java` |
| **Si falla un test, ¿se detiene el build inmediatamente?** | Sí, en la misma fase. | **No** — Failsafe separa intencionadamente la *ejecución* (`integration-test`) de la *verificación del resultado* (`verify`). |
| **Por qué importa esa separación** | — | Permite que un *hook* de limpieza (apagar un contenedor Docker, una base de datos de prueba) se ejecute **siempre**, incluso si los tests de integración fallaron, antes de que el build falle oficialmente. |

> 🧠 **Analogía:** Surefire es un examen con corrección **inmediata**: fallas una pregunta, el examen se detiene ahí. Failsafe es un examen donde primero completas **todas** las preguntas (fase `integration-test`), y solo al final, con todo ya hecho, se revisa si aprobaste (fase `verify`) — así te da tiempo a "recoger tus cosas del aula" (apagar recursos de test) antes de saber el resultado.

---

## 3. 🛠️ Implementación Paso a Paso (Hands-On)

### `maven-compiler-plugin`: compilación con soporte para Lombok

```xml
<build>
    <plugins>
        <plugin>
            <groupId>org.apache.maven.plugins</groupId>
            <artifactId>maven-compiler-plugin</artifactId>
            <version>3.15.0</version>
            <configuration>
                <!-- release sustituye a source+target por separado:
                     una sola fuente de verdad, sin riesgo de desincronía -->
                <release>21</release>
                <compilerArgs>
                    <arg>-Xlint:all</arg> <!-- activa todos los warnings del compilador -->
                </compilerArgs>
                <annotationProcessorPaths>
                    <path>
                        <groupId>org.projectlombok</groupId>
                        <artifactId>lombok</artifactId>
                        <version>1.18.34</version>
                    </path>
                </annotationProcessorPaths>
            </configuration>
        </plugin>
    </plugins>
</build>
```

> ⚠️ **Corrección respecto a configuraciones antiguas que circulan online:** la etiqueta `<compilerArgument>` (singular) está deprecada; usa `<compilerArgs>` (plural, acepta una lista). Y `<annotationProcessorPath>` (singular, dentro de `<annotationProcessorPaths>`) ha sido reemplazado por `<path>` en versiones recientes del plugin — revisa siempre la documentación oficial de la versión exacta que uses, porque estos detalles de sintaxis cambian entre major versions.

### `maven-surefire-plugin` y `maven-failsafe-plugin`: separación real de unitarios e integración

```xml
<build>
  <plugins>
    <plugin>
      <groupId>org.apache.maven.plugins</groupId>
      <artifactId>maven-surefire-plugin</artifactId>
      <version>3.5.6</version>
      <configuration>
        <includes>
          <include>**/*Test.java</include>
        </includes>
        <!-- Excluye explícitamente los de integración para que
             Surefire nunca los ejecute por accidente -->
        <excludes>
          <exclude>**/*IT.java</exclude>
        </excludes>
      </configuration>
    </plugin>

    <plugin>
      <groupId>org.apache.maven.plugins</groupId>
      <artifactId>maven-failsafe-plugin</artifactId>
      <version>3.5.6</version>
      <executions>
        <execution>
          <goals>
            <goal>integration-test</goal>
            <goal>verify</goal>
          </goals>
        </execution>
      </executions>
      <configuration>
        <includes>
          <include>**/*IT.java</include>
        </includes>
      </configuration>
    </plugin>
  </plugins>
</build>
```

> ❌ **MAL** — sin la sección `<executions>` en Failsafe:
> ```xml
> <plugin>
>   <groupId>org.apache.maven.plugins</groupId>
>   <artifactId>maven-failsafe-plugin</artifactId>
>   <version>3.5.6</version>
> </plugin>
> ```
> Sin `<executions>` explícitas, Failsafe **no se ejecuta nunca automáticamente** en el ciclo de vida — a diferencia de Surefire, que sí tiene binding implícito a la fase `test`. Es un error silencioso: el plugin está ahí, parece configurado, pero tus tests de integración jamás corren.

> ✅ **BIEN** — como en el bloque de código de arriba: declarando explícitamente los goals `integration-test` y `verify` en `<executions>`.

### `maven-resources-plugin`: filtrado de recursos con variables del POM

Caso de uso real de producción: inyectar la versión del proyecto en un archivo de propiedades que la aplicación lee en runtime.

```xml
<build>
    <resources>
        <resource>
            <directory>src/main/resources</directory>
            <filtering>true</filtering> <!-- habilita sustitución de ${...} -->
        </resource>
    </resources>
    <plugins>
        <plugin>
            <groupId>org.apache.maven.plugins</groupId>
            <artifactId>maven-resources-plugin</artifactId>
            <version>3.5.0</version>
        </plugin>
    </plugins>
</build>
```

```properties
# src/main/resources/application.properties
app.version=${project.version}
app.build.timestamp=${maven.build.timestamp}
```

Tras `mvn process-resources`, `target/classes/application.properties` contendrá la versión real del proyecto, no el literal `${project.version}`. Esto evita el clásico problema de "qué versión está realmente desplegada" sin tener que hardcodear nada a mano antes de cada release.

### `maven-shade-plugin`: uber-jar ejecutable de forma autónoma

```xml
<build>
    <plugins>
        <plugin>
            <groupId>org.apache.maven.plugins</groupId>
            <artifactId>maven-shade-plugin</artifactId>
            <version>3.6.2</version>
            <executions>
                <execution>
                    <phase>package</phase>
                    <goals>
                        <goal>shade</goal>
                    </goals>
                    <configuration>
                        <createDependencyReducedPom>false</createDependencyReducedPom>
                        <transformers>
                            <!-- Define la clase main ejecutable con 'java -jar' -->
                            <transformer implementation="org.apache.maven.plugins.shade.resource.ManifestResourceTransformer">
                                <mainClass>com.example.MainApplication</mainClass>
                            </transformer>
                        </transformers>
                        <filters>
                            <filter>
                                <artifact>*:*</artifact>
                                <excludes>
                                    <!-- Excluye firmas criptográficas de las dependencias originales:
                                         tras combinar JARs, esas firmas ya no son válidas y rompen el classpath -->
                                    <exclude>META-INF/*.SF</exclude>
                                    <exclude>META-INF/*.DSA</exclude>
                                    <exclude>META-INF/*.RSA</exclude>
                                </excludes>
                            </filter>
                        </filters>
                    </configuration>
                </execution>
            </executions>
        </plugin>
    </plugins>
</build>
```

> 🚨 **Corrección sobre el filtro del documento original:** la configuración original incluía únicamente `**/*.class` como filtro positivo dentro de `<includes>`, lo cual en la práctica puede excluir recursos no-class necesarios (`META-INF/services/*` para SPI, archivos de configuración). El patrón production-ready es justo el opuesto: **incluir todo por defecto y excluir explícitamente** las firmas criptográficas conflictivas (`*.SF`, `*.DSA`, `*.RSA`), que es el problema real y documentado que rompe los uber-jars con dependencias firmadas.

### `maven-dependency-plugin`: copiar dependencias a un directorio (sin crear uber-jar)

Alternativa a Shade cuando no quieres fusionar JARs sino mantenerlos como archivos separados (típico en imágenes Docker multi-capa, para aprovechar el cacheo de capas):

```xml
<build>
    <plugins>
        <plugin>
            <groupId>org.apache.maven.plugins</groupId>
            <artifactId>maven-dependency-plugin</artifactId>
            <version>3.11.0</version>
            <executions>
                <execution>
                    <id>copy-dependencies</id>
                    <phase>prepare-package</phase>
                    <goals>
                        <goal>copy-dependencies</goal>
                    </goals>
                    <configuration>
                        <outputDirectory>${project.build.directory}/lib</outputDirectory>
                    </configuration>
                </execution>
            </executions>
        </plugin>
    </plugins>
</build>
```

> 💡 **¿Shade o `copy-dependencies`? Criterio de decisión real:** usa **Shade** cuando distribuyes un único artefacto autocontenido (CLI tools, jobs batch). Usa **`copy-dependencies`** cuando construyes imágenes Docker, porque separar el JAR de la aplicación de sus librerías en capas distintas permite que Docker **cachee la capa de dependencias** y solo reconstruya la capa de tu código cuando este cambia — builds de imagen mucho más rápidos en CI.

---

## 4. 🚨 Errores Comunes y Buenas Prácticas

| Problema en producción | Causa raíz | Solución |
|---|---|---|
| Los tests de integración nunca se ejecutan en CI, aunque el plugin Failsafe está en el POM. | Falta la sección `<executions>` con los goals `integration-test` y `verify` — Failsafe no tiene binding implícito como Surefire. | Declarar explícitamente las `<executions>` con ambos goals. |
| El uber-jar generado con Shade lanza `SecurityException: Invalid signature file digest` al ejecutarlo. | Las firmas criptográficas (`*.SF`, `*.DSA`, `*.RSA`) de las dependencias originales sobreviven en el JAR fusionado y ya no son válidas tras el reempaquetado. | Excluir esos patrones con un `<filter>` en la configuración de Shade (ver ejemplo arriba). |
| `mvn test` pasa en local pero el mismo test falla de forma intermitente en CI. | Tests no aislados que comparten estado (ficheros temporales, puertos, bases de datos en memoria) y Surefire los ejecuta en paralelo o en distinto orden. | Configurar `<forkCount>` y `<reuseForks>` explícitamente en Surefire; aislar el estado de cada test (`@BeforeEach` limpio, recursos por test). |
| El build de Docker reconstruye toda la imagen desde cero cada vez que cambia una línea de código. | Se usa Shade para crear un uber-jar monolítico que cambia entero con cualquier modificación, invalidando el caché de capas de Docker. | Usar `maven-dependency-plugin:copy-dependencies` para separar dependencias (capa estable) del JAR de la aplicación (capa que cambia), y construir el `Dockerfile` en capas correspondientes. |
| Alguien actualiza `maven-compiler-plugin` y el build empieza a fallar con errores de sintaxis de configuración. | Cambios de API entre versiones major del plugin (p. ej. `<compilerArgument>` → `<compilerArgs>`). | Revisar el *release notes* del plugin antes de saltar de versión major, no solo confiar en que "una versión más nueva siempre es compatible". |

## Verificar el resultado de integración

Cuando Failsafe tiene vinculados sus goals, ejecuta `mvn verify` para atravesar `post-integration-test` y evaluar el resultado. Ejecutar solo la fase `integration-test` puede dejar recursos de prueba activos y omitir la evaluación de fallos.

[Referencia oficial](https://maven.apache.org/guides/introduction/introduction-to-the-lifecycle)
