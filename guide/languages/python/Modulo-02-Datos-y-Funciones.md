---
id: "python-02"
title: "Colecciones, funciones e iteración"
technology: "python"
category: "languages"
type: "module"
module: 2
versions: ["3.11","3.12","3.13","3.14","3.15"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Colecciones, funciones e iteración

**Nivel L1–L2.** [Índice](README.md) · [Anterior](Modulo-01-Fundamentos.md) · [Siguiente](Modulo-03-Objetos-y-Tipado.md)

## Estructuras y semántica

| Tipo | Invariante y uso |
| --- | --- |
| `list` | Secuencia mutable, acceso por posición. Añadir al final suele ser amortizado O(1) en CPython. Para una cola usa `collections.deque`. |
| `tuple` | Secuencia de referencias inmutables. Puede usarse como clave si sus elementos son hashables. |
| `dict` | Mapa con orden de inserción garantizado desde 3.7. Las claves deben ser hashables. |
| `set` | Colección de elementos hashables sin orden de iteración contractual. Útil para pertenencia y diferencias. |
| `str` y `bytes` | Texto Unicode y secuencia binaria. Usa `encode` y `decode` en fronteras explícitas. |

Asignar una lista a otro nombre crea un alias. `list.copy()` copia el contenedor superficialmente. Una clave debe conservar su hash mientras se usa en un mapa y los objetos iguales deben tener el mismo hash. Evita modificar el tamaño de un diccionario que estás recorriendo.

## Funciones e iteración

Una función puede aceptar parámetros solo posicionales antes de `/` y solo por nombre después de `*`. Usa nombres que reflejen unidades y semántica. Los argumentos por defecto se evalúan al definir la función. Para crear una colección nueva por llamada, usa `None` como centinela y crea la colección dentro.

Un iterable permite solicitar un iterador con `iter()`. El iterador avanza con `next()` y se agota con `StopIteration`. Un generador conserva su estado entre `yield` y `yield`. Una comprensión de lista materializa todo de inmediato. Una expresión generadora permite procesar una entrada grande por partes.

### Ejemplo mínimo ejecutable

Guarda como `events.py` y ejecuta `python events.py`. Imprime `[(2, 'error')]`. La prueba final comprueba que el iterador se agota.

```python
def select_errors(lines, *, marker="error"):
    for number, line in enumerate(lines, start=1):
        message = line.strip()
        if message == marker:
            yield number, message


errors = select_errors(["ok\n", " error ", "ok"])
selected = list(errors)
assert selected == [(2, "error")]
assert list(errors) == []
print(selected)
```

Si dos consumidores necesitan la misma secuencia, decide entre volver a leer, materializar o hacer una sola pasada que actualice ambos resultados. Los cierres capturan nombres. Si generas funciones en un bucle, comprueba cuándo se consulta la variable capturada y fija el valor por iteración cuando corresponda.

- [Estructuras de datos](https://docs.python.org/3/tutorial/datastructures.html)
- [Sentencias compuestas](https://docs.python.org/3/reference/compound_stmts.html)
