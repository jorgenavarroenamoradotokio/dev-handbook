---
id: "python-01"
title: "Fundamentos y primer programa"
technology: "python"
category: "languages"
type: "module"
module: 1
versions: ["3.11","3.12","3.13","3.14","3.15"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Fundamentos y primer programa

**Nivel L0–L1.** [Índice](README.md) · [Siguiente](Modulo-02-Datos-y-Funciones.md)

## Del terminal al programa

El intérprete lee código y ejecuta sus instrucciones. En un terminal escribe `python -VV`. Si el comando se llama `python3` en tu sistema, úsalo también en los ejemplos. Instala CPython desde python.org o mediante el mecanismo de tu plataforma. Entra al modo interactivo con `python`, prueba `2 ** 8` y sal con `exit()`. Para guardar un programa usa un archivo `.py` codificado como UTF-8.

| Entorno | Intérprete de un entorno virtual |
| --- | --- |
| Windows | `.\.venv\Scripts\python.exe` |
| Linux y macOS | `.venv/bin/python` |

Una asignación enlaza un nombre con un objeto. La sangría delimita bloques. La función `int()` convierte texto decimal y puede fallar. Los operadores `/`, `//` y `%` hacen división real, división hacia abajo y resto, respectivamente. Para dinero usa unidades enteras o `decimal.Decimal`, con redondeo explícito.

## Ejemplo mínimo ejecutable

Guarda el bloque como `total.py`. Ejecuta `python total.py 3` y espera `Total: 750 céntimos`. Con `python total.py -1`, espera un diagnóstico de argumentos en stderr y código 2.

```python
import argparse


def main():
    parser = argparse.ArgumentParser(description="Calcula el total del pedido")
    parser.add_argument("quantity", type=int)
    args = parser.parse_args()
    if args.quantity < 0:
        parser.error("la cantidad debe ser positiva o cero")
    print(f"Total: {args.quantity * 250} céntimos")


if __name__ == "__main__":
    main()
```

`add_argument` declara el contrato de entrada, `parse_args` aplica la conversión y la condición valida el dominio. La guarda final permite importar el módulo sin ejecutar el CLI.

## Control de flujo y diagnóstico

| Construcción | Uso y detalle |
| --- | --- |
| `if/elif/else` | Expresa decisiones. `0`, `None` y las colecciones vacías se evalúan como falsos. Comprueba `is None` si cero tiene significado. |
| `for` | Consume un iterable. `range(n)` produce índices desde cero hasta `n-1`. |
| `while` | Repite mientras se cumpla una condición. En operaciones externas, define una salida y un plazo. |
| `match` | Desestructura datos desde 3.10. Un nombre libre captura y `_` descarta. |

Ante un `SyntaxError`, revisa también la línea anterior. Ante un `NameError`, verifica ámbito, escritura y orden de ejecución. Como ejercicio, añade un precio configurable y comprueba el importe para cero unidades.

- [Uso de Python](https://docs.python.org/3/using/)
- [Tutorial oficial](https://docs.python.org/3/tutorial/)
