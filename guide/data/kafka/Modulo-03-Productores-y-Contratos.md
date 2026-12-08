---
id: "kafka-03"
title: "Productores y contratos de eventos"
technology: "kafka"
category: "data"
type: "module"
module: 3
levels: ["L1","L2","L3"]
versions: ["4.4.0"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "current"
---

# Productores y contratos de eventos

[Anterior](Modulo-02-Log-Replicacion-y-KRaft.md) · [Índice](README.md) · [Siguiente](Modulo-04-Consumidores-y-Grupos.md)

El productor Java serializa clave y valor, elige una partición y acumula batches antes de enviarlos al líder. Comparte una instancia de `KafkaProducer` por configuración de cliente. Su hilo de E/S procesa los envíos y ejecuta normalmente los callbacks. Da a los callbacks un coste acotado y deriva operaciones bloqueantes a otro ejecutor.

## Ejemplo mínimo con Java 17 y Kafka 4.4.0

Usa el broker y topic del módulo 01. Guarda el código en `PublishOrder.java`. Desde la carpeta raíz de la distribución binaria 4.4.0, ejecuta `java -cp "libs/*" PublishOrder.java` con el archivo en ese directorio. En aplicaciones Maven, declara `org.apache.kafka:kafka-clients:4.4.0`.

~~~java
import java.time.Duration;
import java.util.Properties;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import org.apache.kafka.clients.producer.KafkaProducer;
import org.apache.kafka.clients.producer.ProducerRecord;
import org.apache.kafka.common.serialization.StringSerializer;

class PublishOrder {
    public static void main(String[] args) throws Exception {
        Properties config = new Properties();
        config.put("bootstrap.servers", "localhost:9092");
        config.put("acks", "all");
        config.put("enable.idempotence", "true");
        config.put("max.block.ms", "10000");
        config.put("request.timeout.ms", "5000");
        config.put("delivery.timeout.ms", "15000");

        var producer = new KafkaProducer<>(config, new StringSerializer(), new StringSerializer());
        try {
            String eventId = UUID.randomUUID().toString();
            String payload = """
                {"eventId":"%s","type":"OrderPlaced","quantity":2}
                """.formatted(eventId).strip();
            var event = new ProducerRecord<>("orders.events.v1", "order-42", payload);
            var result = producer.send(event).get(20, TimeUnit.SECONDS);
            System.out.printf("%s partition=%d offset=%d%n",
                result.topic(), result.partition(), result.offset());
        } finally {
            producer.close(Duration.ofSeconds(5));
        }
    }
}
~~~

El ejemplo espera para mostrar el resultado de un solo envío. En producción, mantén varios envíos en vuelo con un límite, registra errores y aplica presión de retorno al alcanzar la capacidad local. Un timeout de espera de la aplicación puede dejar un resultado incierto. Conserva el mismo `eventId` en reintentos de negocio y verifica o deduplica el efecto downstream.

| Propiedad | Valor base documentado en 4.4 | Efecto |
| --- | --- | --- |
| `acks` | `all` | Espera confirmación conforme a la ISR |
| `enable.idempotence` | `true` sin conflictos de configuración | Deduplica reintentos internos del productor |
| `linger.ms` | 5 ms, desde 4.0 | Permite acumular batches |
| `delivery.timeout.ms` | 120000 ms | Presupuesto de entrega tras retornar `send`, incluyendo reintentos |
| `max.block.ms` | 60000 ms | Acota esperas como metadatos o memoria disponible en `send` |

La idempotencia requiere `acks=all`, reintentos habilitados y `max.in.flight.requests.per.connection <= 5`. Elige compresión y tamaño de batch con la carga real. Vigila tiempos de cola, buffer disponible y errores. Revierte cada ajuste con despliegue gradual y compara percentiles y throughput con la misma mezcla de mensajes.

## Contratos

Separa la clave de partición, el identificador de evento y la versión de esquema. Usa la clave del agregado, por ejemplo `orderId`, si exige orden por pedido. Aumentar particiones puede cambiar el mapeo de claves. Para streams sensibles al orden, diseña una transición coordinada con productores detenidos o un flujo versionado y un punto de corte verificable.

Kafka almacena bytes. Un registro externo de esquemas permite validar compatibilidad de Avro, Protobuf o JSON Schema según el formato. Define la dirección de compatibilidad a partir del orden de despliegue y de los replays: lectores nuevos deben entender históricos si van a releerlos; lectores viejos deben tolerar escritores nuevos durante un despliegue mixto. Prueba ambas direcciones con payloads reales anonimizados y versiones publicadas.

- [Configuración del productor](https://kafka.apache.org/44/configuration/producer-configs/)
- [API KafkaProducer](https://kafka.apache.org/44/javadoc/org/apache/kafka/clients/producer/KafkaProducer.html)
