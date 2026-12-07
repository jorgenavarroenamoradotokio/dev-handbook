---
id: "nodejs-09"
title: "Node.js · Observabilidad y rendimiento"
technology: "nodejs"
category: "platforms"
type: "module"
module: 9
versions: ["22.x","24.x","26.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Observabilidad y rendimiento

[Índice de Node.js](README.md) · [Anterior](Modulo-08-Seguridad.md) · [Siguiente](Modulo-10-Despliegue-y-Operacion.md)

## Señales y diagnóstico

Registra tasa de solicitudes, errores y distribución de latencia por ruta normalizada. Añade saturación de colas, pool de conexiones, CPU y memoria del contenedor. Propaga un identificador de traza y usa `AsyncLocalStorage.run()` para asociar contexto de solicitud a operaciones asíncronas. Verifica los límites de integración con workers, procesos y clientes externos. El contexto entre procesos viaja en un protocolo explícito, con validación en cada frontera. Usa etiquetas de métricas de cardinalidad limitada y evita incluir IDs de usuario, rutas crudas o tokens.

| Evidencia | Hipótesis inicial | Comprobación y corrección |
| --- | --- | --- |
| p99 alto, delay del loop alto y CPU alta | Callback intensivo, GC o cuota CPU | Correlaciona perfiles, pausas y throttling. Reduce trabajo síncrono, ajusta carga o mueve CPU a un pool. |
| p99 alto, delay bajo, cola de conexiones alta | Dependencia saturada | Separa espera por conexión, DNS, handshake y tiempo de aplicación. Limita fan-out o capacidad de admisión. |
| E/S de archivo y crypto lentos, loop disponible | Contención en libuv o almacenamiento | Reduce una clase de trabajo y compara, mide latencia del dispositivo y revisa recursos. |
| Heap retenido crece tras GC bajo carga estable | Referencias persistentes | Compara dominadores y rutas de retención de dos snapshots. Revisa cachés, listeners y temporizadores. |
| RSS sube con heap estable | Buffers, asignaciones nativas o fragmentación | Contrasta `external`, `arrayBuffers`, memoria del contenedor y actividad nativa. |

**Sonda mínima.** Ejecuta [loop-delay.mjs](examples/loop-delay.mjs) con `node examples/loop-delay.mjs`. Publica un p99 de referencia y otro tras simular una pausa síncrona. El histograma reporta nanosegundos, convertidos a milisegundos. La cifra depende de la resolución de muestreo y la carga. En servicio añade `performance.eventLoopUtilization()` por intervalo. Su utilización mide tiempo activo del loop y puede subir durante una operación síncrona que no consume CPU.

## Capturar evidencias

| Técnica | Pregunta | Coste operativo |
| --- | --- | --- |
| `node --cpu-prof app.mjs` | ¿Qué funciones ocupan muestras de CPU? | Requiere reproducir carga y conservar el perfil al salir. |
| Heap snapshot | ¿Qué retiene cada objeto? | Pausa ejecución y consume memoria adicional. Captúralo en una réplica que pueda retirarse. |
| `process.report.writeReport()` | ¿Qué hilos, handles y estado tiene el proceso? | Puede incluir información sensible. Define ruta y acceso antes de capturar. |
| `diagnostics_channel` y trazas | ¿Qué tiempos y errores se ven por operación? | Dependencia del contrato del canal e impacto de los suscriptores. |

Diseña una carga representativa con tamaño de payload, mezcla de rutas, duración, límites y concurrencia controlada. Mantén fijos binario y configuración al comparar cambios, excepto la variable investigada. Mide p50/p95/p99, throughput, errores, CPU y RSS tras calentamiento. Declara si el generador emite a tasa fija o espera respuestas, porque esperar puede ocultar presión de cola. Antes de aceptar una optimización, comprueba recuperación tras el pico y latencia de otras rutas.

- [Perf hooks](https://nodejs.org/docs/latest-v24.x/api/perf_hooks.html)
- [Async context](https://nodejs.org/api/async_context.html) · [Diagnostics channel](https://nodejs.org/api/diagnostics_channel.html)
- [Heap snapshots](https://nodejs.org/en/learn/diagnostics/memory/using-heap-snapshot)
