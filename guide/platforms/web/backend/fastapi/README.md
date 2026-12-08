---
id: "fastapi"
title: "FastAPI"
technology: "fastapi"
category: "platforms"
type: "series"
levels: ["L0", "L1", "L2", "L3", "L4"]
versions: ["0.99–0.127 (legacy y transición)", "0.128–0.165.2"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# FastAPI

FastAPI es un framework Python para servicios web que declara entradas y salidas con anotaciones de tipos y genera un contrato OpenAPI. La serie sigue un servicio de reservas y explica desde su primera petición hasta cómo mantener el contrato durante un despliegue. Los ejemplos toman como referencia FastAPI 0.165.2 con Pydantic 2 y Python 3.11 o superior, según los metadatos de esa distribución. Los hitos históricos se recogen en el módulo 10.

Antes de empezar conviene conocer [funciones, imports y anotaciones de Python](../../../../languages/)python/README.md). Para profundizar en el despliegue y en el estado compartido, consulta [Docker](../../../../infrastructure/)containers/docker/README.md) y [Redis](../../../../data/)database/redis/README.md).

## Arquitectura

Uvicorn recibe conexiones y traduce el protocolo de red a eventos ASGI. Starlette aporta enrutado, middleware y respuestas. FastAPI interpreta la firma de la operación, resuelve sus dependencias y usa Pydantic para validar y serializar datos. El dominio y la persistencia pertenecen a la aplicación. El módulo 04 muestra la secuencia completa.

Se usa una serie modular porque los contratos HTTP, el ciclo de vida ASGI, la identidad y la operación tienen mecanismos y ritmos de cambio propios. El índice conecta esas áreas y el laboratorio ofrece un ejemplo compartido para validar sus fronteras.

## Mapa de conocimiento

