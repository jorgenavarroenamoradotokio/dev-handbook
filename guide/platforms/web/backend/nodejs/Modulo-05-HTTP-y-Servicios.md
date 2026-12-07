---
id: "nodejs-05"
title: "Node.js · HTTP y servicios"
technology: "nodejs"
category: "platforms"
type: "module"
module: 5
versions: ["22.x","24.x","26.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# HTTP y servicios

[Índice de Node.js](README.md) · [Anterior](Modulo-04-I-O-y-Streams.md) · [Siguiente](Modulo-06-Concurrencia-y-Recursos.md)

## Ciclo de una petición

El servidor HTTP traduce bytes del socket a cabeceras y streams de mensaje. Una conexión keep-alive puede servir varias peticiones. El proxy inverso suele encargarse de TLS, límites de conexión y enrutamiento. El servicio conserva sus propios límites porque una capa intermedia puede estar mal configurada o existir otro camino de entrada.

```mermaid
sequenceDiagram
    participant Client as Cliente
    participant Proxy as Proxy inverso
    participant Server as Servidor Node.js
    participant Dependency as Dependencia
    Client->>Proxy: Solicitud HTTP
    Proxy->>Server: Cabeceras y cuerpo
    Server->>Server: Valida identidad, límites y entrada
    Server->>Dependency: Consulta con plazo
    Dependency-->>Server: Resultado o error
    Server-->>Proxy: Estado y respuesta
    Proxy-->>Client: Respuesta
```

| Control | Qué limita | Qué observar |
| --- | --- | --- |
| `headersTimeout` | Recepción de cabeceras completas | Solicitudes interrumpidas antes del handler. |
| `requestTimeout` | Recepción de la petición completa | Transferencias lentas y 408, no duración de trabajo del handler. |
| `keepAliveTimeout` | Espera ociosa entre peticiones tras responder | Cierres en el límite y posibles resets al reutilizar sockets. |
| Plazo de aplicación | Cola, trabajo y llamadas a dependencias | Errores de deadline y operaciones que siguen vivas tras cancelación. |
| Límite del cuerpo | Bytes realmente consumidos, incluidos mensajes chunked | Respuestas 413, buffers en memoria y presión de descompresión. |

En Node.js 24.21.0 se observaron 300 000 ms para `requestTimeout`, 60 000 ms para `headersTimeout`, 5 000 ms para `keepAliveTimeout` y 1 000 ms para `keepAliveTimeoutBuffer`. Confirma el parche exacto en ejecución mediante `createServer()` e inspecciona sus propiedades. La documentación 24.23.0 lista valores distintos de keep-alive en la propiedad del servidor y en las opciones del constructor. Define las opciones explícitamente en el punto donde se crea el servidor si su valor forma parte del contrato operativo. Prueba conexiones inactivas y peticiones lentas detrás del proxy en un canario. Revierte restaurando las opciones previas junto con las del proxy si cambiaste ambos.

Propaga un `AbortSignal` a clientes que lo respeten. Un timeout de promesa implementado con `Promise.race` puede dejar activa la operación que perdió. En llamadas salientes con `fetch()`, comprueba `response.ok`, consume o cancela el cuerpo y limita bytes y plazo. Prueba DNS, TLS y el proxy por separado. Valida URLs cuando procedan de usuarios y aplica controles de salida [en seguridad](Modulo-08-Seguridad.md).

## Servicio mínimo

[Servidor de ejemplo](examples/server.mjs). Ejecuta `node examples/serve.mjs` y solicita `http://127.0.0.1:3000/health`. Espera 200 y `{"status":"ok"}`. Un GET a una ruta inexistente devuelve 404, y otro método sobre `/health` devuelve 405 con `Allow: GET`. Está limitado a loopback y sus handlers carecen de dependencias externas. En una aplicación real la readiness refleja si la instancia puede admitir tráfico, mientras la liveness indica si el proceso puede seguir operando.

**Ejercicio L2.** Añade un endpoint de lectura y una dependencia simulada con dos modos, respuesta normal y espera hasta cancelación. Comprueba los códigos HTTP, que el plazo total se respeta y que el cliente de dependencia recibe la señal. Usa un framework cuando facilite routing, validación y contratos compartidos. Conserva pruebas HTTP para detectar diferencias de middleware, manejo de errores y streaming.

- [HTTP](https://nodejs.org/docs/latest-v24.x/api/http.html)
- [Globals y AbortSignal](https://nodejs.org/api/globals.html)
- [HTTP semantics, RFC 9110](https://www.rfc-editor.org/rfc/rfc9110)
