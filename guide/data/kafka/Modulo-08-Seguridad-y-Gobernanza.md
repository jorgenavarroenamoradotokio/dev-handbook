---
id: "kafka-08"
title: "Seguridad y gobernanza"
technology: "kafka"
category: "data"
type: "module"
module: 8
levels: ["L2","L3","L4"]
versions: ["4.4.0"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "current"
---

# Seguridad y gobernanza

[Anterior](Modulo-07-Kafka-Streams.md) · [Índice](README.md) · [Siguiente](Modulo-09-Operacion-y-Troubleshooting.md)

Separa las rutas de clientes, tráfico interno de brokers y controladores en listeners y políticas de red. `listeners` define dónde escucha el proceso; `advertised.listeners` publica destinos alcanzables para los clientes. `listener.security.protocol.map` vincula cada nombre al protocolo de transporte. `controller.listener.names` identifica el tráfico KRaft y el listener interno de brokers se selecciona con `inter.broker.listener.name`.

| Capa | Decisión | Evidencia |
| --- | --- | --- |
| Cifrado en tránsito | TLS y verificación de nombre contra SAN | Conexiones desde redes admitidas, cadena y hostname válidos |
| Autenticación | mTLS o SASL sobre TLS, según la identidad disponible | Principal esperado y rechazo tras revocar una identidad de pruebas |
| Autorización | `StandardAuthorizer` en nodos KRaft y ACL por recurso | Lectura, escritura y administración permitidas solo a quien corresponda |
| Secretos | Almacén de secretos e inyección en cada proceso | Rotación ensayada y ausencia de valores en logs y ficheros versionados |
| Datos en reposo | Cifrado y controles del almacenamiento y copias | Prueba de restauración con custodia y rotación de claves |
| Administración | Restringir REST de Connect, JMX y accesos al host | Acceso identificado desde red de administración |

En `server.properties` de Kafka 4.4, la clase de autorización KRaft es `org.apache.kafka.metadata.authorizer.StandardAuthorizer`. Al habilitarla en un clúster existente, provisiona identidades iniciales y permisos internos según el diseño. Una mala ACL en los canales internos puede interrumpir la administración. Prueba en preproducción la propagación de ACL y pasos de recuperación antes de hacer un rolling restart.

## Ejemplo de ACL con un topic precreado

**Configuración orientada a producción, dependiente del entorno.** Ejecuta en preproducción con una identidad administradora en `admin.properties`, broker TLS alcanzable y principal `User:shipping` ya definido. El archivo debe incluir la configuración de autenticación y confianza que requiera el listener.

~~~bash
bin/kafka-acls.sh --bootstrap-server broker.example:9093 --command-config admin.properties   --add --allow-principal User:shipping --operation Read --topic orders.events.v1
bin/kafka-acls.sh --bootstrap-server broker.example:9093 --command-config admin.properties   --add --allow-principal User:shipping --operation Read --group shipping-v1
~~~

Verifica con el principal de shipping que puede consumir del topic con su grupo y que falla con otro grupo o topic ajeno, siempre que carezca de otras concesiones aplicables. Usa ACL literales salvo que la organización necesite prefijos. Para rollback, retira solo esas ACL con `--remove` y los mismos filtros y comprueba la lista y los accesos. Autoriza identidades y recursos de transacciones y topics internos explícitamente en clientes que los necesiten.

## Gobernanza y rotación

Define propietario, clasificación, política de retención, esquema y consumidores críticos por topic. Un borrado lógico por tombstone se propaga según compactación y retención; también hay que considerar copias, destinos del sink y replays. Minimiza datos personales y limita quién puede reinyectar registros desde una DLQ.

Para rotar certificados, distribuye primero confianza solapada, rota identidades, comprueba los tres canales y después retira la confianza antigua. Conserva métricas de fallos TLS y autenticación durante la transición. Controla qué plugins carga cada proceso y verifica su procedencia y compatibilidad.

- [Índice de seguridad de Kafka](https://kafka.apache.org/44/security/)
- [Autorización y ACL](https://kafka.apache.org/44/security/authorization-and-acls/)
- [Modelo de seguridad](https://kafka.apache.org/44/security/security-model/)
