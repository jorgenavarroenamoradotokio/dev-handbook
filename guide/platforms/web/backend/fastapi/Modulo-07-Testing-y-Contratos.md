---
id: "fastapi-07"
title: "Testing, contratos y regresiones"
technology: "fastapi"
category: "platforms"
type: "module"
module: 7
levels: ["L1","L2","L3"]
versions: ["0.165.2"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Testing, contratos y regresiones

[Índice de FastAPI](README.md) · [Anterior](Modulo-06-Seguridad.md) · [Siguiente](Modulo-08-Despliegue-y-Observabilidad.md)


## Seleccionar una prueba por frontera

| Nivel | Herramienta o entorno | Evidencia |
| --- | --- | --- |
| Unidad | pytest y objetos Python | Invariantes y errores de dominio |
| API en proceso | `with TestClient(app)` | Routing, dependencias, lifespan, HTTP y contrato |
| Integración asíncrona | Cliente con transporte ASGI y lifespan explícito | Interacción con recursos asíncronos en el mismo loop |
| Integración de almacenamiento | Motor efímero con esquema real | Transacciones, restricciones y migración |
| Sistema | Uvicorn y proxy de staging | TLS, prefijos, señales, timeouts y streaming |

Usa una fábrica de aplicación para aislar estado. En `with TestClient(app)` el cliente inicia y cierra lifespan. Un cliente asíncrono con `ASGITransport` por sí solo no emite esos eventos. Pasa por un gestor de lifespan y construye los recursos dentro del loop que los va a usar. Si sustituyes dependencias con `app.dependency_overrides`, apunta al callable original y restaura el valor previo en teardown o crea una instancia nueva por prueba.

## Qué proteger en el contrato de reservas

La [suite](examples/test_app.py) cubre el camino válido, la proyección pública, la validación del cuerpo, la identidad y el aislamiento, además del esquema de la API. Ejecútala desde `examples` con el intérprete del entorno del módulo 01.

```bash
.venv/bin/python -m pytest -q
```

Para investigar 5xx, el cliente suele propagar excepciones del servidor. Usa `raise_server_exceptions=False` si la prueba debe verificar el HTTP que recibiría un consumidor. Mantén activada la propagación para la mayoría de pruebas y conserva el traceback.

Versiona el esquema publicado o genera un diff en CI. Sigue con compilación de clientes generados o un conjunto de pruebas de consumidores. Distingue cambios en rutas, códigos, tipos, enumeraciones y permisos. Una nueva propiedad de salida puede afectar a clientes con validación estricta. Valida también el caso de error y que no se filtran campos internos.

**Ejercicio.** Introduce temporalmente un campo obligatorio nuevo en `BookingCreate` y observa qué prueba detecta la rotura. Añade una comprobación de compatibilidad que use la versión anterior del contrato como fixture y restaura el código original.

[Testing](https://fastapi.tiangolo.com/tutorial/testing/) · [Pruebas asíncronas](https://fastapi.tiangolo.com/advanced/async-tests/)
