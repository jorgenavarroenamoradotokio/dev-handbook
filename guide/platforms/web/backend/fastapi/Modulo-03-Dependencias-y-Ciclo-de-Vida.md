---
id: "fastapi-03"
title: "Dependencias, composición y ciclo de vida"
technology: "fastapi"
category: "platforms"
type: "module"
module: 3
levels: ["L1","L2","L3"]
versions: ["0.165.2"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Dependencias, composición y ciclo de vida

[Índice de FastAPI](README.md) · [Anterior](Modulo-02-Contratos-HTTP.md) · [Siguiente](Modulo-04-Arquitectura-ASGI-y-Concurrencia.md)


## Separar composición y negocio

`APIRouter` agrupa operaciones con prefijo, etiquetas y dependencias comunes. `include_router` las incorpora a la aplicación. Una subaplicación montada representa otra frontera ASGI y puede tener su propio OpenAPI. Coordina sus recursos explícitamente. FastAPI ejecuta los eventos de lifespan de la aplicación principal, sin iniciar automáticamente los de las subaplicaciones montadas.

Un parámetro `Annotated[Service, Depends(get_service)]` declara cómo conseguir un objeto. FastAPI inspecciona el callable y sus subdependencias al construir la operación y resuelve el grafo para la petición. Por defecto reutiliza el resultado de una dependencia compatible dentro de esa petición. `use_cache=False` pide una ejecución nueva. Usa dependencias para adaptar identidad, configuración, sesión o contexto a una operación. Conserva el servicio de dominio como Python ordinario para que pueda invocarse desde tests y workers.

| Propietario | Ejemplo | Momento de cierre |
| --- | --- | --- |
| Worker ASGI | Cliente HTTP o pool | Salida del context manager de lifespan |
| Petición | Sesión o unidad de trabajo | Salida de una dependencia con `yield` |
| Operación o bloque | Transacción corta | Salida del context manager que delimita el commit |
| Trabajo en cola | Su propia conexión o sesión | Fin o cancelación de su intento |

Implementa lifespan mediante `@asynccontextmanager` y pásalo a `FastAPI(lifespan=...)`. Inicializa antes de `yield`, usa `try/finally` o un context manager para liberar y usa `AsyncExitStack` si varias adquisiciones pueden fallar a mitad. Un fallo de startup debe dejar el proceso sin servir tráfico. Cada worker tiene sus propios recursos, por lo que las migraciones compartidas deben coordinarse fuera del arranque concurrente. La configuración legacy de eventos `startup`/`shutdown` se cubre en 10.

## Salida de una dependencia

Con `Depends(scope="request")`, el valor sigue disponible mientras se transmite la respuesta. Con `scope="function"`, se cierra antes de enviarla. El cierre respeta el orden inverso de adquisición y una dependencia de alcance petición necesita subdependencias que sobrevivan a su salida. Una respuesta en streaming puede conservar recursos durante todo el envío. Si solo necesitabas validar identidad, cierra ese recurso antes y abre otro específico para la lectura. Si capturas una excepción tras `yield`, vuelve a propagarla o conviértela explícitamente en un error de dominio.

Evita confirmar una escritura después de enviar el 201. Confirma la transacción antes de dar éxito, de modo que un fallo siga pudiendo convertirse en una respuesta coherente. `BackgroundTasks` recibe identificadores y abre sus propios recursos. La [fábrica del laboratorio](examples/app.py) inicializa un almacén independiente por instancia. La [prueba de lifespan](examples/test_app.py) verifica su disponibilidad y limpieza.

**Pregunta de entrevista.** ¿Por qué tres workers triplican los pools? Cada proceso ejecuta su propio startup y mantiene memoria y sockets propios. La capacidad debe calcularse sobre todos los procesos y réplicas.

[Lifespan](https://fastapi.tiangolo.com/advanced/events/) · [Dependencias avanzadas](https://fastapi.tiangolo.com/advanced/advanced-dependencies/)
