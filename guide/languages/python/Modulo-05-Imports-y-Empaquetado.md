---
id: "python-05"
title: "Imports, entornos y distribución"
technology: "python"
category: "languages"
type: "module"
module: 5
versions: ["3.11","3.12","3.13","3.14","3.15"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Imports, entornos y distribución

**Nivel L1–L3.** [Índice](README.md) · [Anterior](Modulo-04-Entrada-Salida-y-Errores.md) · [Siguiente](Modulo-06-Testing-y-Diseno.md)

## Cómo se encuentra un módulo

Un import consulta `sys.modules`, solicita una especificación a los finders y usa el loader para cargar el módulo. Python registra el módulo antes de ejecutar su cuerpo, por lo que un ciclo de imports puede observar un módulo parcialmente inicializado. Un paquete regular usa `__init__.py`. Un namespace package puede componerse de múltiples ubicaciones. Ejecuta `python -m paquete.modulo` para resolver el módulo en su contexto de paquete.

Si `ModuleNotFoundError` aparece solo en producción, compara `sys.executable`, `sys.path`, el contenido del wheel y el comando de inicio. Si se carga un archivo inesperado, inspecciona `importlib.util.find_spec("nombre").origin` y busca colisiones con nombres como `json.py`. Evita I/O e inicialización remota al importar para que pruebas, workers y herramientas puedan descubrir módulos.

## Distribución y reproducibilidad

```mermaid
flowchart LR
    A["Código y pyproject.toml"] --> B["Frontend de build"]
    B --> C["Backend aislado"]
    C --> D["Wheel probado"]
    D --> E["Entorno de ejecución"]
```

| Pieza | Función |
| --- | --- |
| `venv` | Aísla paquetes de un intérprete base. Recrea el entorno en cada máquina. |
| `[build-system]` | Selecciona backend y dependencias de compilación. |
| `[project]` | Describe la distribución, sus dependencias y `requires-python`. |
| Wheel | Artefacto instalable con etiquetas de intérprete, ABI y plataforma. |
| Sdist | Fuente para construir una distribución. Puede necesitar compiladores. |
| Lock o requisitos con hashes | Fijan el conjunto aprobado para una aplicación y sus destinos. |

### Configuración de referencia

Para un proyecto con `src/report_cli/__init__.py` y una función `main` en `src/report_cli/cli.py`, declara:

```toml
[build-system]
requires = ["setuptools>=61"]
build-backend = "setuptools.build_meta"

[project]
name = "report-cli"
version = "0.1.0"
requires-python = ">=3.11"

[project.scripts]
report-cli = "report_cli.cli:main"
```

Crea el entorno con `python -m venv .venv` y usa su intérprete con `-m pip install .`. En el pipeline construye el wheel con el frontend `build`, instala el wheel en un entorno limpio, ejecuta el CLI y comprueba `pip check`. El build requiere herramientas externas y acceso a los artefactos fijados. Una instalación editable acorta el ciclo local. Probar el wheel detecta archivos ausentes que la instalación editable puede ocultar.

Para producción construye una vez por plataforma, conserva el artefacto con su hash y usa el mismo en pruebas y despliegue. Prueba las dependencias binarias en cada sistema objetivo. Ante un fallo de resolución, inspecciona primero `Requires-Python`, los tags del intérprete y el origen de cada dependencia.

- [Sistema de importación](https://docs.python.org/3/reference/import.html)
- [pyproject.toml](https://packaging.python.org/en/latest/guides/writing-pyproject-toml/)
- [Etiquetas de compatibilidad](https://packaging.python.org/en/latest/specifications/platform-compatibility-tags/)
