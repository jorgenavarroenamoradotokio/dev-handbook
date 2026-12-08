---
id: "spring-08"
title: "Testing de Spring y contratos"
technology: "spring"
category: "platforms"
type: "module"
module: 8
levels: ["L1","L2","L3"]
versions: ["Spring Boot 3.5 y 4.2"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Testing de Spring y contratos

**Nivel L1–L3** · [Índice y mapa de conocimiento](README.md)

## Seleccionar el límite de prueba

| Tipo | Técnica | Qué demuestra |
| --- | --- | --- |
| Unidad | JUnit y colaboradores Java simples o Mockito | Reglas de negocio aisladas y resultados con fallos simulados |
| Slice MVC | `@WebMvcTest`, MockMvc y control explícito de colaboradores | Routing, binding, serialización, validación y filtros configurados |
| Slice de datos | `@DataJpaTest` o `@JdbcTest` | Mapeos o consultas bajo configuración acotada |
| Integración HTTP | `@SpringBootTest(webEnvironment = RANDOM_PORT)` | Contexto real, socket, filtros, conversiones y commit del lado servidor |
| Dependencia externa | Testcontainers o entorno de integración | SQL, broker o elasticidad del protocolo con versiones objetivo |
| Contrato | Asserts sobre OpenAPI, Spring REST Docs o contratos consumidor/proveedor | Regresiones observables por otros equipos |

Parte de [JUnit](../../../../testing/unit/JUnit.md) y [Mockito](../../../../testing/unit/Mockito.md). En Boot 4 usa los starters de prueba de las tecnologías implicadas cuando necesites sus slices. Por ejemplo, selecciona `spring-boot-starter-webmvc-test` para el slice MVC. Los imports de algunos slices cambiaron por la modularización. Para reemplazar beans usa `@MockitoBean` de Framework en las versiones que lo ofrecen. El [laboratorio](Modulo-01-Fundamentos.md#validación) usa cliente HTTP del JDK con el contexto completo y cubre éxito, validación, ausencia y conflicto concurrente.

## Caché de contextos y datos de prueba

Spring TestContext reutiliza contextos con la misma configuración efectiva dentro del proceso. Perfiles, propiedades dinámicas y sustituciones de beans pueden cambiar la clave. En suites lentas, inspecciona el caché y alinea configuraciones. Reserva `@DirtiesContext` para mutaciones reales del contexto. Mantén datos de prueba independientes y evita compartir identificadores mutables entre casos.

Un test transaccional con rollback suele aislar una prueba en el mismo hilo. Con `RANDOM_PORT`, el servidor usa su propia transacción y los commits requieren limpieza explícita o una base aislada. Para probar concurrencia usa barreras cuando necesites forzar una intercalación concreta. En Reactor, usa `StepVerifier` para comprobar valores, error, demanda o cancelación. Las pruebas con tiempo virtual requieren construir el publisher con el scheduler controlado.

**Ejercicio.** Repite el laboratorio con el motor relacional objetivo y una migración versionada. Comprueba que dos clientes obtienen 201 y 409, y que solo queda una fila. Añade errores de dependencia con un stub HTTP y prueba que el presupuesto de reintentos termina incluso ante respuestas lentas.

## Referencias oficiales

- [Spring Boot Testing](https://docs.spring.io/spring-boot/reference/testing/index.html)
- [Spring Framework TestContext](https://docs.spring.io/spring-framework/reference/testing/testcontext-framework.html)
- [Testcontainers en Boot](https://docs.spring.io/spring-boot/reference/testing/testcontainers.html)

[Anterior](Modulo-07-Seguridad.md) · [Siguiente](Modulo-09-Integraciones-y-Mensajeria.md)
