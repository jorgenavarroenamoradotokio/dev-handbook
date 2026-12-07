---
id: "nodejs-07"
title: "Node.js · Testing e integración"
technology: "nodejs"
category: "platforms"
type: "module"
module: 7
versions: ["22.x","24.x","26.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Testing e integración

[Índice de Node.js](README.md) · [Anterior](Modulo-06-Concurrencia-y-Recursos.md) · [Siguiente](Modulo-08-Seguridad.md)

## Contratos de prueba

| Tipo | Límite | Fallos que interesa observar |
| --- | --- | --- |
| Unidad | Función y argumentos | Orden, bordes y resultado de error. |
| Integración | Archivos temporales, sockets loopback o base de datos de prueba | Serialización, errores de sistema, limpieza y cancelación. |
| Contrato | API pública o mensaje versionado | Cambios en estado, forma del cuerpo, cabeceras y compatibilidad de consumidores. |
| Carga y resiliencia | Entorno con límites representativos | Saturación, plazos, recuperaciones, pérdidas y duplicados. |

`node:test` ejecuta casos declarados con `test()`. Usa `node:assert/strict` para valores, `assert.rejects()` para promesas y `t.after()` al adquirir recursos. Para que el sistema elija un puerto libre escucha en `127.0.0.1:0`; consulta `server.address()` después de `listening`. Espera el cierre al terminar. Las pruebas deben seguir siendo correctas al ejecutarse en paralelo y aislar archivos mediante un temporal por caso.

Ejecuta `node --test examples/nodejs.test.mjs` desde la carpeta de la guía. [La suite](examples/nodejs.test.mjs) prueba contrato HTTP, errores de entrada del worker y el comportamiento del copiador ante colisión o lectura fallida. Añade `--experimental-test-coverage` antes de la ruta para obtener cobertura en las líneas que exponen esa opción. Combina cobertura con casos de fallo observables. Una línea ejecutada no demuestra que sus invariantes tengan aserciones.

## Integración continua

Fija una matriz de parches representativos de las líneas soportadas, el sistema operativo de producción y la arquitectura de los binarios nativos. Ejecuta `npm ci` cuando el proyecto tenga dependencias y verifica la aplicación con el artefacto publicado. Separa pruebas que requieren servicios externos de las pruebas locales deterministas. Para controlar tiempos inyecta reloj o dependencia de espera, salvo en una prueba dedicada a comprobar el timeout real. Un test intermitente necesita registrar entorno, semilla cuando exista y estado de recursos antes de reintentar.

**Proyecto.** Amplía el servicio del módulo 05 para consultar un catálogo con un cliente intercambiable. Cubre éxito, credenciales inválidas, caída transitoria, expiración del plazo y desconexión del cliente. El criterio de aceptación es que el estado HTTP represente el resultado del contrato y que toda operación pendiente termine al cerrar el proceso de prueba.

- [Test runner](https://nodejs.org/docs/latest-v24.x/api/test.html)
- [Assert](https://nodejs.org/api/assert.html)
