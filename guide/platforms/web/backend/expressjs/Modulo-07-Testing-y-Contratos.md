---
id: "expressjs-07"
title: "Testing y contratos"
technology: "expressjs"
category: "platforms"
type: "module"
module: 7
versions: ["4.x", "5.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Testing y contratos

Nivel L1–L3 · [Índice y mapa](README.md) · [Anterior](Modulo-06-Seguridad.md) · [Siguiente](Modulo-08-Rendimiento-y-Observabilidad.md)

## Estrategia

Prueba validadores y reglas de negocio con funciones puras. Para la frontera HTTP, ejecuta la aplicación con el router y sus parsers reales en un puerto efímero. Mantén pruebas de integración separadas para el motor de persistencia y el proxy. Sustituye servicios externos con dobles cuando necesites forzar un timeout, una excepción o una respuesta fuera de contrato. Comprueba el estado, las cabeceras y el cuerpo que observará el cliente.

El laboratorio usa `node:test` y `fetch`. Cada caso levanta un servidor en loopback con puerto 0, crea un store propio y cierra el socket al finalizar. Para lanzar los tests y repetirlos con ambas líneas, consulta [el laboratorio](#laboratorio-http-de-express).

| Comprobación | Criterio |
| --- | --- |
| Alta y lectura | 201, ubicación utilizable, JSON del recurso y lectura posterior con 200. |
| Validación de entrada | 400, 413 o 415 según la causa, con código público estable. |
| Ausencia | El detalle inexistente y el fallback del router producen 404 distinguibles. |
| Excepción asíncrona | 500 público sin mensaje de la dependencia, en ambas líneas. |
| Diferencia de versiones | Rechazo de Promise y sintaxis de comodín ejercitados mediante la API correspondiente. |
| Readiness | 200 cuando la aplicación acepta tráfico y 503 cuando está fuera de rotación. |

## Laboratorio HTTP de Express

Ejemplo ejecutable con una API de inventario, un repositorio en memoria y una suite de integración. Usa Node.js 24 LTS y copia [app.cjs](examples/app.cjs), [serve.cjs](examples/serve.cjs) y [express.test.cjs](examples/express.test.cjs) a una carpeta de práctica.

```bash
npm init -y
npm install --save-exact express@5.3.0
node --test express.test.cjs
node serve.cjs
```

En otra terminal, consulta `curl -i http://127.0.0.1:3000/readyz`. La respuesta esperada es 200. Detén el proceso con Ctrl+C. Para repetir la suite en Express 4, instala `express@4.22.2` en la carpeta de práctica y vuelve a ejecutar `node --test express.test.cjs`. Conserva un lockfile por línea si vas a comparar instalaciones posteriormente con `npm ci`.

`createApp` monta el router y devuelve el adaptador HTTP sin abrir sockets. El ejemplo utiliza propagación explícita de errores para que sus rutas funcionen en las dos líneas. La suite contiene además un caso específico de la propagación automática en 5. El repositorio en memoria pierde el estado al reiniciar. El arranque limita el drenaje a cinco segundos como decisión del laboratorio. Valida la retirada y el cierre en la topología real antes de adoptar esos parámetros. Consulta [despliegue](Modulo-09-Despliegue-y-Resiliencia.md).

## Contratos de producción

Usa un contrato versionado para la frontera externa y verifica campos obligatorios y opcionales. Un cliente puede romperse por un cambio en el tipo de error o en el `Content-Type` aunque el estado siga igual. Incluye autorización por recurso, límites de entrada, retry idempotente y rollback en pruebas del sistema cuando esa infraestructura exista. Prueba dependencia lenta y desconexión del cliente cuando el servicio tenga streaming o escrituras costosas.

Una suite local puede quedar colgada si quedan sockets o handles abiertos. Registra el cierre en el hook de teardown antes de enviar peticiones, usa un timeout para las llamadas, identifica recursos que sobreviven al caso y repite la suite. Incluye semántica real de preproducción para cabeceras forwarded, caché, TLS y rotación.

## Registro de validación

| Comprobación | Entorno y resultado |
| --- | --- |
| Suite HTTP | Windows y Node.js 24.21.0. Siete pruebas aprobadas con Express 5.3.0 y siete con 4.22.2. |
| Arranque de ejemplos | `/hello` y `/readyz` devolvieron 200 en ambas líneas. Se comprobó también el JSON de `/hello`. |
| Markdown y Mermaid | Once documentos pasan markdownlint, configurado para aceptar el campo `title` además del H1 y sin límite de longitud de línea. El parser Mermaid aceptó tres diagramas. |
| Navegación y fuentes | Se comprobaron destinos internos y se obtuvo HTTP 200 para las 29 referencias públicas, siguiendo redirecciones. |

Quedan pendientes la revisión técnica independiente, el ejercicio de carga y las pruebas de integración con proxy, persistencia real y drenaje durante un despliegue. Express 3 se cubre mediante la guía oficial de migración.

[Runner Node.js](https://nodejs.org/docs/latest-v24.x/api/test.html) · [Pruebas e integración en Node.js](../nodejs/Modulo-07-Testing-y-Integracion.md).
