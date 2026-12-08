---
id: "kafka-06"
title: "Kafka Connect y CDC"
technology: "kafka"
category: "data"
type: "module"
module: 6
levels: ["L2","L3"]
versions: ["4.4.0"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "current"
---

# Kafka Connect y CDC

[Anterior](Modulo-05-Garantias-y-Transacciones.md) · [Índice](README.md) · [Siguiente](Modulo-07-Kafka-Streams.md)

Kafka Connect ejecuta conectores reutilizables dentro de procesos llamados workers. Un source lee de un sistema externo y publica en Kafka. Un sink lee de Kafka y escribe en otro sistema. El conector genera configuraciones de tareas y cada tarea procesa una parte del trabajo. `tasks.max` es un límite; la división real depende del plugin y del origen. Un origen con un solo log puede exigir una sola tarea para preservar su orden.

## Workers, offsets y formatos

En modo standalone se usa un solo proceso y el estado de offsets de origen se configura normalmente en un fichero local. En distributed, los workers pertenecen al mismo `group.id`, coordinan asignaciones y conservan configuraciones, offsets de origen y estados en topics internos. Los sinks usan offsets de consumidores de Kafka. Separa los nombres de topics internos y el `group.id` por entorno. Los topics internos deben estar compactados y replicados según el objetivo de disponibilidad; el de configuraciones requiere una partición.

El converter traduce el modelo de datos de Connect a bytes y viceversa. Una SMT transforma un registro individual. Usa Streams cuando necesites correlacionar registros, ventanas o estado. Comprueba carga de clases y compatibilidad en un worker de pruebas antes de cambiar `plugin.path` o actualizar un conector.

## Laboratorio con FileStream

Usa un paquete binario Kafka 4.4.0 con Bash y Java 17 o posterior y el broker del módulo 01 accesible en localhost:9092. En `config/connect-standalone.properties` configura el JAR FileStream del paquete, `libs/connect-file-4.4.0.jar`, en `plugin.path`. En una instalación de laboratorio fresca, configura el source incluido para leer `test.txt`, el sink para escribir `test.sink.txt` y comprueba que ambos usan `connect-test`. Crea ese topic con una partición y factor de replicación 1, usando el comando de creación del módulo 01.

~~~bash
printf '%s\n' 'order-42' 'order-43' > test.txt
bin/connect-standalone.sh config/connect-standalone.properties   config/connect-file-source.properties config/connect-file-sink.properties
~~~

Desde otra terminal, comprueba que el fichero de salida contiene ambos valores. Añade una línea y observa su propagación. Detén el proceso y reinícialo con su fichero de offsets intacto. Usa un laboratorio aislado para evitar mezclar offsets, ficheros o topics de ejecuciones previas. FileStream sirve para aprender el ciclo de vida de Connect.

## CDC y operación

En un CDC basado en logs de base de datos, el snapshot inicial captura estado y el streaming incorpora cambios desde una posición de origen. El plugin define cómo coordina ambos, qué hace con cambios de esquema y cómo representa deletes. Si la base purga el log antes de que Connect se recupere, evalúa un nuevo snapshot con un plan de reconciliación y deduplicación. Evita resetear posiciones por defecto.

En distributed, consulta `GET /connectors/<name>/status`, verifica cada tarea y registra la posición fuente y la última escritura confirmada. Investiga el error antes de reiniciar tareas fallidas. El soporte de exactly-once en source depende del modo distributed, la configuración del worker y el conector. En sinks, comprueba la capacidad de idempotencia o transacción del destino. Si se usa DLQ, verifica qué etapa puede redirigir errores, protege los payloads y prueba la reingesta.

- [Kafka Connect y modelo de ejecución](https://kafka.apache.org/44/kafka-connect/overview/)
- [Laboratorio FileStream oficial](https://kafka.apache.org/44/getting-started/quickstart/)
