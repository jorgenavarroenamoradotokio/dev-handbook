---
id: "python-04"
title: "Entrada, salida, errores y recursos"
technology: "python"
category: "languages"
type: "module"
module: 4
versions: ["3.11","3.12","3.13","3.14","3.15"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Entrada, salida, errores y recursos

**Nivel L1–L2.** [Índice](README.md) · [Anterior](Modulo-03-Objetos-y-Tipado.md) · [Siguiente](Modulo-05-Imports-y-Empaquetado.md)

## E/S y ciclo de vida

Utiliza `pathlib.Path` para componer rutas, texto con `encoding="utf-8"` cuando ese sea el contrato y modo binario para formatos binarios. En CSV con `csv.reader` abre con `newline=""`. `with` ejecuta la limpieza definida por el gestor incluso al salir por una excepción. Para recursos opcionales o dinámicos, `contextlib.ExitStack` registra cierres y los ejecuta en orden inverso.

Captura errores concretos junto a la operación que puede producirlos. La cláusula `else` separa la ruta de éxito y `raise NuevaExcepcion(...) from exc` conserva la causa. Visibiliza el error original en el nivel que tiene contexto operativo. Las salidas de `finally` pueden interferir con errores pendientes.

### Ejemplo mínimo ejecutable

Guarda como `config_demo.py` y ejecuta `python config_demo.py`. El programa imprime `4` y `Configuración JSON inválida`. Un directorio temporal mantiene el ejemplo aislado.

```python
import json
from pathlib import Path
from tempfile import TemporaryDirectory


def load_config(path):
    try:
        with path.open(encoding="utf-8") as source:
            data = json.load(source)
    except json.JSONDecodeError as exc:
        raise ValueError("Configuración JSON inválida") from exc
    if not isinstance(data, dict) or type(data.get("workers")) is not int:
        raise ValueError("workers debe ser un entero")
    if data["workers"] < 1:
        raise ValueError("workers debe ser mayor que cero")
    return data


with TemporaryDirectory() as temporary:
    path = Path(temporary) / "config.json"
    path.write_text('{"workers": 4}', encoding="utf-8")
    print(load_config(path)["workers"])
    path.write_text("{", encoding="utf-8")
    try:
        load_config(path)
    except ValueError as exc:
        print(exc)
```

## Consistencia al escribir

| Operación | Control |
| --- | --- |
| Publicación de un archivo | Escribe un temporal en el mismo filesystem, cierra y usa `os.replace`. Trata la durabilidad ante pérdida eléctrica por separado, con sincronización y garantías del filesystem. |
| Actualización SQL | Parametriza la consulta, agrupa cambios en una transacción y confirma solo al completar el trabajo. En `sqlite3`, el contexto de la conexión puede gestionar commit y rollback. Su cierre es explícito. |
| Lectura remota | Limita tamaño, tiempo y número de intentos. Clasifica los errores que se pueden reintentar. |

Ante `UnicodeDecodeError`, identifica la codificación declarada por el productor, conserva una muestra sin datos sensibles y verifica la lectura de caracteres no ASCII tras corregir la frontera.

- [Excepciones](https://docs.python.org/3/tutorial/errors.html)
- [contextlib](https://docs.python.org/3/library/contextlib.html)
- [sqlite3](https://docs.python.org/3/library/sqlite3.html)
