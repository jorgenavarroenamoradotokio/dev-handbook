---
id: "kafka-11"
title: "Testing y proyecto integrador"
technology: "kafka"
category: "data"
type: "module"
module: 11
levels: ["L1","L2","L3","L4"]
versions: ["4.4.0"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "current"
---

# Testing y proyecto integrador

[Anterior](Modulo-10-Rendimiento-y-Resiliencia.md) · [Índice](README.md) · [Siguiente](Modulo-12-Versiones-y-Migraciones.md)

## Proyecto integrador

Construye un flujo de pedidos con `orders.events.v1`, una proyección `orders.counts.v1` y un sink de facturación idempotente. El pedido es la clave y cada cambio tiene un `eventId` estable. Usa el laboratorio 01 y los ejemplos 03, 04 y 07 para la fase local. La fase distribuida requiere un clúster de pruebas multibroker, una base de datos de pruebas y perfiles separados de credenciales.

1. Registra dos pedidos y un cambio posterior del primer pedido. Lee desde grupos separados y demuestra orden dentro de cada partición.
2. Añade el sink. Persiste la deduplicación y el cambio contable en una transacción SQL. Simula una caída antes del commit del offset y cuantifica intentos y efectos.
3. Separa la proyección por estado del pedido del conteo de eventos. Prueba tiempos de ventana, reparación tras caída y reinicio con una versión de esquema compatible.
4. Define SLO para entrega y frescura de datos. Ejecuta el ensayo multibroker con pérdida controlada de un nodo y recoge una línea temporal para el postmortem.

## Matriz de pruebas

| Prueba | Entorno y estímulo | Aserción |
| --- | --- | --- |
| Contrato | Deserializa fixtures antiguos y nuevos con ambos lectores | Las versiones admitidas preservan campos de negocio |
| Integración de clientes | Broker Kafka real y dos grupos con el mismo input | Grupos independientes y orden por partición |
| Duplicados y commits | Interrumpe el sink después del commit SQL | Dos intentos y una mutación persistida |
| Transacciones | Aborta un envío antes de confirmar | El registro abortado no llega al lector `read_committed` |
| Topología y ventanas | `TopologyTestDriver` y timestamps explícitos | Resultado por clave y gracia respetada |
| Restauración | Sustituye una instancia de Streams con un directorio de estado nuevo | La salida converge y la recuperación cumple el RTO medido |
| ACL y TLS | Identidad autorizada y otra sin permiso en preproducción | Accesos esperados y logs sin credenciales |
| Quorum y réplicas | Interrumpe un nodo controlado y mide ISR y quorum por separado | Disponibilidad según el diseño y recuperación sin pérdida observada |
| Migración | Clúster equivalente y versiones exactas de clientes | Compatibilidad y reversión ensayadas hasta el punto de no retorno |

Para pruebas de Streams, añade `org.apache.kafka:kafka-streams-test-utils:4.4.0` al entorno de pruebas. Reutiliza el método que construye la topología, crea un `TestInputTopic` y un `TestOutputTopic` con los serdes reales e inyecta eventos con timestamps explícitos. El driver comprueba lógica de topología. Usa un broker real para tráfico, transacciones y coordinación. En pruebas concurrentes, espera por una condición observable con timeout; registra los offsets y el estado del grupo al fallar.

## Preguntas para revisión

- **L1.** ¿Qué identifica un registro y cuál es la próxima posición confirmada tras procesarlo? El topic, la partición y el offset lo identifican; se confirma el offset siguiente.
- **L2.** ¿Qué pasa si el sink cae tras confirmar en SQL? Kafka puede volver a entregar; la transacción SQL con una restricción por `eventId` preserva un único efecto.
- **L3.** ¿Por qué aumenta el retraso con `read_committed` aun con brokers sanos? Una transacción abierta puede impedir que avance el último offset estable.
- **L4.** ¿Qué garantiza el diseño tras perder una región? Depende del retraso de réplica, checkpoints, política de conflictos y recuperación. Justifica la decisión con RPO/RTO medidos.

- [Pruebas de Kafka Streams](https://kafka.apache.org/44/streams/developer-guide/testing/)
- [TopologyTestDriver](https://kafka.apache.org/44/javadoc/org/apache/kafka/streams/TopologyTestDriver.html)
