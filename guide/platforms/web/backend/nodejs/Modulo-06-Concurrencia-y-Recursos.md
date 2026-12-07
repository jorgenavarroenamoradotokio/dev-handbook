---
id: "nodejs-06"
title: "Node.js · Concurrencia y recursos"
technology: "nodejs"
category: "platforms"
type: "module"
module: 6
versions: ["22.x","24.x","26.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Concurrencia y recursos

[Índice de Node.js](README.md) · [Anterior](Modulo-05-HTTP-y-Servicios.md) · [Siguiente](Modulo-07-Testing-y-Integracion.md)

## Elegir unidad de concurrencia

| Opción | Trabajo idóneo | Coste y límite |
| --- | --- | --- |
| Promesas y E/S asíncrona | Operaciones de red y archivos independientes | Acota fan-out. `Promise.all()` reúne resultados y rechaza al primer fallo, mientras los trabajos iniciados pueden continuar. |
| Pool de libuv | Trabajo nativo delegado por ciertas APIs de Node.js | Se comparte dentro del proceso. Más hilos pueden aumentar memoria y contención. |
| `worker_threads` | Cómputo JavaScript intensivo y particionable | Cada worker tiene heap y loop propios. Mide inicio, copia y uso total de CPU. |
| `child_process.spawn()` | Binarios externos y separación de procesos | Consume stdout y stderr, gestiona códigos de salida y limita concurrencia. |
| Réplicas o procesos bajo supervisor | Recuperación de fallos y escalado del servicio | Requiere balanceo y estado externo o afinidad explícita. |

Los workers intercambian datos mediante clonación estructurada. Transferir un `ArrayBuffer` puede evitar una copia y deja inaccesibles las vistas emisoras de ese buffer. `SharedArrayBuffer` comparte memoria y exige un protocolo de sincronización, típicamente con `Atomics`. Diseña primero una versión con mensajes de propiedad clara. Un worker sigue dentro del mismo proceso y comparte su destino ante ciertos fallos, como agotamiento de memoria global.

**Mínimo ejecutable.** [Worker de cálculo](examples/worker.mjs) calcula una suma de cuadrados fuera del hilo principal. `node examples/worker.mjs` devuelve `55`. Las pruebas ejecutan el worker y rechazan entradas fuera de presupuesto. Un worker por elemento sería costoso. En servicio, reutiliza un pool, limita cola por número y peso de tareas, aplica plazos de espera y descarta el resultado cuando el cliente ya se ha ido. Si una tarea bloquea al worker, su cancelación cooperativa requiere puntos de control. Terminarlo implica perder el trabajo que poseía.

## Dimensionar con un presupuesto

Empieza con un pool que deje CPU disponible para el loop y la infraestructura de la instancia. Usa `os.availableParallelism()` como señal del entorno y contrasta cuota, throttling real y perfil de carga. Para E/S limita el trabajo simultáneo por destino según capacidad de la dependencia, tamaño de conexión y plazo. Una cola ilimitada transforma sobrecarga en latencia y memoria. Decide cuándo rechazar con 429 (cuota) o 503 (saturación transitoria) y documenta cuándo el cliente puede reintentar.

`UV_THREADPOOL_SIZE` se configura antes de arrancar. Modifícalo únicamente tras medir colas de las APIs que lo usan y comparar latencia, memoria y CPU con el valor anterior. Valida el cambio con mezcla de archivos, cifrado y tráfico realista. Revierte retirando la variable o restaurando el valor anterior y redesplegando.

- [Worker threads](https://nodejs.org/docs/latest-v24.x/api/worker_threads.html)
- [Child process](https://nodejs.org/api/child_process.html) · [OS](https://nodejs.org/api/os.html)
- [Pool de libuv](https://docs.libuv.org/en/v1.x/threadpool.html)
