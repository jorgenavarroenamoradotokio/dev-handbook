---
id: "python-03"
title: "Modelo de objetos y tipado"
technology: "python"
category: "languages"
type: "module"
module: 3
versions: ["3.11","3.12","3.13","3.14","3.15"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Modelo de objetos y tipado

**Nivel L1–L3.** [Índice](README.md) · [Anterior](Modulo-02-Datos-y-Funciones.md) · [Siguiente](Modulo-04-Entrada-Salida-y-Errores.md)

## Objetos y contratos

`is` compara identidad. `==` pide igualdad al protocolo del objeto. Los métodos especiales permiten participar en operaciones del lenguaje, como `__iter__` y `__enter__`. El acceso a atributos pasa por el modelo de descriptores. Las funciones definidas en la clase se enlazan a la instancia al obtener el método, lo que aporta el argumento `self`.

En herencia múltiple, inspecciona `Class.__mro__`. `super()` sigue ese orden y permite llamadas cooperativas entre clases. Usa composición cuando solo necesites delegar trabajo y controlar las dependencias.

| Herramienta | Buen encaje | Restricción |
| --- | --- | --- |
| `dataclass` | Valores con campos y comparación definida | `frozen=True` impide reasignar campos normalmente y mantiene mutables los objetos internos mutables |
| `Protocol` | Contratos estructurales entre componentes | El analizador estático comprueba la firma. Los protocolos comprobables en ejecución comprueban presencia de atributos |
| ABC | Contrato nominal y comportamiento compartido | Acopla el modelo a la jerarquía o al registro |
| `TypedDict` | Forma estática de un diccionario | En ejecución es un `dict` |

### Ejemplo mínimo ejecutable

Guarda como `pricing.py`. Al ejecutarlo imprime `600`. La interfaz permite sustituir el cálculo sin modificar `quote`.

```python
from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True)
class Order:
    quantity: int

    def __post_init__(self):
        if self.quantity < 0:
            raise ValueError("quantity must be non-negative")


class Pricing(Protocol):
    def total(self, order: Order) -> int: ...


class FlatPricing:
    def total(self, order: Order) -> int:
        return order.quantity * 200


def quote(order: Order, pricing: Pricing) -> int:
    return pricing.total(order)


print(quote(Order(3), FlatPricing()))
```

Las anotaciones informan a herramientas y bibliotecas. Valida tipos y rangos de JSON en la frontera, antes de construir el objeto. En 3.12 se incorpora la sintaxis de parámetros de tipo de [PEP 695](https://peps.python.org/pep-0695/). En 3.14 cambia la evaluación por defecto de anotaciones. Para introspección, revisa `annotationlib` y los modos de resolución antes de evaluar referencias adelantadas.

- [Modelo de datos](https://docs.python.org/3/reference/datamodel.html)
- [Especificación de tipado](https://typing.python.org/en/latest/spec/)
- [Anotaciones en Python 3.14](https://docs.python.org/3.14/library/annotationlib.html)
