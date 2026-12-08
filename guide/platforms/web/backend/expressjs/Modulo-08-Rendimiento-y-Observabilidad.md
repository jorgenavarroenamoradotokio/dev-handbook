---
id: "expressjs-08"
title: "Rendimiento y observabilidad"
technology: "expressjs"
category: "platforms"
type: "module"
module: 8
versions: ["4.x", "5.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Rendimiento y observabilidad

Nivel L3–L4 · [Índice y mapa](README.md) · [Anterior](Modulo-07-Testing-y-Contratos.md) · [Siguiente](Modulo-09-Despliegue-y-Resiliencia.md)

## Medición de una API Express

Instrumenta duración desde la entrada hasta `finish` o hasta un `close` prematuro, con una única observación por petición. `finish` indica que Node entregó la respuesta al sistema para su transmisión. Usa la plantilla de ruta y el método como etiquetas acotadas y un valor fijo para rutas sin coincidencia. Correlaciona errores y trazas con un ID de petición que la infraestructura acepte o genere según una política explícita.

| Señal | Interpretación inicial | Cómo confirmarla |
| --- | --- | --- |
| p99 alto con event loop retrasado | Puede haber CPU síncrona, GC o serialización grande. | Compara CPU, histograma de `monitorEventLoopDelay`, tamaños de respuesta y perfil del proceso. |
| p99 alto con CPU baja | Puede haber espera en pools o servicios remotos. | Separa adquisición de conexión, consulta y serialización con spans. |
| RSS aumenta con la carga | Puede haber buffers, concurrencia excesiva o memoria retenida. | Compara heap, memoria externa y peticiones en vuelo a carga constante. |
| Aumento de 502/504 sin error Express | El proxy puede cerrar por timeout o el proceso puede reiniciarse. | Cruza logs de ambos saltos, reinicios y tiempos por tramo. |

## Experimento reproducible

1. Fija Node, Express, lockfile, máquina, versión del servicio y topología del proxy. Usa rutas pequeñas, operaciones representativas y tamaños de payload de producción anonimizados o sintéticos.
2. Calienta el proceso. Prueba escalones de carga con volumen y duración documentados, repite y registra p50/p95/p99, throughput, errores, CPU, RSS, retardo del loop y saturación de pools.
3. Compara a tasa de entrada equivalente. Si el generador deja de enviar mientras espera respuestas, mide también el efecto de esa caída de la tasa sobre la latencia observada.
4. Cambia una variable por vez. Mantén una configuración anterior reproducible para rollback y exige que el resultado mejore el presupuesto de latencia sin aumentar errores o memoria fuera del límite.

Un proceso Node puede mantener muchas operaciones de E/S en vuelo y seguir serializando JavaScript en su hilo principal. Limita fan-out y colas; desplaza cómputo intensivo a un pool de workers o servicio dedicado cuando el perfil lo justifique. En descargas, transmite con `pipeline` y considera el reset de conexión tras un fallo poscabeceras. En JSON grande, pagina por diseño o evalúa un formato incremental con los clientes. Decide dónde comprimir según coste de CPU, caché y buffering.

Ejercicio. Compara una ruta con una dependencia simulada lenta y otra con trabajo de CPU. Explica cuál aumenta la cola del pool y cuál aumenta el retardo del event loop, y documenta los resultados obtenidos.

[Rendimiento en producción](https://expressjs.com/en/advanced/best-practice-performance/) · [Observabilidad en Node.js](../nodejs/Modulo-09-Observabilidad-y-Rendimiento.md) · [Métricas de rendimiento de Node.js](https://nodejs.org/docs/latest-v24.x/api/perf_hooks.html).
