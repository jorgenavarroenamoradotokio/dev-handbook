---
id: "spring-11"
title: "Arquitectura de aplicaciones y resiliencia"
technology: "spring"
category: "platforms"
type: "module"
module: 11
levels: ["L3","L4"]
versions: ["Spring Boot 4.2"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Arquitectura de aplicaciones y resiliencia

**Nivel L3–L4** · [Índice y mapa de conocimiento](README.md)

## Decidir el límite de despliegue

| Opción | Motivación | Coste que debes asumir |
| --- | --- | --- |
| Boot con monolito modular | Transacciones locales y despliegue común, módulos de negocio separados | Disciplina de dependencias y coordinación del despliegue |
| Servicios independientes | equipos, escalado o requisitos operativos con ritmos diferenciados | Red, consistencia eventual, observabilidad, gestión de contratos y datos |
| Framework con ensamblaje propio | Runtime o integración requieren composición mínima y control detallado | Empaquetado y operación mantenidos por el equipo |
| Runtime Jakarta EE o frameworks como Quarkus y Micronaut | Plataforma corporativa o requisitos de arranque, memoria o integración | Validar extensiones, modelo de configuración, librerías y capacidad del equipo |

Elige según invariantes del dominio y límites de propiedad. En un monolito modular organiza paquetes por capacidad, expón contratos entre módulos y verifica dependencias con Spring Modulith. Para extraer un servicio, identifica qué datos posee y qué operaciones pasan a tolerar indisponibilidad o consistencia eventual. El reparto de código en servicios no resuelve por sí solo cuellos de botella de almacenamiento.

## ADR de ejemplo para reservas

**Contexto.** Un sistema gestiona reservas de asientos y avisos. Admitir dos ventas para un asiento rompe una invariante. Enviar el correo unos segundos más tarde es aceptable.

**Decisión.** Un proceso Boot MVC con módulos de reservas y notificaciones. Una transacción local confirma la reserva y el outbox. El publicador procesa avisos fuera de la transacción HTTP. Mantén la capacidad de notificación desacoplada mediante un contrato versionado. Un fallo de correo aumenta el backlog y la edad del aviso sin impedir reservar.

**Consecuencias.** Una base de datos sigue siendo un punto crítico, por lo que el diseño requiere recuperación probada y control de concurrencia. Extrae notificaciones cuando su carga, el equipo responsable o el aislamiento necesario puedan justificar la operación adicional. Usa Spring Cloud cuando necesites sus capacidades y la plataforma no aporte una implementación suficiente. Para Boot 4.2.0, el tren Spring Cloud 2026.0.0 se publicó sobre esa base.

## Resiliencia ante fallos parciales

| Mecanismo | Decisión |
| --- | --- |
| Deadline | Propaga un presupuesto decreciente. Incluye cola, conexión y trabajo remoto |
| Retry | Limita intentos, usa backoff y jitter para fallos transitorios. Cuenta el coste acumulado entre gateway, cliente y broker |
| Circuit breaker | Abre frente a fallos persistentes. Limita la recuperación en estado semiabierto |
| Bulkhead | Reserva capacidad por dependencia y usa colas acotadas |
| Degradación | Sirve información parcial cuando el contrato lo permite. Bloquea la mutación si no puedes confirmar la invariante |

**Ensayo de recuperación.** Degrada el proveedor de correo durante una prueba controlada. Comprueba que el contrato de reservas se mantiene, que se acotan conexiones e intentos y que el relay recupera sin duplicar avisos. Registra el tiempo hasta recuperar la cola y la antigüedad máxima del outbox. Ensaya además restauración de la base al punto previsto por el objetivo de pérdida de datos y mide el tiempo de recuperación.

Para decidir entre JVM, AOT y native image, mide el mismo escenario con el mismo límite de CPU y RAM. Registra versión, warmup, latencia, memoria y coste de build. Para decidir entre MVC y WebFlux, usa las mismas dependencias y compara también coste de diagnóstico y comportamiento con cancelación.

## Referencias oficiales

- [Spring Modulith](https://spring.io/projects/spring-modulith)
- [Spring Cloud 2026.0](https://spring.io/blog/2026/11/20/spring-cloud-2026-0-0-has-been-released/)
- [Spring Cloud Circuit Breaker](https://spring.io/projects/spring-cloud-circuitbreaker)

[Anterior](Modulo-10-Operacion-y-Rendimiento.md) · [Siguiente](Modulo-12-Versiones-y-Migraciones.md)
