---
id: "expressjs-09"
title: "Despliegue y resiliencia"
technology: "expressjs"
category: "platforms"
type: "module"
module: 9
versions: ["4.x", "5.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Despliegue y resiliencia

Nivel L3–L4 · [Índice y mapa](README.md) · [Anterior](Modulo-08-Rendimiento-y-Observabilidad.md) · [Siguiente](Modulo-10-Versiones-y-Migraciones.md)

## Configuración por entorno

| Ajuste | Desarrollo y pruebas | Producción y verificación |
| --- | --- | --- |
| Bind | Loopback y puerto efímero en pruebas. | Escucha en la interfaz prevista por el orquestador y controla el acceso directo a la instancia. |
| `NODE_ENV` | `test` en la suite y diagnóstico controlado localmente. | `production` antes de construir la aplicación. Comprueba que los errores públicos omiten el stack. |
| `trust proxy` | `false` salvo pruebas de integración de la topología. | Ajuste según red de proxies. Comprueba cada camino de entrada y conserva la configuración anterior para rollback. |
| Timeouts Node | Configura el servidor que contiene Express. | Alinea recepción de cabeceras y petición, keep-alive e inactividad con el proxy. Un deadline del caso de uso se aplica y se cancela por separado. |
| Dependencias | Stores y credenciales aislados. | Valida configuración al inicio e inyecta clientes compartidos. Usa imágenes y lockfiles reproducibles. |

`server.requestTimeout` en Node mide recepción de la petición completa; `headersTimeout` acota la recepción de cabeceras. Un deadline de negocio limita el procesamiento y la espera en dependencias. Define los valores con tamaños, latencia y número de conexiones observados. Para una petición, reserva margen en cada siguiente salto para devolver un error antes de que el proxy cierre la conexión. Consulta la referencia del runtime para defaults y cambios entre versiones.

## Despliegue, drenaje y recuperación

1. Empaqueta el código y ejecuta el proceso con permisos mínimos. Expón liveness para detectar un proceso inutilizable y readiness para decidir si debe recibir tráfico. Si una dependencia está caída, evita reinicios en cascada causados por un liveness que la consulta.
2. En la terminación controlada, pon la aplicación fuera de readiness y aplica la coordinación de retirada de endpoints que use tu plataforma.
3. Deja de aceptar conexiones nuevas con `server.close()`, permite terminar peticiones activas y, a continuación, cierra pools, trabajos y exportadores. Define un límite de drenaje menor que el tiempo de gracia de la plataforma.
4. Si el límite vence, registra los recursos en vuelo y fuerza el cierre según la política del servicio. Gestiona conexiones actualizadas, como WebSocket, por separado. Prueba que una petición en curso termina, que se retira la instancia y que el proceso sale dentro del límite.

Con réplicas, compón un presupuesto de conexiones como réplicas por tamaño máximo del pool y asigna margen para despliegues con solapamiento. Externaliza sesiones y estado compartido. Pon límites de concurrencia y de cola antes de saturar dependencias. Un 503 puede indicar indisponibilidad transitoria; usa `Retry-After` cuando puedas dar una estimación útil. Coordina reintentos con backoff y jitter, idempotencia y límites de intentos.

Para diagnosticar 503 durante un despliegue, compara momentos de SIGTERM, fallo de readiness, retirada del backend y cierre de sockets. Si persiste tráfico en la ventana, ajusta la coordinación con el balanceador y repite en preproducción. Para rollback, conserva artefacto y configuración previos y verifica primero que el esquema y los datos admiten ambas versiones.

[Health checks y apagado de Express](https://expressjs.com/en/advanced/healthcheck-graceful-shutdown/) · [Servidor HTTP Node.js](https://nodejs.org/docs/latest-v24.x/api/http.html) · [Operación Node.js](../nodejs/Modulo-10-Despliegue-y-Operacion.md).
