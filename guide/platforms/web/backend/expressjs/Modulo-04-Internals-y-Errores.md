---
id: "expressjs-04"
title: "Arquitectura interna y errores"
technology: "expressjs"
category: "platforms"
type: "module"
module: 4
versions: ["4.x", "5.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Arquitectura interna y errores

Nivel L2–L3 · [Índice y mapa](README.md) · [Anterior](Modulo-03-API-HTTP-y-Validacion.md) · [Siguiente](Modulo-05-Integraciones-y-Arquitectura.md)

## Despacho interno

Node crea `IncomingMessage` y `ServerResponse`. La aplicación de Express 5 fija sus prototipos extendidos y prepara `res.locals` antes de delegar al router. El router mantenido como dependencia de Express 5 recorre capas en orden. Una capa de montaje coincide por prefijo y ajusta temporalmente la URL; una capa de ruta despacha por método y mantiene otra secuencia de handlers. Al seguir con `next()`, el router restaura el contexto del montaje cuando corresponde. Esto describe la implementación, que puede evolucionar. Diseña extensiones sobre las APIs públicas, como `app.use` y `Router`.

```mermaid
flowchart TD
    Start["Petición desde Node"] --> Match["Seleccionar siguiente capa compatible"]
    Match --> Handler["Ejecutar middleware o handler"]
    Handler -->|next| Match
    Handler -->|response| End["Completar respuesta"]
    Handler -->|error| Errors["Cadena de errores"]
    Match -->|sin coincidencia| Fallback["Fallback HTTP"]
    Errors --> End
```

## Fallos síncronos y asíncronos

| Origen | Express 4 | Express 5 |
| --- | --- | --- |
| Excepción síncrona del handler | Captura del router. | Captura del router. |
| Promise rechazada devuelta | Propagación explícita, por ejemplo `.catch(next)`. | El router invoca `next` con el rechazo. |
| Callback, timer o trabajo desacoplado | Gestiona el error en su frontera. | Gestiona el error en su frontera. |
| Error con cabeceras enviadas | Delega con `next(error)`. | Delega con `next(error)`. |

El middleware de errores se reconoce por sus cuatro argumentos `(error, req, res, next)`. Clasifica errores conocidos, registra un identificador de correlación y envía un cuerpo público estable. Cuando `res.headersSent` es verdadero, el contrato HTTP ya ha empezado. Delega al siguiente handler; si llega al manejador por defecto, puede cerrarse la conexión. Un 404 normal representa el final del recorrido y se modela con un fallback ordinario.

Si ves `ERR_HTTP_HEADERS_SENT`, busca un handler que escribe una segunda vez, un `next()` posterior al envío o una carrera entre timeout y respuesta. Reproduce el flujo con una sola petición, añade el nombre de la capa al registro y verifica que existe un único propietario del envío. Para streams, considera explícitamente el fallo poscabeceras y cancela el origen al cerrar la respuesta si todavía hay trabajo.

Pregunta de entrevista. ¿Por qué una función `async` que inicia un timer y concluye correctamente puede perder el error posterior del timer? Separa la Promise que observa el router del callback que se ejecuta después y decide qué componente se responsabiliza de ese trabajo.

[Aplicación Express 5.3.0](https://github.com/expressjs/express/blob/v5.3.0/lib/application.js) · [Router](https://github.com/pillarjs/router) · [Manejo de errores](https://expressjs.com/en/5x/guide/error-handling/).
