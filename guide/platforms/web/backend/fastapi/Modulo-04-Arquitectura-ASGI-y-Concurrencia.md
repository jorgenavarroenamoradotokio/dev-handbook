---
id: "fastapi-04"
title: "Arquitectura ASGI, middleware y concurrencia"
technology: "fastapi"
category: "platforms"
type: "module"
module: 4
levels: ["L2","L3","L4"]
versions: ["0.165.2"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Arquitectura ASGI, middleware y concurrencia

[Índice de FastAPI](README.md) · [Anterior](Modulo-03-Dependencias-y-Ciclo-de-Vida.md) · [Siguiente](Modulo-05-Integraciones-y-Persistencia.md)


## Recorrido de una petición

ASGI 3.0 define una corrutina `app(scope, receive, send)`. El servidor crea el `scope` con metadatos de la interacción. `receive` entrega eventos, como fragmentos de cuerpo o desconexión, y `send` publica el inicio de respuesta y luego su cuerpo. El alcance HTTP cubre una petición y el de WebSocket, una conexión. Lifespan tiene mensajes propios de arranque y cierre. ASGI permite streaming. El buffering del proxy y las capacidades del servidor determinan qué llega y cuándo.

```mermaid
sequenceDiagram
    participant C as Cliente
    participant U as Uvicorn
    participant S as Starlette y middleware
    participant F as FastAPI
    participant P as Pydantic
    participant D as Servicio de dominio
    C->>U: Peticion HTTP
    U->>S: scope, receive, send
    S->>F: Resolver ruta
    F->>F: Resolver dependencias y extraer entradas
    F->>P: Validar datos de entrada
    F->>D: Ejecutar operacion
    D-->>F: Resultado
    F->>P: Validar y serializar salida declarada
    F-->>U: response.start y response.body
    U-->>C: Estado, cabeceras y cuerpo
```

El diagrama omite errores, operaciones con respuestas explícitas y las interacciones adicionales del streaming. El middleware actúa desde fuera de la ruta. Puede medir, correlacionar, devolver una respuesta temprana o envolver `send`. Mantén estado de la petición en variables locales o en su contexto. Para transformar eventos ASGI o propagar contextos con precisión, usa middleware ASGI puro y prueba por separado HTTP, WebSocket y lifespan.

## Trabajo, espera y cancelación

| Trabajo | Diseño inicial | Señal que verificar |
| --- | --- | --- |
| I/O con driver asíncrono | `async def` y `await` con plazo | Espera de pool y concurrencia real |
| I/O bloqueante | Endpoint `def` o descarga acotada a threads | Tokens ocupados y latencia de espera |
| CPU sostenida | Proceso separado o worker de cola | CPU, memoria y profundidad de cola |
| Streaming | Productor incremental con backpressure | Tamaño de buffers, desconexiones y duración |

Un helper síncrono llamado directamente dentro de un endpoint asíncrono se ejecuta en el hilo del event loop. FastAPI sí delega endpoints y dependencias síncronos que invoca él mismo. Starlette documenta un limitador compartido de 40 tokens en su configuración habitual. Ajustarlo aumenta demanda potencial sobre memoria y dependencias. Antes de hacerlo, mide cuánto trabajo espera un token y cuánto espera el pool de red o SQL. Consulta [concurrencia de Python](../../../../languages/)python/Modulo-08-Concurrencia.md).

Aplica deadlines al I/O, libera con `finally` y conserva la propagación de cancelación. Cancelar la espera de un thread no detiene automáticamente la operación subyacente. Dale un timeout propio. Para streams, considera cabeceras ya enviadas, backpressure, límites del proxy y un cierre en desconexión. Para WebSocket, autentica y autoriza antes de suscribir, controla el origen del navegador, limita conexiones, mensajes y buffers, y separa el estado distribuido del conjunto de conexiones local.

**Ejercicio.** Instrumenta la latencia del event loop y compara un endpoint bloqueante dentro de `async def` con uno que espera I/O cooperativo. Incluye una ruta de control y mide p95 con varias peticiones concurrentes.

[ASGI 3.0](https://asgi.readthedocs.io/en/latest/specs/main.html) · [Thread pool de Starlette](https://starlette.dev/threadpool/) · [WebSocket](https://fastapi.tiangolo.com/advanced/websockets/)
