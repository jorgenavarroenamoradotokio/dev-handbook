---
id: "expressjs-02"
title: "Routing y middleware"
technology: "expressjs"
category: "platforms"
type: "module"
module: 2
versions: ["4.x", "5.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Routing y middleware

Nivel L1–L2 · [Índice y mapa](README.md) · [Anterior](Modulo-01-Fundamentos-y-Primer-Servicio.md) · [Siguiente](Modulo-03-API-HTTP-y-Validacion.md)

## Emparejamiento y montaje

Express procesa el middleware en orden de registro. `app.use('/api', middleware)` se aplica bajo el prefijo, con independencia del método. `app.get('/api/widgets/:id', handler)` comprueba método y patrón. Si no se ha registrado un HEAD antes para la misma ruta, GET puede atender HEAD. La query forma parte de la petición, pero queda fuera del matching de rutas. Registra rutas literales como `/widgets/search` antes de `/widgets/:id` si ambas pueden coincidir.

| API | Efecto | Uso |
| --- | --- | --- |
| `app.use(path, middleware)` | Monta una cadena bajo un prefijo. | Parsers, contexto de solicitud o router. |
| `router.METHOD(path, ...handlers)` | Registra handlers para un método y patrón. | Acciones con contrato HTTP propio. |
| `router.route(path)` | Agrupa handlers de distintos métodos sobre una ruta. | Colecciones con GET y POST. |
| `router.param(name, handler)` | Preprocesa un parámetro de rutas de ese router. | Validación o carga que comparten varias rutas. |
| `express.Router({ mergeParams: true })` | Conserva parámetros procedentes del padre. | Router de recursos anidados. |

Para `app.use('/api', router)` y la URL `/api/widgets/7?view=short`, el router trabaja con `req.url` relativo al montaje, `req.baseUrl` contiene el prefijo y `req.originalUrl` conserva la URL inicial. Evita basar autorización en un prefijo deducido a partir de cabeceras del cliente. Ajusta `case sensitive routing` y `strict routing` antes de crear el router de la aplicación si el contrato exige diferencias; en routers propios usa `caseSensitive` y `strict`.

## Control de flujo

- Usa `next()` cuando el paso termina y otro middleware debe actuar. Usa `next(error)` para la cadena de errores.
- `next('route')` omite los handlers restantes de la ruta actual cuando se usa en una ruta registrada por método. `next('router')` sale del router actual y devuelve control al router que lo montó.
- Responder con `res.json()`, `res.send()` o `res.end()` concluye la respuesta. Añade `return` si necesitas evitar la continuación del código local.
- Coloca los parsers antes del handler que consume el cuerpo, el fallback 404 después de los routers y el middleware de errores al final.

Si la petición queda pendiente, busca la primera función que no completó la respuesta ni llamó a `next`. Si obtienes 404, consulta método, prefijo y orden. Si un middleware ve otros parámetros al moverlo a un router hijo, verifica `mergeParams` y prueba el montaje real. En Express 5 usa comodines nombrados; el [módulo 10](Modulo-10-Versiones-y-Migraciones.md) cubre el cambio de sintaxis.

Ejercicio. Monta un router en `/teams/:teamId` y predice el valor de `req.params.teamId` con y sin `mergeParams`. Añade un middleware que filtre un rol antes del handler y comprueba que la petición denegada no realiza escrituras.

[Guía de routing](https://expressjs.com/en/5x/guide/routing/) · [Uso de middleware](https://expressjs.com/en/5x/guide/using-middleware/).
