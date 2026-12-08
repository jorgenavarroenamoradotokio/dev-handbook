---
id: "fastapi-09"
title: "Rendimiento, capacidad y resiliencia"
technology: "fastapi"
category: "platforms"
type: "module"
module: 9
levels: ["L3","L4"]
versions: ["0.165.2"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Rendimiento, capacidad y resiliencia

[Índice de FastAPI](README.md) · [Anterior](Modulo-08-Despliegue-y-Observabilidad.md) · [Siguiente](Modulo-10-Compatibilidad-y-Arquitectura.md)


## Presupuestos y límites

Dimensiona con tráfico, perfiles de I/O y presupuesto de latencia. En régimen estable, la ley de Little aproxima concurrencia media como tasa por tiempo medio. A 250 peticiones por segundo y 80 ms de duración media, hay alrededor de 20 peticiones en curso de media. Comprueba por separado picos, ráfagas y colas. La media no dimensiona el p99.

Para la base de datos, estima conexiones máximas como réplicas × workers por réplica × (pool base + desbordamiento), más consumidores y operaciones. Cuatro réplicas con dos workers y cinco conexiones sin desbordamiento ya permiten hasta 40 conexiones del servicio. Incluye la capacidad temporal de un rollout, reserva espacio administrativo y contrasta límites con el motor. Un pool grande puede trasladar la espera al servidor SQL.

| Cuello | Evidencia | Cambio evaluable |
| --- | --- | --- |
| Event loop bloqueado | Lag y peticiones independientes lentas | Elimina I/O bloqueante del loop |
| Cola de threads | Espera mientras CPU y SQL mantienen margen | Acota trabajo síncrono y ensaya el límite del pool |
| CPU en serialización o validación | Perfil por función y tamaños de objetos | Reduce payload y materialización |
| Pool de base saturado | Espera de adquisición y consultas lentas | Acorta transacciones y optimiza consultas |
| Cache fría | Caída de hit rate y pico de carga al origen | Acota reconstrucción y prueba expiraciones escalonadas |

## Política de fallo

Establece un deadline externo y reparte su presupuesto entre dependencias, serialización y envío. Acota colas y concurrencia por dependencia. Una respuesta 429 puede expresar exceso por cliente y 503, indisponibilidad o saturación general. Cuando proceda, informa de cuándo reintentar. Limita intentos con backoff y jitter, respeta presupuesto y reserva el reintento para operaciones seguras o idempotentes. Coordina reintentos entre capas para evitar multiplicar carga. Documenta qué lectura se puede degradar a caché y cuándo la frescura exige fallar.

## Protocolo de benchmark reproducible

1. Congela versiones, recursos, configuración, tamaño de payload y distribución de rutas. Prepara dependencias con un volumen representativo.
2. Calienta conexiones y cachés. Mide una línea base y eleva gradualmente la tasa ofrecida desde un generador separado. Registra tasa completada, estados, p50/p95/p99 y señales del servidor durante el mismo intervalo.
3. Repite con cambios de una variable. Inyecta latencia en una dependencia de staging y simula la pérdida de un worker. Incluye clientes lentos si hay streaming.
4. Registra punto de degradación y tiempo de recuperación. Acepta el cambio si cumple los objetivos definidos para latencia, errores y capacidad con margen. Un throughput alto con errores o colas crecientes no satisface el criterio.

**Ejercicio L4.** Diseña un límite por tenant y otro global para evitar que un cliente consuma todas las conexiones. Explica dónde mantener el contador, qué ocurre ante una partición y qué tests demuestran equidad, degradación y recuperación.

[Comportamiento del servidor Uvicorn](https://uvicorn.dev/server-behavior/) · [Pool de Starlette](https://starlette.dev/threadpool/)
