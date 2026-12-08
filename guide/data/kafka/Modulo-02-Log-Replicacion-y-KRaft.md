---
id: "kafka-02"
title: "Log, replicación y KRaft"
technology: "kafka"
category: "data"
type: "module"
module: 2
levels: ["L1","L3","L4"]
versions: ["4.4.0"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "current"
---

# Log, replicación y KRaft

[Anterior](Modulo-01-Fundamentos-y-Laboratorio.md) · [Índice](README.md) · [Siguiente](Modulo-03-Productores-y-Contratos.md)

## Dos planos y dos mayorías distintas

~~~mermaid
flowchart LR
  P[Productor] --> L[Líder de la partición]
  L --> C[Consumidor]
  F[Réplica seguidora] -->|Fetch| L
  Q[Quorum de controladores] -->|Metadatos y liderazgo| L
  Q -->|Metadatos| F
~~~

El plano de datos replica los logs de usuario. Cada partición tiene un líder y las réplicas seguidoras lo consultan para copiar batches. El líder mantiene el conjunto de réplicas sincronizadas o ISR. El plano de control KRaft mantiene un log separado con metadatos de topics, asignaciones, cambios de líder y ACL. Una mayoría del quorum de controladores confirma esos cambios. Las réplicas de datos de cada partición y los votantes de metadatos tienen políticas distintas.

Los brokers se registran y envían heartbeats al controlador activo. Cuando un broker desaparece, el controlador puede aislarlo y reasignar liderazgos. El cliente descubre el nuevo líder mediante metadatos y reintenta según su configuración. Sin mayoría de controladores se pierde la capacidad de confirmar cambios de metadatos. El tráfico sobre líderes y asignaciones existentes puede continuar temporalmente, según qué fallos coincidan.

## Del batch al disco

Kafka almacena batches en segmentos de log e índices de offsets y timestamps. Los nuevos registros se añaden al segmento activo. Los segmentos cerrados permiten eliminar datos por retención o reescribirlos por compactación. El uso de page cache y E/S secuencial favorece el rendimiento. Una confirmación de replicación expresa el estado de las réplicas y no implica un `fsync` por registro.

| Posición, expresada como límite exclusivo | Interpretación |
| --- | --- |
| Log end offset | Siguiente posición del log local |
| High watermark | Los offsets inferiores quedan dentro de la parte replicada visible para lectura ordinaria |
| Last stable offset | Límite para lectura `read_committed`, condicionado por el high watermark y la primera transacción abierta |
| Offset confirmado del grupo | Siguiente posición que el grupo pretende leer al reanudar |

`cleanup.policy=delete` elimina segmentos elegibles por tiempo o tamaño. `compact` conserva eventualmente el último valor disponible por clave; una tombstone es un valor nulo que representa borrado y tiene su propia ventana de retención. `compact,delete` combina ambas políticas. Dimensiona la retención considerando el tiempo máximo de desconexión del consumidor y las exigencias de replay.

## Escenario de fallo

Con replicación 3, `min.insync.replicas=2` y productores con `acks=all`, una ISR de dos réplicas permite escribir cuando ambas confirman. Con una sola ISR, el productor recibe errores como `NotEnoughReplicasException` después de aplicar su política de reintentos. `acks=all` espera a las réplicas de la ISR actual. Habilitar la elección no limpia puede recuperar disponibilidad a cambio de perder registros si gana una réplica desactualizada. Antes de decidir, mide cuánto historial se perdería y qué sistemas podrían reconstruirlo.

**Ejercicio.** Dibuja tres controladores y tres brokers en tres zonas. Simula la pérdida de un controlador solo, luego la de dos, y después la pérdida de un broker cuando una segunda réplica está atrasada. Explica qué ocurre con cambios de metadatos, escrituras y lecturas para cada partición.

- [Diseño de replicación, persistencia y compactación](https://kafka.apache.org/44/design/design/)
- [Operación de KRaft](https://kafka.apache.org/44/operations/kraft/)
