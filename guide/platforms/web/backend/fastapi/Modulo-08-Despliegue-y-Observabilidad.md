---
id: "fastapi-08"
title: "Despliegue, observabilidad y diagnóstico"
technology: "fastapi"
category: "platforms"
type: "module"
module: 8
levels: ["L2","L3","L4"]
versions: ["0.165.2"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Despliegue, observabilidad y diagnóstico

[Índice de FastAPI](README.md) · [Anterior](Modulo-07-Testing-y-Contratos.md) · [Siguiente](Modulo-09-Rendimiento-y-Resiliencia.md)


## Topología y configuración

En desarrollo ejecuta un worker con recarga en loopback. En producción, configura TLS en el borde, supervisión del proceso y separación entre configuración, imagen y secretos. En un orquestador suele ser útil un proceso por contenedor y escalar réplicas. En un host único, varios workers aprovechan varios núcleos con memoria y pools independientes. Ejecuta las migraciones compartidas como operación coordinada antes de que los nuevos workers dependan del esquema.

| Ajuste Uvicorn | Efecto | Verificación |
| --- | --- | --- |
| `--host` | `127.0.0.1` por defecto. Dentro de un contenedor puede ser necesario enlazar `0.0.0.0` | Comprueba alcance desde proxy y red pública |
| `--workers` | Amplía procesos. Usa `WEB_CONCURRENCY` si está presente, con fallback a uno | Cuenta workers y conexiones abiertas |
| `--forwarded-allow-ips` | Delimita proxies en los que se confía. Usa `FORWARDED_ALLOW_IPS` si está presente, con fallback a loopback IPv4 | Verifica redirects y esquema desde el borde real |
| `--root-path` | Informa del prefijo externo retirado por el proxy | Abre la UI y descarga su OpenAPI desde la URL pública |
| `--limit-concurrency` | Introduce rechazo 503 al alcanzar el límite | Mide el punto de saturación y el comportamiento del cliente |
| `--timeout-graceful-shutdown` | Acota la espera durante el cierre | Envía una señal con peticiones en vuelo |

Aplica encabezados reenviados solo desde proxies de confianza. Configura quién elimina o preserva el prefijo y reproduce el recorrido completo en staging. Antes de retirar un worker, retíralo del balanceo, espera propagación y permite finalizar peticiones dentro del período de gracia. Mantén el plazo de terminación del supervisor por encima del drenaje esperado. La liveness debe medir si el proceso puede seguir operando y la readiness si debe recibir tráfico. Si una dependencia compartida cae, reiniciar todos los procesos puede agravar la recuperación.

## Señales y runbook

Mide tasa, errores y duración por plantilla de ruta, con histogramas y cardinalidad acotada. Añade espera de pool, duración de dependencias, memoria y reinicios. Correlaciona logs estructurados con trazas mediante un identificador de petición controlado. Evita etiquetas con IDs, URLs crudas y PII. Define un objetivo de servicio y alerta por consumo sostenido de su presupuesto de error. Mide también desde el borde para captar fallos que nunca alcanzan a la aplicación.

| Síntoma | Evidencia y diagnóstico | Corrección y comprobación |
| --- | --- | --- |
| 404 solo detrás del proxy | Compara ruta pública, ruta reenviada y `root_path` | Alinea la regla de prefijo y comprueba docs, API y redirects |
| 502 al desplegar | Contrasta logs del proxy, startup, readiness y señal de terminación | Ajusta orden de readiness y drenaje. Repite con tráfico |
| 504 y p99 creciente | Compara duración upstream, cola, pool y tiempo de aplicación | Corrige el cuello y ajusta plazos. Simula dependencia lenta |
| 503 bajo pico | Confirma qué capa rechazó mediante métricas y logs | Ajusta admisión o capacidad tras medir. Comprueba recuperación |
| 422 tras desplegar | Compara el esquema del cliente con el nuevo contrato | Restaura compatibilidad y repite una petición representativa |

**Rollback de configuración.** Versiona la configuración del proxy y parámetros del proceso, conserva el artefacto previo y revierte si una comprobación crítica o el SLO falla en canario. Confirma que el esquema de datos permite ejecutar ambas versiones y prueba el drenaje de la versión retirada.

[Conceptos de despliegue](https://fastapi.tiangolo.com/deployment/concepts/) · [Proxy](https://fastapi.tiangolo.com/advanced/behind-a-proxy/) · [Ajustes de Uvicorn](https://uvicorn.dev/settings/) · [Docker en Dev Handbook](../../../../infrastructure/)containers/docker/README.md)
