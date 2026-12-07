---
id: "java-06"
title: "Java · Concurrencia y paralelismo"
technology: "java"
category: "languages"
type: "module"
module: 6
levels: ["L2", "L3", "L4"]
versions: ["8", "11", "17", "21", "24", "25", "27"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Concurrencia y paralelismo

[Índice de Java](README.md) · [Anterior](Modulo-05-Programacion-Funcional-y-Java-Moderno.md) · [Siguiente](Modulo-07-Integracion-Operacion-y-Migracion.md)

Aplica [los contratos de mutabilidad](Modulo-03-Genericos-y-Colecciones.md) y [el cierre determinista](Modulo-04-Entrada-Salida-y-Excepciones.md) a tareas concurrentes. Prioriza límites de recursos, visibilidad de memoria y fallos observables.

## En este módulo

- [Seleccionar un modelo de concurrencia](#seleccionar-un-modelo-de-concurrencia)
- [Concurrencia/Multitarea](#concurrenciamultitarea)
- [Atomic](#atomic)
- [CyclicBarrier](#cyclicbarrier)
- [Garantías de concurrencia y límites de datos](#garantías-de-concurrencia-y-límites-de-datos)

## Seleccionar un modelo de concurrencia

| Modelo | Cuándo encaja | Qué limitar |
| --- | --- | --- |
| Pool de hilos de plataforma | Cómputo, o E/S en aplicaciones previas a Java 21 | Hilos de CPU según cuota efectiva, cola, espera y política de rechazo. |
| Hilo virtual por tarea (21+) | Muchas operaciones bloqueantes con APIs compatibles | Concurrencia de cada dependencia con semáforos o pools de conexiones. Presupuesto de la petición y admisión total. |
| `CompletableFuture` | Composición de clientes asíncronos y etapas dependientes | Ejecutor de las etapas bloqueantes, propagación de cancelación y tiempo de espera. |
| Stream paralelo | Cálculo divisible con operaciones puras y reducción asociativa | Granularidad, contención del pool, orden y mejora medida con cargas comparables. |

```mermaid
sequenceDiagram
    participant Client as Solicitante
    participant Pool as Ejecutor de cola acotada
    participant Task as Tarea
    Client->>Pool: submit
    alt Hay capacidad
        Pool->>Task: Ejecuta
        Client->>Pool: get con plazo
        alt Finaliza en el plazo
            Task-->>Client: Resultado o causa
        else Vence el plazo
            Pool-->>Client: TimeoutException
            Client->>Task: Solicita interrupción con cancel
        end
    else Capacidad agotada
        Pool-->>Client: RejectedExecutionException
    end
```

**Completo y ejecutable · Java 8+.** Guarda como `BoundedWork.java` y ejecuta `javac -encoding UTF-8 BoundedWork.java` y `java BoundedWork`. La prueba ocupa un hilo y la cola. Comprueba el rechazo de la tercera tarea antes de liberar las dos admitidas. La salida esperada es `11 y 21`.

```java
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Future;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

public final class BoundedWork {
    public static void main(String[] args) throws Exception {
        ThreadPoolExecutor executor = new ThreadPoolExecutor(
                1, 1, 0, TimeUnit.SECONDS, new ArrayBlockingQueue<>(1),
                new ThreadPoolExecutor.AbortPolicy());
        CountDownLatch arrived = new CountDownLatch(1);
        CountDownLatch release = new CountDownLatch(1);
        try {
            Future<Integer> first = executor.submit(() -> {
                arrived.countDown();
                release.await();
                return 11;
            });
            if (!arrived.await(5, TimeUnit.SECONDS)) {
                throw new AssertionError("El worker no comenzó");
            }
            Future<Integer> queued = executor.submit(() -> 21);
            try {
                executor.submit(() -> 31);
                throw new AssertionError("Se esperaba un rechazo");
            } catch (RejectedExecutionException expected) {
                release.countDown();
            }
            int firstValue = first.get(5, TimeUnit.SECONDS);
            int queuedValue = queued.get(5, TimeUnit.SECONDS);
            if (firstValue != 11 || queuedValue != 21) {
                throw new AssertionError("Resultados inesperados");
            }
            System.out.println(firstValue + " y " + queuedValue);
        } finally {
            release.countDown();
            executor.shutdownNow();
            if (!executor.awaitTermination(5, TimeUnit.SECONDS)) {
                throw new AssertionError("El ejecutor no terminó");
            }
        }
    }
}
```

En producción, la política de rechazo se traduce en una respuesta o señal de sobrecarga. Define un plazo total que incluya cola, trabajo y dependencias. `get(timeout)` solo acota la espera del consumidor. Gestiona `cancel(true)` y configura también el timeout de I/O, porque la interrupción es cooperativa. Interpreta `ExecutionException.getCause()` para clasificar el fallo. Si una capa captura `InterruptedException` y no puede propagarla, restaura la marca con `Thread.currentThread().interrupt()` después de limpiar.

[JLS, hilos y bloqueos](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html) · [Concurrencia de Java SE](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/package-summary.html)

## Concurrencia/Multitarea

En Java, la multitarea se refiere a la capacidad de un programa para realizar varias tareas o procesos simultáneamente, también conocido como programación concurrente. La multitarea en Java se puede lograr de varias formas, entre ellas:

-	Hilos (Threads): un hilo es un subproceso dentro de un programa que se ejecuta de forma independiente y concurrente con otros hilos. La programación de hilos en Java se puede realizar a través de la clase Thread o mediante la implementación de la interfaz Runnable.
-	Executor framework: el framework Executor proporciona una forma de ejecutar tareas en segundo plano utilizando hilos en un conjunto predefinido de hilos. El framework también proporciona una forma de administrar los hilos y controlar su ejecución.
-	Un lock exclusivo protege una sección crítica. Un semáforo controla un número de permisos y permite hasta esa cantidad de tareas simultáneas.

### Condiciones de carrera

Una condición de carrera (race condition) en Java se produce cuando dos o más hilos intentan acceder y manipular un recurso compartido al mismo tiempo, lo que puede provocar resultados impredecibles y errores en el programa. Las condiciones de carrera pueden ocurrir cuando los hilos comparten recursos, como variables, objetos o archivos, y estos recursos no están protegidos mediante técnicas de sincronización. Al no tener un mecanismo de sincronización adecuado, los hilos pueden leer y escribir en el recurso compartido al mismo tiempo, lo que puede provocar inconsistencias en los datos.

Métodos y bloques sincronizados: se utilizan para asegurar que solo un hilo pueda acceder al recurso compartido a la vez.

Es importante tener en cuenta que la sincronización en Java puede afectar el rendimiento del programa, por lo que se debe utilizar de manera adecuada y solo en los recursos que realmente lo requieran. En general, se recomienda utilizar la sincronización solo cuando sea necesario y siempre que sea posible utilizar estructuras de datos inmutables o evitando el uso de recursos compartidos en la medida de lo posible.

### Threads

Puedes crear un hilo de plataforma con `new Thread(task)`, donde `task` es un `Runnable`. `start()` programa el hilo. Llamar a `run()` directamente ejecuta el código en el hilo actual. Java 21 añade la creación de hilos virtuales con `Thread.ofVirtual()`.

A parte de run Thread proporciona otros métodos
-	Start: para iniciar la ejecución del hilo
-	Sleep: para hacer que el hilo se detenga durante un periodo de tiempo determinado
-	Join: para esperar a que otro hilo termine antes de continuar.

### Runnable

La interfaz Runnable en Java es una interfaz funcional que define un solo método llamado run(). Esta interfaz se utiliza para crear hilos en Java de una manera más flexible que utilizando la clase Thread.

Para utilizar la interfaz Runnable, se debe crear una clase que implemente la interfaz Runnable y luego implementar el método run(). Al igual que con la clase Thread, el método run() es el punto de entrada para el hilo y contiene el código que se ejecutará en segundo plano.

Una vez que se ha creado una clase que implementa Runnable, se puede crear un objeto de esa clase y pasarlo como argumento al constructor de la clase Thread. Luego, se puede llamar al método start() en el objeto Thread para iniciar la ejecución del hilo.

La principal ventaja de utilizar la interfaz Runnable en lugar de la clase Thread es que se puede extender una clase existente en Java y, al mismo tiempo, implementar la interfaz Runnable. Esto no es posible con la clase Thread, ya que Java no admite la herencia múltiple.
Además, utilizar la interfaz Runnable permite separar la lógica de ejecución del hilo de la lógica de gestión de hilos. Esto puede hacer que el código sea más claro y fácil de entender, especialmente en aplicaciones grandes y complejas.

### Executors

La clase Executors en Java es una clase de utilidad que proporciona una forma fácil de crear y administrar hilos en un programa. Esta clase se utiliza para crear y gestionar un conjunto de hilos conocido como "pool de hilos".

El pool de hilos es un grupo de hilos que están disponibles para realizar tareas en segundo plano en un programa. Al utilizar el pool de hilos, se pueden realizar varias tareas en paralelo sin tener que crear un nuevo hilo cada vez que se necesita realizar una tarea.

La clase Executors proporciona varios métodos estáticos para crear diferentes tipos de pool de hilos, como newFixedThreadPool(), newSingleThreadExecutor(), newCachedThreadPool(), etc. Cada uno de estos métodos crea un pool de hilos con diferentes características.
Por ejemplo, el método newFixedThreadPool() crea un pool de hilos con un número fijo de hilos, mientras que el método newCachedThreadPool() crea un pool de hilos que aumenta o disminuye su tamaño según la carga de trabajo.

Una vez que se ha creado un pool de hilos, se pueden enviar tareas al pool para su ejecución utilizando el método execute() o submit(). El método execute() se utiliza para enviar tareas que no devuelven ningún resultado, mientras que el método submit() se utiliza para enviar tareas que devuelven un resultado.

Además de los métodos para crear y enviar tareas al pool de hilos, la clase Executors también proporciona métodos para configurar la forma en que se manejan las tareas que no se pueden ejecutar debido a la falta de hilos disponibles en el pool de hilos.

#### ExecutorService

`ExecutorService` acepta tareas y separa su admisión de su ejecución. El componente que lo crea decide su ciclo de vida. `shutdown()` rechaza nuevas tareas y deja acabar las admitidas. `shutdownNow()` intenta interrumpir las activas y devuelve las que quedaron pendientes.

 Los métodos principales son:
-	Submit(Runnable tarea): Lanza la tarea y la pone en ejecución concurrente con el resto.
-	Submit(Callable tarea): Lo mismo que el anterior, pero para objetos Callable.
-	Shutdown:Inicia el final del pool de hilos, por lo que no se aceptaran nuevas tareas.

Se pueden crear implementaciones de ExecutorService a partir de los siguientes métodos estáticos de Executors:
- `Executors.newCachedThreadPool()` reutiliza hilos o crea otros a demanda. No fija un máximo pequeño de hilos.
- `Executors.newFixedThreadPool(n)` usa hasta n hilos con cola sin límite práctico. Para controlar admisión elige una cola acotada con `ThreadPoolExecutor`.
- `Executors.newSingleThreadExecutor()` serializa tareas y mantiene una cola sin límite práctico.
-	newScheduledThreadPool(int corePoolSize): Devuelve un ScheduledExecutorService que permite ejecutar tareas periódicamente.

#### Interfaz Callable

Al igual que Runnable, implementa una tara que va a ser ejecutada concurrentemente con otras. Su único método, call(), devuelve un resultado, permite declarar checked exceptions. Esta interfaz se usa principalmente para operaciones matematicas.

#### Interfaz Future

`Future<V>` representa el resultado pendiente de una tarea. `get()` puede bloquear. `get(timeout, unit)` acota la espera.

-	El método submit(Callable tarea) de ExecutorService devuelve un objeto Future que puede ser utilizado para acceder al resultado de la tarea y controlar su ejecución.
-	isDone: Permite conocer si la tarea ha finalizado.
-	Get: Devuelve el valor generado por Callable. Si aun no ha terminado la tarea a la espera del resultado.

#### Lock, semáforos y sincronización

Interfaz que proporciona un mecanismo de bloqueo de hilos (también conocido como bloqueo de exclusión mutua) para controlar el acceso a recursos compartidos en entornos de programación multihilo.

Un objeto Lock actúa como un monitor de exclusión mutua que permite que solo un hilo acceda a un recurso compartido a la vez, mientras que los demás hilos deben esperar hasta que se libere el bloqueo.

La interfaz Lock proporciona métodos como "lock()" y "unlock()" para adquirir y liberar un bloqueo, respectivamente. Además, también proporciona métodos para intentar adquirir un bloqueo, que se pueden utilizar para evitar que un hilo se bloquee indefinidamente si no puede adquirir un bloqueo.

`ReentrantLock` añade adquisición interrumpible, intento con plazo y modo fair opcional. Los monitores de `synchronized` también son reentrantes. La equidad de un lock no garantiza equidad del planificador, y `tryLock()` sin timeout puede adelantarse.

Se puede obtener una implementación de Lock instanciando ReentrantLock, ReadLock o WriteLock.
-	Lock: Bloquea el acceso al código a otros hilos
-	Unlock: Desbloquea el acceso al código.

#### Colecciones para concurrencia

Las colecciones para la concurrencia en Java son una serie de clases que se utilizan para manejar y procesar datos de manera segura en entornos concurrentes. Estas colecciones están diseñadas específicamente para ser utilizadas en aplicaciones en las que varios hilos acceden y manipulan los mismos datos al mismo tiempo

- `ConcurrentMap` proporciona operaciones concurrentes y atómicas según el contrato de cada método. `ConcurrentHashMap` no admite claves ni valores nulos. Usa `computeIfAbsent` o `merge` en vez de separar lectura y escritura. La segmentación describe la implementación de JDK 7. Desde JDK 8, no supongas segmentos fijos ni un snapshot de toda la tabla al recorrerla.
-	CopyOnWriteArrayList: Variable de ArrayList para entornos de thread safe. Esta colección garantiza que las operaciones de lectura sean seguras sin necesidad de utilizar técnicas de bloqueo, ya que se crea una copia de la lista cada vez que se realiza una operación de escritura. De esta manera, los hilos pueden leer la lista sin preocuparse por las modificaciones que se están realizando al mismo tiempo
-	CopyOnWriteArraySet: Variante de HasSet para entornos thread safe. Internamente utiliza un CopyOnWriteArrayList para realizar las operaciones.

## Atomic

La clase Atomic en Java se refiere a un conjunto de clases que proporcionan operaciones atómicas, es decir, operaciones que se ejecutan como una sola unidad indivisible y no pueden ser interrumpidas por otras operaciones. Estas clases se utilizan para garantizar la integridad de los datos en entornos de concurrencia, donde varios hilos de ejecución pueden acceder y modificar los mismos datos al mismo tiempo (thread-safe).

Las clases de `java.util.concurrent.atomic` ofrecen operaciones sobre una variable con semántica de memoria documentada por método. `compareAndSet` permite una transición condicional. Varias operaciones separadas no forman una transacción.

El uso de estas clases puede mejorar el rendimiento y la escalabilidad de aplicaciones que tienen que manejar concurrencia, ya que evitan la necesidad de sincronización manual en el código.

### AtomicInteger/AtomicLong
Adecuada para aplicaciones de tipo contador global
Sus principales métodos son:
-	incrementAndGet: Incrementa el contador interno y devuelve su valor.
-	decrementAnGet: Disminuye el contador interno y devuelve su valor.
-	Int addAndGet(int delta):  Añade el valor especificado a la variable interna y devuelve el valor de la misma.
-	Get: Devuelve el valor actual del contador.

### AtomicBoolean
Adecuada para ser utilizado como flag o indicador global.

Sus principales métodos son:
-	Set(boolean new value): Establece el nuevo valor al indicador.
-	Get: Devuelve el valor actual del indicador.
-	compareAndSet(boolean expeted, boolean newValue): Si el valor actual es igual a expected, se asigna newValue como valor actual.

## CyclicBarrier

Clase que permite que un grupo de threads se sincronicen en un punto de control determinado, esperando uno al otro antes de continuar con su ejecución. Una vez que todos los threads han alcanzado el punto de barrera, se liberan y pueden continuar ejecutándose.

CyclicBarrier se puede utilizar en una variedad de situaciones en las que se necesita sincronización entre threads, como en problemas de paralelismo y concurrencia en los que se desea que varios threads trabajen en paralelo en tareas independientes y luego esperen a que se completen todas las tareas antes de continuar.

CyclicBarrier se crea mediante la instancia de la clase CyclicBarrier y se puede inicializar de dos maneras:
-	CyclicBarrier(int hilos): Crea un CyclicBarrier que permite sincronizar el numero de hilos indicados en el constructor.
-	CyclicBarrier(int hilos, Runnable action): Cuando todos los hilos alcanzan la barrera, se ejecuta la acción indicada en el segundo parámetro del constructor.

La sincronización de los hilos se realiza a través del método await() de la clase. Cuando un hilo llama a este método, queda en espera en ese punto. Cuando el total de hilos que han realizado la llamada a await es igual al valor indicado en el constructor, se librean todos los hilos y se ejecuta el Runnable. El contador vuelve a poner a 0 tras alcanzar todos los hilos de la barrera.

## Garantías de concurrencia y límites de datos

El *happens-before* ordena la visibilidad de memoria entre acciones. El desbloqueo de un monitor precede a una adquisición posterior del mismo monitor. La escritura a `volatile` precede a una lectura posterior de esa variable. El comienzo de un hilo y su `join` también establecen relaciones definidas. `volatile int count` no vuelve atómica la operación `count++`. Para un contador aislado utiliza `AtomicInteger.incrementAndGet()`. Si la transición afecta a varios campos, defiende toda la invariante con un lock compartido o publica un estado inmutable mediante una referencia única.

Protege `ReentrantLock` con `try/finally` tras adquirirlo y mantén un orden de adquisición común. Limita la espera de dependencias con plazos. `CompletableFuture.orTimeout` (9+) completa la etapa excepcionalmente y no garantiza que termine la operación subyacente. Entrega al cliente de E/S su propio plazo y evita bloquear el ejecutor común con consultas lentas.
