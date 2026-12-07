---
id: "maven-01"
title: "Ciclo de Vida"
technology: "maven"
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

# Maven: Guía Completa de Arquitectura y Producción

## 1. 🎯 El Gran Cuadro (The Big Picture)

**Maven es una herramienta de gestión y construcción (*build*) de proyectos** que automatiza la compilación, las pruebas, el empaquetado y la distribución de software, principalmente en el ecosistema JVM (Java, Kotlin, Scala). Todo su comportamiento se describe en un único archivo declarativo, el `pom.xml`, en lugar de en scripts imperativos paso a paso.

**¿Por qué existe?** Antes de Maven, cada equipo tenía su propio script de `build` (normalmente Ant) con su propia estructura de carpetas, su propia forma de descargar librerías (a menudo copiándolas a mano en un `/lib`) y su propia lógica de compilación. Resultado: incorporarse a un proyecto nuevo significaba semanas entendiendo "cómo se construye esto aquí". Maven resuelve ese problema imponiendo **convención sobre configuración**: si sigues su estructura estándar, el 90% del trabajo ya está hecho.

> 🧠 **Analogía:** Piensa en Maven como el **manual de instrucciones de IKEA universal**. No importa qué mueble compres (tu proyecto), si sigues la numeración de pasos (el ciclo de vida) y usas las piezas que vienen en la caja (las dependencias declaradas en el POM), el montaje es predecible. Ant, en cambio, es como recibir las piezas sueltas y tener que escribir tú mismo el manual de instrucciones cada vez.

**Lo que NO es Maven:** no es un IDE, no es un servidor de aplicaciones y no sustituye a un repositorio de artefactos como Nexus o Artifactory — los necesita para funcionar en equipo.

---

## 2. 🧱 Arquitectura y Componentes (Para Profesionales)

Maven no es un monolito. Es un **núcleo de ejecución mínimo** que delega prácticamente todo el trabajo real a plugins. Esta distinción es la que más confunde a un junior y la que un arquitecto debe dominar para depurar problemas de `build` en CI/CD.

### Los cinco pilares de la arquitectura

| Componente | Función | Analogía |
|---|---|---|
| **POM (`pom.xml`)** | Modelo de objetos del proyecto. Metadatos, dependencias, configuración de plugins. Es la única fuente de verdad. | El **plano arquitectónico** de un edificio: no construye nada por sí mismo, pero todo el equipo se rige por él. |
| **Ciclo de Vida (*Lifecycle*)** | Secuencia ordenada de **fases** (validate, compile, test, package...). Maven ejecuta fases, nunca "tareas" sueltas. | Las **estaciones de una cadena de montaje**: el coche no llega pintado antes de tener carrocería, por mucho que quieras saltarte el orden. |
| **Plugins** | Unidades de código (JARs) que implementan la lógica real. Cada plugin expone **goals** (objetivos) ejecutables. | Las **herramientas eléctricas** que usan los operarios en cada estación de la cadena. El "ciclo de vida" dice *cuándo* atornillar; el plugin es *el destornillador* que ejecuta el atornillado. |
| **Bindings** | La asociación entre una fase del ciclo de vida y el goal de un plugin que se ejecuta en ella. | El **turno asignado**: qué operario (plugin/goal) trabaja en qué estación (fase) de la cadena. |
| **Repositorios** | Almacenes de artefactos (JAR, WAR, POM) — local, remoto/central, privado de empresa. | El **almacén de piezas**: primero miras en tu taller (local); si no está, pides al proveedor central o al almacén interno de tu empresa. |

**Cómo interactúan en la práctica:** cuando ejecutas `mvn install`, Maven Core lee el POM, determina qué ciclo de vida aplica (`default`, `clean` o `site`), recorre sus fases en orden, y en cada fase invoca los goals de plugin que estén *bindeados* a ella — bien por convención (binding implícito según el `packaging`) o porque tú los declaraste explícitamente en `<build><plugins>`.

### Ciclos de vida: hay tres, no uno

Este es un error común en documentación: tratar "el ciclo de vida" como si fuera singular. Maven define **tres ciclos de vida independientes**, cada uno con sus propias fases. Ejecutar una fase de uno no dispara las de otro automáticamente.

