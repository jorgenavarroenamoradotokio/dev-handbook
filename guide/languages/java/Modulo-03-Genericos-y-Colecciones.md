---
id: "java-03"
title: "Java · Genéricos y colecciones"
technology: "java"
category: "languages"
type: "module"
module: 3
levels: ["L1", "L2", "L3"]
versions: ["8", "9", "10", "21"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Genéricos y colecciones

[Índice de Java](README.md) · [Anterior](Modulo-02-Programacion-Orientada-a-Objetos.md) · [Siguiente](Modulo-04-Entrada-Salida-y-Excepciones.md)

Aplica [encapsulación y contratos de tipos](Modulo-02-Programacion-Orientada-a-Objetos.md) a estructuras con requisitos de orden, igualdad, mutabilidad o coste.

## En este módulo

- [Diseñar un catálogo con invariantes](#diseñar-un-catálogo-con-invariantes)
- [Arrays y Colecciones](#arrays-y-colecciones)
- [Borrado de tipos y varianza](#borrado-de-tipos-y-varianza)

## Diseñar un catálogo con invariantes

**Completo y ejecutable · Java 8+.** Guarda como `StockCatalog.java`. Ejecuta `javac -encoding UTF-8 StockCatalog.java` y `java StockCatalog`. Las comprobaciones validan acumulación, orden de iteración y que la vista publicada es una copia independiente. La salida esperada es `{A-01=5, B-02=1}`. El ejemplo confina el mapa mutable a un solo hilo. Comparte únicamente la copia después de una publicación segura.

```java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Objects;

public final class StockCatalog {
    private final Map<String, Integer> stock = new LinkedHashMap<>();

    public void add(String sku, int quantity) {
        Objects.requireNonNull(sku, "sku");
        if (sku.trim().isEmpty() || quantity <= 0) {
            throw new IllegalArgumentException("Se requiere un SKU no vacío y una cantidad positiva");
        }
        stock.merge(sku, quantity, Math::addExact);
    }

    public Map<String, Integer> snapshot() {
        return Collections.unmodifiableMap(new LinkedHashMap<>(stock));
    }

    public static void main(String[] args) {
        StockCatalog catalog = new StockCatalog();
        catalog.add("A-01", 2);
        catalog.add("B-02", 1);
        catalog.add("A-01", 3);
        Map<String, Integer> snapshot = catalog.snapshot();
        catalog.add("A-01", 1);
        if (!new ArrayList<>(snapshot.keySet()).equals(Arrays.asList("A-01", "B-02"))
                || snapshot.get("A-01") != 5) {
            throw new AssertionError(snapshot);
        }
        System.out.println(snapshot);
    }
}
```

| Requisito | Alternativa | Coste o límite |
| --- | --- | --- |
| Acceso por índice y recorrido | `ArrayList` | Añadir al final es amortizado O(1). Insertar en medio desplaza elementos. |
| Existencia por clave, orden irrelevante | `HashMap` / `HashSet` | Acceso esperado O(1) con buena dispersión. Un cambio en igualdad de la clave tras insertar rompe la localización. |
| Orden de inserción o acceso | `LinkedHashMap` | Mantiene enlaces adicionales. El modo access-order modifica el orden de encuentro al acceder. |
| Rangos y clave ordenada | `TreeMap` / `TreeSet` | O(log n) para operaciones básicas. El comparador decide cuándo dos entradas ocupan la misma posición. |
| FIFO o pila en memoria | `ArrayDeque` | Operaciones de extremos amortizadas O(1). Sin claves nulas ni seguridad concurrente. |
| Prioridad | `PriorityQueue` | Consultar la cabeza es O(1), insertar o extraer es O(log n). Su iterador no garantiza orden de prioridad. |
| Inserción por extremos con contrato común | `SequencedCollection` / `SequencedMap` desde 21 | Consulta si la implementación admite modificaciones en ambos extremos. `reversed()` devuelve una vista. |

El contrato `equals` exige reflexividad, simetría, transitividad y consistencia. Objetos iguales deben tener el mismo `hashCode`; las colisiones son válidas. Donde una colección ordenada deba ajustarse al contrato de `Set` o `Map`, haz coherente el comparador con `equals`. Usa una clave con estado inmutable. `Collections.unmodifiableMap(m)` protege la interfaz de la vista. Copiar primero evita observar altas y bajas posteriores del mapa original. Las copias de colecciones son superficiales. `Map.copyOf` (10+) rechaza valores nulos y su orden de iteración queda sin especificar.

```mermaid
flowchart LR
    Model["Modelo: valida SKU y cantidad"] --> Map["Mapa mutable, propiedad del catálogo"]
    Map --> Copy["Copia defensiva: conserva orden"]
    Copy --> Caller["Vista no modificable para el consumidor"]
```

**Ejercicio L2.** Añade pruebas que intenten insertar una cantidad negativa, pisar un SKU con desbordamiento y modificar el resultado publicado. Verifica que el catálogo conserva invariantes tras cada fallo. [Guías de JUnit](../../testing/unit/JUnit.md) y [Mockito](../../testing/unit/Mockito.md).

## Arrays y Colecciones

Conjuntos de datos de un misto tipo a los que se les accede mediante una única variable. Cada dato tiene asociado un índice dentro del array empezando por la posición 0.

### Arrays unidimensionales y multidimensionales

Un array es una estructura de datos estática una vez definido su tamaño no se puede modificar. Los arrays se declaran de la siguiente manera tipoDato[posiciones] nombre.
Un array se crea como cualquier objeto a través del operador new, indicando entre corchetes el tamaño.
```java
int[] samples = new int[20]; // Cada elemento comienza en 0.
Integer[] boxed = new Integer[20]; // Cada elemento comienza en null.
int[] values; // Declaración; requiere asignación antes de leerse.
```

Para acceder al contenido de una posición se le indica entre corchetes el índice del elemento

El tamaño se consulta con el campo `array.length`. El último índice de un array no vacío es `array.length - 1`.

Los array se recorren usando estructuras repetitivas como for y foreach.
Los array multidimensionales es una red de varias dimensiones como su nombre nos indica en dos, tres, cuatro… dimensiones, funcionan igual que los unidemsionales, pero usando dos punteros.
Se pueden declarar como `int[][] matrix;` o `int[][][] cube;`. Cada componente del array externo puede referenciar otro array.
Existen arrays irregulares, que son aquellos que a la hora de crear un array multidimensionales, se puede dejas las ultimas dimensiones sin asignar tamaño.
A cada posición definida se le puede asignar un array con tantas dimensiones como queden sin tamaño. Importante no se pueden dejar dimensiones intermedias sin asignar tamaño
ej.
```java
int[][][] cube = new int[6][][]; // Cada plano empieza en null.
```
Si se inicializa asi en cada posición deberemos de asignar las dimensiones de cada fila
Igual que con los array de una dimensión, un array multidimensional puede declararse, crearse e inicializarse en una única instrucción. Se puede dejar las últimas dimensiones sin asignar tamaño e inicializarlas después.

### Genéricos

Los genéricos parametrizan clases, interfaces y métodos. Declara el parámetro como `<T>` y utiliza el diamante `<>` en una construcción donde el compilador pueda inferirlo. Los argumentos de tipo son tipos de referencia.

Ej.
```java
java.util.List<String> labels = new java.util.ArrayList<>();
```

En una declaración, `<T extends Number>` acota T. En un tipo de uso, `List<? extends Number>` representa una lista de un subtipo desconocido de Number y `List<? super Integer>` una lista de un supertipo desconocido de Integer. Los parámetros declarados con nombre admiten cotas superiores; `super` se usa como cota inferior de un comodín.

Una clase no genérica puede incluir métodos que utilicen un tipo genérico (en parámetros o como resultados). Se incluirá la expresión <T> en la definición del método.

#### Iterables

Es un objeto que puede ser recorrido mediante un enhanced for. Los objetos iterables implementan la interfaz java.lang.Iterable, que entre sus métodos más destacados esta Iterator<T> iterato(). Devueleve un objeto Iterator. Las listas y los conjuntos de son ejemplos de objetos iterables.

El objeto tipo cursor que permite recorrer el contenido de un Iterable es Iterator del cual destacan los métodos hasNext (Indica si hay más elementos que recorrer) y next se desplaza al siguiente elemento y devuelve una referencia al mismo.

#### Collection

Una colección (Collection) en Java es un objeto que agrupa elementos similares en una estructura de datos única y que se puede utilizar para manipular y almacenar los datos de manera eficiente. Las colecciones proporcionan una manera flexible y conveniente para trabajar con grupos de objetos, como matrices o listas, y ofrecen una amplia gama de funcionalidades para agregar, eliminar, buscar y modificar elementos.

Las colecciones se utilizan comúnmente en Java para almacenar datos de manera dinámica, es decir, sin tener que especificar el tamaño de la colección de antemano. Algunos ejemplos de colecciones incluyen Listas (List), Conjuntos (Set), Mapas (Map), Colas (Queue) y Pilas (Stack). Cada tipo de colección tiene sus propias características y métodos específicos, lo que las hace útiles en diferentes situaciones y aplicaciones.

#### Listas

Es una agrupación de objetos donde cada elemento tiene una posición asociada a partir del orden de llegada, siendo 0 la posición del primer elemento. Las listas implementa la interfaz List que a su vez implementa Collection. Son colecciones de tipo genérico (preparadas para admitir cualquier objeto Java), La principal clase de colección que se usa es ArrayList.

Las listas generadas con Arrays.asList son listas fijas que no admite inserciones ni eliminaciones.
Las listas generadas con List.of y con List.copyOf(copiar de otra lista) son listas Inmutables, no admite la eliminación, modificación e inserciones de elementos, ni valores null, no permite ordenarlo.

Principales métodos para listas
-	Add(dato): añade el dato a la colección y lo colocal al final de la misma.
-	Add(int pos, dato):  añade el elemento a la posición indicada, desplazando hacia adelante los que se encuentren en dicha posición(las posiciones deben de existir).
-	Set(int pos, dato): sustituye el elemento existente en la posición indicada por el nuevo dato suministrado como parámetro. Devuelve el elemento sustituido.
-	Size(): Devuelve el total de elementos de la colección.
-	Get(int pos): Devuelve el elemento que ocupa la posición indicada. Si la posición es menor que 0 o mayor o igual que size(), se producirá una excepción.
-	Remove(int pos): Elimina el elemento que ocupa la posición indicada y lo devuelve. Si la posición es menor que 0 o mayor o igual que size, se producirá una excepción.
-	Remove(objeto): Elimina el elemento indicado en caso de que exista. Devuelve true si dicho elemento estaba presente en la colección. Si hay más de un elemento, elimina la primera ocurrencia.

Recorrer una lista
-	Un bucle estándar for
-	Un bucle for each
-	Método forEach (usando programación funcional)


#### Tablas

En Java, un Map es una colección de elementos que se almacenan como pares clave-valor. Cada elemento en un Map consiste en una clave única que se utiliza para acceder a su valor correspondiente. Los Map son útiles para asociar una clave con un valor, y para recuperar rápidamente el valor asociado con una clave determinada.

Java proporciona varias implementaciones de la interfaz Map, cada una de las cuales tiene diferentes características y se utiliza para diferentes propósitos. Algunas de las implementaciones más comunes incluyen HashMap, TreeMap(ordenados por clave), LinkedHashMap, Hashtable.

`Map.ofEntries` (9+) y `Map.copyOf` (10+) devuelven mapas no modificables y rechazan claves y valores nulos. Los objetos que contienen pueden ser mutables.

Principales métodos para mapas
-	Put(clave, valor):Añade el dato a la colección y le asocia la clave indicada como primer parámetro. Si ya existiera esa clave, el valor existente será sustituido por el nuevo. Admite claves null.
-	putIfAbsent(clave, valor): Añade la entrada en caso de que la clave no exista o tenga asociado el valor null.
-	Get(clave): Devuelve el dato que tenga asociada dicha clave. Si no hay ninguno , devolverá null
-	Size(): devuelve el tamaño de la colección
- Remove(clave): elimina el dato que tenga dicha clave asociada y devuelve el elemento eliminado.
-	containsKy(clave):Indica si hay algún elemento en la colección con dicha clave asociada.
-	ContainsValue(valor): Indica si el elemento está presente en la colección.

Recorrer una tabla
-	Usando values (): retorna una lista de los valores, se recorren con for each.
-	Usando keySet(): devuelve el conjunto de claves de la tabla, se recorren con for each.
-	Metodo forEach (usando lambdas).

##### TreeMap

Es similar a HashMap, con la diferencia de que los objetos están ordenados por la clave. Si la clave es numérica se ordenaría de menor a mayor.

#### Conjuntos

En Java, un Set es una colección que no permite elementos duplicados. Esto significa que si agregas un elemento a un Set que ya se encuentra en él, el Set no se modificará. La interfaz Set es parte del framework de colecciones de Java y extiende la interfaz Collection. Algunas de las características que distinguen a un Set de otras colecciones son:

-	No se permiten elementos duplicados: si intentas agregar un elemento que ya se encuentra en el Set, no se agregará.
-	No tiene orden específico: los elementos del Set no tienen un orden definido.
-	Operaciones de conjunto: la interfaz Set proporciona métodos para realizar operaciones comunes de conjunto, como la unión, intersección y diferencia.

Existen varias implementaciones de la interfaz Set en Java, como HashSet, LinkedHashSet, y TreeSet. Cada implementación tiene sus propias características y ventajas, por lo que es importante seleccionar la implementación correcta para la tarea que se está realizando.

`Set.of` (9+) y `Set.copyOf` (10+) devuelven conjuntos no modificables. Sus elementos pueden ser mutables y no se admiten valores nulos.

Principales métodos para los set
-	Add (dato): añade el dato a la colección si no está presente. Devuelve true si lo ha podido añadir
-	Remove(dato): Elimina el elemento si se encuentra en la colección
-	Size: Devuelve el tamaño de la colección
-	Contains: Devuelve true si el objeto existe en la colección.

Recorrer un set
-	Usando for each.
-	Método forEach (usando lambdas).

#### Colas dobles (Cola y pila)

Un "Deque" (también conocido como "Double Ended Queue") en Java es una estructura de datos que permite la inserción y eliminación de elementos en ambos extremos de la cola. La interfaz `Deque` pertenece al paquete `java.util` y se puede usar para implementar una cola doblemente terminada. Esta interfaz extiende `Queue` y proporciona métodos adicionales para agregar y eliminar elementos tanto en el frente como en la parte posterior de la cola. Los métodos "addFirst()" y "addLast()" se utilizan para agregar elementos al principio y al final de la cola, respectivamente. Los métodos "removeFirst()" y "removeLast()" se utilizan para eliminar elementos del principio y del final de la cola, respectivamente. Además de los métodos de cola estándar, la interfaz Deque también proporciona métodos adicionales para acceder a los elementos en ambas direcciones, como "getFirst()" y "getLast()".

A la hora de crear un Deque no tenemos métodos de factorías sino que se crean directamente usando el operador new

Principales métodos para los deque
-	Add (dato): añade el dato al final de Deque, comportándose como una cola.
-	Push (dato): Añade el elemento a la cabecera del Deque comportándose como una  pila.
-	poll: Extrae y elimina el elemento de la cabecera.
-	Remove: extra y elimina el elemento de la cabecera.
-	Peek y element: Devuelven el elemento de cabecera, pero sin eliminarlo.
-	Size: Indica el tamaño de la colección.

Recorrer un deque
-	Usando for each.
-	Método forEach (usando lambdas).

### Ordenar arrays y listas

Este tipo de colecciones pueden ser ordenados según el orden natural de los objetos. Este orden natural se define a través de la interfaz Comparable, que deberá ser implementada por los objetos que ordena. Si las clases no implementan Comparable, se deberá definir el orden natural en otra interfaz llamada Comparator.

#### La interfaz comparable

Es una interfaz con un único método llamado compareTo donde se define la lógica de aplicación. Esta interfaz es implementa por clases de envoltorio y String. Para poder ordenar listas y arrays de otro tipo de objetos, sus clases deberán implementar esta interfaz.

Métodos de ordenación
-	Para los arrays usamos el método sort.

#### La interfaz Comparator

`Comparator<T>` define un criterio externo a la clase. `Comparable<T>` define el orden natural. Puedes combinar criterios con `Comparator.comparing(...).thenComparing(...)`.

-	Para arrays usamos Arrays.sort
-	Para List usamos sort.

#### Búsqueda binaria

Los Arrays proporcionan el siguiente método para realizar una búsqueda en un array.

- `Arrays.binarySearch(array, value)` requiere orden previo con el criterio de búsqueda. Un resultado negativo codifica `-(puntoDeInserción) - 1`. Si hay duplicados, no garantiza cuál devuelve.
- `Arrays.compare(array1, array2)` (Java 9+) compara lexicográficamente. El resultado es negativo, cero o positivo según el orden. No presupongas magnitud 1.

- `Arrays.mismatch(array1, array2)` (Java 9+) devuelve el índice de la primera diferencia o `-1` si coinciden. Si uno es un prefijo estricto del otro, devuelve la longitud del más corto.

## Borrado de tipos y varianza

Usa `List<? extends T>` como fuente de valores T y `List<? super T>` como destino de escritura de T. `List<Integer>` y `List<Number>` son tipos invariantes. Los arrays son covariantes y comprueban el tipo de almacenamiento en ejecución, por lo que un `String[]` visto como `Object[]` puede lanzar `ArrayStoreException`. Por borrado de tipos, un método `f(List<String>)` y otro `f(List<Integer>)` tienen la misma erasure y no se pueden sobrecargar juntos. Evita raw types y limita cualquier supresión de advertencias a la operación que puedas justificar.

[API Collections](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Collections.html) · [JEP 431](https://openjdk.org/jeps/431)
