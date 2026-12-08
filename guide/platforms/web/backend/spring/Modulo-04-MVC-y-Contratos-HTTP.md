---
id: "spring-04"
title: "Spring MVC y contratos HTTP"
technology: "spring"
category: "platforms"
type: "module"
module: 4
levels: ["L1","L2","L3"]
versions: ["Spring Framework 6.x y 7.x", "Spring Boot 4.2"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Spring MVC y contratos HTTP

**Nivel L1–L3** · [Índice y mapa de conocimiento](README.md)

## Ruta de una petición

MVC se apoya en Servlet. En el caso síncrono, el contenedor entrega la solicitud a una cadena de filtros y la petición alcanza `DispatcherServlet`. Un `HandlerMapping` selecciona la ruta y un `HandlerAdapter` invoca el controlador. Los resolvers transforman argumentos, los convertidores leen y escriben representaciones, y los resolvers de excepciones traducen errores. Un interceptor MVC vive alrededor del handler. Un filtro Servlet puede actuar antes de que exista un handler.

```mermaid
sequenceDiagram
  participant Client
  participant Filter as Cadena de filtros
  participant Dispatcher as DispatcherServlet
  participant Controller as ReservationController
  participant Service as ReservationService
  Client->>Filter: POST /reservations
  Filter->>Dispatcher: Petición permitida
  Dispatcher->>Dispatcher: Mapping, conversión y validación
  Dispatcher->>Controller: create(request)
  Controller->>Service: reserve(seat, customer)
  Service-->>Controller: Reserva confirmada
  Controller-->>Dispatcher: ResponseEntity
  Dispatcher-->>Client: 201 JSON con Location
```

## Diseñar un contrato estable

El [controlador de ejemplo](examples/reservations/src/main/java/handbook/spring/reservations/ReservationController.java) distingue el DTO de entrada de la salida. `@Valid` aplica restricciones del payload. El conflicto aparece en la base de datos y se traduce a `ProblemDetail`. Para varios controladores, una `@RestControllerAdvice` puede centralizar tipos de problema. Define campos y códigos de negocio estables. Evita detalles internos en los mensajes. Framework 6+ ofrece `ProblemDetail` y la integración de Boot permite habilitar su uso para excepciones MVC integradas.

| Resultado | Significado | Acción del cliente |
| --- | --- | --- |
| 201 + Location | Se creó la reserva | Consultar la URI devuelta |
| 400 | El cuerpo falta, es inválido o no se puede convertir | Corregir el payload |
| 404 | No existe la ruta o el recurso solicitado | Comprobar URI e identificador |
| 409 | El asiento ya está reservado | Consultar el resultado o elegir otro asiento |
| 415 | El tipo de contenido no está soportado | Enviar `Content-Type: application/json` |

La unicidad de asiento conserva la invariante comercial. Una API que admita reintentos transparentes para el mismo POST necesita un contrato de idempotencia con almacenamiento de clave, hash de payload y resultado. Para listados grandes, limita tamaño de página y define un orden determinista. Para streaming o subida de archivos, mide uso de memoria, fija tamaño en proxy y aplicación, y prueba qué ocurre si el cliente se desconecta.

**Ejercicio.** Añade un contrato para un asiento no disponible que conserve el código HTTP y un identificador de problema estable. Prueba el JSON y el tipo de contenido. En entrevista, describe cómo distinguirías una excepción de validación, un filtro que devolvió 401 y una ruta sin mapping.

## Referencias oficiales

- [DispatcherServlet](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-servlet.html)
- [Controladores anotados](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller.html)
- [Respuestas de error](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html)

[Anterior](Modulo-03-Spring-Boot.md) · [Siguiente](Modulo-05-WebFlux-y-Concurrencia.md)
