---
id: "java-05"
title: "Java · Programación funcional y Java moderno"
technology: "java"
category: "languages"
type: "module"
module: 5
levels: ["L2", "L3"]
versions: ["8", "11", "14", "15", "16", "17", "21"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Programación funcional y Java moderno

[Índice de Java](README.md) · [Anterior](Modulo-04-Entrada-Salida-y-Excepciones.md) · [Siguiente](Modulo-06-Concurrencia-y-Paralelismo.md)

Partiendo de [colecciones y genéricos](Modulo-03-Genericos-y-Colecciones.md), usa funciones y pipelines. Los cambios de sintaxis se indican por versión y separan la forma moderna de la compatible con Java 8.

## En este módulo

- [Clase Optional](#clase-optional)
- [Expresiones lambda](#expresiones-lambda)
- [Referencia a métodos](#referencia-a-métodos)
- [Stream](#stream)
- [Novedades en versiones posteriores a Java 11](#novedades-en-versiones-posteriores-a-java-11)
- [Contrato de un pipeline en producción](#contrato-de-un-pipeline-en-producción)

## Clase Optional

La clase Optional en Java es una clase introducida en Java 8 que se utiliza para representar un valor que puede o no estar presente. Un `Optional` presente contiene un valor distinto de `null`. `Optional.empty()` representa ausencia y puede ser el resultado de un método aunque no use streams.

La clase Optional se utiliza para evitar excepciones de tipo NullPointerException que pueden ocurrir al trabajar con referencias nulas. Al usar Optional, en lugar de devolver un valor nulo, se devuelve una instancia de Optional que puede contener un valor nulo o no nulo.
La clase Optional tiene métodos para verificar si el valor está presente o no, para obtener el valor si está presente, o para obtener un valor predeterminado si el valor no está presente.

-	Get: Devulebe el valor encapsulado. So no hay ningún valor, lanza una excepción de tipo NoSuchElementException.
- `orElse(value)` devuelve el valor presente o el alternativo, cuyo argumento se evalúa antes de llamar. `orElseGet(supplier)` solo ejecuta el proveedor cuando el Optional está vacío.
-	isPresent: Permite comprobar si contiene o no algún valor.

Existen las variantes OptionalInt y OptionalDouble que encapsulan los tipos primitivos.

## Expresiones lambda

### ¿Qué es una interfaz funcional?

Una interfaz funcional es una interfaz de Java que contiene solo un método abstracto, también conocido como "método de función única". Esta característica es clave para el uso de funciones lambda en Java. Las interfaces funcionales se utilizan en el contexto de la programación funcional para permitir que una función sea tratada como un objeto y, por lo tanto, sea pasada como argumento a otra función. En otras palabras, se utilizan como un medio para permitir la programación funcional en Java. La anotación @FunctionalInterface se utiliza para indicar que una interfaz es una interfaz funcional. Esta anotación no es obligatoria, pero es recomendable para evitar errores.

### ¿Qué es?

En Java, las funciones lambda son una característica introducida en Java 8 que permite crear funciones anónimas de una manera más concisa y fácil de leer. Una función lambda se define como una expresión que representa una función sin nombre que se puede pasar como argumento a otro método o función. Las funciones lambda son funciones de un solo método que no requieren una declaración formal, un modificador de acceso o un nombre.
Las funciones lambda son útiles para simplificar el código al evitar la necesidad de crear clases anónimas para implementar interfaces funcionales. Además, permiten una programación funcional más natural y menos verbosa en Java.
Las funciones lambda se definen utilizando una sintaxis reducida que hace uso de la flecha
"->". La parte izquierda de la flecha representa los parámetros de la función y la parte derecha representa el cuerpo de la función.

Por ejemplo, la siguiente expresión lambda toma dos argumentos y devuelve la suma de ellos:
Ejemplo conceptual. `(int a, int b) -> a + b` puede implementar `IntBinaryOperator`.


Los parámetros pueden indicar o no el tipo.
La lista de parámetros se puede indicar o no entre paréntesis (obligatorio si hay dos o más) y también si se indica el tipo. En caso de devolver un resultado la implementación puede omitir la palabra return si consta de una sola instrucción.

### Inferencia de tipos

La utilidad de la indiferencia se usa principalmente para determinados tipos de anotaciones en la definición de los parámetros del método, por ejemplo @NotNull var c.

Es posible inferir el tipo en los parámetros de las expresiones lambda, aunque no se puede combinar inferencia de tipos y tipos específicos en una misma expresión.

### Interfaces funcionales asociadas a expresiones lambda

Conjunto de interfaces funcionales incorporadas en Java SE 8 dentro del paquete java.util.function. Utilizadas como argumentos en métodos que manipulas datos para el establecimiento de criterios de filtrado, operación sobre elementos, transformación etc.
Existen variantes para los datos primitivos sobre todo para int, long y double. Estas variaciones son:
-	IntPredicate
-	IntFunction
-	IntConsumer
-	IntSupplier
-	IntUnaryOperator.

#### Interfaz Predicate

La interfaz Predicate es una interfaz funcional en Java que se utiliza para representar una función que toma un objeto y devuelve un valor booleano. Esta interfaz se utiliza comúnmente para la evaluación de condiciones y filtrado de datos en colecciones.
La interfaz Predicate tiene un único método abstracto llamado test().

La interfaz Predicate también tiene varios métodos predeterminados (default methods) que se pueden utilizar para combinar o negar predicados. Estos métodos incluyen:

-	and(Predicate<? super T> other): devuelve un predicado que representa la combinación lógica AND de este predicado y otro predicado dado.
-	or(Predicate<? super T> other): devuelve un predicado que representa la combinación lógica OR de este predicado y otro predicado dado.
-	negate(): devuelve un predicado que representa la negación lógica de este predicado.
Tiene una variante que es BiPredicate con dos parametros.

#### Interfaz Function

La interfaz Function es una interfaz funcional en Java que se utiliza para representar una función que toma un objeto de entrada de un tipo y produce un objeto de salida de otro tipo. En otras palabras, se utiliza para transformar un objeto de un tipo a otro.
La interfaz Function tiene un único método abstracto llamado apply() que toma un objeto de entrada y devuelve un objeto de salida.
Tiene varios métodos predeterminados que se pueden utilizar para combinar funciones. Estos métodos incluyen:
-	andThen(Function<? super T, ? extends V> after): devuelve una función que representa la composición de esta función y otra función dada.
-	compose(Function<? super V, ? extends T> before): devuelve una función que representa la composición de esta función y otra función dada, en orden inverso.
-	identity(): devuelve una función identidad que simplemente devuelve su argumento sin transformación.

Tiene una variante que es BiFunction con dos parametros.

#### Interfaz Consumer

La interfaz Consumer es una interfaz funcional en Java que se utiliza para representar una operación que toma un objeto de entrada de un tipo y no devuelve nada. En otras palabras, se utiliza para realizar alguna operación o efecto secundario en un objeto sin producir ningún resultado. La interfaz Consumer tiene un único método abstracto llamado accept() que toma un objeto de entrada y no devuelve nada.

Tiene varios métodos predeterminados que se pueden utilizar para combinar o encadenar consumidores. Estos métodos incluyen:
-	andThen(Consumer<? super T> after): devuelve un consumidor que representa la composición de este consumidor y otro consumidor dado.

Tiene variante BiConsumer.

#### Interfaz Supplier

La interfaz Supplier es una interfaz funcional en Java que se utiliza para representar una función que no toma ningún argumento y devuelve un objeto de un tipo determinado. En otras palabras, se utiliza para generar o proveer un valor sin tomar ningún parámetro de entrada. La interfaz Supplier tiene un único método abstracto llamado get() que no toma argumentos y devuelve un objeto de un tipo determinado.

#### Interfaz UnaryOperator

La interfaz UnaryOperator es una interfaz funcional en Java que extiende la interfaz Function. Se utiliza para representar una función que toma un objeto de un tipo determinado y devuelve un objeto del mismo tipo. En otras palabras, se utiliza para realizar una operación en un objeto y devolver el mismo objeto actualizado. Tiene versión para datos primitivos.
La interfaz UnaryOperator tiene un único método abstracto llamado apply() que toma un objeto de un tipo determinado y devuelve el mismo objeto actualizado
Tiene varios métodos predeterminados que se pueden utilizar para combinar o encadenar operadores. Estos métodos incluyen:
-	compose(Function<? super T, ? extends T> before): devuelve una función que representa la composición de este operador y otra función dada.
-	andThen(Function<? super T, ? extends T> after): devuelve una función que representa la composición de este operador y otra función dada.

Posee una variante BinaryOperator equivalente a BIFunction.

## Referencia a métodos

Es una funcionalidad que puede sustituir a una expresión lambda cuya única instrucción consiste en la llamada a un método. El compilador infiera las variables dadas por parámetro en el argumento del método
<table>
  <tr>
    <th>Tipo de referencia</th>
    <th>Referencia método</th>
    <th>Expresion lambda</th>
  </tr>
  <tr>
    <th>Método estático</th>
    <td>String::valueOf</td>
    <td>s->String.valueOf(s)</td>
  </tr>
  <tr>
    <th>Método de un objeto especifico</th>
    <td>Var r = new Random()
    r::nextInt</td>
    <td>Var r = new Random()
    n -> r::nextInt(n)</td>
  </tr>
  <tr>
    <th>Método arbitrario</th>
    <td>String::equals</td>
    <td>(s1,s2) -> s1.equals(s2)</td>
  </tr>
  <tr>
    <th>Método constructor</th>
    <td>Person::new</td>
    <td>a -> person(A)</td>
  </tr>
</table>

## Stream

Un stream es una secuencia de elementos que se procesa mediante un pipeline secuencial o paralelo. Los streams proporcionan una forma de trabajar con colecciones de datos de manera más flexible, legible y concisa, utilizamos la interfaz Stream de java.util.stream.
En términos generales, un stream se compone de tres elementos principales:
- Origen de datos: Es la fuente de datos, como un arreglo, una lista o una fuente de entrada / salida.
-	Operaciones intermedias: Son las operaciones que se realizan en los datos mientras se procesan en el stream, como filtrar, mapear o ordenar.
-	Operaciones terminales: Son las operaciones finales que se realizan en los datos del stream, como contar, reducir o recolectar los elementos en una colección.

Los streams en Java permiten el procesamiento de grandes cantidades de datos de manera eficiente y efectiva, utilizando el paradigma de programación funcional. También permiten el procesamiento de datos de forma paralela y asíncrona, mejorando aún más el rendimiento y la eficiencia en la manipulación de grandes volúmenes de datos.

Los stream tiene versiones para los datos primitivos, estas versiones son IntStream, LongStream y DoubleStream.

Su funcionamiento es simple, recorre los datos desde el principio hasta el final y durante el recorrido realiza algún tipo de cálculo u operación. Una vez consumido, el stream no puede reutilizarse. El consumo terminal no equivale a cerrar un recurso asociado. Usa try-with-resources con fuentes como `Files.lines()`.

Los stream se pueden crear a partir de una colección, un array (Arrays.stream(array)), una seride discreta de datos (Stream.of(2.4,7.4,9.1)) o a partir de un rango de datos(IntStream.range(1,10)).

### Principales métodos de Stream

Métodos intermedios: El resultado de su ejecución es un nuevo Stream. Esto sucede cuando se filtra y transforma datos, ordenación…
Métodos finales: Generan un resultado. Puede ser void o devolver un valor resultado de alguna operación. Esto sucede con cálculo de operaciones, búsquedas reducción…
- Conteo y procesado (métodos finales)
  *	Long count. Devuelve el número de elementos de un Stream
  *	Void forEach. Realiza una acción para cada elemento del stream.
-	Extracción de datos (métodos intermedios)
  *	Stream Distinct. Devuelve un Stream eliminado los elementos duplicados, según aplicación de equals().
  * Stream limit. Devuelve un nuevo Stream con lo n primeros elementos del mismo.
  * Stream skip. Devuelve un nuevo Stream, saltándose los n primeros elementos.
-	Comprobaciones (métodos finales)
Funcionan en modo cortocircuito, es decir, si encuentra un elemento que cumple la condición no comprueba más.
  *	Boolean anyMatch: Devuelve true si algún elemento del Stream cumple con la condición del predicado.
  *	Boolean allMatch: Devuelve true si todos cumplen con la condición del predicado.
  *	Boolean noneMatch: Devuelve true si ninguno cumple con la condifcion del predicado.
- Filtrado (Método Intermedio)
  *	Stream filter: Aplica un filtro sobre el Stream, devolviendo un nuevo Stream con los elementos que cumplen el predicado.
- Búsquedas (Métodos finales)
  *	Optional findFirst(): Devuelve el primer elemento del Stream, o un Optional vacio si no hay nada
  *	Optional findAny(): Devuelbe cualquiera de los elementos del Stream.Normalmente, el primero
-	Obtención de extremos (Métodos finales)
  *	Optional max: Devuelve el mayor de lo elementos, según el criterio de compracion del objeto Comparator.
  *	Optional mix: Operación contraria a max.
-	Transformacion (Métodos intermedios)
  *	Stream map: Transforma cada elemento del Stream en otro según el criterio definido por el objeto Function que se le pasa como parámetro.
  *	IntStream mapToInt: Aplica una función a cada elemento del Stream que genera un int de cada elemento. El resultado se devuelve como IntStream.
  *	flatMap: Devuelve un nuevo Stream, resultante de unir los Streams generados por la aplicación de una función sobre cada elemento.
- Procesamiento intermedio (Método intermedio)
  *	Stream Peek: Aplica el consumer a cada elemento del Stream, devolviendo un nuevo stream idéntico para continuar con la manipulación de los elementos. Las operaciones se aplican en modo Lazy(se queda en memoria) y solo serán operativas tras una operación final.
-	Ordenacion (Métodos intermedios)
  *	Stream sorted: Devuelbe un Stream con los elementos ordenados, según el orden natural de los mismos
  *	Stream sorted(Comparator): Devuelve un Stream con los elementos ordenados según el criterio de comparación especificado.
-	Reducción (Método final)
  *	Optional reduce: Realiza la reducción de los elementos del stream a un único valor, utilizando la función proporcionada como parámetro.

### Collect

-	Reducción
  *	 R collect: Devuelve un List, Map, o Set con los datos del Stream, en función de la implementación de Collector proporcionada.
-	Agrupación
  *	Collector groupingBy: Devuelve un Collector que implementa una agrupación de tipo  groupBy. El método recibe como parámetro un objeto Function con el crtiterio de agrupación. Con este tipo de Collector la llamada a collect devolverá un Map de listad. Cada elemento map a tiene una clave, que es el dato por el que se hace la agrupación y un valor con la lista de objetos de cada grupo.
-	Partición
  *	Collector partitioningBy: Devuelve un Collector para generar una agrupación Map de clave boolean y valor lista de objetos. El método recibe como parámetro un predícate para aplicar la condición a cada elemento, de modo que los que la cumplan serán agregados en una lista con clave true, y los que no en otra lista con clave false.
-	Otros usos
  *	Podemos convertir un Stream en un colección inmutable gracias al método toUnmodifiableList o toUnmodifiableSet
  *	Collector averagingDouble: Permite calcular la media a partir de los valores devueltos por la función. Existe también averagingInt y averagingLong.
  *	Collector summingInt: Permite calcular la suma a partir de los valores devueltos por la función. Existe summingLong y summingDouble.
  * `Collectors.joining` concatena elementos `CharSequence`. Convierte antes otros tipos con `map`.

### Stream en paralelo

Un stream paralelo puede dividir la fuente con su `Spliterator` y combinar resultados parciales. El paralelismo puede tener más coste que el trabajo útil. Mide particionado, combinación, orden, contención y cardinalidad. Usa `parallelStream()` o `parallel()` si la semántica y las medidas justifican el cambio.

Un pipeline paralelo puede conservar su orden de encuentro, dependiendo de la operación terminal. `forEach` no lo garantiza. `forEachOrdered` sí respeta el orden cuando existe. `sequential()` configura el pipeline completo, sin crear una fase secuencial aislada.

#### Referencias a métodos

Usa la [tabla de referencias a métodos](#referencia-a-métodos). En un stream, el tipo de la operación intermedia o terminal aporta el contexto para resolver la referencia.

#### Stream de tipos primitivos

Las interfaces IntStream, DoubleStream y LongStream, cuyos objetos son obtenidos los métodos mapToInt, mapToDouble y mapToLong, respectivamente, proprcionan los siguientes métodos de cálculo:
-	Sum: Método final que devueleve la suma de todos los elementos del stream.
-	Average:Metodo final que devuelve la media encapsulada en un OptionalDouble en los tres casos.
-	Max y min: Devuelve el mayor y menos de los números respectivamente. En DoubleStream  y LongStream el tipo de devolución es OptionalDouble y OptionalLong, respectivamente.

## Novedades en versiones posteriores a Java 11

Esta sección conserva los hitos de Java 12 a 17. `java.time` se introdujo en Java 8 y se mantiene aquí como referencia.
-	Mejoras en instrucciones switch
-	Bloque de texto
-	Coincidencia de patrones en instance of
-	Records
-	Clases e interfaces sealed
-	Manipulación de fechas con java.time

### Instrucción switch

Múltiples valores en case.
Desde la versión Java 14, la clausula case de un switch puede incluir varios valores separados por “,”
Al igual que un case simple, lo valores del case múltiple deben ser literales, constantes o tipos enumerados.
Ejemplo case 2, 3, 4

#### Expresiones switch

Desde java 14, es posible utilizar la instrucción switch para devolver un resultado en una expresión.
Ejemplo
```java
int score = 4;
String result = switch (score) {
    case 1, 2, 3, 4 -> "Suspenso";
    default -> "Revisar";
};
```

#### Sintaxis expresiones switch

Se utiliza -> en lugar de “:” para indicar las instrucciones de cada bloque case.
Si hay más de una instrucción, se delimita por llaves y el valor se devuelve mediante la instrucción yield:
No se utiliza la instrucción break.
Es obligatorio el uso de default, salvo que estén contemplados todos los posibles valores en los case.

### Bloques de texto

Desde Java 15, un bloque de texto usa tres comillas ASCII dobles en cada delimitador. Tras el delimitador de apertura va un salto de línea. El compilador normaliza finales de línea y elimina sangrado incidental. La posición del delimitador de cierre influye en el sangrado y en el salto final.
Es muy útil, por ejemplo, para JSON.
Se representan todos los caracteres der la cadena, incluidos saltos de línea.
Importante, el delimitador de inicio en línea debe der ser independiente.

#### Espacios

En bloques de texto multilínea, los espacios antes del salto de línea son eliminados automáticamente, a no ser que se indiquen explícitamente (carácter \s).
Si no queremos que se introduzca un salto al final de cada línea, se utilizara el símbolo (\)
No podrá indicarse ningún carácter después de dicho símbolo.

#### Indentación

En java 12 la clase String incorpora el método indent(int) para añadir espacios en una cadena.
Añade tantos espacios al principio de cada línea como se indiquen en el número, si ese es negativo los elimina.
Incluye un salto de línea final si no existe.

#### StripIndent

Método incorporado a la clase String en java 15 que, tras una concatrenacion, elimina los espacios existentes antes de un salto de línea.

### Coincidencias de patrones con instanceof

Es un operador que se utiliza para comprobar si un objeto es de un determinado tipo. El operador devuelve un valor booleano que indica si el objeto dado es una instancia de la clase especificada, o una instancia de una subclase de la clase especificada. En caso de no existir una relación de herencia entre el tipo del objeto y la clase indicada como segundo operador, se dará un error de compilación.
Desde Java 16 se puede realizar instanceof para asignar el objeto a una variable del tipo específico, sin realizar un cast.

```java
Object input = "Java";
if (input instanceof String text) {
    System.out.println(text.length());
}
```

### Records

Es un tipo de dato introducido en la versión 16 de Java, que se utiliza para representar datos inmutables en forma de objetos. Un record se define mediante la palabra clave "record" seguida del nombre del tipo y una lista de campos separados por comas.

Los componentes de un record son referencias o valores almacenados en campos finales. Un componente mutable sigue siendo mutable. Protege las fronteras con copias defensivas cuando el dominio requiera inmutabilidad. Un record es implícitamente final, extiende `java.lang.Record` y puede implementar interfaces.

Además de los campos, un registro también puede tener constructores, métodos y otros elementos típicos de una clase en Java. Los registros son una alternativa a las clases de Java para representar datos inmutables, pero se diferencian en que se diseñan para tener menos verbosidad y para ser más fáciles de escribir y leer que las clases convencionales.

Genera de forma automática:
-	Los atributos de la clase
-	La implementación del constructor
-	Métodos para recuperación de valores
- Implementaciones de `equals`, `hashCode` y `toString`, salvo si el record aporta las suyas. Los accessors usan el nombre del componente, sin prefijo `get`.

#### Constructor compacto

Un constructor canónico compacto es sintaxis exclusiva de records. Permite validar o normalizar parámetros por nombre. Al finalizar normalmente, Java inicializa los campos con los parámetros resultantes.
Ejemplo conceptual desde Java 16. `record Tags(List<String> values) { Tags { values = List.copyOf(values); } }` requiere importar `java.util.List`. La copia sigue siendo superficial.

#### Sobrecarga de constructores

Se pueden incluir constructores adicionales, pero siempre tendrán que llamar al canónico (creado por defecto).

### Sealed clases

Una clase sellada (sealed class) es una clase que se define con una restricción sobre las subclases que se pueden crear. En otras palabras, una clase sellada especifica qué clases pueden ser subclases directas de ella y, por lo tanto, restringe la jerarquía de herencia de la clase.

Para declarar una clase sellada en Java, se utiliza la palabra clave "sealed" antes de la palabra clave "class", seguida de la lista de clases permitidas para heredar de esta clase.
-	Las subclases, deben ser declaradas como non-sealed, sealed o final.
-	Todas las clases implicadas deben formar parte del mismo modulo o, en caso de ser módulos anónimos, deben de estar en el mismo paquete.
-	Cada clase permitida, debe extender directamente la sealed class.
-	Las subclases deben ser definidas obligatoriamente con alguno de los modificadores: non-sealed, sealed, final.
-	Si una subclase permitida se define como non-sealed, todas las subclases de esta tendrían acceso a la clase base.
-	Sealed también puede ser aplicado a interfaces, permitiendo la herencia e implementación solo a ciertas interfaces y clases.
-	En el caso de una interfaz permitida esta solo podrá ser declarada como non-sealed o sealed, nunca final.

### Manipulación de fechas con java.time

Desde java 8, se incluyen las siguientes clases en java.time, para la manipulación de fechas y horas.
No disponen de constructores públicos.
Se crean a través del métodos estáticos (of).
Los valores erróneos provocarían una excepción.
-	LocalDate: Manipulación de fechas, formato local.
-	LocalTime: Manipulación de horas.
-	LocalDateTime: Manipulación de fechas más horas.
-	ZonedDateTime: Manipulación de fechas y horas en zona horaria.
-	Instant: Instante de tiempo concreto.
-	Period: Manipulación de periodo de tiempos.
-	Duration: Manipulación de periodo de horas.

Se pueden crear objetos de fecha-hora, a partir de una cadena de caracteres con el formato estándar de fecha/hora. Si la cadena tiene un formato incorrecto se produce una excepción de tipo DateTimeException (por defecto la fechas son yyyy-MM-ddTHH:mm:ss). Aunque se puede indicar que la cadena tiene un formato especifico usando DateTimeFormatter.ofPattern
Para manipular las calses anterirores, disponemos de métodos para obtener una nueva fecha resultante de la suma-resta de una cantidad. Estos métodos no modifican el valor original, dado que los objetos son inmutables ya que retornan un valor.

La clase instant se encarga de representar un momento de tiempo concreto en la zona GMT, se pueden crear a partir de un ZonedDateTime.

La clase Period representa un periodo de tiempo, medido en años, meses y días, se pueden sumar/restar periodos de tiempo a objetos de fecha, pero no a LocalTime (UnsupportedTemporalTypeException). Mediante el método estático between de Period se puede obtener el intervalo de tiempo entre dos fechas en formato Period. Únicamente puede utilizarse con objetos LocalDate.

La clase duration, representa un intervalo de tiempo medido en horas, minutos, segundos. Se puede sumar/restar duraciones a objetos de hora, pero no a objetos LocalDate. Mediante el método estático between de Duration se puede obtener el intervalo de tiempo entre dos fechas en formato Duration. Se puede utilizarse con objetos que contengan datos de hora.

Los cambios de hora se tienen en cuenta la manipulación de objetos ZonedDateTime.

## Contrato de un pipeline en producción

- Antes de elegir stream paralelo comprueba el orden de encuentro, la asociatividad de la reducción y la granularidad de cada tarea. `forEachOrdered` preserva el orden cuando existe. `sequential()` cambia el modo del pipeline en conjunto. Usa `Stream.toList()` (16+) si el consumidor admite un resultado no modificable. Para mutabilidad explícita usa `Collectors.toCollection(ArrayList::new)`.

[Streams en Java SE](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/stream/package-summary.html)
