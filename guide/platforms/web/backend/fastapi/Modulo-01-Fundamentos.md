---
id: "fastapi-01"
title: "Fundamentos y primera API"
technology: "fastapi"
category: "platforms"
type: "module"
module: 1
levels: ["L0","L1"]
versions: ["0.165.2"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Fundamentos y primera API

[Índice de FastAPI](README.md) · [Siguiente](Modulo-02-Contratos-HTTP.md)


## De una URL a una función

Una API HTTP permite que un cliente invoque operaciones mediante una petición con método, URL, cabeceras y, cuando procede, un cuerpo. El servidor responde con estado, cabeceras y datos. Un navegador, un servicio Python y un cliente móvil pueden usar el mismo contrato. Una operación en FastAPI combina un método y una ruta con una función Python. JSON es un formato de intercambio, mientras que OpenAPI describe las operaciones y sus esquemas.

FastAPI encaja en APIs de negocio, adaptadores y servicios de inferencia que se benefician de un contrato tipado. Una aplicación centrada en HTML, administración interna y modelos de datos integrados puede necesitar otro conjunto de herramientas. Consulta las alternativas en el módulo 10.

## Arranque local

En un terminal situado en la carpeta de la serie, entra en `examples` y crea el entorno. En Windows usa `.venv/Scripts/python.exe` donde se indica `.venv/bin/python`.

```bash
cd examples
python -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m uvicorn app:app --host 127.0.0.1 --port 8000 --reload
```

El primer `app` de `app:app` designa el módulo `app.py`. El segundo es la instancia ASGI que Uvicorn importa. El ejemplo mínimo es la operación `liveness` del [laboratorio](examples/app.py). El decorador registra `GET /live`, la función devuelve un diccionario y FastAPI lo serializa en la respuesta.

```bash
curl -i http://127.0.0.1:8000/live
```

Espera HTTP 200 y `{"status":"ok"}`. En Windows PowerShell, usa `curl.exe` si `curl` resuelve a un alias. Abre `/docs` para explorar y probar el contrato y `/openapi.json` para consumirlo desde herramientas. Detén Uvicorn con Ctrl+C. El recargador reinicia el proceso durante el desarrollo y se elimina de la configuración de producción.

| Síntoma | Diagnóstico | Verificación |
| --- | --- | --- |
| Error al importar `app` | Comprueba directorio, intérprete y nombre del módulo | Importa `app` con el mismo Python |
| El puerto está ocupado | Identifica el proceso o cambia a `--port 8001` | Repite el GET en el puerto elegido |
| 404 | Confirma método, ruta y prefijo en OpenAPI | Compara con `GET /live` |
| 405 | La ruta existe para otro método | Consulta la cabecera `Allow` |

**Ejercicio.** Añade `GET /version`, devuelve una versión ficticia del servicio y comprueba su aparición en OpenAPI. Explica qué parte cambia si solo modificas el puerto.

[Primeros pasos de FastAPI](https://fastapi.tiangolo.com/tutorial/first-steps/) · [Configuración de Uvicorn](https://uvicorn.dev/settings/)
