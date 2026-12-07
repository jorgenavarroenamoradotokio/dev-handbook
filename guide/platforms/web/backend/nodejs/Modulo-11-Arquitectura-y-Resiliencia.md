---
id: "nodejs-11"
title: "Node.js · Arquitectura y resiliencia"
technology: "nodejs"
category: "platforms"
type: "module"
module: 11
versions: ["22.x","24.x","26.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Arquitectura y resiliencia

[Índice de Node.js](README.md) · [Anterior](Modulo-10-Despliegue-y-Operacion.md) · [Siguiente](Modulo-12-Versiones-y-Migraciones.md)

## Caso de diseño de un servicio de informes

Un cliente envía un informe que requiere consultar datos y generar un archivo. Fija primero presupuestos verificables. Por ejemplo, si el producto admite procesamiento diferido, define un SLO separado para aceptar el trabajo y para publicarlo. Dimensiona picos de llegada, tamaño máximo de entrada y duración esperada. A modo de cálculo, una entrada estable de 40 trabajos/s y 0,1 s de residencia promedio implica unos cuatro trabajos concurrentes de media por la ley de Little, incluida la espera. Los percentiles y picos requieren medidas adicionales.

1. API valida y persiste solicitud y clave de idempotencia. Devuelve 202 con URI de estado después de que aceptar el trabajo sea duradero.
2. Una transacción puede registrar intención en una tabla outbox junto con datos de negocio. Un publicador independiente entrega eventos y tolera duplicados. Evita dejar la persistencia y el envío como dos efectos sin recuperación.
3. Los consumidores limitan trabajos en vuelo y CPU. La generación CPU-bound puede ir a workers o a otro servicio. Publica el artefacto completo antes de marcarlo disponible.
4. Si el consumidor muere después del efecto pero antes del ack, la entrega puede repetirse. Usa claves de negocio, restricciones únicas y transiciones idempotentes. Separa fallos transitorios de errores permanentes y preserva estado para reintento autorizado.
5. Define comportamiento ante saturación. Si venció el presupuesto o la cola excede el umbral, rechaza de forma observable. Para reintentos, combina backoff con jitter y plazo global. Mantén un solo nivel responsable de reintentar cada operación para evitar multiplicación.

| Alternativa | Cuándo encaja | Coste o señal para cambiar |
| --- | --- | --- |
| Una réplica Node.js con E/S asíncrona | Carga de E/S moderada y operación sencilla | Un fallo de proceso afecta a todas sus conexiones. |
| Réplicas Node.js sin estado local | Necesidad de disponibilidad, escalado y despliegue gradual | Coordinación externa, afinidad cuando proceda y límites globales. |
| Pool de workers Node.js | CPU JavaScript costosa pero acotada | Coste de transferencia y recursos compartidos. |
| Servicio de cómputo separado, por ejemplo Go o JVM | Aislamiento, ecosistema especializado o CPU dominante | Contratos de red, despliegues adicionales y más operación. Mide con la misma carga y SLO. |
| Ejecución administrada por invocación | Carga intermitente con operaciones acotadas | Límites de duración, cold starts y concurrencia sobre dependencias. |

Si Node.js comparte código con frontend, conserva el contrato de datos y prueba incompatibilidades del runtime. Decide tecnología con medidas representativas de latencia, memoria, capacidad de parcheo, depuración y experiencia operativa. Para evaluar Deno o Bun, comprueba resolución, APIs nativas, herramientas y compatibilidad real del paquete elegido. Una API compatible no garantiza el mismo runtime ni el mismo comportamiento bajo presión.

**Práctica L4.** Inyecta fallo después de publicar el archivo pero antes del ack, duplica un mensaje y agota el pool de workers. Comprueba un único efecto visible por clave, plazo predecible de admisión y recuperación de la cola sin perder informes aceptados. Documenta el coste de cada control y cuándo se justifica mover la CPU fuera del proceso.

**Preguntas de entrevista.** ¿Qué prueba distingue saturación del pool nativo de bloqueo del loop? ¿Qué puede ocurrir al reintentar una operación con estado final desconocido? ¿Qué estado debe existir fuera de una réplica antes de escalarla? Contrasta las respuestas con los módulos 06, 09 y el caso de informes.

- [Worker threads](https://nodejs.org/docs/latest-v24.x/api/worker_threads.html)
- [GraphQL distribuido](../graphql/Modulo-08-Arquitecturas-Distribuidas.md)
