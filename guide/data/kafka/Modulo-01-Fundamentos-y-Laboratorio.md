---
id: "kafka-01"
title: "Fundamentos y primer laboratorio"
technology: "kafka"
category: "data"
type: "module"
module: 1
levels: ["L0","L1"]
versions: ["4.4.0"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "current"
---

# Fundamentos y primer laboratorio

[Índice](README.md) · [Siguiente](Modulo-02-Log-Replicacion-y-KRaft.md)

Un evento describe algo que ocurrió. En el caso de la serie, `OrderPlaced` indica que se registró un pedido. Un productor publica el evento y los consumidores lo leen para fines independientes, como preparar envíos o actualizar informes. El broker conserva los eventos según la política del topic, incluso después de que un consumidor los lea.

| Término | Ejemplo | Función |
| --- | --- | --- |
| Topic | `orders.events.v1` | Nombre lógico del flujo |
| Partición | `orders.events.v1-0` | Log ordenado y unidad de reparto |
| Offset | `42` | Posición de un registro dentro de una partición |
| Clave | `order-42` | Entrada de la estrategia de particionado |
| Grupo | `billing-v1` | Identidad de una aplicación consumidora y de su progreso |

Un offset identifica un registro solo junto al topic y la partición. Puede haber huecos por compactación, transacciones y otros registros internos. Con la misma estrategia de particionado y un número estable de particiones, los eventos de un mismo pedido pueden compartir partición. El broker ordena por posición de escritura, incluso si los timestamps de los eventos llegan desordenados.

## Primer laboratorio con Kafka 4.4.0

**Ejemplo mínimo ejecutable.** Usa Docker con puerto local 9092 disponible. El contenedor único emplea almacenamiento efímero y un listener sin autenticación limitado al equipo anfitrión. Ejecuta las órdenes en una terminal Bash o PowerShell. Espera al arranque del broker antes de crear el topic.

~~~text
docker run --rm -d --name kafka-handbook -p 127.0.0.1:9092:9092 apache/kafka:4.4.0
docker logs kafka-handbook
docker exec kafka-handbook /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --topic orders.events.v1 --partitions 3 --replication-factor 1
docker exec kafka-handbook /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --describe --topic orders.events.v1
docker exec -it kafka-handbook /opt/kafka/bin/kafka-console-producer.sh --bootstrap-server localhost:9092 --topic orders.events.v1 --property parse.key=true --property 'key.separator=|'
~~~

Escribe una línea y termina el productor con Ctrl+C.

~~~text
order-42|{"eventId":"lab-1","type":"OrderPlaced","quantity":2}
~~~

~~~text
docker exec kafka-handbook /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic orders.events.v1 --group audit-v1 --from-beginning --max-messages 1 --timeout-ms 15000 --property print.key=true --property print.partition=true --property print.offset=true
~~~

Verás la clave, la partición, el offset y el JSON. Repite con `--group shipping-v1` y observa que puede leer el mismo registro. `--from-beginning` decide el inicio si el grupo carece de una posición válida. Conserva el broker si vas a hacer los ejercicios siguientes. Ejecuta `docker stop kafka-handbook` para limpiar el laboratorio.

Si la CLI devuelve un timeout, comprueba los logs del broker y que el topic exista. Si el puerto está ocupado, libera el puerto o adapta conjuntamente la publicación y el listener anunciado. Una conexión inicial satisfactoria puede fallar después al usar la dirección devuelta por los metadatos.

## Alternativa con binarios

Con Java 17 o posterior, descarga y verifica la distribución binaria 4.4.0 siguiendo el procedimiento de Apache. Desde su directorio raíz, usa Bash y una copia de config/server.properties para el clúster de pruebas. Ajusta log.dirs a un directorio nuevo destinado al laboratorio y limita los listeners a la interfaz local. Usa esta vía en lugar de arrancar al mismo tiempo el contenedor en el puerto 9092.

~~~bash
cluster_id="$(bin/kafka-storage.sh random-uuid)"
bin/kafka-storage.sh format --standalone -t "$cluster_id" -c config/handbook.properties
bin/kafka-server-start.sh config/handbook.properties
~~~

Con el broker activo, ejecuta las mismas herramientas desde bin/ en otra terminal, omitiendo docker exec. En Windows, la distribución incluye scripts equivalentes en bin/windows/. Formatea solo el directorio nuevo y conserva un único ID de clúster durante reinicios.

- [Quickstart oficial e instalación con binarios o imagen](https://kafka.apache.org/44/getting-started/quickstart/)
- [Guía de Docker del proyecto](https://github.com/apache/kafka/blob/4.4.0/docker/examples/README.md)
