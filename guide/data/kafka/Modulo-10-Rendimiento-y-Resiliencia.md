---
id: "kafka-10"
title: "Rendimiento, resiliencia y arquitectura"
technology: "kafka"
category: "data"
type: "module"
module: 10
levels: ["L3","L4"]
versions: ["4.4.0"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "current"
---

# Rendimiento, resiliencia y arquitectura

[Anterior](Modulo-09-Operacion-y-Troubleshooting.md) · [Índice](README.md) · [Siguiente](Modulo-11-Testing-y-Proyecto.md)

## Capacidad a partir de carga y recuperación

Mide por separado ingestión lógica, bytes escritos tras compresión, egreso por grupo y tráfico de réplica. Una primera aproximación de disco agregado es `bytes escritos/s × retención en segundos × factor de replicación`. Añade segmentos activos, índices, topics internos, espacio para compactar, recuperación y crecimiento. Mide el desequilibrio por broker y la distribución de tamaños de mensajes.

**Ejemplo conceptual.** Con 20 MiB/s observados después de compresión, siete días y RF 3, estima 34,6 TiB agregados antes del margen operativo. Seis brokers idealmente equilibrados tendrían unos 5,8 TiB cada uno solo para ese flujo. Comprueba capacidad con un broker fuera de servicio y considera compresión desigual, replay de grupos y reasignaciones.

Dimensiona particiones usando el máximo throughput sostenible por partición con el p99 objetivo, el paralelismo de grupos y la distribución de claves. Una clave dominante sigue concentrada en una sola partición si el contrato exige orden. Segmentarla implica cambiar la garantía de orden o hacer una segunda agregación. Cada partición añade metadatos, ficheros, recuperación y coste de replicación.

## Benchmark reproducible

1. Guarda versión, hardware, JVM y configuración de replicación y seguridad. Fija mezcla de tamaños, distribución de claves, compresión y ritmo según datos reales.
2. Ejecuta calentamiento, una fase estable y una fase de ráfagas. Varía un parámetro por vez. Las herramientas `kafka-producer-perf-test.sh` y `kafka-consumer-perf-test.sh` sirven para pruebas sintéticas. Complétalas con la aplicación real.
3. Mide throughput, latencia de confirmación y extremo a extremo, p99, CPU, GC, red, log flush, backlog y errores. Incluye consumo desde disco frío y un período con fallo controlado.
4. Si el ajuste rompe el SLO, vuelve al perfil anterior con el mismo conjunto de datos y verifica las métricas. Conserva configuración y resultados para repetir el ensayo.

## Continuidad y selección de arquitectura

Mantén la replicación síncrona dentro del clúster en dominios compatibles con el presupuesto de latencia. Entre clústeres, MirrorMaker 2 replica asíncronamente y puede traducir offsets elegibles. Registra el retraso real y la edad del último checkpoint. Define RPO como pérdida tolerable y RTO como tiempo máximo de vuelta al servicio. Para un corte planificado, detén escrituras en origen, deja drenar el espejo, captura offsets traducidos, conmuta y verifica progreso y efectos repetidos. En un corte imprevisto, concilia eventos o efectos que quedaron fuera del punto replicado. Ensaya failback y evita escrituras concurrentes del mismo agregado en dos regiones sin una política de conflictos.

Para retención larga y replay infrecuente, Tiered Storage mantiene segmentos cerrados en almacenamiento remoto mediante un plugin. Valida restricciones de topics, latencia de lecturas frías, costes de peticiones, compatibilidad del plugin y recuperación de metadatos remotos. En 4.4 se puede retrasar la subida remota con umbrales de lag. Evalúa cuánto dato queda exclusivamente local durante ese intervalo.

| Necesidad dominante | Alternativa que conviene evaluar | Contrapartida |
| --- | --- | --- |
| Historial compartido y replay por consumidores independientes | Kafka | Particionado, retención y operación de un log distribuido |
| Tareas independientes con confirmación individual y enrutamiento | Broker de colas o Share Groups | Semánticas de enrutamiento, orden y redelivery distintas |
| Consulta por clave y transacciones del estado de negocio | Base de datos | El replay de eventos requiere un flujo adicional |
| Procesamiento de eventos con planificación y estado complejos | Motor de streaming dedicado | Infraestructura y operación adicionales |

- [MirrorMaker 2 y georreplicación](https://kafka.apache.org/44/operations/geo-replication-cross-cluster-data-mirroring/)
- [Tiered Storage](https://kafka.apache.org/44/operations/tiered-storage/)
- [Cambios de Kafka 4.4](https://kafka.apache.org/blog/2026/10/22/apache-kafka-4.4.0-release-announcement/)
