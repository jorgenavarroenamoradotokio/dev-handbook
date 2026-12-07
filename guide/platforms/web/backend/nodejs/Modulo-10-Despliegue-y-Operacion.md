---
id: "nodejs-10"
title: "Node.js · Despliegue y operación"
technology: "nodejs"
category: "platforms"
type: "module"
module: 10
versions: ["22.x","24.x","26.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Despliegue y operación

[Índice de Node.js](README.md) · [Anterior](Modulo-09-Observabilidad-y-Rendimiento.md) · [Siguiente](Modulo-11-Arquitectura-y-Resiliencia.md)

## Artefacto y configuración

| Entorno | Configuración | Verificación |
| --- | --- | --- |
| Desarrollo | Archivo local de entorno sin secretos compartidos. `node --watch` cuando el parche lo soporte. | Arranque y CLI en la versión acordada. |
| CI | Versión exacta por job, lockfile, fixtures y servicios aislados. | Pruebas contra el artefacto y registro de `process.versions`. |
| Producción | Imagen inmutable, usuario con permisos mínimos, configuración validada antes de escuchar y supervisor de proceso. | Readiness, smoke tests, señales de parada y observación del canario. |

`process.env` entrega cadenas. Define parseo, valores requeridos y rangos para puertos, límites y plazos durante el arranque. `NODE_ENV` es una convención que bibliotecas pueden interpretar. Usa `node --env-file=.env app.mjs` en entornos que lo admitan y un mecanismo de secretos del despliegue en producción. Evita imprimir el entorno íntegro en los logs de arranque.

En [Docker](../../../../infrastructure/containers/docker/README.md), usa un entrypoint en forma exec para entregar señales a Node.js o un init apropiado para administrar subprocessos. Contrasta arquitectura, libc y ABI de los binarios nativos entre build y ejecución. El límite de heap de V8 se aplica a una parte de la memoria. Dimensiona `--max-old-space-size` con margen para Buffers, otros espacios del heap, workers y bibliotecas. Valida presiones con el límite de memoria real. Si empeoran GC o terminaciones por memoria, restaura la configuración anterior junto al límite probado.

## Apagado y recuperación

```mermaid
flowchart TD
    Signal["SIGTERM del supervisor"] --> Unready["Retirar readiness y drenar tráfico"]
    Unready --> Stop["Cerrar admisión HTTP y consumidores"]
    Stop --> Drain["Esperar trabajo en vuelo dentro del plazo"]
    Drain --> Close["Cerrar pools y emitir telemetría final"]
    Drain --> Deadline["Forzar cierre al vencer el plazo"]
    Close --> Exit["Terminar con código registrado"]
    Deadline --> Exit
```

Instalar un listener de `SIGTERM` cambia el comportamiento de salida predeterminado en plataformas POSIX. Haz el apagado idempotente y acotado. `server.close()` deja de admitir nuevas conexiones y espera a las activas, con manejo de conexiones ociosas en las líneas modernas. Gestiona sockets actualizados a otro protocolo por separado. Tras vencer el plazo, fuerza el cierre de conexiones HTTP restantes si el diseño acepta cortar solicitudes. Para colas, confirma solo mensajes cuyo efecto ya es duradero. Usa la ventana de terminación del supervisor como límite externo y deja margen a la publicación de telemetría. Prueba las señales en el sistema de despliegue.

| Síntoma | Diagnóstico | Recuperación y verificación |
| --- | --- | --- |
| 502 durante un despliegue | Correlaciona retirada de readiness, conexiones activas y SIGTERM. | Ajusta orden y plazos. Simula tráfico con keep-alive durante una actualización. |
| Reinicio por memoria | Consulta evento del supervisor, RSS y perfiles previos. | Baja concurrencia o vuelve al artefacto previo. Confirma estabilidad bajo carga comparable. |
| Proceso se mantiene tras cerrar HTTP | Revisa timers, workers, pools y sockets abiertos. | Corrige propietarios y cierre. Comprueba que drena o termina al plazo configurado. |

El rollback debe recuperar imagen y configuración compatibles con datos ya escritos. Usa migraciones de esquema compatibles hacia atrás antes de introducir lectores o escritores nuevos. Ante una excepción no capturada, registra lo imprescindible y deja que el supervisor reinicie según política de backoff; continuar puede conservar estado inconsistente.

- [Process](https://nodejs.org/docs/latest-v24.x/api/process.html)
- [CLI](https://nodejs.org/api/cli.html) · [Dockerfile](https://docs.docker.com/reference/dockerfile/)
