---
id: "expressjs-03"
title: "API HTTP y validación"
technology: "expressjs"
category: "platforms"
type: "module"
module: 3
versions: ["4.x", "5.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# API HTTP y validación

Nivel L1–L2 · [Índice y mapa](README.md) · [Anterior](Modulo-02-Routing-y-Middleware.md) · [Siguiente](Modulo-04-Internals-y-Errores.md)

## Entrada y salida

| Origen | API | Decisión de contrato |
| --- | --- | --- |
| Segmentos de ruta | `req.params` | Define formato y longitud del ID. Express 5 puede entregar arrays para comodines nombrados. |
| Query | `req.query` | Comprueba tipos, repetición y valores permitidos antes de ordenar o filtrar. |
| Cabeceras | `req.get(name)`, `req.is(type)` | Determina autenticación, negociación y formato antes de usar el cuerpo. `req.is` puede devolver `null` cuando no hay cuerpo. |
| Cuerpo | `express.json`, `express.urlencoded`, `express.text`, `express.raw` | Selecciona por tipo de medio y limita tamaño. Trata el resultado como entrada sin validar. |
| Respuesta | `res.status`, `res.json`, `res.location`, `res.set`, `res.end` | Fija estado y cabeceras antes de iniciar el cuerpo. |

El parser JSON consume el stream para el tipo de medio configurado. El valor base de `limit` es `100kb` según la referencia de Express; en el laboratorio se usa `8kb` por el tamaño del recurso. En formularios controla también `parameterLimit` y, con el parser extendido de la versión aplicable, la profundidad. Si haces un webhook con firma sobre bytes, aplica el parser de bytes en esa ruta antes de cualquier parser que consuma el stream y sigue las reglas del proveedor sobre compresión y representación.

## Contrato de widgets

El laboratorio usa una colección y un detalle, con almacén en memoria recreado por instancia.

| Operación | Resultado | Errores esperados |
| --- | --- | --- |
| `GET /api/widgets/:id` | 200 con documento JSON. | 404 si no existe. |
| `POST /api/widgets` | 201 y `Location` para el recurso creado. | 400 JSON inválido o nombre inválido, 413 exceso de tamaño, 415 tipo de medio incompatible. |

Define una política para errores de dominio. Por ejemplo, devuelve 409 para un conflicto comprobado de unicidad y usa 422 si tu contrato distingue forma válida de reglas semánticas. Para actualizaciones concurrentes evalúa precondiciones con `If-Match` y verifica la versión de manera atómica en el almacenamiento. Cuando devuelvas 204, concluye sin cuerpo. Para una representación negociada que se cachea, declara el `Vary` que corresponda y comprueba que CDN y proxy lo respetan.

## Estáticos, HTML y diagnóstico

Monta `express.static` con un directorio resuelto desde el módulo para evitar depender del directorio de trabajo. Usa nombres versionados para assets con caché larga, y políticas más cortas para HTML. Configura `views` y `view engine` si haces SSR. Valida el escaping del motor para el contexto de HTML, atributo o URL. Usa una lista fija de vistas y campos de salida.

Para un 400, distingue fallo de parsing y fallo de esquema con códigos de error estables. Para un 413 revisa qué capa rechazó la petición y compara los límites de proxy, aplicación y servicio. Evita registrar el cuerpo inválido. Para un endpoint de descarga, decide primero si el tamaño admite buffering o requiere streaming y verifica cancelación en el adaptador de Node.js.

[Request](https://expressjs.com/en/5x/api/request/) · [Response](https://expressjs.com/en/5x/api/response/) · [Parsers](https://expressjs.com/en/5x/api/express/) · [Semántica HTTP](https://www.rfc-editor.org/rfc/rfc9110.html).
