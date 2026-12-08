---
id: "spring-09"
title: "Integraciones, mensajería y procesos batch"
technology: "spring"
category: "platforms"
type: "module"
module: 9
levels: ["L2","L3","L4"]
versions: ["Spring Boot 4.2", "Spring Framework 7.1"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Integraciones, mensajería y procesos batch

**Nivel L2–L4** · [Índice y mapa de conocimiento](README.md)

## Elegir la integración por semántica

| Alternativa | Uso | Obligación operativa |
| --- | --- | --- |
| `RestClient` | Llamada HTTP síncrona desde código imperativo | Timeouts, pool y tratamiento de respuestas |
| `WebClient` | Llamadas no bloqueantes o streaming | Demanda, cancelación y concurrencia acotada |
| `@HttpExchange` | Contrato HTTP declarado como interfaz | Pruebas de serialización y del adaptador subyacente |
| Spring Kafka o Spring AMQP | Entrega asíncrona con el broker elegido | Acks, redelivery, retención y recuperación |
| Spring Integration | Pipelines y adaptadores de integración | Trazabilidad de canales, errores y backpressure según el canal |
| Spring Batch | Trabajos finitos, reiniciables y con volumen | Metadatos de ejecución, checkpoints y política de reanudación |

Evita reintentos de operaciones mutables sin clave idempotente. Trata el timeout como resultado desconocido. Una consulta posterior o un endpoint idempotente puede resolverlo sin duplicar la reserva. Configura conexión, adquisición, lectura y deadline global en el cliente subyacente según su API.

Para el log distribuido, las garantías de entrega y la operación del broker, consulta la [serie de Apache Kafka](../../../../data/kafka/README.md).

## Outbox y consumo repetible

```mermaid
sequenceDiagram
  participant App as Servicio de reservas
  participant DB as Base de datos local
  participant Relay as Publicador outbox
  participant Broker
  participant Consumer as Consumidor
  App->>DB: Guardar reserva y evento en la misma transacción
  Relay->>DB: Leer eventos pendientes
  Relay->>Broker: Publicar evento con eventId
  Broker-->>Relay: Confirmación
  Relay->>DB: Marcar evento publicado
  Broker->>Consumer: Entregar evento
  Consumer->>Consumer: Deduplicar por eventId y confirmar efecto
```

Si el relay cae después de publicar y antes de marcar, reprocesa el evento. En el consumidor, guarda el identificador de deduplicación y el cambio de negocio en una sola transacción local cuando ambos usan el mismo almacenamiento. La entrega puede seguir siendo repetida. Las transacciones Kafka coordinan registros y offsets dentro de Kafka bajo la configuración adecuada. Un efecto externo necesita garantías propias. Conserva el orden que exige el agregado usando su clave de partición y verifica qué ocurre al redirigir fallos o reintentar fuera de la partición original.

Distingue errores transitorios de errores permanentes. Un mensaje inválido se envía al destino de recuperación según la política del equipo. Registra el motivo sin secretos, conserva el identificador y reinyecta lotes pequeños después de corregir la causa. Alerta por antigüedad del outbox y tasa de errores además del lag.

## Spring Batch

Un `Job` contiene `Step`. La identidad de la instancia combina el nombre del job y los parámetros identificadores. En un flujo de exportación, usa la fecha de negocio como parámetro e identifica qué ocurre al ejecutarla otra vez. El procesamiento por chunks lee, transforma y escribe con un límite transaccional por bloque. Un chunk grande reduce commits y puede aumentar memoria, tiempo de bloqueo y coste de reintento. Un `JobRepository` persistente conserva metadatos. Comprueba que readers y writers permitan retomar trabajo o deduplicar resultados. Prueba una caída tras confirmar un bloque mediante una ejecución controlada.

**Ejercicio.** Simula la interrupción del relay después de publicar. Comprueba que el consumidor registra una sola entrega de negocio aunque reciba dos eventos con el mismo identificador.

## Referencias oficiales

- [Clientes HTTP](https://docs.spring.io/spring-framework/reference/integration/rest-clients.html)
- [Transacciones Kafka](https://docs.spring.io/spring-kafka/reference/kafka/transactions.html)
- [Spring Integration](https://spring.io/projects/spring-integration)
- [Spring Batch](https://docs.spring.io/spring-batch/reference/index.html)

[Anterior](Modulo-08-Testing.md) · [Siguiente](Modulo-10-Operacion-y-Rendimiento.md)
