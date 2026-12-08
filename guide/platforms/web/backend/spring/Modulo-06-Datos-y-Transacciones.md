---
id: "spring-06"
title: "Datos, transacciones y consistencia"
technology: "spring"
category: "platforms"
type: "module"
module: 6
levels: ["L2","L3","L4"]
versions: ["Spring Framework 5.3, 6.x y 7.x", "Spring Boot 4.2"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Datos, transacciones y consistencia

**Nivel L2–L4** · [Índice y mapa de conocimiento](README.md)

## Elegir el acceso a datos

| Opción | Uso | Coste |
| --- | --- | --- |
| `JdbcTemplate` o `JdbcClient` | SQL explícito y planes de consulta visibles. `JdbcClient` está disponible desde Framework 6.1 | Mapeo manual y consultas dependientes del motor |
| JPA y Spring Data JPA | Agregados con ciclo de vida, repositorios y unidad de trabajo | Carga diferida, N+1, seguimiento de cambios y flush |
| Spring Data JDBC | Agregados relacionales con comportamiento de persistencia explícito | Modelado de relaciones más restringido |
| R2DBC | SQL no bloqueante de extremo a extremo | Drivers y semánticas distintas de JDBC y JPA |

En el laboratorio, dos solicitudes intentan insertar el mismo asiento. La [clave primaria](examples/reservations/src/main/resources/schema.sql) decide quién gana en la base de datos. Una consulta previa sobre disponibilidad dejaría abierta la carrera entre lectura y escritura. La excepción de integridad se traduce a 409 fuera del límite transaccional.

## Unidad de trabajo y propagación

`@Transactional` en modo proxy intercepta la llamada, localiza un gestor, abre o incorpora una transacción y hace commit o rollback al salir. En JDBC normalmente se enlaza la conexión al hilo. Para una transacción reactiva la vinculación ocurre mediante Reactor Context y el trabajo debe ejecutarse en la misma cadena. El rollback declarativo habitual se aplica a `RuntimeException` y `Error`. Configura `rollbackFor` cuando tu contrato requiera rollback con excepciones comprobadas y prueba cada caso. Si capturas una excepción dentro del límite, revisa si la transacción quedó marcada como rollback-only.

| Propagación | Efecto | Precaución |
| --- | --- | --- |
| REQUIRED | Se incorpora a la transacción actual o crea una | Un participante puede marcar rollback-only y causar `UnexpectedRollbackException` en el commit externo |
| REQUIRES_NEW | Suspende la actual y abre una transacción independiente | La externa puede retener su conexión mientras la interna necesita otra |
| NESTED | Usa una transacción física con savepoints cuando el gestor lo admite | Verifica capacidades del driver y del gestor |

El aislamiento efectivo depende del motor. Protege invariantes con restricciones y actualizaciones condicionales, o usa bloqueos explícitos cuando la decisión depende de varias filas. Con JPA, `@Version` permite detectar conflictos optimistas. Define si el cliente debe recargar el agregado o si el servicio puede reintentar toda la unidad. Una excepción de concurrencia exige una nueva transacción para el reintento.

## Diagnóstico en producción

Para N+1, correlaciona el endpoint con el número de consultas y revisa el plan. Selecciona una proyección o un fetch plan apropiado y prueba el comportamiento de paginación. Ante agotar el pool, mide tiempo de adquisición y duración de transacciones. Mantén llamadas a terceros fuera de la transacción siempre que la semántica lo permita. Para publicar un evento después de un cambio de datos, consulta el [patrón outbox](Modulo-09-Integraciones-y-Mensajeria.md).

Usa migraciones versionadas con Flyway o Liquibase. Verifica en el motor y versión de producción, incluidas restricciones, zona horaria, índices e impacto de DDL. Planifica expansión y contracción si dos versiones de aplicación convivirán durante un despliegue. H2 sirve para el laboratorio y la prueba de concurrencia debe repetirse con el motor objetivo antes de extrapolar.

## Referencias oficiales

- [Transacciones declarativas](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html)
- [Propagación](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/tx-propagation.html)
- [Spring Data](https://spring.io/projects/spring-data)

[Anterior](Modulo-05-WebFlux-y-Concurrencia.md) · [Siguiente](Modulo-07-Seguridad.md)
