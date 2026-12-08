---
id: "spring-10"
title: "Observabilidad, rendimiento y operación"
technology: "spring"
category: "platforms"
type: "module"
module: 10
levels: ["L2","L3","L4"]
versions: ["Spring Boot 3.5 y 4.2"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Observabilidad, rendimiento y operación

**Nivel L2–L4** · [Índice y mapa de conocimiento](README.md)

## Del artefacto al servicio en ejecución

Empaqueta el JAR o crea una imagen OCI. Usa una imagen base mantenida, un usuario sin privilegios y un artefacto inmutable. En el despliegue registra versión y digest para relacionar incidentes con cambios. Para un WAR heredado, valida el contrato Servlet del contenedor externo y quién gestiona TLS, JNDI y el pool. Consulta [Tomcat](../../../../infrastructure/server/tomcat/README.md).

Con el starter Actuator, los endpoints de salud observan la aplicación. Micrometer registra métricas y observaciones. Un registry permite exportar métricas y un bridge de tracing puede propagar trazas a un backend. Usa nombres de rutas parametrizadas en etiquetas de métricas y reserva IDs de reserva y cliente para logs o trazas con control de acceso y retención.

Ejemplo orientado a producción para Boot 4.2 con Actuator. Ajusta ventanas a tu orquestador y prueba las reglas de acceso y routing antes de aplicar.

```properties
management.endpoints.web.exposure.include=health
management.endpoint.health.show-details=never
management.endpoint.health.probes.enabled=true
management.endpoint.health.probes.add-additional-paths=true
server.shutdown=graceful
spring.lifecycle.timeout-per-shutdown-phase=20s
```

| Configuración | Decisión y validación |
| --- | --- |
| Exposición de endpoints | Empieza con salud. Si añades Prometheus, instala su registry y protege su acceso mediante controles de red y autorización |
| Liveness | Reinicia un proceso irrecuperable. Excluye dependencias externas compartidas para evitar reinicios coordinados |
| Readiness | Retira la instancia del tráfico. Decide por dependencia si un fallo tolerable debe sacar la instancia |
| Probes adicionales | Comprueba `/livez` y `/readyz` en el puerto principal para observar ese conector |
| Timeout de apagado | Es por fase. Mide el total junto con el drenaje y el margen real del orquestador |

En Boot 4.2 el apagado ordenado está activo por defecto en servidores embebidos compatibles. Verifica una réplica que recibe SIGTERM mientras procesa una petición y observa el drenaje, el cambio de disponibilidad y el cierre. Para rollback, recupera el digest y configuración anterior. Mantén compatibilidad de esquema y eventos mientras existan réplicas de ambas versiones.

## Diagnosticar degradación

| Síntoma | Evidencia y causa posible | Acción y verificación |
| --- | --- | --- |
| p99 alto con CPU baja | Espera de pool, upstream lento o cola de ejecución | Separa tiempo en cola y servicio. Acota concurrencia y comprueba p99 y errores a carga equivalente |
| CPU alta y throughput plano | Perfil JFR, pausas, serialización o contención | Captura bajo carga controlada y cambia un factor cada vez |
| OOM con heap estable | Memoria nativa, buffers directos o límites del contenedor | Contrasta RSS con heap, stacks y conteo de hilos. Verifica a carga sostenida |
| Reinicios después de desplegar | Eventos del orquestador, código de salida, probes o límite de memoria | Corrige startup probe o límites según la evidencia, y valida con canary |

Dimensiona conexiones con todas las réplicas y el presupuesto del servidor de datos. Una estimación inicial de concurrencia media es el producto de tasa y tiempo medio en un tramo estable. Usa percentiles y pruebas de saturación para decidir márgenes y capacidad de colas. En microbenchmarks usa JMH para hot paths. Para decisiones de plataforma mide latencia, tasa de errores, CPU, RSS y arranque con un escenario repetible.

AOT inspecciona el contexto durante el build y prepara información para ejecutar con restricciones de reflexión y carga dinámica. Native image puede mejorar arranque y memoria en ciertos escenarios a cambio de builds más exigentes y requisitos de hints. Prueba el binario, dependencias e integraciones en el objetivo. Conserva una variante JVM si el rollback necesita volver a ella.

## Referencias oficiales

- [Actuator y probes](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html)
- [Graceful shutdown](https://docs.spring.io/spring-boot/reference/web/graceful-shutdown.html)
- [Native Image](https://docs.spring.io/spring-boot/reference/packaging/native-image/index.html)

[Anterior](Modulo-09-Integraciones-y-Mensajeria.md) · [Siguiente](Modulo-11-Arquitectura-y-Resiliencia.md)
