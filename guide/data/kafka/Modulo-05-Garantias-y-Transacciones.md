---
id: "kafka-05"
title: "Garantías de entrega y transacciones"
technology: "kafka"
category: "data"
type: "module"
module: 5
levels: ["L2","L3","L4"]
versions: ["4.4.0"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "current"
---

# Garantías de entrega y transacciones

[Anterior](Modulo-04-Consumidores-y-Grupos.md) · [Índice](README.md) · [Siguiente](Modulo-06-Kafka-Connect-y-CDC.md)

| Estrategia | Orden de operaciones | Resultado ante caída |
| --- | --- | --- |
| At most once | Confirmar progreso, después aplicar el efecto | Una caída intermedia puede perder el efecto |
| At least once | Aplicar el efecto, después confirmar progreso | Una caída intermedia puede repetir el efecto |
| Kafka a Kafka transaccional | Publicar salidas y confirmar offsets en una transacción Kafka | Los lectores `read_committed` ven resultados confirmados. Ante aborto se reanuda desde el progreso confirmado |

La idempotencia del productor deduplica reintentos de lotes mediante identidad, epoch y secuencias por partición. Los reenvíos de la lógica de negocio son nuevos envíos. Una identidad transaccional estable por instancia lógica permite que el coordinador invalide a un escritor anterior con la misma identidad. Una excepción de fencing obliga a cerrar esa instancia.

~~~mermaid
sequenceDiagram
    participant App as Procesador
    participant In as Topic de entrada
    participant Out as Topic de salida
    participant Tx as Coordinador transaccional
    App->>In: poll
    App->>Tx: beginTransaction
    App->>Out: send
    App->>Tx: sendOffsetsToTransaction
    App->>Tx: commitTransaction
    Tx-->>App: Resultado
~~~

El diagrama es lógico: `beginTransaction()` inicia el estado transaccional en el cliente. El coordinador administra participantes y escribe marcadores de commit o abort mediante los brokers. El consumidor de salida configura `read_committed`. Una transacción abierta puede demorar la visibilidad de registros posteriores de la misma partición.

## Patrón consume–transform–produce

1. Configura `transactional.id`, llama a `initTransactions()` al iniciar y desactiva el auto commit.
2. Lee un lote, inicia la transacción, publica todas las salidas y espera o propaga los errores de envío.
3. Envía los offsets siguientes de cada partición procesada con `sendOffsetsToTransaction(offsets, consumer.groupMetadata())`. Cierra el lote con `commitTransaction()`.
4. Si el error admite aborto, aborta y vuelve a colocar el consumidor en sus posiciones confirmadas o reconstruye sus posiciones según las asignaciones actuales. El poll anterior ya avanzó la posición local. Ante un error fatal, cierra el productor. Consulta el contrato de `commitTransaction` para resolver un timeout según el estado de la operación.
5. Acota duración y tamaño del lote para cumplir tanto el timeout de transacción como el presupuesto de poll. Mide abortos, fencing y retraso del último offset estable.

Para una base de datos o un servicio HTTP externo, modela la consistencia por separado. Ejemplo: inserta un `eventId` único y la mutación de negocio en una sola transacción SQL. Confirma la posición Kafka después del commit SQL. Si el proceso cae entre ambos, la restricción única permite deduplicar. Ante un timeout de un servicio externo, su API debe admitir una clave idempotente o un mecanismo explícito de conciliación. Conserva deduplicación durante el horizonte de replays.

**Ejercicio.** Aplica el cambio en base de datos y termina el consumidor antes del commit Kafka. Reinicia con el mismo grupo y observa un segundo intento y un solo efecto persistido. Para Kafka a Kafka, aborta un lote y compara lectores `read_uncommitted` y `read_committed` antes de reintentar.

- [Semánticas de entrega](https://kafka.apache.org/44/design/design/)
- [Contrato de la API transaccional](https://kafka.apache.org/44/javadoc/org/apache/kafka/clients/producer/KafkaProducer.html)