#### Ciclo `clean`
Prepara el terreno eliminando artefactos de builds anteriores.

| Fase | Qué hace |
|---|---|
| `pre-clean` | Tareas previas a la limpieza (hooks personalizados). |
| `clean` | Elimina el directorio `target/` (por defecto, vía `maven-clean-plugin`). |
| `post-clean` | Tareas posteriores a la limpieza. |

#### Ciclo `default` (el que usas el 95% del tiempo)

| Fase | Qué hace | ❌ Error de novato |
|---|---|---|
| `validate` | Verifica que el POM es correcto y la estructura del proyecto es válida antes de gastar tiempo de CPU. | Ignorar errores de validación pensando que "ya compilará". |
| `compile` | Compila `src/main/java` → `target/classes`. | Asumir que "compile" ejecuta también los tests (no lo hace). |
| `test` | Ejecuta tests unitarios (`src/test/java`) vía Surefire. **No empaqueta nada.** | Pensar que si `mvn test` pasa, el JAR ya está listo para usar — no lo está, ni se ha generado. |
| `package` | Empaqueta el compilado en el formato definido (`jar`, `war`...). | Olvidar que `package` no ejecuta tests de integración. |
| `verify` | Ejecuta validaciones adicionales — tests de integración (Failsafe), análisis de calidad — sobre el paquete ya construido. | Confundir `verify` con `test`: son fases distintas con responsabilidades distintas. |
| `install` | Copia el artefacto a tu repositorio local (`~/.m2/repository`) para que otros proyectos locales puedan usarlo como dependencia. | Creer que `install` sube nada a un servidor remoto — **no lo hace**, es 100% local. |
| `deploy` | Sube el artefacto a un repositorio **remoto** (Nexus, Artifactory) para que otros equipos lo consuman. | Ejecutar `deploy` en local sin repositorio remoto configurado — fallará o, peor, no hace nada útil. |

> 🚨 **Regla de oro que evita el 80% de la confusión de un junior:** en Maven, cada fase posterior **ejecuta automáticamente todas las anteriores** del mismo ciclo. `mvn install` no salta a "instalar": primero valida, compila, testea, empaqueta y verifica. Es secuencial e inevitable — no puedes "saltarte" `compile` para llegar a `package`.

#### Ciclo `site`
Genera documentación y reportes del proyecto, independiente del ciclo `default`.

| Fase | Qué hace |
|---|---|
| `pre-site` | Tareas previas a la generación. |
| `site` | Genera el sitio de documentación (Javadoc, informes de cobertura, etc.). |
| `post-site` | Tareas posteriores. |
| `site-deploy` | Publica el sitio generado en un servidor remoto. |

### Personalización: plugins y bindings explícitos

Maven ya trae bindings implícitos razonables (por ejemplo, en un proyecto `jar`, la fase `package` está ligada al goal `jar:jar`). Pero en producción, frecuentemente necesitas ejecutar lógica adicional en una fase concreta — generación de código, validaciones custom, tareas de Ant legacy. Esto se hace declarando el plugin con su `<execution>` y la `<phase>` exacta:

```xml
<build>
  <plugins>
    <plugin>
      <groupId>org.apache.maven.plugins</groupId>
      <artifactId>maven-antrun-plugin</artifactId>
      <version>3.1.0</version>
      <executions>
        <execution>
          <!-- Se ejecuta ANTES de compilar, útil para generar código fuente -->
          <phase>generate-sources</phase>
          <goals>
            <goal>run</goal>
          </goals>
          <configuration>
            <target>
              <echo>Generando código fuente...</echo>
            </target>
          </configuration>
        </execution>
      </executions>
    </plugin>
  </plugins>
</build>
```

> ⚠️ **Nota de precisión técnica:** la etiqueta `<tasks>` que aparece en versiones antiguas de `maven-antrun-plugin` (1.x) fue reemplazada por `<target>` desde la versión 1.7+. Si ves `<tasks>` en código de ejemplo de internet, es obsoleto — usa `<target>`.

**Ejecución condicional por perfil** (útil cuando solo quieres correr ciertos plugins en un entorno):

