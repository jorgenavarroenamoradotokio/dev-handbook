# Contrato de metadatos

Las guías de `guide/` comienzan con front matter YAML delimitado por `---`.
Escribe cada valor como un literal JSON compatible con YAML en una línea.
El [generador](../../scripts/documento.ps1) valida identificadores únicos,
categoría, tipos, estados, destinos relativos simples y que cada serie tenga índice y numeración consecutiva.

| Campo | Contrato |
| --- | --- |
| `id` | Identificador estable y único. Consérvalo al mover el documento. |
| `title` | Título visible. |
| `technology` | Identificador estable de la tecnología. |
| `category` | Primera carpeta bajo `guide/`. |
| `type` | `guide`, `series` o `module`. |
| `module` | Número del módulo cuando `type` es `module`. |
| `versions` | Lista de versiones cubiertas. Una lista vacía indica que falta delimitar el alcance. |
| `content`, `technical_review`, `validation`, `freshness` | Estados independientes según [AGENTS.md](../../AGENTS.md#52-estados-independientes). |

En el índice de una serie, enlaza sus módulos y explica el orden de aprendizaje.
Antes de ampliar una tecnología, incluye en su índice o checkpoint un mapa de
temas obligatorios, opcionales y fuera de alcance, con nivel, versión, destino y
criterio de aceptación. Mantén las evidencias de ejecución junto al ejemplo o en
un registro enlazado desde este. Consulta la [plantilla de guía](../templates/template-guide.md).
