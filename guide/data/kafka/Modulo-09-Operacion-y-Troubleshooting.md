---
id: "kafka-09"
title: "Operación y troubleshooting"
technology: "kafka"
category: "data"
type: "module"
module: 9
levels: ["L2","L3","L4"]
versions: ["4.4.0"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "current"
---

# Operación y troubleshooting

[Anterior](Modulo-08-Seguridad-y-Gobernanza.md) · [Índice](README.md) · [Siguiente](Modulo-10-Rendimiento-y-Resiliencia.md)

## Preparar el clúster y operar con evidencias

En producción, separa controladores de brokers cuando necesites aislar disponibilidad y recursos. Distribuye tres o cinco votantes según los dominios de fallo y la latencia. Un quorum de tres tolera un votante caído y uno de cinco, dos. Dimensiona la replicación de datos por topic y sitúa réplicas con `broker.rack` y una asignación verificada.

Para aprovisionar KRaft, fija identificadores únicos y un ID común de clúster. Formatea únicamente nuevos directorios según el procedimiento de quorum estático o dinámico de la versión. En un reemplazo de controlador, confirma primero la salud de la mayoría y sigue la operación de membresía apropiada. Conserva las configuraciones y evidencia de asignaciones. Los metadatos de KRaft y los logs de particiones son activos de recuperación distintos.

Para automatizar altas de topics, usa `Admin` con `createTopics` y comprueba `describeTopics` y `describeConfigs` antes de declarar éxito. Una repetición tras timeout puede devolver `TopicExistsException`: compara particiones, réplicas y configuración con el estado deseado y comunica las diferencias. Usa `incrementalAlterConfigs` para cambios de configuración acotados, guarda los valores anteriores y verifica el resultado en el recurso. Los nombres exactos y los resultados asíncronos están documentados en la [API Admin](https://kafka.apache.org/44/javadoc/org/apache/kafka/clients/admin/Admin.html).

## Diagnóstico rápido

~~~bash
bin/kafka-topics.sh --bootstrap-server localhost:9092 --describe --topic orders.events.v1
bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group shipping-v1
bin/kafka-metadata-quorum.sh --bootstrap-server localhost:9092 describe --status
bin/kafka-configs.sh --bootstrap-server localhost:9092 --entity-type topics --entity-name orders.events.v1 --describe
~~~

Los comandos son de consulta. En entornos autenticados añade el archivo de configuración correspondiente a cada herramienta. Distingue configuración efectiva de overrides y consulta las métricas por broker y partición.

| Síntoma | Diagnóstico | Acción y verificación |
| --- | --- | --- |
| El bootstrap conecta, los envíos expiran | Comprueba destinos anunciados, DNS y TLS desde la red del cliente | Corrige el listener. Verifica acceso a todos los brokers desde esa red |
| Lag creciente | Compara offsets por partición, edad del evento, tasa de entrada y salida, polls y duración de procesamiento | Distingue backlog general, clave caliente y dependencia lenta. Comprueba que cae la edad del backlog |
| ISR se reduce y hay errores de producción | Correlaciona disco, latencia de replicación y red con cambios de ISR y réplicas por debajo de mínimo | Recupera la réplica o capacidad. Verifica ISR completa y ausencia de errores sostenidos |
| Rebalances repetidos | Correlaciona incorporaciones, revocaciones, polls, GC y latencia del sink | Reduce trabajo entre polls o desacopla procesamiento. Verifica estabilidad de asignaciones y commits |
| `read_committed` deja de avanzar | Compara el offset estable con el final del log y revisa duración de transacciones | Corrige el productor que deja una transacción abierta. Verifica visibilidad y alarmas sobre abortos |
| Broker sin espacio | Mide crecimiento en logs locales y revisa la retención efectiva y retraso del borrado | Amplía o redistribuye disco con control de carga. Conserva la política de replay requerida |

Monitorea disponibilidad de particiones, `UnderReplicatedPartitions`, `UnderMinIsrPartitionCount`, latencia de Produce/Fetch, colas, espacio, expiraciones de clientes y edad del evento. Usa p95/p99 y una ventana sostenida acorde al SLO. Vincula cada alerta a una acción y a un panel que discrimine clúster, broker y partición.

Durante mantenimiento planificado, registra offsets, salud de quorum, ISR, latencia y errores antes de tocar un nodo. Cambia uno por vez y espera que se restablezcan replicación y SLO. Detén la intervención si desaparece el margen de quorum, hay particiones que quedan fuera de línea o se rebasa el presupuesto de errores. Si una reasignación satura la red, desacelera el movimiento y verifica el estado antes de continuar.

- [Administración y herramientas de Kafka](https://kafka.apache.org/44/operations/)
- [Métricas y JMX](https://kafka.apache.org/44/operations/monitoring/)
- [Membresía y aprovisionamiento KRaft](https://kafka.apache.org/44/operations/kraft/)
