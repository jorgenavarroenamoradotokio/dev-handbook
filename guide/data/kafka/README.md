---
id: "kafka"
title: "Apache Kafka"
technology: "kafka"
category: "data"
type: "series"
levels: ["L0","L1","L2","L3","L4"]
versions: ["4.4.0","4.3.2","4.2.2","4.1.x","4.0.x","3.9.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "current"
---

# Apache Kafka

Kafka almacena flujos de eventos en un log distribuido. Permite conservar y volver a leer cambios de negocio, integrar sistemas a ritmos distintos y alimentar proyecciones en tiempo casi real. La categoría `data` refleja su papel en ingestión, transporte y procesamiento de datos. La serie separa broker, clientes, Connect y Streams porque tienen ciclos de vida, estado y modos de fallo propios. Seguridad, operación y migración tienen módulos independientes para facilitar su consulta durante intervenciones.

Empieza con una terminal y conceptos básicos de procesos y red. Para los ejemplos Java, consulta [Java](../../languages/java/README.md) y [Maven](../../infrastructure/build-tools/maven/README.md). Para el laboratorio con contenedor, consulta [Docker](../../infrastructure/containers/docker/README.md). La guía de [mensajería con Spring](../../platforms/web/backend/spring/Modulo-09-Integraciones-y-Mensajeria.md) explica el patrón outbox y su integración empresarial.

## Mapa de conocimiento e índice

Cada fila obligatoria identifica el resultado esperado del aprendizaje. Las evidencias prácticas son criterios para los ejercicios. La [matriz de pruebas](./Modulo-11-Testing-y-Proyecto.md) concreta cómo obtenerlas.

| Área y módulo | Nivel | Versión | Depende de | Evidencia esperada |
| --- | --- | --- | --- | --- |
| [01. Fundamentos y primer laboratorio](Modulo-01-Fundamentos-y-Laboratorio.md) | L0, L1 | 4.4 | — | Publicar, leer y repetir una lectura con otro grupo; distinguir clave, partición y offset. |
| [02. Log, replicación y KRaft](Modulo-02-Log-Replicacion-y-KRaft.md) | L1, L3, L4 | 4.4 | 01 | Dibujar ambos planos y predecir la disponibilidad ante una caída de broker y una caída del quorum. |
| [03. Productores y contratos de eventos](Modulo-03-Productores-y-Contratos.md) | L1, L2, L3 | 4.4 | 01 | Publicar con clave estable, acotar el envío y definir una evolución compatible del esquema. |
| [04. Consumidores y grupos](Modulo-04-Consumidores-y-Grupos.md) | L1, L2, L3 | 4.4; cambios desde 4.0 | 01, 02 | Confirmar únicamente trabajo terminado y explicar la reasignación y el lag. |
| [05. Garantías de entrega y transacciones](Modulo-05-Garantias-y-Transacciones.md) | L2, L3, L4 | 4.4 | 03, 04 | Explicar la frontera de atomicidad y reproducir un duplicado tras una caída controlada. |
| [06. Kafka Connect y CDC](Modulo-06-Kafka-Connect-y-CDC.md) | L2, L3 | 4.4 | 03, 05 | Explicar offsets de origen, tareas, snapshot y recuperación de un conector. |
| [07. Kafka Streams](Modulo-07-Kafka-Streams.md) | L2, L3, L4 | 4.4 | 03–05 | Diseñar una agregación con ventanas y comprobar restauración de estado y datos tardíos. |
| [08. Seguridad y gobernanza](Modulo-08-Seguridad-y-Gobernanza.md) | L2, L3, L4 | 4.4 | 02–05 | Diseñar listeners, identidades y ACL; comprobar acceso permitido y denegado. |
| [09. Operación y troubleshooting](Modulo-09-Operacion-y-Troubleshooting.md) | L2, L3, L4 | 4.4 | 02, 04, 08 | Diagnosticar lag, problemas de red y réplicas; fijar criterios de parada de mantenimiento. |
| [10. Rendimiento, resiliencia y arquitectura](Modulo-10-Rendimiento-y-Resiliencia.md) | L3, L4 | 4.4 | 02, 07, 09 | Dimensionar con mediciones y demostrar RPO/RTO con un ejercicio de recuperación. |
| [11. Testing y proyecto integrador](Modulo-11-Testing-y-Proyecto.md) | L1, L2, L3, L4 | 4.4 | 01, 03–10 | Definir pruebas de contrato, integración y fallos con resultados observables. |
| [12. Versiones, compatibilidad y migraciones](Modulo-12-Versiones-y-Migraciones.md) | L2, L3, L4 | 3.9–4.4 | 02, 08–11 | Identificar prerrequisitos, pruebas previas y puntos de no retorno por versión. |

**Opcionales.** Replicación entre regiones y almacenamiento por niveles en el módulo 10, Share Groups en el 04 y CDC de bases de datos en el 06. Las evidencias son, respectivamente, medir el retraso de réplica y la recuperación, probar redelivery de un registro adquirido y reanudar un snapshot o streaming desde su posición. Aplica las versiones y los prerrequisitos indicados en cada módulo.

**Fuera del alcance.** Operadores específicos de Kubernetes, servicios gestionados, implementación de plugins de broker y manuales exhaustivos de conectores, SDKs y registros de esquemas de terceros. La distribución Apache es la referencia de las garantías y comandos.

## Itinerarios

- **L0–L1.** 01 → 02 (modelo básico) → 03 → 04 → 11 (pruebas locales).
- **L2.** 05 → 06 → 07 → 08 → 09 → 11. Usa el caso de pedidos para seguir el mismo evento desde origen hasta proyección.
- **L3–L4.** Relee 02, 05 y 07 desde sus modos de fallo. Estudia 08–12 para diseñar, operar y ensayar la recuperación de un sistema con SLO.

## Evidencias de validación

El 8 de diciembre de 2026 se ejecutó Kafka 4.4.0 en modo KRaft con un broker local y Java 17. La distribución binaria se comprobó contra el SHA-512 publicado. Los ejemplos Java de los módulos 03, 04 y 07 compilaron y se ejecutaron contra el broker. El productor obtuvo offsets consecutivos en la misma partición para dos eventos con la misma clave. El consumidor registró ambos y dos grupos independientes pudieron releerlos. Streams emitió los conteos `1` y `2`. La prueba de replay del módulo 01 usó la distribución binaria. La ruta Docker queda pendiente de ejecución. Una prueba independiente confirmó que un lector `read_committed` omite un registro abortado y lee el confirmado, mientras que `read_uncommitted` devuelve ambos.

En Connect standalone, FileStream copió dos líneas iniciales y una añadida después del arranque. También se comprobó la persistencia del fichero de offsets del source. El reinicio con esos offsets queda pendiente de prueba.

Los diagramas de arquitectura y transacciones pasaron el parser de Mermaid. El generador del Handbook validó metadatos, navegación relativa y numeración. Las pruebas de migración, seguridad, quorum y recuperación multibroker del módulo 11 quedan pendientes de ejecución en preproducción.

## Versiones y referencias

La guía toma 4.4.0 como base y describe las diferencias de las ramas mantenidas 4.3 y 4.2 y las transiciones de 4.1, 4.0 y 3.9. Trata 2.x y 3.x anteriores únicamente cuando afectan a compatibilidad o migración. El estado de soporte se consultó el 8 de diciembre de 2026. Consulta la [matriz de compatibilidad y migración](Modulo-12-Versiones-y-Migraciones.md).

- [Descargas y ramas soportadas](https://kafka.apache.org/downloads/)
- [Diseño de Apache Kafka 4.4](https://kafka.apache.org/44/design/design/)
- [Compatibilidad de Apache Kafka 4.4](https://kafka.apache.org/44/getting-started/compatibility/)
- [Notas de actualización](https://kafka.apache.org/44/getting-started/upgrade/)
