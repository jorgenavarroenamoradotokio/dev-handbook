---
id: "expressjs-05"
title: "Integraciones y arquitectura"
technology: "expressjs"
category: "platforms"
type: "module"
module: 5
versions: ["4.x", "5.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Integraciones y arquitectura

Nivel L2–L4 · [Índice y mapa](README.md) · [Anterior](Modulo-04-Internals-y-Errores.md) · [Siguiente](Modulo-06-Seguridad.md)

## Express como adaptador HTTP

Construye la aplicación con una fábrica `createApp(dependencies)`. El punto de entrada carga y valida configuración, abre las dependencias, monta la aplicación y abre el socket. Un router convierte datos HTTP en una entrada de caso de uso y traduce el resultado a un contrato. El dominio puede ejecutar sus reglas desde otra interfaz, como un consumidor de mensajes. El repositorio separa esas reglas del protocolo SQL u otra persistencia.

```mermaid
flowchart LR
    Client["Cliente HTTP"] --> Router["Router y validación"]
    Router --> UseCase["Caso de uso"]
    UseCase --> Port["Puerto de repositorio"]
    Port --> Database["Adaptador y base de datos"]
```

| Integración | Diseño | Coste o límite |
| --- | --- | --- |
| SQL | Inyecta un pool por proceso. Adquiere sólo en torno a la transacción y libera en `finally`. | El total de conexiones crece con las réplicas. Un pool saturado aumenta la cola y la latencia. |
| Servicio remoto | Usa un cliente compartido con deadline y propagación de cancelación cuando sea compatible. | Cada salto consume presupuesto. Reintenta fallos transitorios sólo para operaciones seguras o con idempotencia. |
| Cola | Persiste la intención y publica mediante outbox si la escritura y la publicación deben coordinarse. | Diseña el consumidor para entregas repetidas y monitoriza el retraso. Un 202 exige un mecanismo para consultar el resultado. |
| SSR | Elige motor y configura plantillas, escaping, caché y carga de datos. | Comparte política con el proxy para evitar almacenar vistas personalizadas. |
| TypeScript | Tipos de Express para el adaptador y esquemas ejecutables para entradas externas. | El compilador sólo comprueba código y tipos declarados. Prueba compatibilidad entre los tipos del middleware y la línea de Express. |

## Opciones de arquitectura

| Opción | Elegir cuando | Contrapartida |
| --- | --- | --- |
| Express | Se necesita una capa HTTP flexible con middleware y convenciones bajo control del equipo. | El equipo mantiene esquemas, composición y observabilidad. |
| Node.js HTTP | El servicio es reducido o requiere control directo sobre el protocolo y el coste de sus dependencias. | Requiere implementar el despacho y otras utilidades. |
| Fastify | Se desea incorporar validación y serialización por esquemas al despacho del framework. | La adopción cambia el modelo de middleware y plugins. |
| NestJS | Se valora una organización de módulos, providers e inyección de dependencias definida por el framework. | Aumentan las convenciones y capas que el equipo debe comprender. |

Decide con un caso de negocio representativo. Compara tiempo para añadir una ruta conforme al contrato, soporte de integraciones, diagnósticos durante fallos y capacidad bajo el presupuesto de recursos. Puedes combinar dominios en un monolito modular y extraer uno cuando sus necesidades de despliegue o aislamiento sean medibles.

Proyecto. Extiende la API de inventario del laboratorio con un repositorio SQL, un índice único para una clave comercial y un esquema migrable. Prueba que dos escrituras concurrentes con la misma clave producen un único registro, y que un fallo de persistencia conserva el contrato de error HTTP.

[Base de datos en Express](https://expressjs.com/en/guide/database-integration/) · [Fastify y esquemas](https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/) · [Módulos NestJS](https://docs.nestjs.com/modules).
