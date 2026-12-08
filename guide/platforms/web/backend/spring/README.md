---
id: "spring"
title: "Spring"
technology: "spring"
category: "platforms"
type: "series"
levels: ["L0", "L1", "L2", "L3", "L4"]
versions: ["Spring Framework 4.3 (histórico), 5.3, 6.0–6.2 y 7.0–7.1", "Spring Boot 1.5 (histórico), 2.7, 3.0–3.5 y 4.0–4.2"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Spring

Spring Framework conecta objetos Java y ofrece infraestructura para web, transacciones y pruebas. Spring Boot selecciona dependencias compatibles, configura infraestructura según el classpath y empaqueta el servicio para ejecutarlo. Spring Security, Spring Data y Spring Cloud tienen ciclos de publicación propios.

## Prerrequisitos y rutas de aprendizaje

- **L0–L1**. Empieza por [Java](../../../../languages/java/README.md) y [Maven](../../../../infrastructure/build-tools/maven/README.md). Sigue 01 → 02 → 03 → 04 y ejecuta el laboratorio de reservas.
- **L2**. Añade persistencia, permisos, pruebas y mensajería con 06 → 07 → 08 → 09. Estudia 05 para servicios con I/O no bloqueante.
- **L3–L4**. Consulta 02, 05 y 06 para diagnosticar el runtime, y 10 → 11 → 12 para operar, diseñar y migrar.

## Arquitectura

```mermaid
flowchart LR
  Boot["Boot: configuración y arranque"] --> Context["ApplicationContext"]
  Context --> Web["MVC o WebFlux"]
  Context --> Security["Cadena de seguridad"]
  Web --> Service["Servicio de aplicación"]
  Security --> Web
  Service --> Tx["Transacciones y acceso a datos"]
  Service --> Integration["Clientes y mensajería"]
  Boot --> Actuator["Actuator y Micrometer"]
```

## Mapa de conocimiento e índice

Las áreas de la tabla son obligatorias. La referencia principal usa Boot 4.2 y Framework 7.1. El módulo 12 cubre el mantenimiento y la transición desde Boot 2.7, 3.x y 4.0–4.1. Las evidencias de la tabla indican cómo contrastar cada área. Consulta el [laboratorio](Modulo-01-Fundamentos.md) para el resultado de ejecución.

| Módulo | Nivel | Depende de | Criterio de aceptación | Evidencia |
| --- | --- | --- | --- | --- |
| [01 · Fundamentos](Modulo-01-Fundamentos.md) | L0–L1 | — | Entender DI y obtener una reserva por HTTP | Pruebas HTTP del laboratorio |
| [02 · Contenedor y AOP](Modulo-02-Contenedor-y-AOP.md) | L1–L3 | 01 | Explicar creación del bean, alcance y límites del proxy | Referencia IoC/AOP |
| [03 · Spring Boot](Modulo-03-Spring-Boot.md) | L1–L3 | 02 | Diagnosticar configuración y arranque | POM, arranque y referencia Boot |
| [04 · MVC y Contratos HTTP](Modulo-04-MVC-y-Contratos-HTTP.md) | L1–L3 | 03 | Distinguir routing, validación y errores de dominio | Diagrama y pruebas 200/400/404/409 |
| [05 · WebFlux y Concurrencia](Modulo-05-WebFlux-y-Concurrencia.md) | L2–L4 | 04 | Elegir modelo de concurrencia y acotar demanda | Referencia Reactor/WebFlux |
| [06 · Datos y Transacciones](Modulo-06-Datos-y-Transacciones.md) | L2–L4 | 02 | Mantener invariantes con transacciones y restricciones | Ejemplo JDBC y prueba concurrente |
| [07 · Seguridad](Modulo-07-Seguridad.md) | L2–L4 | 04 | Separar autenticación, permisos y seguridad de navegador | Referencia Security y matriz de pruebas |
| [08 · Testing](Modulo-08-Testing.md) | L1–L3 | 04, 06 | Elegir alcance de prueba y detectar carreras | Suite JUnit con servidor y H2 |
| [09 · Integraciones y Mensajeria](Modulo-09-Integraciones-y-Mensajeria.md) | L2–L4 | 06 | Diseñar entrega repetible, outbox y procesamiento por lotes | Referencias Kafka, Integration y Batch |
| [10 · Operacion y Rendimiento](Modulo-10-Operacion-y-Rendimiento.md) | L2–L4 | 03, 08 | Operar con señales, probes y presupuesto de recursos | Configuración orientativa y runbook |
| [11 · Arquitectura y Resiliencia](Modulo-11-Arquitectura-y-Resiliencia.md) | L3–L4 | 06, 09, 10 | Justificar límites, consistencia y aislamiento de fallos | ADR y ensayo de recuperación |
| [12 · Versiones y Migraciones](Modulo-12-Versiones-y-Migraciones.md) | L2–L4 | 03, 08 | Migrar javax → Jakarta → Boot 4 con rollback | Matrices y guías oficiales |

**Opcionales.** Batch, Integration, Cloud, Modulith, GraphQL, SOAP, AOT y native image se introducen cuando afectan la elección de arquitectura u operación. Cada proyecto requiere su propia matriz de compatibilidad. [Catálogo de proyectos Spring](https://spring.io/projects).

**Fuera del alcance.** Desarrollo de un proveedor de identidad, administración de brokers y catálogos exhaustivos de APIs. Framework 4 y Boot 1 se tratan como punto de partida histórico en la ruta de migración.

## Consulta rápida

| Si necesitas… | Empieza por… |
| --- | --- |
| Ver qué activó una autoconfiguración | `java -jar app.jar --debug` y el [informe de condiciones](Modulo-03-Spring-Boot.md) |
| Entender por qué se confirmó una transacción | Entradas al proxy, rollback y [propagación](Modulo-06-Datos-y-Transacciones.md) |
| Localizar quién devolvió 401 o 403 | Gateway, cadena efectiva y [matriz de permisos](Modulo-07-Seguridad.md) |
| Investigar p99 alto | Espera de pool, duración de llamadas y [diagnóstico de saturación](Modulo-10-Operacion-y-Rendimiento.md) |
| Actualizar el Java o el contenedor de un WAR | [Matriz de compatibilidad y ruta de rollback](Modulo-12-Versiones-y-Migraciones.md) |

## Referencias oficiales

Consultadas el 8 de diciembre de 2026.

- [Spring Framework](https://docs.spring.io/spring-framework/reference/index.html)
- [Spring Boot](https://docs.spring.io/spring-boot/)
- [Spring Security](https://docs.spring.io/spring-security/reference/index.html)
- [Anuncio de Spring Boot 4.2.0](https://spring.io/blog/2026/11/19/spring-boot-4-2-0-available-now/)
- [Política de soporte de Spring Boot](https://github.com/spring-projects/spring-boot/wiki/Supported-Versions)