```xml
<profiles>
  <profile>
    <id>testing</id>
    <activation>
      <property>
        <name>env</name>
        <value>test</value>
      </property>
    </activation>
    <build>
      <plugins>
        <plugin>
          <groupId>org.apache.maven.plugins</groupId>
          <artifactId>maven-surefire-plugin</artifactId>
          <configuration>
            <skipTests>false</skipTests>
          </configuration>
        </plugin>
      </plugins>
    </build>
  </profile>
</profiles>
```

Se activaría con: `mvn install -Denv=test`

---

## 3. 🛠️ Instalación (Hands-On)

### Requisitos previos

- **JDK 17 o 21 (LTS)**. JDK 8 ya no recibe soporte público de Oracle y solo debería usarse para mantenimiento de sistemas legacy — no es la baseline recomendable para un proyecto nuevo en 2026.
- Variable de entorno `JAVA_HOME` apuntando al JDK instalado.
- `PATH` con el directorio `bin` de Maven incluido.

```bash
# Verificar versión de Java activa
java -version

# Verificar que JAVA_HOME está correctamente configurado
echo $JAVA_HOME        # Linux/macOS
echo %JAVA_HOME%       # Windows (cmd)
```

### Instalación manual

1. Descarga el binario desde `https://maven.apache.org/download.cgi`.
2. Descomprime en un directorio fijo, p. ej. `/opt/maven` o `C:\tools\maven`.
3. Configura las variables de entorno:

```bash
# ~/.bashrc o ~/.zshrc (Linux/macOS)
export MAVEN_HOME=/opt/maven
export PATH=$MAVEN_HOME/bin:$PATH
```

4. Verifica la instalación:

```bash
mvn -v
```

Este comando debe mostrar la versión de Maven, la versión de Java que está usando y el sistema operativo. **Si `mvn -v` muestra una versión de Java distinta a la que esperas**, revisa `JAVA_HOME` — es la causa nº1 de "funciona en mi máquina pero no en CI".

### Instalación mediante gestor de paquetes

```bash
# Homebrew (macOS/Linux)
brew install maven
brew upgrade maven

# Chocolatey (Windows)
choco install maven
choco upgrade maven

# SDKMAN (Linux/macOS/WSL) — recomendado si gestionas varias versiones de Java/Maven
sdk install maven
sdk use maven <versión>
sdk list maven
```

> 💡 **Recomendación de arquitecto:** en equipos donde convive más de un proyecto con requisitos de versión distintos, **SDKMAN** es superior a una instalación manual porque permite cambiar de versión activa con un solo comando, sin tocar variables de entorno a mano.

### Entornos Docker (reproducibilidad real)

```dockerfile
FROM maven:3.9.9-eclipse-temurin-21
WORKDIR /usr/src/app
COPY . .
RUN mvn clean install
CMD ["mvn", "exec:java"]
```

> ⚠️ **Corrección importante:** la imagen oficial `maven:3.8.6-jdk-11` que circula en muchos tutoriales usa una etiqueta de JDK obsoleta (`jdk-11` con sintaxis antigua). Las imágenes oficiales actuales en Docker Hub siguen el patrón `maven:<versión-maven>-eclipse-temurin-<versión-java>`. Verifica siempre las tags vigentes en [hub.docker.com/_/maven](https://hub.docker.com/_/maven) antes de fijar una versión en tu `Dockerfile`, porque las imágenes antiguas dejan de recibir parches de seguridad.

Para compartir el caché de dependencias entre el host y el contenedor (evita re-descargar todo en cada build):

```bash
docker run -it --rm \
  -v ~/.m2:/root/.m2 \
  -v $(pwd):/usr/src/app \
  -w /usr/src/app \
  maven:3.9.9-eclipse-temurin-21 mvn clean install
```

### Múltiples versiones de Maven en paralelo

Si trabajas con proyectos legacy que requieren Maven 3.6 junto a proyectos modernos en 3.9, **SDKMAN sigue siendo la opción más limpia**:

```bash
sdk use maven 3.6.3   # para el proyecto legacy
sdk use maven 3.9.9   # para el proyecto moderno
```

La alternativa manual (descomprimir varios binarios y usar alias de shell) funciona, pero es frágil: cualquier desarrollador nuevo en el equipo tendrá que replicar esos alias a mano, mientras que SDKMAN centraliza la gestión de versiones en un solo comando estándar.

---
