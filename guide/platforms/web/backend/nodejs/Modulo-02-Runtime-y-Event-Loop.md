---
id: "nodejs-02"
title: "Node.js · Runtime y event loop"
technology: "nodejs"
category: "platforms"
type: "module"
module: 2
versions: ["22.x","24.x","26.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Runtime y event loop

[Índice de Node.js](README.md) · [Anterior](Modulo-01-Fundamentos-y-CLI.md) · [Siguiente](Modulo-03-Modulos-y-Paquetes.md)

## Del código al callback

V8 compila y ejecuta JavaScript, gestiona el heap y recupera objetos inalcanzables. Node.js enlaza las APIs JavaScript con componentes nativos. libuv integra temporizadores, notificaciones del sistema operativo y un pool de hilos. Cada worker JavaScript dispone de su propio entorno de ejecución. El pool nativo de libuv atiende trabajos como E/S de archivos y ciertas operaciones de DNS, cifrado y compresión.

```mermaid
sequenceDiagram
    participant App as Callback JavaScript
    participant Node as API de Node.js
    participant Pool as Pool de libuv
    participant OS as Sistema operativo
    App->>Node: fs.promises.readFile
    Node->>Pool: Encola trabajo de archivo
    Node-->>App: Devuelve una promesa
    Pool->>OS: Operación de archivo
    OS-->>Pool: Datos o error
    Pool-->>Node: Notifica finalización
    Node-->>App: Resuelve o rechaza la promesa
```

En sockets, el loop recibe notificaciones del sistema operativo mediante mecanismos como epoll en Linux o IOCP en Windows. El orden de notificación de sockets distintos depende de la disponibilidad y el planificador. Cuando una promesa se resuelve, su continuación se ejecuta en una cola de microtareas de V8. Node.js también gestiona la cola de `process.nextTick()`. La prioridad observable en el arranque puede depender del contexto CJS o ESM, porque el cuerpo ESM se evalúa dentro del procesamiento asíncrono de módulos.

| Mecanismo | Momento | Riesgo |
| --- | --- | --- |
| `queueMicrotask()` y continuación de promesas | Al vaciar microtareas entre tareas JavaScript | Una cadena que nunca deja de encolar trabajo puede impedir que avance la E/S. |
| `process.nextTick()` | Cola específica de Node.js, fuera de las fases de libuv | La recursión impide que el loop vuelva a poll. |
| `setTimeout()` | Temporizador elegible tras un umbral | El loop ocupado retrasa su ejecución. |
| `setImmediate()` | Fase check, después de poll | Su orden frente a un temporizador de nivel superior depende del contexto. |

El loop pasa por fases de callbacks pendientes, preparación interna, poll, check, cierres y temporizadores. Desde libuv 1.45 el procesamiento recurrente de temporizadores se ejecuta después de poll dentro de la iteración, con una pasada inicial de compatibilidad. Verifica `process.versions.uv` en el parche investigado si el comportamiento histórico importa.

**Experimento conceptual.** Dentro de un callback de lectura de archivo, programa un `setImmediate()` y un `setTimeout(..., 0)`. El primero se atiende en check tras ese callback de E/S. Repite desde el nivel superior y evita basar un contrato funcional en sus tiempos. Un `await` cede al suspender la función, pero un bucle de CPU antes o después del `await` sigue ejecutándose en el mismo hilo. Para distinguir atasco de loop y pool consulta [diagnóstico](Modulo-09-Observabilidad-y-Rendimiento.md).

- [Event loop y temporizadores](https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick)
- [Evitar el bloqueo del loop y del pool](https://nodejs.org/learn/asynchronous-work/dont-block-the-event-loop)
- [Diseño de libuv](https://docs.libuv.org/en/v1.x/design.html)
