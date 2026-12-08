---
id: "python-10"
title: "Compatibilidad, migraciones y arquitectura"
technology: "python"
category: "languages"
type: "module"
module: 10
versions: ["2.7 (legacy)","3.8–3.10 (legacy)","3.11","3.12","3.13","3.14","3.15"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Compatibilidad, migraciones y arquitectura

**Nivel L3–L4.** [Índice](README.md) · [Anterior](Modulo-09-Operacion-y-Seguridad.md)

## Matriz de compatibilidad

Estado upstream consultado el 8 de diciembre de 2026. Fin de soporte previsto para versiones activas. La tabla describe CPython. Comprueba los backports y la vigencia del proveedor cuando uses una distribución del sistema.

| Rama | Estado | Fin de soporte | Hitos para migración |
| --- | --- | --- | --- |
| 3.15 | Correcciones y seguridad | 2031-10 | UTF-8 mode por defecto, imports perezosos explícitos y ABI estable para builds free-threaded |
| 3.14 | Correcciones y seguridad | 2030-10 | Anotaciones diferidas, subintérpretes en stdlib, free threading opcional con soporte y cambio de arranque de multiprocesamiento |
| 3.13 | Seguridad | 2029-10 | Free threading experimental. Retirada de módulos de PEP 594, como `cgi` |
| 3.12 | Seguridad | 2028-10 | Sintaxis de parámetros de tipo y retirada de `distutils` |
| 3.11 | Seguridad | 2027-10 | `TaskGroup`, `ExceptionGroup`, `tomllib`. Base de los ejemplos |
| 3.10 | Fin de soporte | 2026-10 | Pattern matching, uniones con operador vertical y migración de APIs antiguas |
| 3.8–3.9 | Fin de soporte | 2024-10 y 2025-10 | Genéricos nativos desde 3.9. Sustituye dependencias que fijen estas ramas |
| 2.7 | Fin de soporte | 2020-01 | Portabilidad de texto/binario, división, iteradores y sintaxis |

La fase de seguridad upstream publica correcciones de seguridad en código fuente cuando procede. Usa el calendario oficial por rama para definir vencimientos de tu flota.

## Migración con rollback

1. Inventaría los intérpretes de producción, imágenes, wheels nativos, plugins, scripts y restricciones de paquetes. Registra el artefacto y los objetivos de latencia, consumo y error de la versión actual.
2. Lee las secciones de portabilidad de cada versión intermedia. Ejecuta las pruebas mostrando deprecaciones con `python -W default -m unittest discover`. Añade fixtures para encoding, serialización, arranque de workers e introspección de anotaciones.
3. Construye wheels para ambos destinos, instala en entornos limpios y corre contratos y rendimiento. Evalúa tags por plataforma e intérprete. En 3.15 distingue el ABI estable free-threaded del ABI estable tradicional (`abi3t` y `abi3`). Revisa si cada extensión lo admite.
4. Despliega a una fracción de tráfico. Compara tasas de error, latencia, reinicios y saturación bajo carga equivalente. Revierte al artefacto y configuración previos si superas umbrales acordados. Conserva compatibilidad de datos durante el período de rollback.

Para 2.7, captura primero el comportamiento actual con entradas reales anonimizadas. Separa bytes y Unicode en las fronteras, revisa `/` sobre enteros, los resultados perezosos de `map` y los contratos de los drivers. Porta componentes con pruebas y mantén una interfaz de datos estable mientras conviven. Para 3.15, ejecuta las pruebas con entradas en UTF-8 y en la codificación legacy que tu sistema espere. Expresa esa codificación en el punto de lectura.

## Decisiones de arquitectura

| Opción | Criterio | Evidencia |
| --- | --- | --- |
| CPython convencional | Compatibilidad del ecosistema y operación conocida | Wheels, perfil de carga y soporte del destino |
| CPython free-threaded | CPU paralelizable con estado compartido y dependencias compatibles | Estado del GIL tras imports, hilos bajo carga y comportamiento de extensiones |
| Servicio o proceso separado | Aislamiento de fallos, escalado independiente o dependencias incompatibles | Pruebas de límites, timeout, idempotencia y recuperación |
| Núcleo nativo o vectorizado | Hotspot confirmado y volumen que amortiza el cruce de frontera | Benchmark extremo a extremo y distribución de ruedas por plataforma |
| Otra implementación de Python | Patrón de carga o integración con otro runtime que lo justifique | Compatibilidad de sintaxis, librerías y herramientas, incluidas extensiones nativas |

En cargas distribuidas, dimensiona según llegada de trabajo y capacidad sostenida. Aísla colas por clase de tarea cuando sus tiempos difieran mucho. Persiste una clave de idempotencia junto con el efecto local. Para operaciones entre sistemas, diseña recuperación por reconciliación o mensajes con un registro transaccional.

### Preguntas de entrevista y diseño

- ¿Cuándo un objeto inmutable contiene estado mutable? Razona usando una tupla con una lista y los requisitos de hash.
- ¿Qué diferencias entre tareas async y procesos cambian la estrategia de timeout? Explica cancelación, serialización y fallos del worker.
- ¿Cómo distinguirías objetos retenidos de memoria nativa? Correlaciona snapshots con RSS y versiones de extensiones.
- ¿Qué evidencia exigirías para activar free threading? Incluye extensiones cargadas, invariantes concurrentes y medidas bajo contención.

- [Estado de las versiones](https://devguide.python.org/versions/)
- [Novedades de 3.12](https://docs.python.org/3.12/whatsnew/3.12.html)
- [Novedades de 3.13](https://docs.python.org/3.13/whatsnew/3.13.html)
- [Novedades de 3.14](https://docs.python.org/3.14/whatsnew/3.14.html)
- [Novedades de 3.15](https://docs.python.org/3.15/whatsnew/3.15.html)
- [PEP 803, ABI estable para free threading](https://peps.python.org/pep-0803/)
- [Portabilidad de Python 2 a Python 3](https://docs.python.org/3.11/howto/pyporting.html)
