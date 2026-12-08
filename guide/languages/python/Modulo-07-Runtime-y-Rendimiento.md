---
id: "python-07"
title: "CPython, memoria y rendimiento"
technology: "python"
category: "languages"
type: "module"
module: 7
versions: ["3.11","3.12","3.13","3.14","3.15"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# CPython, memoria y rendimiento

**Nivel L2–L4.** [Índice](README.md) · [Anterior](Modulo-06-Testing-y-Diseno.md) · [Siguiente](Modulo-08-Concurrencia.md)

## De fuente a ejecución en CPython

```mermaid
flowchart LR
    A["Fuente Python"] --> B["Parser y AST"]
    B --> C["Compilador y objeto de código"]
    C --> D["Frame y bucle de evaluación"]
    D --> E["Objetos en memoria"]
    C --> F["Caché pyc si procede"]
```

El compilador produce un objeto de código con bytecode y constantes. El frame representa el estado de una invocación, incluido el acceso a nombres y la posición de ejecución. CPython puede especializar instrucciones según tipos observados. El bytecode cambia por versión e implementación. Los `.pyc` aceleran imports posteriores al evitar recompilar fuente válida y siguen necesitando evaluación del módulo. En código portable, razona con el modelo del lenguaje y utiliza `dis` como instrumento de CPython.

### Ejemplo mínimo ejecutable

Guarda como `inspect_code.py` y ejecuta `python inspect_code.py`. Se espera un listado de instrucciones y el valor final `5`. El listado exacto depende de CPython.

```python
import dis


def increment(value):
    return value + 1


dis.dis(increment)
print(increment(4))
```

## Memoria y rendimiento

CPython usa conteo de referencias y un recolector de ciclos. En un proceso de larga vida, distingue objetos alcanzables, bloques retenidos por el asignador y memoria de extensiones. Un RSS alto puede persistir tras disminuir las reservas trazadas. Cierra descriptores de forma determinista con gestores de contexto.

| Síntoma | Medida inicial | Decisión verificable |
| --- | --- | --- |
| CPU alta | `python -m cProfile -s cumulative programa.py` | Reduce trabajo repetido o complejidad algorítmica y vuelve a medir con idéntica entrada |
| RSS aumenta | Activa `-X tracemalloc=10` y compara snapshots | Si crecen las reservas trazadas, localiza productores. Si crece solo RSS, investiga memoria nativa o retención del asignador |
| Arranque lento | `python -X importtime -m paquete` | Localiza imports costosos y verifica el efecto tras mover inicialización fuera del import |
| Latencia de cola | Registra profundidad, tiempo de espera y p95/p99 | Aplica límites antes de aumentar workers |

Usa `timeit` para operaciones cortas. Para una decisión de producción mide arranque por separado, declara hardware y versión, controla calentamiento y conserva muestras de latencia, throughput y memoria. Un profiler cambia el coste de ejecución. Mide de nuevo sin instrumentación intrusiva.

- [dis](https://docs.python.org/3/library/dis.html)
- [tracemalloc](https://docs.python.org/3/library/tracemalloc.html)
- [PEP 659, especialización adaptativa](https://peps.python.org/pep-0659/)
