---
id: "nodejs-04"
title: "Node.js · E/S y streams"
technology: "nodejs"
category: "platforms"
type: "module"
module: 4
versions: ["22.x","24.x","26.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# E/S y streams

[Índice de Node.js](README.md) · [Anterior](Modulo-03-Modulos-y-Paquetes.md) · [Siguiente](Modulo-05-HTTP-y-Servicios.md)

## Archivos, bytes y ciclo de vida

`Buffer` representa bytes y extiende `Uint8Array`. `Buffer.byteLength(text, 'utf8')` mide el tamaño transmitido, que puede diferir de `text.length` en unidades UTF-16. Usa `Buffer.alloc()` cuando necesites memoria inicializada. Una vista `subarray()` comparte memoria y puede mantener vivo un bloque mayor. Copia si necesitas una vida útil independiente.

| API | Uso | Precaución |
| --- | --- | --- |
| `fs.promises.readFile` | Archivo pequeño con tamaño acotado | Un archivo completo ocupa memoria antes de procesarlo. |
| `createReadStream` y `pipeline` | Datos de tamaño variable | Dimensiona colas y define qué ocurre con resultados parciales. |
| `FileHandle` | Lecturas o escrituras posicionales | Cierra en `finally` cuando el código es propietario del descriptor. |
| `EventEmitter` | Notificaciones síncronas a sus oyentes | Un evento `error` sin oyente provoca un error no capturado. |

Las rutas relativas de archivos se resuelven desde el directorio de trabajo. Para un recurso junto a un módulo ESM usa `new URL('./config.json', import.meta.url)`. Captura errores esperados por su código, como `ENOENT` o `EACCES`. Abrir directamente y manejar el fallo evita la carrera entre comprobar existencia y abrir.

## Backpressure y cancelación

Un productor rápido puede acumular bytes detrás de un consumidor lento. Al escribir manualmente, `writable.write()` devuelve `false` cuando conviene dejar de escribir hasta `drain`. La marca `highWaterMark` es un umbral, y las unidades dependen del modo de la stream. Hay memoria adicional en chunks, sockets y transformaciones. `pipeline()` coordina backpressure, propagación de errores y destrucción del conjunto ante fallo. Para Web Streams usa adaptadores como `Readable.fromWeb()` cuando integres un `Response.body` de `fetch()`.

**Completo y ejecutable.** [Copiador de archivos](examples/copy.mjs) crea el destino con `wx`, gestiona errores y elimina el resultado parcial cuando la copia falla. Pruébalo con `node examples/copy.mjs README.md copia.txt`. Espera el mismo contenido y un fallo con `EEXIST` al repetir sin borrar el destino. Usa un directorio de confianza. El nombre es visible mientras se escribe. Para publicar un artefacto íntegro, escribe un temporal en el mismo sistema de archivos, cierra y publica con la semántica de reemplazo requerida. Si necesitas durabilidad ante pérdida eléctrica, comprueba sincronización de archivo y directorio en tu sistema.

**Síntoma.** El RSS crece durante transferencias grandes. Compara `heapUsed`, memoria externa, número de transferencias y bytes en vuelo. Revisa lecturas completas, escrituras que ignoran `false` y concurrencia sin límite. Repite con un consumidor lento y comprueba memoria y latencia mientras aumenta el volumen de entrada.

- [File system](https://nodejs.org/api/fs.html) · [Buffer](https://nodejs.org/api/buffer.html)
- [Streams](https://nodejs.org/api/stream.html) · [Backpressure](https://nodejs.org/learn/modules/backpressuring-in-streams)
