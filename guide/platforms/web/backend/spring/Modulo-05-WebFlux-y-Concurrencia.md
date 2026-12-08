---
id: "spring-05"
title: "WebFlux, Reactor y concurrencia"
technology: "spring"
category: "platforms"
type: "module"
module: 5
levels: ["L2","L3","L4"]
versions: ["Spring Framework 6.x y 7.x", "Spring Boot 3.2–4.2"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# WebFlux, Reactor y concurrencia

**Nivel L2–L4** · [Índice y mapa de conocimiento](README.md)

## Elegir dónde se bloquea

| Modelo | Adecuado cuando | Recurso que debes medir |
| --- | --- | --- |
| MVC con hilos de plataforma | El acceso a datos y clientes usan APIs bloqueantes | Hilos ocupados, cola y conexiones |
| MVC con hilos virtuales | Java 21+ y concurrencia dominada por esperas bloqueantes | Cupos de I/O y retenciones relevantes para la versión de JDK |
| WebFlux | Muchas conexiones concurrentes, streaming o I/O no bloqueante de extremo a extremo | Bucles de eventos, memoria de buffers y demanda |

En WebFlux, `DispatcherHandler` enruta y compone el procesamiento sobre tipos reactivos. `Mono<T>` emite cero o un valor y `Flux<T>` puede emitir varios. La cadena se ejecuta al suscribirse. En un controlador, el runtime realiza la suscripción. El consumidor comunica demanda mediante Reactive Streams. Operadores como `flatMap` y `publishOn` pueden introducir colas y prefetch, por lo que demanda y memoria requieren verificación bajo carga.

Ejemplo conceptual para un servicio de reservas que consulta disponibilidad remota. `client` es un `WebClient` configurado con URL base y límites del transporte.

```java
Flux.fromIterable(seats)
    .flatMap(seat -> client.get()
        .uri("/availability/{seat}", seat)
        .retrieve()
        .bodyToMono(Availability.class)
        .timeout(Duration.ofMillis(750)), 8);
```

La concurrencia de ocho se aplica por suscripción. Si hay cien solicitudes concurrentes, dimensiona también el acceso total al upstream y el pool de conexiones. Acota el número de asientos por llamada. El timeout por consulta empieza al suscribir esa consulta. Aplica también un presupuesto global si el endpoint tiene un SLA. Usa `concatMap` si necesitas orden y quieres procesar un elemento a la vez. Aísla un adaptador bloqueante legado con `Mono.fromCallable(...).subscribeOn(Schedulers.boundedElastic())` y mide su cola.

## Contexto, cancelación y diagnóstico

El contexto reactivo pertenece a la suscripción. Un cambio de scheduler invalida suposiciones sobre `ThreadLocal`. Usa Reactor Context y la integración de propagación documentada cuando necesites correlación. La desconexión del cliente puede cancelar la cadena, pero un trabajo externo que ya recibió la operación puede continuar. Usa recursos vinculados al ciclo reactivo y prueba la liberación al cancelar.

Si p99 sube con CPU baja, compara latencia del upstream, espera por pool y tiempo bloqueado de event loops. Reproduce con cargas equivalentes y desconexiones. Verifica que la corrección reduzca la cola y mantenga un límite de memoria. MVC con `WebClient` también puede ser una decisión válida para adopción gradual.

## Referencias oficiales

- [Modelo de concurrencia WebFlux](https://docs.spring.io/spring-framework/reference/web/webflux/new-framework.html)
- [Project Reactor](https://projectreactor.io/docs/core/release/reference/)
- [Concurrencia en Java](../../../../languages/java/Modulo-06-Concurrencia-y-Paralelismo.md)

[Anterior](Modulo-04-MVC-y-Contratos-HTTP.md) · [Siguiente](Modulo-06-Datos-y-Transacciones.md)
