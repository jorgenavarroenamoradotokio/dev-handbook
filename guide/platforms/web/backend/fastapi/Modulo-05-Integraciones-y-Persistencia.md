---
id: "fastapi-05"
title: "Integraciones, persistencia y trabajos"
technology: "fastapi"
category: "platforms"
type: "module"
module: 5
levels: ["L2","L3","L4"]
versions: ["0.165.2"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Integraciones, persistencia y trabajos

[Índice de FastAPI](README.md) · [Anterior](Modulo-04-Arquitectura-ASGI-y-Concurrencia.md) · [Siguiente](Modulo-06-Seguridad.md)


## Transacción por caso de uso

Una reserva requiere validar el intervalo, comprobar disponibilidad, persistir y producir una confirmación. Pon las invariantes en el dominio y haz cumplir la unicidad o exclusión concurrente en el almacén, mediante restricciones, bloqueo o aislamiento adecuado al modelo. Dos workers pueden observar disponibilidad al mismo tiempo. Una comprobación previa seguida de un INSERT sin protección de base de datos permite dobles reservas.

| Frontera | Qué contiene | Fallo que debe poder probarse |
| --- | --- | --- |
| Router | Contrato y traducción de errores | DTO inválido y error de dominio |
| Servicio | Invariantes y orden de la transacción | Conflicto simultáneo y rollback |
| Repositorio | Acceso al store, consulta y mapeo | Fallo de integridad, timeout y reconexión |
| Worker de eventos | Reintento, deduplicación y entrega | Reinicio después de publicar y antes de confirmar |

Crea un pool por proceso y una sesión por unidad de trabajo. Evita compartir la misma sesión mutable entre corrutinas concurrentes. Materializa los datos necesarios y evita disparar carga perezosa durante serialización. Ante una restricción de negocio conocida, revierte la transacción y traduce a 409. Registra el detalle técnico en logs restringidos. Para consultas frecuentes, mide el plan de ejecución y el número de consultas por petición antes de cachear.

**Diseño conceptual de escritura idempotente.** Persiste, en una misma transacción, la reserva, una clave de idempotencia acotada por identidad y operación, el resultado y un registro outbox. Protege la clave con un índice único. Ante un reintento con el mismo payload, recupera el resultado. Si cambia el payload, devuelve un conflicto. Un publicador entrega el evento con su identificador y el consumidor deduplica ese identificador. Un fallo después del commit y antes del 201 requiere conservar la recuperación por clave. Un fallo después de publicar y antes del acuse requiere tolerar duplicados.

## HTTP saliente y procesamiento diferido

Reutiliza el cliente HTTP por worker para aprovechar conexiones. Define límites de conexión, timeout para conectar, leer, escribir y obtener un slot del pool. Propaga un deadline total al servicio. Traduce dependencias indisponibles a errores coherentes y prueba la degradación. Si una operación depende de URLs, usa destinos configurados o allowlists y controles de egreso.

`BackgroundTasks` se ejecuta en el proceso tras enviar la respuesta y sirve para trabajo breve cuyo fallo pueda tolerarse. Para entrega durable, devuelve 202 después de registrar el trabajo, expón su estado y usa un broker o almacén transaccional. Define reintentos, cancelación, expiración y tratamiento de mensajes que agotan intentos.

**Laboratorio de extensión.** Sustituye el almacén del [ejemplo](examples/app.py) por PostgreSQL. Escribe una prueba que ejecute dos intentos concurrentes para el mismo intervalo, otra que provoque rollback y otra que repita una petición tras perder la respuesta. Aceptación propuesta: una sola reserva persistida y una confirmación recuperable con la misma clave. El repositorio en memoria sirve para aprender el contrato.

[Background Tasks](https://fastapi.tiangolo.com/tutorial/background-tasks/) · [Redis en Dev Handbook](../../../../data/)database/redis/README.md)
