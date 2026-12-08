---
id: "expressjs-10"
title: "Versiones, migraciones y consulta rápida"
technology: "expressjs"
category: "platforms"
type: "module"
module: 10
versions: ["3.x", "4.x", "5.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Versiones, migraciones y consulta rápida

Nivel L1–L4 · [Índice y mapa](README.md) · [Anterior](Modulo-09-Despliegue-y-Resiliencia.md)

## De Express 4 a 5

| Superficie | Comportamiento o patrón en 4 | En 5 y prueba de aceptación |
| --- | --- | --- |
| Comodín y raíz | Patrones como `/*` aparecen en aplicaciones existentes. | Usa `/*splat` sin raíz o `/{*splat}` con raíz. Prueba ambos casos y el tipo de la captura. |
| Segmento opcional | Sintaxis con `?`, por ejemplo `/:file.:ext?`. | Usa llaves como `/:file{.:ext}`. Prueba con y sin extensión. |
| Cadenas con patrones | Algunas rutas antiguas usan metacaracteres de regex dentro de strings. | Usa patrones compatibles, arrays de rutas o un objeto RegExp si es necesario. Verifica rutas literales y escapado. |
| Errores async | Los rechazos se pasan explícitamente a `next`. | Express deriva el rechazo devuelto al middleware de errores. Prueba 500, clasificación y envío único. |
| Query | Parser extendido de forma predeterminada. | Parser simple por defecto, `req.query` es un getter. Configura explícitamente y prueba parámetros anidados y repetidos. |
| Cuerpo sin analizar | Código existente puede esperar un objeto vacío. | `req.body` puede ser `undefined`. Prueba ausencia de cuerpo y formato alternativo. |
| Estáticos y MIME | El código anterior puede servir rutas de dotfiles y emitir otros tipos MIME. | Dotfiles se ignoran de forma predeterminada en estáticos. Monta permisos acotados para rutas necesarias como `/.well-known` y revisa respuestas de assets. |
| Firmas de respuesta | Existe código con `res.send(body, status)`, `res.json(body, status)` y `res.sendfile()`. | Usa `res.status(status).send(body)`, `res.status(status).json(body)` y `res.sendFile()`. Revisa también argumentos de `res.redirect`. |
| Arranque | Los fallos al escuchar se notifican mediante el servidor. | En Express 5 un callback de `app.listen` recibe errores de escucha. Prueba un puerto ocupado con la estrategia de arranque real. |

## De Express 3 a 4

Identifica dependencias de Connect, middleware integrado, configuración con `app.configure` y montaje explícito de `app.router`. Express 4 integra el despacho de otro modo y movió middleware a paquetes independientes. El parser JSON y el de formularios volvieron a estar expuestos por Express a partir de 4.16. Migra primero las rutas y el orden de los componentes a una rama mantenible; verifica cookies, sesiones, parsers y activos. Evalúa luego la migración a 5 con un runtime soportado. Evita desplegar la versión 3 durante la transición.

## Plan y rollback

- Registra versiones de Node, Express, middleware, lockfile, router y proxy. Crea una línea base de tests y construye un inventario de patrones de ruta y de cabeceras emitidas.
- Actualiza en una rama corta. Si usas un codemod, inspecciona el diff y verifica semántica y dependencias antes de ejecutar. Despliega un canario y compara 404, 5xx, MIME, sesiones y latencias contra métricas de referencia.
- Decide de antemano cuándo revertir. Conserva imagen y configuración anteriores y compatibilidad de esquema y sesión durante la ventana. Revierte artefacto y configuración juntos si cambia el contrato operativo. Si se ha cambiado el esquema, usa una estrategia de expansión y contracción con una transición compatible.
- Para incidencias tras migrar, revisa primero el arranque y el registro de rutas. Si arranca y falla una petición, compara rutas, parámetros y cabeceras en las dos versiones con los mismos datos de prueba.

## Consulta rápida

| Necesidad | API o referencia |
| --- | --- |
| Crear router | `const router = express.Router()` y `app.use('/api', router)`. |
| Leer JSON de forma acotada | `express.json({ limit: '8kb' })`, seguido de validación explícita. |
| Responder JSON con 201 | `res.status(201).location(url).json(value)`. |
| Fallback y error | Middleware 404 después de rutas y handler de errores de cuatro argumentos al final. |
| Cambiar una línea de Express | Ejecuta el mismo contrato HTTP con los dos lockfiles y revisa el soporte de runtime. |

[Guía de migración 3 → 4](https://expressjs.com/en/guide/migrating-4/) · [Guía de migración 4 → 5](https://expressjs.com/guide/migrating-5/) · [Soporte](https://expressjs.com/en/support/).
