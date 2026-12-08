---
id: "fastapi-10"
title: "Compatibilidad, migraciones y decisiones de arquitectura"
technology: "fastapi"
category: "platforms"
type: "module"
module: 10
levels: ["L3","L4"]
versions: ["0.99–0.127 (legacy y transición)", "0.128–0.165.2"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Compatibilidad, migraciones y decisiones de arquitectura

[Índice de FastAPI](README.md) · [Anterior](Modulo-09-Rendimiento-y-Resiliencia.md)


## Hitos relevantes

FastAPI publica versiones 0.x y conviene leer las notas de cada actualización del intervalo. La serie fija 0.165.2 como base reproducible. La documentación oficial consultada no identifica un canal LTS de FastAPI. Python, Starlette, Pydantic, AnyIO y el cliente de pruebas tienen ciclos propios. Comprueba metadatos de cada distribución para la versión elegida y bloquea el entorno desplegado. La tabla resume cambios de comportamiento con impacto profesional.

| FastAPI | Cambio | Evidencia de migración |
| --- | --- | --- |
| Hasta 0.99 | Rama histórica basada en Pydantic v1. 0.99 introdujo OpenAPI 3.1 | Conserva fixtures y esquema exportado para comparar |
| 0.100–0.118 | Puede funcionar con Pydantic v1 o v2 instalado | Ejecuta el contrato con ambas combinaciones admitidas por tu versión |
| 0.118.0 | El cierre de dependencias con `yield` vuelve a ocurrir tras el envío | Prueba el consumo completo de streams y el cierre en desconexión |
| 0.119–0.125 | Permite transición parcial con `pydantic.v1` dentro de Pydantic 2 | Migra modelos completos, sin anidar modelos v1 y v2 entre sí |
| 0.121.0 | Incorpora `Depends(scope="function")` | Prueba orden de cierre y operaciones con streaming |
| 0.126–0.127 | Retira Pydantic 1 como distribución, conserva temporalmente `pydantic.v1` | Elimina la dependencia antigua y migra los imports restantes |
| 0.128 y posteriores | Retira `pydantic.v1` de la integración | Ejecuta con modelos v2 nativos |
| 0.151 y 0.155 | Distingue nulo explícito de ausencia en parámetros JSON y elimina `**extra` de parámetros de petición | Prueba defaults, nulabilidad y sustituye extras de esquema por `json_schema_extra` |
| 0.160 y 0.162 | Cambia el alcance de `extra` de modelos de parámetros y el tratamiento de booleanos omitidos de formulario | Envía campos hermanos y checkboxes ausentes con valores explícitos |
| 0.165.2 | Python >=3.11, Pydantic >=2.9.0, Starlette >=1.6.0 y AnyIO >=4.1.0 según la distribución | Resuelve el conjunto objetivo y ejecuta contrato, lifecycle y pruebas de red |

Pydantic v1, incluido su namespace de compatibilidad, carece de soporte para Python 3.14 en adelante. Si migras una aplicación legacy, empieza en un Python admitido por ambos extremos del salto que estés probando. La ejecución de la referencia moderna no certifica combinaciones históricas.

## Plan de migración

| Antes | Objetivo | Riesgo a comprobar |
| --- | --- | --- |
| `.dict()` y `.parse_obj()` | `.model_dump()` y `.model_validate()` | Coerción, aliases, defaults y modelos anidados |
| `class Config` y `orm_mode` | `ConfigDict` y `from_attributes=True` | Acceso a propiedades y carga perezosa |
| `@validator` | `@field_validator` o `@model_validator` según alcance | Orden de validación y errores |
| Eventos `on_event` | Lifespan con context manager | Fallo parcial de startup y liberación de recursos |
| Cliente de pruebas antiguo | Cliente compatible con Starlette resuelto | Firma del transporte y contexto de lifespan |

Exporta el esquema y registra pruebas representativas antes del cambio. Actualiza en incrementos con lock reproducible, prueba arranque, validación, streaming y apagado. Compara los errores y los SDK generados. Para datos, aplica cambios compatibles en expansión y contracción. Despliega canario y define umbrales de 5xx, validación y latencia antes del cambio. Si falla, restaura imagen y configuración anteriores mientras el esquema siga admitiendo ambas. Los cambios destructivos de datos requieren una etapa posterior y un plan de recuperación propio.

## Selección tecnológica

| Opción | Cuándo considerarla | Qué debes evaluar |
| --- | --- | --- |
| FastAPI | Contratos HTTP tipados e I/O asíncrono | Gobierno de esquemas y componentes elegidos para datos y auth |
| Starlette | Control ASGI directo y servicios con contrato propio | Trabajo adicional de validación y documentación |
| Django con Django REST Framework | CRUD integrado con ORM y administración | Convenciones, modelo de ejecución y necesidades async concretas |
| Flask | Equipo con extensiones WSGI establecidas y API pequeña | Validación, esquema y estrategia de concurrencia |
| gRPC | RPC interno con generación de clientes y contrato Protobuf | Interoperabilidad de navegador, observabilidad y evolución de mensajes |

**Proyecto final.** Presenta un ADR para el servicio de reservas con contrato público, estrategia multitenant, restricciones concurrentes, idempotencia, presupuesto de conexiones y plazos, SLO, plan de pruebas y rollback. Evalúa una API HTTP y una alternativa contra requisitos concretos. Anexa un diff de OpenAPI y el resultado del canario en tu entorno.

[Notas de FastAPI](https://fastapi.tiangolo.com/release-notes/) · [Política de versiones](https://fastapi.tiangolo.com/deployment/versions/) · [Migración a Pydantic 2](https://fastapi.tiangolo.com/how-to/migrate-from-pydantic-v1-to-pydantic-v2/) · [Metadatos de 0.165.2](https://github.com/fastapi/fastapi/blob/0.165.2/pyproject.toml)
