---
id: "kafka-04"
title: "Consumidores y grupos"
technology: "kafka"
category: "data"
type: "module"
module: 4
levels: ["L1","L2","L3"]
versions: ["4.4.0","4.2.x","4.0.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "current"
---

# Consumidores y grupos

[Anterior](Modulo-03-Productores-y-Contratos.md) · [Índice](README.md) · [Siguiente](Modulo-05-Garantias-y-Transacciones.md)

Un grupo de consumidores convencional asigna cada partición a un único miembro del grupo en un momento dado. Un miembro puede poseer varias particiones. Con tres particiones y cinco miembros, dos quedan sin asignación en régimen estable. Dos grupos distintos leen independientemente. El coordinador del grupo administra sus miembros y guarda sus offsets en `__consumer_offsets`.

## Poll, procesamiento y commit

`position` es el próximo offset que el cliente entregará; la posición confirmada es el punto de reanudación. Una aplicación que procesa hasta el offset 41 confirma 42. Para trabajo concurrente, confirma el prefijo terminado de cada partición según los registros entregados; un registro posterior terminado no autoriza saltarse uno anterior pendiente.

**Ejemplo mínimo ejecutable.** Usa el laboratorio 01, guarda `ReadOrder.java` en la distribución binaria 4.4.0 y ejecuta `java -cp "libs/*" ReadOrder.java`. Si el grupo ya tiene progreso, cambia su nombre para volver a ver el evento inicial.

~~~java
import java.time.Duration;
import java.util.List;
import java.util.Properties;
import org.apache.kafka.clients.consumer.KafkaConsumer;
import org.apache.kafka.common.serialization.StringDeserializer;

class ReadOrder {
    public static void main(String[] args) {
        Properties config = new Properties();
        config.put("bootstrap.servers", "localhost:9092");
        config.put("group.id", "handbook-java");
        config.put("enable.auto.commit", "false");
        config.put("auto.offset.reset", "earliest");
        long deadline = System.nanoTime() + Duration.ofSeconds(30).toNanos();

        try (var consumer = new KafkaConsumer<>(config,
                new StringDeserializer(), new StringDeserializer())) {
            consumer.subscribe(List.of("orders.events.v1"));
            while (System.nanoTime() < deadline) {
                var records = consumer.poll(Duration.ofSeconds(1));
                if (records.isEmpty()) {
                    continue;
                }
                records.forEach(record -> System.out.printf("%s %d %d %s%n",
                    record.key(), record.partition(), record.offset(), record.value()));
                consumer.commitSync(Duration.ofSeconds(5));
                return;
            }
            throw new IllegalStateException("No record received within 30 seconds");
        }
    }
}
~~~

La salida incluye clave, partición, offset y valor. `commitSync` confirma el lote tras procesarlo. Una caída antes del commit puede repetir registros. En producción, mantén el consumidor en su hilo dueño; para trabajo largo, usa `pause`/`resume`, sigue llamando a `poll` y confirma solo resultados terminados. En un rebalance, drena y confirma dentro del plazo aplicable a las particiones revocadas. Si se perdió su propiedad, trata el trabajo pendiente como candidato a redelivery. `wakeup()` permite interrumpir un poll desde otro hilo para cerrar desde el hilo dueño.

| Ajuste | Decisión operativa |
| --- | --- |
| `auto.offset.reset` | `earliest`, `latest` o `none` según política; interviene si falta una posición válida |
| `max.poll.interval.ms` | Presupuesto entre llamadas a poll; ajusta el procesamiento o reduce el tamaño del lote |
| `max.poll.records` | Acota registros devueltos en cada poll; el cliente puede mantener registros extra ya obtenidos |
| `group.instance.id` | Identidad estática única por miembro cuando la estabilidad justifica tolerar reconexiones |
| `isolation.level=read_committed` | Omite escrituras abortadas y espera ante transacciones abiertas |

## Rebalance y Share Groups

El protocolo `classic` usa coordinación clásica y asignación del lado cliente. Con `group.protocol=consumer` (KIP-848, GA desde 4.0), el broker conduce la asignación y controla intervalos de heartbeat y sesión. Evalúa el cambio en un grupo de prueba y revisa restricciones de migración, asignadores y soporte del cliente antes de usarlo con un grupo existente.

Share Groups (KIP-932, listos para producción desde 4.2) adquieren registros individualmente y varios miembros pueden trabajar sobre una partición. Una adquisición expirada puede volver a entregarse. Úsalos para tareas independientes que toleran repetición y procesamiento fuera de orden. Conserva grupos convencionales para flujos que afinan el procesamiento por partición y necesitan un progreso posicional. Para una transición en 4.4, la herramienta de share groups puede inicializar posiciones desde un archivo con offsets exportados; valida el corte con consumidores detenidos.

- [Configuración del consumidor](https://kafka.apache.org/44/configuration/consumer-configs/)
- [Actualizaciones y protocolos](https://kafka.apache.org/44/getting-started/upgrade/)
- [Cambios de Share Groups en 4.4](https://kafka.apache.org/blog/2026/10/22/apache-kafka-4.4.0-release-announcement/)
