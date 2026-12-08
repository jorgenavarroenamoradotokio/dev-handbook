---
id: "python-06"
title: "Testing y diseño de componentes"
technology: "python"
category: "languages"
type: "module"
module: 6
versions: ["3.11","3.12","3.13","3.14","3.15"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Testing y diseño de componentes

**Nivel L2–L3.** [Índice](README.md) · [Anterior](Modulo-05-Imports-y-Empaquetado.md) · [Siguiente](Modulo-07-Runtime-y-Rendimiento.md)

## Fronteras y estrategia de pruebas

Define el dominio con funciones o clases que reciban datos ya validados. Conecta red, reloj y persistencia en la capa de aplicación. Inyecta dependencias cuyo comportamiento quieras controlar, con una interfaz pequeña. Para un reloj usa una función. Para una persistencia con varias operaciones usa un contrato explícito.

| Prueba | Evidencia | Coste |
| --- | --- | --- |
| Unidad | Reglas de negocio, rangos y errores | Rápida, con dependencias en memoria |
| Integración | SQL, encoding, transacciones y contratos externos | Requiere recursos reales o equivalentes aislados |
| Contrato | Respuestas, eventos y compatibilidad entre versiones | Necesita fixtures mantenidos o un proveedor representativo |
| Humo del artefacto | Arranque, configuración y entry points instalados | Requiere construir e instalar como en producción |

### Ejemplo mínimo ejecutable

Guarda como `test_totals.py` y ejecuta `python -m unittest -v test_totals`. Se esperan dos pruebas correctas. En un proyecto, mueve `total` al módulo de aplicación e impórtalo desde la prueba.

```python
import unittest


def total(quantity, unit_price):
    if quantity < 0 or unit_price < 0:
        raise ValueError("values must be non-negative")
    return quantity * unit_price


class TotalTests(unittest.TestCase):
    def test_examples(self):
        for quantity, expected in [(0, 0), (1, 200), (3, 600)]:
            with self.subTest(quantity=quantity):
                self.assertEqual(total(quantity, 200), expected)

    def test_rejects_negative_quantity(self):
        with self.assertRaisesRegex(ValueError, "non-negative"):
            total(-1, 200)


if __name__ == "__main__":
    unittest.main()
```

Usa `Mock` con `autospec` cuando el contrato de llamadas sea relevante y aplica `patch` al nombre que consulta el código. Los dobles de I/O ayudan con fallos difíciles de provocar. Complementa con integración real para comprobar aislamiento transaccional y errores del driver. Para fallos intermitentes registra semilla, intérprete y configuración, y sustituye esperas fijas por sincronización explícita.

**Proyecto práctico.** Integra el CLI de pedidos, un repositorio SQLite y una regla de precios. Verifica entrada inválida, rollback y reintento de la misma orden mediante una clave idempotente. Ejecuta el CLI desde el wheel para verificar importación y datos instalados.

- [unittest](https://docs.python.org/3/library/unittest.html)
- [unittest.mock](https://docs.python.org/3/library/unittest.mock.html)
