---
id: "python"
title: "Python"
technology: "python"
category: "languages"
type: "series"
versions: ["2.7 (legacy)", "3.8–3.10 (legacy)", "3.11", "3.12", "3.13", "3.14", "3.15"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "current"
---

# Python

Python es un lenguaje de propósito general con tipado dinámico, gestión automática de memoria y una biblioteca estándar amplia. Se usa en automatización, servicios, datos, ciencia y herramientas internas. Esta serie distingue las reglas del lenguaje de las decisiones de CPython, su implementación de referencia.

Empieza con un terminal, un editor y un intérprete CPython. Los ejemplos mínimos usan la biblioteca estándar y se diseñaron para 3.11–3.15 salvo donde se indica otra versión. Las secciones legacy sirven para mantener y migrar sistemas existentes. Para los detalles del entorno y las comprobaciones, consulta [Validación](#validación).

## Mapa de conocimiento

Se adopta una serie con índice porque las APIs del lenguaje, el ciclo de empaquetado, el runtime y los modelos de concurrencia evolucionan de forma independiente. La ruta sigue sus dependencias: 01–02 antes de 03–04, 05 antes de 06 y 07 antes de 08. Los módulos 09–10 integran los anteriores.

| Prioridad | Área | Nivel | Versión | Destino | Criterio y evidencia |
| --- | --- | --- | --- | --- | --- |
| Obligatorio | Instalación, sintaxis y control de flujo | L0–L1 | 3.11–3.15 | [Fundamentos y primer programa](Modulo-01-Fundamentos.md) | Ejecutar el CLI y comprobar argumentos válidos e inválidos |
| Obligatorio | Colecciones, funciones y generadores | L1–L2 | 3.11–3.15 | [Colecciones, funciones e iteración](Modulo-02-Datos-y-Funciones.md) | Comprobar aliasing, valores por defecto e iteración perezosa |
| Obligatorio | Protocolos de objetos, composición y typing | L1–L3 | 3.11–3.15 | [Modelo de objetos y tipado](Modulo-03-Objetos-y-Tipado.md) | Validar propiedades del objeto y distinguir typing de validación |
| Obligatorio | Context managers, archivos, JSON y transacciones | L1–L2 | 3.11–3.15 | [Entrada, salida, errores y recursos](Modulo-04-Entrada-Salida-y-Errores.md) | Validar una entrada y un fallo con diagnóstico |
| Obligatorio | Imports, venv, wheel y dependencias | L1–L3 | 3.11–3.15 | [Imports, entornos y distribución](Modulo-05-Imports-y-Empaquetado.md) | Distinguir ejecución de módulo e instalación de distribución |
| Obligatorio | Pruebas, fronteras y contratos | L2–L3 | 3.11–3.15 | [Testing y diseño de componentes](Modulo-06-Testing-y-Diseno.md) | Ejecutar pruebas del camino válido y del error |
| Obligatorio | Bytecode, GC, memoria y profiling | L2–L4 | 3.11–3.15 | [CPython, memoria y rendimiento](Modulo-07-Runtime-y-Rendimiento.md) | Inspeccionar bytecode e identificar el tipo de coste |
| Obligatorio | Async, threads, procesos y subintérpretes | L2–L4 | 3.11–3.15 | [Concurrencia y paralelismo](Modulo-08-Concurrencia.md) | Comprobar deadline y comparar modelos de aislamiento |
| Obligatorio | Despliegue, seguridad, señales y observabilidad | L2–L4 | 3.11–3.15 | [Operación, observabilidad y seguridad](Modulo-09-Operacion-y-Seguridad.md) | Comprobar un log y definir recuperación |
| Obligatorio | Versiones, interoperabilidad y migración | L3–L4 | 2.7, 3.8–3.15 | [Compatibilidad, migraciones y arquitectura](Modulo-10-Compatibilidad-y-Arquitectura.md) | Contrastar matriz con calendario oficial y diseñar rollback |
| Opcional | Extensiones nativas e interoperabilidad | L4 | 3.11–3.15 | [Arquitectura](Modulo-10-Compatibilidad-y-Arquitectura.md) | Identificar ABI y probar el wheel por plataforma |
| Fuera de alcance | Frameworks web, stacks científicos y GUI | — | — | — | Documentar por separado cuando se requiera |

## Itinerarios

- **L0–L1.** Ejecuta el primer script, transforma colecciones y practica archivos e imports.
- **L2.** Añade pruebas a una aplicación instalable. Compara los contratos de tipos, validación y errores.
- **L3–L4.** Mide memoria y CPU, elige el modelo de concurrencia y diseña despliegue, migración y rollback con objetivos medibles.

## Consulta rápida

| Necesidad | Comando o destino |
| --- | --- |
| Identificar intérprete y build | `python -VV` |
| Crear entorno | `python -m venv .venv` |
| Ejecutar un módulo | `python -m nombre_paquete` |
| Descubrir pruebas | `python -m unittest discover -v` |
| Detectar incompatibilidades instaladas | `python -m pip check` |
| Perfil de CPU de una ejecución | `python -m cProfile -s cumulative programa.py` |
| Elegir una versión | [Matriz de compatibilidad](Modulo-10-Compatibilidad-y-Arquitectura.md#matriz-de-compatibilidad) |

## Validación

| Comprobación | Evidencia |
| --- | --- |
| Muestras mínimas | Ocho bloques ejecutados en CPython 3.14.5 para Windows x64, con nueve casos de ejecución y verificación de códigos de salida y fragmentos de salida. El módulo de testing ejecutó dos pruebas. |
| Compatibilidad sintáctica | Los ocho bloques se analizaron con la gramática objetivo 3.11 de `ast.parse`. La compatibilidad de runtime requiere ejecutar en cada rama y plataforma. |
| Navegación y metadatos | Generador en modo `-Check`, numeración 01–10, enlaces relativos y anclas de la serie comprobados. |
| Configuraciones y diagramas | El ejemplo `pyproject.toml` se analizó con `tomllib`. Quedan pendientes el ciclo de build e instalación del wheel y la validación con un parser Mermaid. |
| Compatibilidad histórica y operación | Documentadas con el calendario upstream y fuentes primarias. Los procedimientos de despliegue y rollback son guías para validar en la infraestructura objetivo. |

## Tecnologías relacionadas

- [Git](../../version-control/git/README.md) para versionar código y controlar migraciones.
- [Docker](../../infrastructure/containers/docker/README.md) para empaquetar y desplegar artefactos.

## Referencias oficiales

- [Tutorial de Python](https://docs.python.org/3/tutorial/)
- [Referencia del lenguaje](https://docs.python.org/3/reference/)
- [Biblioteca estándar](https://docs.python.org/3/library/)
- [Estado de las versiones de CPython](https://devguide.python.org/versions/)
- [Python Packaging User Guide](https://packaging.python.org/en/latest/)
