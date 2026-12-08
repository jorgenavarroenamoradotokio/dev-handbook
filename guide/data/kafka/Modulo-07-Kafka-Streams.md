---
id: "kafka-07"
title: "Kafka Streams"
technology: "kafka"
category: "data"
type: "module"
module: 7
levels: ["L2","L3","L4"]
versions: ["4.4.0"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "current"
---

# Kafka Streams

[Anterior](Modulo-06-Kafka-Connect-y-CDC.md) · [Índice](README.md) · [Siguiente](Modulo-08-Seguridad-y-Gobernanza.md)

Kafka Streams es una biblioteca Java que ejecuta una topología dentro de tus instancias. Una topología tiene fuentes, procesadores y sinks. Cada task trabaja con un conjunto fijo de particiones de entrada de su subtopología. Puedes aumentar instancias o hilos para repartir tasks hasta agotar el paralelismo disponible. Cada instancia usa el mismo `application.id` para trabajar en la misma aplicación.

- `KStream` representa eventos independientes. `KTable` representa actualizaciones por clave y trata valores nulos como borrados.
- Agrupar tras cambiar una clave puede requerir un topic de reparticionado. Un join por clave puede requerir co-particionado, incluida una estrategia compatible en ambos lados.
- Las operaciones con estado materializan stores locales que normalmente se restauran mediante changelogs. Una réplica standby reduce el trabajo de recuperación a cambio de disco y red adicionales.
- En ventanas de event time, el extractor decide el timestamp. El stream time basado en los timestamps procesados hace avanzar el cierre de ventanas. Define el período de gracia según la distribución de eventos tardíos y observa los descartes.

## Topología mínima

Con Java 17 y la dependencia Maven `org.apache.kafka:kafka-streams:4.4.0`, prepara el topic del módulo 01 y crea `orders.counts.v1` con tres particiones en el mismo broker. El siguiente programa mantiene un conteo de eventos aceptados por clave. Un mismo evento de negocio entregado dos veces se cuenta dos veces, incluso si se habilita el procesamiento transaccional.

~~~java
import java.util.Properties;
import org.apache.kafka.common.serialization.Serdes;
import org.apache.kafka.streams.KafkaStreams;
import org.apache.kafka.streams.StreamsBuilder;
import org.apache.kafka.streams.kstream.Consumed;
import org.apache.kafka.streams.kstream.Produced;

class CountOrders {
    public static void main(String[] args) {
        Properties config = new Properties();
        config.put("application.id", "handbook-count-v1");
        config.put("bootstrap.servers", "localhost:9092");
        config.put("replication.factor", "1");
        config.put("default.key.serde", Serdes.StringSerde.class.getName());
        config.put("default.value.serde", Serdes.StringSerde.class.getName());
        config.put("statestore.cache.max.bytes", "0");

        StreamsBuilder builder = new StreamsBuilder();
        builder.stream("orders.events.v1", Consumed.with(Serdes.String(), Serdes.String()))
            .filter((key, value) -> key != null && value != null)
            .groupByKey()
            .count()
            .toStream()
            .to("orders.counts.v1", Produced.with(Serdes.String(), Serdes.Long()));

        KafkaStreams streams = new KafkaStreams(builder.build(), config);
        Runtime.getRuntime().addShutdownHook(new Thread(streams::close));
        streams.start();
    }
}
~~~

Guarda `CountOrders.java` y ejecútalo con Java desde la raíz de la distribución binaria con `java -cp "libs/*" CountOrders.java`. Consume la salida con la CLI del módulo 01 y añade `--value-deserializer org.apache.kafka.common.serialization.LongDeserializer`. En una aplicación y topics limpios, dos registros válidos de `order-42` producen los conteos 1 y 2. La caché está desactivada para ver las actualizaciones intermedias. RF 1 limita el ejemplo al laboratorio.

## Estado y cambios de topología

En un despliegue Kafka a Kafka, `processing.guarantee=exactly_once_v2` coordina offsets, changelogs y salidas con transacciones Kafka. Ajusta la replicación de topics internos y el coste de commit con mediciones. Mide cuánto tarda la restauración bajo carga antes de fijar el número de standby replicas. Un cambio de nombre de store puede cambiar el changelog. Evalúa compatibilidad de serdes, nombres estables de operadores y el plan de reconstrucción antes de relanzar con el mismo `application.id`.

Desde 4.2, el protocolo de rebalance específico de Streams está en GA con un conjunto de funciones acotado. Consulta la guía para los requisitos y el procedimiento de migración, prueba la restauración y detén todas las instancias cuando lo exija el cambio de protocolo.

**Ejercicio.** Deriva del conteo una ventana de cinco minutos con gracia de un minuto. Envía timestamps que cierren una ventana y después un registro anterior al límite. Contrasta el resultado dentro y fuera de la gracia mediante el driver de pruebas.

- [Conceptos internos de Kafka Streams](https://kafka.apache.org/44/streams/core-concepts/)
- [Protocolo de rebalance de Streams](https://kafka.apache.org/44/streams/developer-guide/streams-rebalance-protocol/)
- [Testing de topologías](https://kafka.apache.org/44/streams/developer-guide/testing/)
