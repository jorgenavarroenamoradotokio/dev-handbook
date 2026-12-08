---
id: "python-08"
title: "Concurrencia y paralelismo"
technology: "python"
category: "languages"
type: "module"
module: 8
versions: ["3.11","3.12","3.13","3.14","3.15"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Concurrencia y paralelismo

**Nivel L2–L4.** [Índice](README.md) · [Anterior](Modulo-07-Runtime-y-Rendimiento.md) · [Siguiente](Modulo-09-Operacion-y-Seguridad.md)

## Elegir el modelo

| Modelo | Carga adecuada | Frontera y coste |
| --- | --- | --- |
| `asyncio` | Muchas esperas de I/O con librerías async | Bucle cooperativo. Una llamada bloqueante detiene a las otras tareas del bucle. |
| Threads | I/O con APIs bloqueantes o cálculo nativo que libera el GIL | Estado compartido. Protege invariantes con locks y acota el pool. |
| Procesos | CPU de Python con separación de memoria | Serialización, arranque e IPC. Comprueba el método de inicio. |
| Subintérpretes, 3.14+ | Trabajo paralelo con estado de intérprete separado | Comparten proceso y requieren extensiones compatibles. La separación de intérpretes difiere del aislamiento de procesos. |
| CPython free-threaded | Trabajo paralelo con estado compartido y dependencias compatibles | Configuración opcional. Requiere sincronización explícita y medición de memoria, contención y escalado. |

El GIL de una build convencional coordina el acceso de threads al intérprete. Las secuencias de operaciones que mantienen una invariante necesitan sincronización. Desde 3.13 existe la build free-threaded experimental y desde 3.14 tiene soporte oficial como opción. Algunas extensiones pueden reactivar el GIL en esa build. Consulta `sys._is_gil_enabled()` donde esté disponible. Comprueba el comportamiento real después de importar dependencias.

## Concurrencia estructurada

`TaskGroup` espera al finalizar el bloque y cancela las tareas hermanas si una falla. Propaga el fallo agrupado cuando corresponde. Cancela cooperativamente, cierra recursos en `finally` y permite que la cancelación se propague. Acota el número de tareas y el tamaño de las colas. En servicios distribuidos, deriva timeouts locales del presupuesto de la petición completa.

### Ejemplo mínimo ejecutable

Guarda como `deadline.py` y ejecuta `python deadline.py` con 3.11+. Se espera `deadline exceeded`, sin llamadas de red.

```python
import asyncio


async def wait_for_work():
    await asyncio.Event().wait()


async def main():
    try:
        async with asyncio.timeout(0.05):
            async with asyncio.TaskGroup() as group:
                group.create_task(wait_for_work())
    except TimeoutError:
        print("deadline exceeded")


if __name__ == "__main__":
    asyncio.run(main())
```

Para procesos portables, conserva la guarda `if __name__ == "__main__"` y usa funciones importables. Desde 3.14 `fork` deja de ser el valor por defecto en todas las plataformas y los POSIX compatibles pasan a `forkserver` donde aplica. En bibliotecas, permite al llamador elegir contexto. Prueba arranque y cierre del pool en el sistema destino.

- [Tareas y cancelación](https://docs.python.org/3/library/asyncio-task.html)
- [Contextos de multiprocessing](https://docs.python.org/3/library/multiprocessing.html#contexts-and-start-methods)
- [Free threading](https://docs.python.org/3.14/howto/free-threading-python.html)
- [Concurrent interpreters](https://docs.python.org/3.14/library/concurrent.interpreters.html)
