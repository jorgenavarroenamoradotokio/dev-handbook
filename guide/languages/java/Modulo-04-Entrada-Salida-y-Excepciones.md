---
id: "java-04"
title: "Java · Entrada, salida y excepciones"
technology: "java"
category: "languages"
type: "module"
module: 4
levels: ["L1", "L2", "L3"]
versions: ["8", "9", "11"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Entrada, salida y excepciones

[Índice de Java](README.md) · [Anterior](Modulo-03-Genericos-y-Colecciones.md) · [Siguiente](Modulo-05-Programacion-Funcional-y-Java-Moderno.md)

Usa [texto y codificación](Modulo-01-Fundamentos-Sintaxis-y-JVM.md#texto-y-aritmética-en-los-límites) para elegir cómo leer, escribir, cerrar y diagnosticar recursos con fallos.

## En este módulo

- [Entrada/Salida](#entradasalida)
- [Clase Files](#clase-files)
- [Excepciones. Conceptos y tipos](#excepciones-conceptos-y-tipos)
- [Diagnóstico de archivos y cierre](#diagnóstico-de-archivos-y-cierre)

## Entrada/Salida
La entrada y salida se refiere a operaciones de recuperación de datos desde una fuente externa (entrada) y envió de datos desde el programa al exterior (salida).
Salida

### java.io

-	OutputStream: Clase abstracta que representa un flujo de salida
-	PrintStream: Subclase que proporciona métodos para enviar datos a cualquier flujo de salida
-	FileOutStream: Subclase de OutputStream que representa un flujo de salida asociado a un fichero.
-	FileWriter: Clase específica para escritura de texto en un fichero.

#### Escritura por consola

System.out es un objeto de la clase PrintStream que nos permite realizar las siguientes operaciones
-	Print: Escritura de cualquier tipo de dato Java, sin incluir salto de línea al final
-	Println: Escritura de cualquier tipo de dato Java, con salto de línea al final.
-	Printf(String forrmat, object…args): Escritura de datos con formato

#### Escritura a ficheros

Para la escritura de información en un fichero usaremos la propia clase PrintStream a la cual le pasaremos en el constructor la ruta del documento o un FileOutputStream.
-	Constructor ruta del documento:
  *	Se graba la información en modo sobrescritura
  *	Si no existe el fichero se crea
  *	Escritura con formato.
-	 Constructor FileOutputStream (con ruta y boolean):
  *	Si el boolean es true se indica que se escribirá el documento agregando el contenido.

##### Métodos principales de  FileWriter

-	Constructor ruta del documento
  *	Graba los datos en modo sobrescritura
  *	Crea el fichero si no existe
-	Constructor ruta del documento mas boolean
  *	Graba los datos en mod append si es true el boolean
  *	Crea el fichero si no existe

#### Metodos principales BufferedWriter

Permite la escritura a través de un buffer mejorando el rendimiento
-	Constructor con FileWriter.

##### Entrada

Principales clases para operaciones de entrada de datos
-	InputStream: Clase abstracta que representa un flujo de entrada de bytes.
-	FileInputStream: Subclase de InputStream que representa un flujo de entrada asociado a un fichero.
-	FileReader: Clase específica para lectura de texto en un fichero
-	BufferedReader: Proporciona un mecanismo eficiente para la lectura de cadenas de texto de una fuente externa.

##### Lectura por teclado

-	Usando BufferedReader: Se debe crear un InputStreamReader asociado a la entrada estándar(System.in)
-	Lectura mediante Scanner

##### Lectura de fichero

-	Usando BufferedReader:
  *	Lectura de todas las línea del fichero
  *	Si el fichero no existe se produce una excepción
  *	Se Inicializa con una clase FileReader
-	FileInputStream
  *	Utilizado para lectura de ficheros binarios
  *	Se inicializa con un File.

### java.nio

Nuevo paquete de entradsa/salida para lectura y escritura en ficheros

-	Path: Representa una ruta a un fichero o directorio
-	Paths: Clase utilizad apara crear instancias de Path
-	Files: Dispone de diversos métodos estáticos para operar contra un fichero o directorio

#### Inertfaz Path

Es parte de la API de manejo de archivos introducida en la versión 7 de Java. Esta interfaz se encuentra en el paquete java.nio.file y se utiliza para representar una ruta o dirección a un archivo o directorio en el sistema de archivos.

La interfaz Path proporciona una forma de trabajar con rutas de archivos independientemente del sistema operativo subyacente. Es decir, se puede trabajar con rutas de archivos en Windows, Linux, macOS u otros sistemas operativos, utilizando los mismos métodos y propiedades de la interfaz Path.

Algunos de los métodos que se pueden utilizar con Path incluyen la creación de una nueva instancia de Path, la obtención de información sobre la ruta, la concatenación de rutas, la verificación de si una ruta existe o no, y la obtención de los componentes de una ruta, como el nombre del archivo o directorio.

Para crear una implementación de path usaremos el método of o el método get de la clase Paths.

Principales métodos
-	getFileName: Nombre del fichero o ultimo elemento del Path
-	toAbsolutePath: Ruta completa del fichero o directorio.
-	Normalize: Resuelve las rultas relativas y devuelve el path normalizado
-	Relativize: Devuelve la ruta relativa de other respecto al path principal.
-	Resolve: Resuelve la ruta de other frente a la principal
-	getNameCount: Devuelve el numero de elementos del path, sin incluir el raíz
-	genaName(index): Devuelve la parte del path que ocupa la posición indicada. El primer elemento (sin incluir la raiz)tiene índice 0.

## Clase Files

Es parte de la API de manejo de archivos introducida en la versión 7 de Java. Esta clase se encuentra en el paquete java.nio.file y se utiliza para realizar operaciones de bajo nivel en archivos y directorios, como copiar, mover, borrar, crear y modificar archivos.

La clase Files proporciona una amplia gama de métodos útiles para trabajar con archivos y directorios, incluyendo la creación de nuevos archivos y directorios, la lectura y escritura de archivos, la verificación de la existencia de un archivo o directorio, la obtención de información de metadatos del archivo, como la fecha de creación y la última fecha de modificación, y la realización de operaciones de archivos en paralelo.
Además, la clase Files también proporciona métodos para trabajar con enlaces simbólicos y para realizar operaciones atómicas en archivos, lo que significa que las operaciones se realizan como una sola unidad y no se pueden interrumpir por otras operaciones en el sistema.

Principales métodos:
- exist: Devuelve un boolean indicando si existe o no el documento.
- isFile: Devuelve un booelan indicando si es un documento o no.
- isDirectory: Devuelve un boolean indicando si es un directorio o no.
-	lines: Devuelve un Stream con todas las líneas del fichero. A partir de ahí, se pueden aplicar los métodos stream para realizar búsquedas, transformaciones, filtrados, etc.
-	readAllLines: Devuelve una lista con las cadenas del fichero, donde cada elemento corresponde con una línea
-	newBufferedReader: Devuelve un objeto BufferedReader para realizar la lectura de forma clásica.
-	writeString: Escribe en el fichero indicado como primer parámetro, la cadena especificada en el segundo, utilizando el juego de caracteres del tercero y las opciones de escritura del cuarto.
-	Write: Escribe en el fichero indicado como primer parámetro la conleccion de cadenas especificas en el segundo, utilizando el juego de caraceteres del tercero y las opciones de escritura del cuarto.
-	Copy: Copia el contenido del un fichero en otro.
  *	Si el fichero target ya existe y no se indica opción, se produce una excepción. Aunque si ambas rutas son iguales, el método se ejecutara sin cambios
  *	Si Source es un directorio, se creara en taget un directorio vacio
  *	Si target es un directorio, FileAlreadyExistsException
  *	Si el tercer parámetro es StanderdCopyOption.REPLACE_EXISTING, en fichero target será sustituido en caso de que exista
  *	Si el tercer parámetro incluye StandarCopyOption.COPY_ATTIBUTES, se copiaran tamibien las propiedades del fichero origen en el destino.
-	Move: Mueve un fichero de origen a otro de destino
  *	Si el fichero target ya existe y no se indica opción, se produce una excepción. Aunque si ambas rutas son iguales, el método se ejecuta sin cambios
  *	Si Source es un directorio, se creara en target un directorio vacio
  *	Si target es un directorio, FileAreadyExistsException
  *	Si el tercer parámetro es StandardCopyOption.REPLACE_EXISTING, en fichero target será sustituido en caso de que exista.
-	Delete: Elimina el fichero si existe, si no se produce una excepción, Si es un directorio, deberá estar vacio
-	Delete ifExists: Elimina el fichero si existe, sino no hace nada. Si es un directorio, deberá estar vacio.
-	createFile: Si el fichero existe, se produce una excepción.

## Excepciones. Conceptos y tipos

Una excepción es una situación anómala que se pude producir durante la ejecución de un programa. Esto se produce debió a fallos de programación o situaciones que escapan al control del programador.  Para evitar la finalización del programa, se usa la gestión de excepciones para gestionar estos errores y reconducir el programa.
Las excepciones están organizadas de la siguiente manera

### Clasificación

Según su naturaleza, una excepción puede ser
-	Unchecked: Conocidas también como excepciones de sistema, son todas las excepciones subclase de RuntimeException. Se produce por errores de programación y no es obligatorio capturarlas.
- Checked: el compilador exige capturar o declarar con `throws` las excepciones comprobadas que se puedan propagar.
Excepciones unchecked
-	ArrayIndexOutOfBoundsException: Intento de acceder fuera de los límites de un array.
-	NullPointerException: Acceso a métodos de un objeto con referencia a null
-	SecurityException: Producida por una violación de seguridad.
-	ClassCastException: Error al realizar una conversación de tipos.
-	ArithmeticException: Operación matemática incorrecta
-	IllegalArgumentException: Un método recibe como parámetro un valor que no es válido.

### Errores

`Error` representa fallos que normalmente quedan fuera del contrato de recuperación de un método, como `OutOfMemoryError` o `StackOverflowError`. Evita capturarlos como parte del flujo ordinario. La frontera del proceso puede registrar y dejar que un supervisor recupere el servicio.

#### Captura de excepciones

Las excepciones se capturan en un programa java a través de los bloques try catch.
Podemos poner tantos bloques catch como posible excepciones se pudieran dar.
En la zona try ira el código que ejecutaremos y en el catch el tratamiento de la excepción.

No puede haber ninguna instrucción entre los bloques try y catch. Si se capturas varios tipos de excepciones que tienen relación de herencia entre ellas, los catch de las subclases deben ir antes que los que de las super clases.

Desde la versión 7 de java existe la opción de multicatch, tenemos que tener en cuenta que no pueden tener relación de herencia, sino se producirá un error de compilación.

Las excepciones se pueden complementar usando el bloque finally. El bloque se ejecuta al salir normalmente o por excepción, mientras la JVM siga ejecutando ese hilo. Operaciones como `Runtime.halt` o el fin forzado del proceso pueden impedir el cierre. Si se produce una excepción y no hay ningún catch para capturarla, se propagará la excepción al punto de llamada, pero antes ejecutará el bloque finally.

### Métodos de exception

Todas las clases de excepción heredan los siguientes métodos
-	getMessage: Devuelve una cade de caracteres con un mensaje de error asociado a la excepción
-	printStackTrace: Genera un volcado de error que es enviado a la consola.

### Lanzamiento y propagación de excepciones

La propagación de excepciones en Java se refiere a la capacidad de una excepción de ser lanzada desde un método a otro método superior en la pila de llamadas, en busca de un manejador de excepciones que pueda procesarla.

Cuando se produce una excepción en un método, la excepción se envía a todos los métodos que lo llamaron, hasta que se encuentra un método que tiene un manejador de excepciones adecuado para procesar la excepción. Este proceso se conoce como propagación de excepciones.

La propagación de excepciones en Java es importante para manejar situaciones de error que ocurren en un nivel inferior del código, pero que necesitan ser manejadas en un nivel superior. Por ejemplo, si un método en una clase no puede abrir un archivo, podría lanzar una excepción para indicar el error. Si el método que llama a este método no puede manejar la excepción, la excepción se propagará a otro método superior que pueda manejarla.

En Java, la propagación de excepciones se realiza mediante la utilización de la cláusula "throws" en la firma del método. Al agregar "throws" seguido del tipo de excepción, se indica que el método puede lanzar una excepción de ese tipo y que los métodos que lo llamen deben manejar la excepción o propagarla a su vez.

Podemos lanzar nosotros manualmente una excepción  según los requisitos que hemos programado en nuestra aplicación (debemos propagarla también uso de throws). En caso de propagar una excepción de tipo checked no hace falta usar throws en la firma del método.

### Excepciones personalizadas

Se puede crear una excepción personalizada definiendo una clase que herede Exception.

### Try con recursos

Los "try con recursos" o "try-with-resources" en Java son una estructura de control de flujo que se utiliza para asegurar que los recursos se cierren correctamente después de ser utilizados, incluso en caso de excepciones.

En Java, es común que un programa utilice recursos externos como archivos, conexiones a bases de datos, sockets de red, entre otros. Es importante cerrar estos recursos correctamente después de usarlos, para evitar que queden abiertos y causen problemas en la aplicación o consuman recursos del sistema de manera innecesaria.

Antes de la introducción de la estructura "try con recursos", la forma común de manejar el cierre de recursos era utilizando bloques "finally" después del bloque "try". Esto era propenso a errores y hacía el código más complejo.

Un recurso debe implementar `AutoCloseable`. Con varios recursos, el cierre ocurre en orden inverso a la declaración. Si el bloque y un cierre fallan, la excepción principal conserva el fallo de cierre en `getSuppressed()`.

Desde Java 9 puedes escribir `try (resource)` con una variable previamente inicializada y final o efectivamente final. `Cleaner` tiene un ciclo de ejecución distinto y no forma parte del contrato de try-with-resources.

Si reasignas la variable, deja de ser efectivamente final. Modificar el estado interno del recurso no cambia esa propiedad de la referencia.

### Interfaz AutoCloseable

La interfaz "AutoCloseable" es una interfaz funcional introducida en Java 7, que se utiliza para implementar recursos que deben ser cerrados después de su uso.

La interfaz "AutoCloseable" define un único método llamado "close()", que se utiliza para liberar los recursos asociados con un objeto después de su uso. Los recursos que se deben cerrar pueden ser, por ejemplo, archivos, sockets de red, conexiones a bases de datos, entre otros.

Al implementar la interfaz "AutoCloseable", se garantiza que los recursos se cerrarán automáticamente cuando se utilizan en un bloque "try-with-resources", eliminando así la necesidad de tener que cerrar los recursos manualmente.

## Diagnóstico de archivos y cierre

| Situación | Elección y comprobación |
| --- | --- |
| Archivo pequeño con tamaño controlado | `Files.readString(path, UTF_8)` desde Java 11. En Java 8 usa un lector de `Files.newBufferedReader` con charset explícito. |
| Archivo grande o entrada no acotada | Lee incrementalmente con límite de bytes, líneas y tamaño de registro. Cierra `Files.lines` o el lector. |
| Resultado que debe publicarse entero | Escribe a un temporal del mismo sistema de archivos. Intenta `Files.move` con `ATOMIC_MOVE` y trata explícitamente `AtomicMoveNotSupportedException`. La visibilidad atómica y la durabilidad ante pérdida eléctrica son garantías distintas. |
| `AccessDeniedException` / `NoSuchFileException` | Comprueba ruta efectiva, identidad del proceso y permisos del directorio. Reproduce con un directorio temporal en vez de atrapar cualquier `IOException` y continuar. |

**Mínimo ejecutable · Java 8+.** Guarda como `CloseOrder.java`, compila con `javac -encoding UTF-8 CloseOrder.java` y ejecuta `java CloseOrder`. El bloque falla primero. El fallo de cierre se conserva como suprimido. Salida esperada `lectura / cierre`.

```java
import java.io.IOException;

public final class CloseOrder {
    public static void main(String[] args) {
        try {
            read();
            throw new AssertionError("Se esperaba IOException");
        } catch (IOException error) {
            Throwable[] suppressed = error.getSuppressed();
            if (!"lectura".equals(error.getMessage()) || suppressed.length != 1
                    || !"cierre".equals(suppressed[0].getMessage())) {
                throw new AssertionError(error);
            }
            System.out.println(error.getMessage() + " / " + suppressed[0].getMessage());
        }
    }

    private static void read() throws IOException {
        try (ClosingResource resource = new ClosingResource()) {
            resource.read();
        }
    }

    private static final class ClosingResource implements AutoCloseable {
        void read() throws IOException {
            throw new IOException("lectura");
        }

        @Override
        public void close() throws IOException {
            throw new IOException("cierre");
        }
    }
}
```

[API Files](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/nio/file/Files.html) · [Try-with-resources en JLS](https://docs.oracle.com/javase/specs/jls/se25/html/jls-14.html#jls-14.20.3)
