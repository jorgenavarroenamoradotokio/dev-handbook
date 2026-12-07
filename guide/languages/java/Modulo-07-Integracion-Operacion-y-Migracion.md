---
id: "java-07"
title: "Java · Integración, operación y migración"
technology: "java"
category: "languages"
type: "module"
module: 7
levels: ["L2", "L3", "L4"]
versions: ["8", "9", "11", "17", "21", "24", "25", "26", "27"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Integración, operación y migración

[Índice de Java](README.md) · [Anterior](Modulo-06-Concurrencia-y-Paralelismo.md)

Usa [E/S y excepciones](Modulo-04-Entrada-Salida-y-Excepciones.md) y [concurrencia acotada](Modulo-06-Concurrencia-y-Paralelismo.md) para integrar módulos, persistencia y dependencias y preparar actualizaciones reversibles.

## En este módulo

- [Modularidad](#modularidad)
- [Serialización](#serialización)
- [Base de datos (Acceso a datos con JDBC)](#base-de-datos-acceso-a-datos-con-jdbc)
- [Límites JDBC y evolución de formatos](#límites-jdbc-y-evolución-de-formatos)
- [Localización e Internalización](#localización-e-internalización)
- [Formateado de datos](#formateado-de-datos)
- [Pautas para codificación segura](#pautas-para-codificación-segura)
- [Compatibilidad y migración L3–L4](#compatibilidad-y-migración-l3l4)

## Modularidad

La modularidad en Java se refiere a la capacidad de dividir una aplicación Java en módulos o unidades lógicas independientes y bien definidas, lo que permite una mejor organización del código y una mayor facilidad de mantenimiento y escalabilidad del sistema. La modularidad en Java se introdujo en la versión 9 de la plataforma Java como una característica importante, y se basa en el concepto de "Java Platform Module System" (JPMS).

La modularidad en Java se logra mediante la creación de módulos que contienen un conjunto de paquetes relacionados, y que pueden ser exportados o importados por otros módulos. Cada módulo tiene su propio espacio de nombres y se puede definir como un conjunto de requisitos y capacidades, lo que significa que los módulos pueden especificar qué otros módulos necesitan para funcionar correctamente y qué servicios ofrecen a otros módulos.

En resumen, la modularidad en Java es una forma de dividir una aplicación en componentes lógicos separados, lo que permite una mejor organización del código y una mayor facilidad de mantenimiento y escalabilidad.

Las ventajas de usar la modularidad son las siguientes:
-	Mejorar el control de acceso. Permite que ciertos paquetes sean utilizados solo por otros paquetes.
-	Claridad en las dependencias. A través de module-info, se especifica claramente las dependencias entre módulos, que son evaluadas al compilar y al lanzar la aplicación.
- `jlink` puede construir un runtime con un conjunto de módulos más pequeño. El uso de JPMS por sí mismo no implica una mejora de rendimiento.
- Evita paquetes partidos entre módulos que deban resolverse en la misma configuración. Durante migraciones pueden aparecer fallos por paquetes con nombre duplicado.

### Module-info.class

Es un archivo de clase que se genera cuando se compila un módulo en Java 9 o posterior. Este archivo contiene la información sobre el módulo, como su nombre, versión, dependencias y paquetes que exporta. El propósito principal del archivo es permitir la modularidad en Java. La ubicación de este documento debe de ser la raíz del directorio modulo.

### Compilación de un módulo

**Completo y ejecutable · Java 9+.** Crea `src/com.example.app/module-info.java` con `module com.example.app {}` y `src/com.example.app/com/example/app/Main.java` con este contenido:

```java
package com.example.app;

public final class Main {
    public static void main(String[] args) {
        System.out.println("JPMS listo");
    }
}
```

Desde el directorio que contiene `src` ejecuta:

```shell
javac --module-source-path src -d out -m com.example.app
jar --create --file app.jar -C out/com.example.app .
java --module-path app.jar --module com.example.app/com.example.app.Main
jdeps -s app.jar
```

Espera `JPMS listo` y una dependencia hacia `java.base`.

### Abreviatura de argumentos

En el lanzador, `-p` abrevia `--module-path` y `-m` abrevia `--module`.

`jmod create --class-path out/com.example.app app.jmod` empaqueta para operaciones de enlace, como `jlink`. El lanzador `java` no ejecuta archivos JMOD directamente.

### Comando jdeps

`jdeps -s app.jar` resume dependencias entre módulos. Con dependencias externas identifica también el `--module-path` efectivo.

### Módulos anónimos

El classpath pertenece al módulo sin nombre de su cargador. Un JAR sin descriptor en el module path puede convertirse en módulo automático con nombre explícito de manifiesto o derivado del archivo. Los módulos automáticos exportan sus paquetes y sirven como transición. Un módulo nombrado explícito no puede declarar `requires` sobre el módulo sin nombre. Verifica los nombres con `jar --describe-module`.

### Otras características

Se puede  indicar que un determinado paquete de un modulo sea accesible únicamente por cierto modulo. Se emplea la palabra reservado to.
- Dependencias Transitivas:
`requires transitive` hace legible el módulo requerido a los módulos que leen el módulo actual. Es útil cuando la API pública expone tipos de esa dependencia.
- Servicios:
Funcionalidad que expone una funcionalidad y la usan otros aplicaciones. Los servicios se describen a través de una interfaz de java. Por lo que tendremos que tener en cuenta 3 conceptos:
- Servicio: interfaz que define el modulo
-	Proveedor: Modulo que implementa la interfaz (provides com.interfaz1 with com.Clase1)
-	Consumidor: Modulo que utiliza el servicio (uses com.Interfaz1)

-	Acceso por reflexión:
Es posible especificar que los paquetes especificados del modulo son accesibles vía reflexión a otros módulos (opens com.paquete). Incluso, que lo sean solo a ciertos módulos (opens com.paquete to moda, modB).

### Módulos y dependencias

`requires` declara legibilidad. `exports` habilita acceso normal a tipos públicos de un paquete y `opens` habilita reflexión profunda conforme al destino declarado. `requires transitive` propaga legibilidad a consumidores. `uses` y `provides … with …` conectan servicios. `jdeps` ayuda a detectar dependencias estáticas, pero las reflexivas necesitan pruebas de integración. Desde Java 17 se aplica encapsulación fuerte de los internos del JDK. Si una biblioteca requiere `--add-opens`, limita el destino y planifica retirar ese bypass al actualizarla.

## Serialización

La serialización en Java se refiere al proceso de convertir un objeto Java en un formato que pueda ser almacenado o transmitido a través de una red, y luego restaurarlo nuevamente a su forma original de objeto cuando sea necesario. En otras palabras, la serialización en Java es el proceso de convertir un objeto en una secuencia de bytes que puede ser guardada en un archivo o enviada a través de una red, y la deserialización es el proceso inverso de convertir esa secuencia de bytes nuevamente en un objeto Java.

La serialización en Java es útil en situaciones en las que se necesita guardar objetos complejos en un archivo o enviarlos a través de una red. También se utiliza en tecnologías como Java RMI (Remote Method Invocation) y Java Messaging Service (JMS) para transmitir objetos Java entre diferentes sistemas.

En el formato nativo, `Serializable` habilita la serialización por `ObjectOutputStream` y la lectura por `ObjectInputStream`. La escritura depende del grafo de objetos serializables alcanzados por los campos incluidos. Declara `serialVersionUID` cuando mantengas un formato existente y prueba compatibilidad con fixtures históricos.

`transient` excluye un campo de la serialización predeterminada. Un serializador personalizado puede escribir el valor por otro camino. Trata el límite de confianza y la minimización de datos por separado.

La razón por la que se utiliza la palabra clave transient es porque hay ciertos campos que no tienen sentido ser serializados. Por ejemplo, si una clase tiene un campo que contiene una conexión a una base de datos o un recurso de sistema, no tiene sentido serializarlo porque la conexión se perderá y no se podrá reconstruir en el momento de la deserialización.
Con la deserialización ordinaria de una clase `Serializable`, los campos `transient` recuperan su valor por defecto salvo reconstrucción explícita. Los constructores de clases serializables se omiten, mientras se ejecuta el constructor sin argumentos del primer ancestro no serializable. Los records serializables usan su constructor canónico.

## Base de datos (Acceso a datos con JDBC)

JDBC (Java Database Connectivity) es una API (Application Programming Interface) de Java que proporciona una interfaz común para acceder a una amplia variedad de bases de datos relacionales. Con JDBC, los programadores de Java pueden escribir aplicaciones que interactúen con bases de datos, independientemente del sistema de gestión de bases de datos (DBMS) subyacente.

JDBC proporciona un conjunto de clases e interfaces que permiten a los programadores de Java conectarse a una base de datos, enviar consultas y actualizar datos. Estas clases e interfaces se encuentran en el paquete java.sql y sus subpaquetes. Los programadores pueden utilizar JDBC para ejecutar consultas SQL y procesar los resultados, lo que les permite acceder a los datos almacenados en una base de datos.

Principales clases:
-	DriverManager: Proporciona un método estatico para poder obtener conexiones contra la base de datos.
-	Connection: Representa una conexión contra la base de datos. La obtención de una conexión es un paso previo para poder operar contra la misma
-	Statement: A través de este objeto podemos enviar consultas SQL a la base de datos
-	PreparedStatement: Es una versión alternativa de Statement, con la que podemos precompilar consultas SQL antes de enviarlas a la BD.
-	ResultSet: Cuando una consulta devuelve resultados (caso de las instrucciones Select), la manipulación de los mismos se realiza a través de un objeto ResultSet.

Paso para operar contra una BD

-	Cargar el driver
  - es una librería .jar que se incluye dentreo del classpath de la aplicacion.
  - Desde JDBC 4 no es necesario realizar esta operación
  - Versiones anteriores ```Class.forName(“com.mysql.jdbc.Driver”)```
-	Establecimiento de la conexión con la BD.
  -	La conexión con la base de datos se establece a través del método getConnection de DriverManager, que devuelve un objeto Connection
  -	La cadena de conexión tiene el siguiente formato ```jdbc:<subprotocolo>:subname```. Donde suprotocolo es el tipo de base de datos y súbame depende de la base de datos.
  -	El nombre de las properties se les puede suministrar usando la clase properties
-	Ejecución de la consulta SQL.
  -	Statement ejecuta las consultas usando el mentodo execute.
  -	PreparedStatement ejecutamos consultas parametrizadas siendo 1 el primer parámetro usando el método executeQuery.
-	Manipulación de resultados, si procede.
  -	Para la lectura de datos y manipularlos usaremos la clase ResultSet
  -	Next se desplaza al siguiente registro, si no hay niguno devolverá false
  -	getXxxx(int col): Obtenemos el valor de la columna indicada. La posición de la primera columna es la 1.
  -	getXXX(String col): Igual que el anterior, utilizando el nombre de la columna
-	Cierre de la conexión.
  -	Utilizando el método close
  -	Mediante un try con recursos que cerrara automáticamente cuando salga del try

## Límites JDBC y evolución de formatos

- Usa `DataSource` para integrar el pool JDBC. Los parámetros `?` ligan valores, no nombres de columna. Selecciona identificadores a partir de una lista permitida. Cierra `ResultSet`, `PreparedStatement` y `Connection` en orden inverso mediante try-with-resources. Delimita `commit` y `rollback` explícitos para operaciones de varios pasos y conserva la excepción primaria si falla el rollback. Configura timeouts del driver y de conexión, y valida con el motor, driver y aislamiento reales.
- Una clave de idempotencia persistente permite repetir una solicitud tras un timeout con resultado desconocido. Prueba concurrencia sobre esa clave, recuperación tras commit con respuesta perdida y compatibilidad de esquema de la versión anterior.
- Java Serialization tiene valor para leer formatos heredados de confianza. Aísla la lectura y configura `ObjectInputFilter` (9+) con tipos permitidos y límites de profundidad, referencias y tamaño. Para contratos nuevos considera formatos con esquema explícito y políticas de evolución.

## Localización e Internalización

Consiste en desarrollar aplicaciones para múltiples idiomas y adaptadas a determinadas localizaciones geográficas. Los textos se incluyen en archivos de recursos que son cargados dinámicamente en tiempo de ejecución.
La clase Locale permite establecer la localización geográfica e idioma con el que se va a trabajar.

### Archivos de recursos

Para cada idioma, se creara un archivo de texto .properties con parejas clave = valor que incluyan los diferentes textos a mostrar. Todos los códigos de prefijo según norma ISO 639-1. Nombrearchivo_prefijo.properties -> mensajes_es.properties ; mensajes_en.properties

### Clase Locale

Es una clase que se utiliza para representar información sobre una región geográfica, como el idioma y la ubicación. Esta clase proporciona una manera de especificar la configuración regional para la internacionalización de aplicaciones Java. Se puede utilizar para representar diferentes configuraciones regionales, como idioma, país y variante. Por ejemplo, la configuración regional "en_US" representa el idioma inglés y los Estados Unidos como el país.

Se puede crear un objeto Local con los constructores:
-	Locale (idioma)
-	Locale(String idioma, String pais).
-	Locale(String idioma, String país, String variante).

Se pueden usar las constantes de Locale como Locale.US, Locale.CANADA…
En caso de no querer usar la configuración por defecto del idioma detectada por el propio programa, podemos modificarla usando el método estático setDefgault donde le pasaremos el Local que queramos que sea por defecto.

Para poder realizar la carga de un recurso asociado con una determinada localización debemos crear un objeto ResouirceBundle y para poder obtener los textos usaremos el metodo getString(String clave). En caso de no existir el archivo para la localización indicada, intenta el de la localización por defecto, sino el predeterminado (sin prefijo).

## Formateado de datos

Se refiere a la manipulación de cadenas de texto para que se presenten de una manera específica y legible.

Para el formateo de fechas y números se usan las siguientes clases:
-	NumberFormat: Establece un formato para numero.
-	DateFormat: Permite formatear fechas.
-	SimpleDateFormat: Subclase de DateFormat.
- DateTimeFormatter: Formateado de nuevas clases de fecha.

## Pautas para codificación segura

Son un conjunto de reglas que evitan efectos indeseados ante posibles ataques externos. Se organizan en nueve secciones
-	Denegación de servicio
-	Confidencialidad.
-	Inyección e inclusión
-	Accesibilidad
-	Validación de datos
-	Mutabilidad
-	Construcción de objetos
-	Serialización
-	Control de acceso.

### Denegación del servicio

Comprobar la entrada de datos en un sistema para evitar que causen un consumo excesivo de recursos y que pueda afectar a la CPU o la memoria.
Liberar recursos en todas las situaciones.
Sistema robusto de gestiones de error y excepciones.

### Confidencialidad

Los datos confidenciales solo deberían ser visibles dentro de un contexto limitado.
Eliminar información sensible de volcado de errores.
No realizar registros de log de información sensible.
Considerar eliminar información sensible de la memoria después de su uso.

### Inyección

Es la inserción de código maligno en las peticiones sobre nuestra aplicación, la inyección más conocida es la SQL. Para evitar la inyección SQL usaremos la interfaz PreparedStatement.
Evitar la inyección de valores excepcionales en un punto flotante (validación de datos antes de enviar la petición).

### Accesibilidad

Limitar la accesibilidad de clases, métodos y atributos al mínimo requerido por nuestro código.
Limitar la extensiblidad de clases y métodos. Para evitar herencias y sobrescrituras malicisas, debemos definirlos como final. Si una clase debe usar otra, preferible composión a herencia.
Evitar cambios en una super clase para que las subclases no se vean afectadas.

### Validación de datos

Validar siempre datos de entrada, a fin de evitar que puedan alterar el flujo de nuestro código o corromper el estado de objetos.
No se debe confiar solo en la validación del lado cliente.
Definir envoltorios alrededor de métodos nativos.

### Mutabilidad

Crear copias de valores de salida mutables. Cuando un método devuelve un dato que es mutable, preferible devolver una copia.
No exponer colecciones modificables.
Definir atributos públicos estáticos como finales.

### Construcción objetos

Evitar constructores públicos de clases sensibles.
No establecer valores de atributos en el constructor, hasta que todas las comprobaciones se hayan realizado.
Evitar desde los constructores llamadas a métodos que pueden ser sobrescritos.

### Serialización

Evitar la serialización de clases sensibles.
Proteger datos sensibles durante la serialización.
Evitar serializar determinados datos durante el proceso de serialización, definiéndolos como transient.
Valida invariantes y límites al recuperar objetos. Consulta [Serialización](#serialización) para distinguir la construcción de clases serializables ordinarias y records.

### Control de acceso

En aplicaciones legacy con Security Manager activo, `AccessController.doPrivileged` limitaba la inspección de la pila para un bloque privilegiado. Desde Java 24 el Security Manager está deshabilitado permanentemente. Aplica aislamiento de procesos, permisos del sistema operativo y controles de aplicación para límites nuevos.

## Compatibilidad y migración L3–L4

Estado de las líneas consultado el 7 de diciembre de 2026. LTS se refiere al calendario del proveedor. Contrasta distribución, licencias y parches de tu plataforma. Las versiones intermedias se citan donde cambian el contrato.

| Línea | Cambios relevantes en estos documentos |
| --- | --- |
| 8 LTS | Lambdas, streams, `Optional` y `java.time`. Base de los ejemplos ejecutables. |
| 9–11 | JPMS, `List.of` (9), `var` y `copyOf` de colecciones (10), lanzamiento desde fuente y cliente HTTP estándar (11 LTS). Revisa módulos Java EE y CORBA retirados en 11. |
| 14–17 | Switch expressions (14), text blocks (15), records y pattern matching de `instanceof` (16), sealed types (17 LTS). Encapsulación fuerte en 17. |
| 18–21 | UTF-8 por defecto con excepciones (18). Virtual threads, patrones en `switch` y record patterns, y sequenced collections (21 LTS). |
| 24–25 | JDK 24 reduce el pinning de hilos virtuales causado por `synchronized` y deshabilita permanentemente el Security Manager. `ScopedValue` queda final en 25 LTS. |
| 26–27 | Líneas no LTS. Structured Concurrency sigue en preview en 27 (JEP 533). Usa el JDK exacto y `--enable-preview` al compilar y ejecutar una práctica que la adopte. |

En una migración, inventaría toolchain, runtime efectivo, dependencias, JNI y flags. Separa el cambio de JDK de los cambios de API y de esquema. Compila con `--release` si necesitas una versión mínima y prueba ejecutando sobre ella. Compara artefacto anterior y canario con mismo límite de CPU y memoria, mezcla de peticiones y tamaño de entrada. Conserva compatibilidad de lectura y escritura durante la ventana de rollback y practica restaurar imagen y configuración.

| Síntoma | Evidencia y acción |
| --- | --- |
| p99 alto, CPU baja y cola creciente | Mide tiempos de cola y saturación de JDBC o HTTP. Aplica límites antes de añadir hilos y verifica el drenaje tras el pico. |
| CPU alta o bloqueo | Captura `jcmd <pid> Thread.print` para hilos de plataforma, o `jcmd <pid> Thread.dump_to_file -format=json <ruta>` en versiones modernas para incluir hilos virtuales. Confirma comandos con `jcmd <pid> help`. Correlaciona perfiles JFR con carga y locks. |
| RSS aumenta mientras el heap es estable | Revisa buffers directos, hilos y bibliotecas. En HotSpot, habilita NMT al arrancar para usar `jcmd <pid> VM.native_memory summary` y mide su coste. |
| Datos distintos después del salto | Prueba charset, locale/CLDR, zona, redondeo y formatos de intercambio. Para tiempo transcurrido usa `System.nanoTime()`. En reglas de calendario usa zona explícita y un `Clock` inyectable. |

Los perfiles y volcados pueden contener datos de aplicación. Controla permisos y retención. Mide latencia de cola y errores además de throughput. Para microbenchmarks JVM usa JMH con calentamiento, múltiples forks y consumo observable del resultado. Para una decisión de arquitectura compara también recursos, compatibilidad del driver y recuperación frente a sobrecarga.

[Roadmap de Oracle](https://www.oracle.com/java/technologies/java-se-support-roadmap.html) · [Notas de JDK 27](https://www.oracle.com/java/technologies/javase/27all-relnotes.html) · [Migración de JDK 25](https://docs.oracle.com/en/java/javase/25/migrate/) · [JEP 444](https://openjdk.org/jeps/444) · [JEP 491](https://openjdk.org/jeps/491) · [JEP 506](https://openjdk.org/jeps/506) · [JEP 533](https://openjdk.org/jeps/533) · [JEP 486](https://openjdk.org/jeps/486) · [jcmd](https://docs.oracle.com/en/java/javase/25/docs/specs/man/jcmd.html) · [OpenJDK JMH](https://openjdk.org/projects/code-tools/jmh/)
