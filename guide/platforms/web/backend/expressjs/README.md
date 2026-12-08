---
id: "expressjs"
title: "Express.js"
technology: "expressjs"
category: "platforms"
type: "series"
versions: ["3.x", "4.x", "5.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Express.js

Express es un framework HTTP para Node.js. Organiza un servidor en rutas y middleware y añade utilidades para leer peticiones y construir respuestas. Encaja en APIs JSON, aplicaciones HTML renderizadas en servidor, webhooks y adaptadores HTTP delante de servicios de dominio. El runtime, el servidor HTTP y el ciclo de vida del proceso pertenecen a Node.js.

Para empezar se necesita JavaScript básico, una terminal y una instalación LTS mantenida de Node.js con npm. Consulta [módulos y paquetes](../nodejs/Modulo-03-Modulos-y-Paquetes.md) para ESM, CommonJS y el lockfile, y [HTTP en Node.js](../nodejs/Modulo-05-HTTP-y-Servicios.md) para sockets, cabeceras y streams.

## Arquitectura general

```mermaid
sequenceDiagram
    participant C as Cliente
    participant N as Servidor HTTP Node.js
    participant E as Aplicación Express
    participant R as Router y middleware
    participant D as Dependencia o dominio
    C->>N: Petición HTTP
    N->>E: IncomingMessage y ServerResponse
    E->>R: Despacha la petición
    R->>D: Ejecuta el caso de uso
    D-->>R: Resultado o error
    R-->>N: Escribe estado, cabeceras y cuerpo
    N-->>C: Respuesta HTTP
```

La serie vive en `platforms/web/backend/expressjs`. Routing, política de entrada, integración con dependencias y operación cambian por motivos distintos. Separarlos permite consultar cada contrato durante un incidente o una migración y mantiene un único ejemplo HTTP compartido.

## Mapa de conocimiento e itinerario

Las diez áreas de la tabla son obligatorias. La evidencia indica el tipo de comprobación esperado. Consulta el registro de validación para saber qué se ha ejecutado.

| Módulo | Nivel | Express | Prerrequisito modular | Criterio de aceptación | Evidencia |
| --- | --- | --- | --- | --- | --- |
| [01 · Fundamentos y primer servicio](Modulo-01-Fundamentos-y-Primer-Servicio.md) | L0–L1 | 4 / 5 | — | Distinguir Node, Express y HTTP y verificar la primera respuesta | Prueba HTTP y recorrido guiado |
| [02 · Routing y middleware](Modulo-02-Routing-y-Middleware.md) | L1–L2 | 4 / 5 | 01 | Predecir matching, orden, montaje y fallback | Pruebas de rutas y diagrama |
| [03 · API HTTP y validación](Modulo-03-API-HTTP-y-Validacion.md) | L1–L2 | 4 / 5 | 02 | Definir entradas, salidas, estados y límites verificables | Pruebas de contrato |
| [04 · Arquitectura interna y errores](Modulo-04-Internals-y-Errores.md) | L2–L3 | 4 / 5 | 02–03 | Seguir el despacho y propagar fallos antes y después de enviar cabeceras | Código oficial y pruebas de error |
| [05 · Integraciones y arquitectura](Modulo-05-Integraciones-y-Arquitectura.md) | L2–L4 | 4 / 5 | 03–04 | Separar adaptador HTTP, dominio, persistencia y dependencias | Laboratorio y matriz de decisión |
| [06 · Seguridad y fronteras de confianza](Modulo-06-Seguridad.md) | L2–L4 | 4 / 5 | 02–05 | Definir políticas de entrada, identidad, sesión y proxy | Revisión de controles y pruebas de entrada |
| [07 · Testing y contratos](Modulo-07-Testing-y-Contratos.md) | L1–L3 | 4 / 5 | 01–06 | Probar entregas HTTP y fallos con aislamiento | Suite Node y matriz 4/5 |
| [08 · Rendimiento y observabilidad](Modulo-08-Rendimiento-y-Observabilidad.md) | L3–L4 | 4 / 5 | 04–07 | Relacionar latencia, saturación, memoria y dependencias | Plan de benchmark y runbook |
| [09 · Despliegue y resiliencia](Modulo-09-Despliegue-y-Resiliencia.md) | L3–L4 | 4 / 5 | 05–08 | Operar réplicas, budgets y drenaje con criterios de rollback | Pruebas de salud y simulación operativa |
| [10 · Versiones, migraciones y consulta rápida](Modulo-10-Versiones-y-Migraciones.md) | L1–L4 | 3 / 4 / 5 | 02–09 | Migrar de 3 a 4 y de 4 a 5 con contratos y rollback | Guías oficiales y pruebas diferenciales |

| Clasificación | Área | Nivel | Alcance y criterio |
| --- | --- | --- | --- |
| Opcional | SSR, sesiones, webhooks, TypeScript y streaming | L2–L3 | 03, 05 y 06. Identificar dónde se integra cada capacidad y su presupuesto de recursos. |
| No aplicable al framework | ORM, broker, motor de plantillas, implementación WebSocket y administración de TLS | L2–L4 | Son componentes externos o del runtime. Se cubren sus límites e interfaces de integración cuando afectan al servicio. |

- L0–L1. Sigue 01–03 y después usa el módulo 10 como referencia de comandos.
- L2. Completa 04–07 y ejecuta el laboratorio de API.
- L3–L4. Aplica 08–10 a un servicio con objetivos de latencia, capacidad y despliegue. Usa 05 para revisar el límite del adaptador HTTP.

## Versiones y compatibilidad

| Línea | Papel en la guía | Node.js |
| --- | --- | --- |
| 5.x | Referencia para código nuevo. Release consultada 5.3.0. | Mínimo oficial 18. El laboratorio requiere una LTS moderna y usa Node.js 24 como referencia. |
| 4.x | Línea mantenida para aplicaciones existentes. Release consultada 4.22.2. | El mínimo histórico de la rama es 0.10.0. Para una aplicación actual verifica `engines` del parche y sus dependencias y utiliza Node.js con soporte. |
| 3.x | Referencia de mantenimiento y migración. Fin de soporte en julio de 2015. | Solo inventario y ruta de actualización. |
| 2.x y anteriores | Antecedentes fuera del laboratorio por fin de soporte. | Consulta la tabla histórica oficial. |

Express publica soporte por línea mayor y admite la revisión más reciente de cada línea soportada. El calendario LTS de Node.js es independiente. Fuentes consultadas el 8 de diciembre de 2026. [Soporte Express](https://expressjs.com/en/support/) · [Releases Express](https://github.com/expressjs/express/releases) · [Líneas Node.js](https://nodejs.org/en/about/previous-releases).

## Laboratorio y referencias

- [Instalación y primera petición](Modulo-01-Fundamentos-y-Primer-Servicio.md).
- [Suite, resultados y alcance de validación](Modulo-07-Testing-y-Contratos.md).
- [Referencia oficial Express 5](https://expressjs.com/en/5x/api/application/) y [referencia Express 4](https://expressjs.com/en/4x/api/application/).
- [Serie de Node.js](../nodejs/README.md).
