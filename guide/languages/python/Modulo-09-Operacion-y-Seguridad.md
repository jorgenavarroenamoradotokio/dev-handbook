---
id: "python-09"
title: "Operación, observabilidad y seguridad"
technology: "python"
category: "languages"
type: "module"
module: 9
versions: ["3.11","3.12","3.13","3.14","3.15"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Operación, observabilidad y seguridad

**Nivel L2–L4.** [Índice](README.md) · [Anterior](Modulo-08-Concurrencia.md) · [Siguiente](Modulo-10-Compatibilidad-y-Arquitectura.md)

## Despliegue por entorno

| Entorno | Configuración y evidencia |
| --- | --- |
| Desarrollo | Entorno virtual recreable y valores locales explícitos. Documenta cómo ejecutar el CLI y las pruebas. |
| CI | Instala el wheel, prueba imports, configuración inválida y dependencias con `pip check`. Valida por versión y plataforma soportadas. |
| Producción | Artefacto inmutable, usuario con privilegios mínimos, configuración validada antes de anunciar disponibilidad, secretos inyectados al proceso. |

El supervisor controla el proceso, el reinicio y su presupuesto de apagado. Ante una señal de parada, retira disponibilidad, deja de aceptar trabajo, drena pendientes con plazo y libera conexiones. En el bucle principal, distingue señalización y cierre real. Prueba esa ruta bajo el supervisor porque Unix y Windows difieren en señales y servicios. Para revertir, despliega el artefacto anterior y restaura configuración compatible. Coordina cambios de esquema con una ventana en que ambas versiones puedan operar.

## Seguridad de fronteras

| Frontera | Control | Comprobación |
| --- | --- | --- |
| Datos externos | Límite de tamaño y validación de estructura. Usa JSON cuando encaje. Reserva `pickle` para datos de confianza. | Prueba entrada excesiva y campos fuera de dominio |
| Subprocesos | Usa lista de argumentos, `shell=False`, binario conocido y timeout. Aplica reglas específicas para scripts o ejecutables de la plataforma. | Comprueba códigos de salida y argumentos con espacios |
| SQL | Usa parámetros para valores y una lista permitida para identificadores dinámicos. | Prueba comillas y rollback |
| Paquetes | Resuelve desde índices autorizados, conserva hashes y analiza dependencias y procedencia. | Instala el artefacto aprobado en CI sin resolver fuentes diferentes |
| Secretos | Lee credenciales en arranque mediante el mecanismo del despliegue. Limita acceso y rota mediante el proveedor. | Comprueba que se omiten en logs y diagnósticos |

## Observabilidad y diagnóstico

Registra evento, contexto de correlación y duración. Controla las etiquetas de métricas para evitar cardinalidad elevada. Mide latencia, tasa de errores, carga, tamaño de cola y saturación de pools. Conserva trazas de errores en el punto de manejo que tiene contexto.

### Ejemplo mínimo ejecutable

Guarda como `log_demo.py` y ejecuta `python log_demo.py`. Se espera un mensaje en stderr con nivel INFO e identificador de ejecución de ejemplo.

```python
import logging


logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
logging.getLogger("orders").info("worker_ready run_id=%s", "demo")
```

| Síntoma | Diagnóstico | Recuperación y prevención |
| --- | --- | --- |
| Arranque en bucle tras desplegar | Contrasta el último error con el hash del wheel, config y versión de Python | Revierte artefacto y config compatibles. Añade test de humo de arranque |
| Timeout al aumentar tráfico | Separa espera de cola y tiempo de servicio. Revisa saturación y dependencias | Reduce admisión, acota reintentos y verifica p95/p99 y errores |
| Memoria creciente | Correlaciona RSS con snapshots y número de trabajos en vuelo | Acota cachés y colas. Verifica una meseta durante una prueba sostenida |

- [Consideraciones de seguridad](https://docs.python.org/3/library/security_warnings.html)
- [logging](https://docs.python.org/3/library/logging.html)
- [subprocess](https://docs.python.org/3/library/subprocess.html)
