---
id: "kafka-12"
title: "Versiones, compatibilidad y migraciones"
technology: "kafka"
category: "data"
type: "module"
module: 12
levels: ["L2","L3","L4"]
versions: ["4.4.0","4.3.2","4.2.2","4.1.x","4.0.x","3.9.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "current"
---

# Versiones, compatibilidad y migraciones

[Anterior](Modulo-11-Testing-y-Proyecto.md) · [Índice](README.md)

## Matriz de referencia

Estado de soporte consultado en las descargas oficiales el 8 de diciembre de 2026. La selección cubre las ramas con soporte y las transiciones necesarias para mantener instalaciones empresariales. El proyecto publica varias versiones por año y correcciones para ramas soportadas según necesidad.

| Familia | Evidencia y decisión |
| --- | --- |
| 4.4.0 | Referencia de la guía. KRaft. Añade inicialización de offsets para Share Groups desde un fichero y umbrales de copia remota |
| 4.3.2 | Rama soportada. Incluye correcciones para retención y truncamiento de índices; revisa notas según las funciones activas |
| 4.2.2 | Rama soportada. Desde 4.2, Share Groups está listo para producción y Streams rebalance pasa a GA con funciones acotadas |
| 4.1.x | Histórica para esta fecha. Importa al revisar cambios en KRaft, grupos y transacciones entre 4.0 y 4.2 |
| 4.0.x | Histórico. Retira ZooKeeper y opciones administrativas asociadas; KIP-848 llega a GA y se retiran versiones antiguas de APIs de protocolo |
| 3.9.x | Última rama 3.x y puente para migrar ZooKeeper. Mantiene ambos modos y documenta transición en vivo |
| 3.3–3.8 y 2.x | Relevantes para inventario legacy. KRaft se considera listo para producción desde 3.3. Usa las notas de cada versión para planear la ruta |

En 4.4 el proyecto admite Java 17, 21 y 25 en toda la distribución y Java 11 para un subconjunto que incluye clientes y Streams. Comprueba por separado broker, Connect, Streams, clientes no Java y plugins. Al cruzar a 4.0, las notas oficiales piden clientes Java al menos 2.1 para el broker 4.0 y brokers al menos 2.1 cuando el cliente Java sube a 4.0. Esa referencia de transición no sustituye la matriz del par exacto con 4.4 y de las funciones usadas, en especial transacciones y nuevos protocolos.

## Migrar ZooKeeper a KRaft

1. Identifica versión, tipo de quorum destino, IDs, topics internos, ACL, configuraciones dinámicas, plugins y directorios dañados. Actualiza primero a la versión 3.9.x elegida siguiendo su procedimiento. Captura inventario y copia recuperable de metadatos.
2. En 3.9, prepara un quorum KRaft con el ID del clúster y modo de migración, y habilita la transición en los brokers ZooKeeper según la documentación. Mantén fija la versión de protocolo durante la transición.
3. Comprueba la importación de metadatos y cambia brokers a KRaft de forma gradual. Durante la fase de escritura dual, monitoriza estado del controlador, salud de réplicas, ACL y clientes. Si hay que volver, sigue el procedimiento oficial de reversión para la última fase completada.
4. Finaliza la migración en los controladores solo tras verificar estabilidad y criterios de aceptación. Después de finalizar, ZooKeeper deja de ser un destino de rollback. Verifica respaldos y restauración en pruebas antes de retirar el servicio legado.

## Actualización KRaft y rollback

En 4.4, un directorio formateado con una versión de kafka-storage más nueva requiere un broker de esa versión o posterior, incluso si se eligió un nivel de release anterior al formatear. Incluye la versión de la herramienta en el procedimiento de sustitución de discos. Revisa también la validación obligatoria de emisor y audiencia cuando el broker valida OAUTHBEARER mediante JWKS. Para operadores que usen automatizaciones antiguas, las notas de 4.4 marcan broker.id y kafka-broker-api-versions.sh como deprecados. Usa, respectivamente, node.id y kafka-cluster.sh api-versions en automatizaciones nuevas.

Para migrar a 4.4 con el clúster ya en KRaft, confirma la ruta y las versiones de software y metadatos soportadas en las notas exactas. Fija criterios de parada, compatibilidad del JDK y pruebas de clientes. Haz el rolling upgrade de binarios conforme a la guía de la versión y conserva el nivel de features previo durante la observación. Verifica Produce, Fetch, transacciones, Connect, Streams, ACL y restauración. Finaliza después con `kafka-features.sh` utilizando la sintaxis y los niveles de la versión elegida. Revisa antes qué cambios de metadata y features permiten downgrade: una finalización puede cerrar esa vía. Captura la salida de `kafka-features.sh --bootstrap-server localhost:9092 describe` como evidencia antes y después.

En caso de migración entre clústeres, aplica la prueba de corte y reconciliación del módulo 10. Evita combinar en una sola ventana el cambio de broker, el salto de JDK, el cambio de protocolo de grupo y la evolución del formato de eventos salvo que la ruta de compatibilidad los exija.

- [Versiones soportadas](https://kafka.apache.org/downloads/)
- [Compatibilidad Kafka 4.4](https://kafka.apache.org/44/getting-started/compatibility/)
- [Versiones de Java](https://kafka.apache.org/44/operations/java-version/)
- [Migración 3.9 de ZooKeeper a KRaft](https://kafka.apache.org/39/operations/kraft/)
- [Notas de actualización](https://kafka.apache.org/44/getting-started/upgrade/)