La base de cada fila es 0.165.2 salvo la matriz histórica de 10. Las evidencias prácticas y sus límites se indican en [Validación](#validación).

| Prioridad | Área | Nivel | Módulo y dependencia | Criterio y evidencia |
| --- | --- | --- | --- | --- |
| Obligatoria | HTTP, entorno y primer servicio | L0–L1 | [01 Fundamentos](Modulo-01-Fundamentos.md) | Arrancar y obtener el JSON documentado |
| Obligatoria | Rutas, validación, errores y OpenAPI | L1–L2 | [02 Contratos HTTP](Modulo-02-Contratos-HTTP.md), tras 01 | Probar entrada válida, 422 y proyección de salida |
| Obligatoria | Router, dependencias, lifespan y recursos | L1–L3 | [03 Dependencias y ciclo de vida](Modulo-03-Dependencias-y-Ciclo-de-Vida.md), tras 02 | Identificar propietarios y probar startup/teardown |
| Obligatoria | ASGI, middleware, cancelación y concurrencia | L2–L4 | [04 Arquitectura ASGI](Modulo-04-Arquitectura-ASGI-y-Concurrencia.md), tras 03 | Trazar la petición y diagnosticar bloqueo del event loop |
| Obligatoria | Transacciones, I/O externo y trabajos duraderos | L2–L4 | [05 Integraciones](Modulo-05-Integraciones-y-Persistencia.md), tras 03 | Diseñar commit, rollback y reintento sin duplicación |
| Obligatoria | Autenticación, autorización, navegadores y abuso | L2–L4 | [06 Seguridad](Modulo-06-Seguridad.md), tras 02–03 | Verificar 401, aislamiento por propietario y ausencia de campos internos |
| Obligatoria | Pruebas de API, integración y evolución del esquema | L1–L3 | [07 Testing y contratos](Modulo-07-Testing-y-Contratos.md), tras 03 y 06 | Ejecutar la suite y comprobar OpenAPI |
| Obligatoria | Proxy, procesos, señales, métricas e incidencias | L2–L4 | [08 Despliegue](Modulo-08-Despliegue-y-Observabilidad.md), tras 04 | Definir probes y verificar drenaje en staging |
| Obligatoria | Presupuestos, capacidad, saturación y resiliencia | L3–L4 | [09 Rendimiento](Modulo-09-Rendimiento-y-Resiliencia.md), tras 04–05 y 08 | Dimensionar pools y diseñar benchmark con fallos controlados |
| Obligatoria | Legacy, migración, rollback y alternativas | L3–L4 | [10 Compatibilidad](Modulo-10-Compatibilidad-y-Arquitectura.md), tras 02–09 | Contrastar hitos 0.99–0.165.2 y definir puertas de migración |
| Opcional | WebSocket, streaming y multipart | L2–L3 | [02](Modulo-02-Contratos-HTTP.md), [04](Modulo-04-Arquitectura-ASGI-y-Concurrencia.md) | Dimensionar conexiones y validar tamaño y desconexión |
| No aplicable | Implementar el protocolo de red, un IdP o un motor SQL | — | Dependencias externas | Documentar sus interfaces y responsabilidades |

### Itinerarios

- **L0–L1**. Empieza por 01–02. Crea una reserva y prueba la misma operación con una entrada inválida.
- **L2**. Estudia 03 y 05–07. Sustituye el repositorio en memoria por un adaptador y conserva el contrato.
- **L3**. Combina 04, 06 y 08–09. Sigue una petición bajo carga y contrasta sus tiempos en el proxy, el worker y la base de datos.
- **L4**. Usa 09–10 para proponer capacidad, límites de fallo y una migración reversible con criterios de paso.

## Consulta rápida

| Necesidad | Entrada |
| --- | --- |
| Ejecutar o ver el contrato | `python -m uvicorn app:app`, `/docs`, `/openapi.json` |
| Validar petición y respuesta | `Annotated`, `Field`, `response_model` |
| Gestionar recursos | `lifespan` para el worker, dependencia con `yield` para la petición |
| Probar sin abrir un puerto | `with TestClient(app)` |
| Diagnosticar proxy, timeouts o saturación | Módulos 08–09 |

## Validación

El [laboratorio](examples/) contiene un servicio local y sus pruebas. La cobertura temática del mapa incluye los diez bloques obligatorios. Las pruebas del ejemplo, las comprobaciones estructurales y el contraste de fuentes aportan evidencias distintas. Capacidad, despliegue en infraestructura y compatibilidad histórica requieren entornos propios y forman parte de los ejercicios de operación y migración.

El 8 de diciembre de 2026 se ejecutaron diez casos con CPython 3.14.5, FastAPI 0.165.2, Starlette 1.6.0, Pydantic 2.13.4, HTTPX2 2.16.0 y pytest 9.1.1 en Windows. También se inició Uvicorn 0.52.4 y se comprobó vía HTTP que `GET /live` devolvía 200 y el cuerpo esperado. La prueba en loopback cubre el arranque y una petición. La prueba en proceso cubre la limpieza de lifespan.

La suite se repitió en un entorno limpio creado desde [requirements.txt](examples/requirements.txt), con `pip check` satisfactorio. Pasaron el modo `-Check` del generador en PowerShell y Bash, la comprobación de navegación y Markdown básico, y el análisis sintáctico del diagrama de secuencia con Mermaid. Los 25 destinos HTTPS citados devolvieron 200 tras seguir redirecciones.

## Referencias oficiales

Fuentes consultadas el 8 de diciembre de 2026.

- [FastAPI 0.165.2](https://github.com/fastapi/fastapi/releases/tag/0.165.2) y [metadatos de PyPI](https://pypi.org/project/fastapi/0.165.2/).
- [Especificación ASGI 3.0](https://asgi.readthedocs.io/en/latest/specs/main.html) y [OpenAPI 3.1](https://spec.openapis.org/oas/v3.1.0.html).
- [Pydantic](https://pydantic.dev/docs/validation/latest/get-started/migration/), [Starlette](https://starlette.dev/) y [Uvicorn](https://uvicorn.dev/settings/).
