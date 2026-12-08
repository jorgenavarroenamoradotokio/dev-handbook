---
id: "fastapi-02"
title: "Contratos HTTP, validación y OpenAPI"
technology: "fastapi"
category: "platforms"
type: "module"
module: 2
levels: ["L1","L2"]
versions: ["0.165.2"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Contratos HTTP, validación y OpenAPI

[Índice de FastAPI](README.md) · [Anterior](Modulo-01-Fundamentos.md) · [Siguiente](Modulo-03-Dependencias-y-Ciclo-de-Vida.md)


## Diseñar la frontera

La ruta identifica un recurso. La query selecciona o pagina. Las cabeceras transportan metadatos de protocolo y el cuerpo representa los datos de las operaciones que lo usan. FastAPI reconoce nombres presentes en la ruta y deduce otras fuentes a partir del tipo y de marcadores como `Query`, `Header`, `Cookie`, `Body` y `File`. Declara la fuente cuando haya ambigüedad y limita longitud, cardinalidad y rangos.

| Entrada | Declaración | Decisión de contrato |
| --- | --- | --- |
| Identificador en ruta | `booking_id: UUID` | Un identificador inválido falla antes del acceso al repositorio |
| Filtro o cursor | `Annotated[int, Query(ge=1, le=100)]` | Acota el tamaño de página y define un orden estable |
| JSON | `BookingCreate` con `Field` | Distingue campo omitido, valor nulo y valor con tipo erróneo |
| Multipart | `UploadFile` y `Form` | Usa el extra de multipart y limita en el borde y en la aplicación |
| Salida | `response_model=BookingPublic` | Proyecta el DTO público y publica su esquema |

Pydantic puede realizar coerciones. Usa validación estricta cuando aceptar otro tipo pueda alterar el significado, como la cantidad de personas que reserva el laboratorio. `str | None` admite nulo. Añade `= None` si la ausencia debe ser válida. En un PATCH, usa `model_dump(exclude_unset=True)` para distinguir ausencia de una actualización explícita a nulo. Define qué significa cada una en el dominio. Con archivos grandes, procesa por bloques, limita el total y cierra el archivo. El tamaño declarado por el cliente es solo una señal.

## Respuestas y errores

Usa 201 con `Location` para una creación síncrona y 202 con URI de estado para una petición aceptada que seguirá pendiente. 204 implica cuerpo vacío. 409 puede expresar un conflicto de negocio que el cliente pueda resolver. El 422 de validación de FastAPI describe un fallo de entrada. Una respuesta que incumple su propio modelo es un fallo del servicio y se investiga como 5xx.

`HTTPException` interrumpe la operación y permite especificar cabeceras de protocolo. Si necesitas un formato de error común, declara handlers y documenta cada variante en `responses`. Declarar `responses` describe el contrato. La implementación debe enviar efectivamente esos estados. Entregar una instancia de `Response` directamente transfiere al endpoint la responsabilidad de serialización y filtrado.

El [laboratorio](examples/app.py) muestra `BookingCreate`, `BookingPublic` y la proyección de un registro interno. Comprueba en la [suite](examples/test_app.py) la creación, rechazo de cantidades inválidas y ausencia de metadatos internos. Conserva `operationId` estables si generas clientes. Usa un diff semántico de OpenAPI junto con pruebas de consumidores. Cambiar un campo opcional a obligatorio puede romper clientes aunque el servidor siga arrancando.

Con el servidor del módulo 01 en marcha, ejecuta esta petición desde Bash o usa el formulario equivalente en `/docs`. La respuesta esperada es 201, una cabecera `Location` y un cuerpo con `id` y `seats`. Envía después un GET a `Location` con la misma identidad. Con `demo-bob` se espera 404. Si envías cero plazas, se espera 422.

```bash
curl -i http://127.0.0.1:8000/bookings \
  -H 'Authorization: Bearer demo-alice' \
  -H 'Content-Type: application/json' \
  --data '{"seats":2}'
```

**Ejercicio.** Añade paginación por cursor de un identificador ordenable. Define orden, límite, expiración del cursor, respuesta vacía y comportamiento si se crea un recurso durante la navegación.

[Modelos de respuesta](https://fastapi.tiangolo.com/tutorial/response-model/) · [OpenAPI 3.1](https://spec.openapis.org/oas/v3.1.0.html)
