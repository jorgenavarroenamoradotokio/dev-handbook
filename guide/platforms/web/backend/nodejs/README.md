---
id: "nodejs"
title: "Node.js"
technology: "nodejs"
category: "platforms"
type: "series"
versions: ["16.x", "18.x", "20.x", "22.x", "24.x", "26.x", "27.x alpha"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Node.js

Node.js ejecuta JavaScript fuera del navegador. Se utiliza para servidores HTTP, consumidores de colas, herramientas de línea de comandos y automatización. La serie se aloja en `platforms/web/backend` por su foco en servicios backend y cubre también los usos del runtime que esos servicios comparten con otras aplicaciones.

Para empezar basta con una terminal y un editor. El primer módulo introduce procesos, argumentos y errores. Para los módulos avanzados conviene haber escrito funciones asíncronas y conocer las nociones de HTTP, sistema de archivos y contenedores indicadas en cada capítulo. Los ejemplos usan las APIs integradas de Node.js y omiten dependencias de npm.

Para construir APIs con routers y middleware sobre este runtime, consulta la [serie de Express.js](../expressjs/README.md).

## Arquitectura general

```mermaid
flowchart LR
    App["Aplicación JavaScript"] --> V8["V8: ejecución, heap y recolección"]
    App --> API["APIs de Node.js y bindings nativos"]
    API --> UV["libuv: event loop y pool"]
    UV --> OS["Sistema operativo: sockets y archivos"]
    API --> TLS["Bibliotecas nativas, incluido OpenSSL"]
```

La serie separa módulos por límites técnicos y operativos. La resolución de paquetes se revisa ante cambios del loader o del ecosistema npm. HTTP y streams requieren contratos de consumo y cancelación. Observabilidad, despliegue y migraciones se consultan durante incidentes o cambios de versión, con criterios distintos de los de una primera aplicación.

## Mapa de conocimiento e índice

Las doce filas son obligatorias para el alcance principal. La columna de evidencias indica qué comprobar. El registro al final distingue las comprobaciones realizadas de los ejercicios propuestos.

| Módulo | Niveles | Líneas Node.js | Dependencias | Criterio de aceptación | Evidencia |
| --- | --- | --- | --- | --- | --- |
| [01 · Fundamentos y CLI](Modulo-01-Fundamentos-y-CLI.md) | L0–L1 | 22/24/26 | — | Distinguir runtime, proceso y paquete. Ejecutar el CLI y observar salida y códigos de error. | Prueba CLI |
| [02 · Runtime y event loop](Modulo-02-Runtime-y-Event-Loop.md) | L1–L3 | 22/24/26 | 01 | Explicar cómo completan la E/S el sistema operativo y libuv. Identificar callbacks que dañan la latencia. | Diagrama y predicción de orden |
| [03 · Módulos y paquetes](Modulo-03-Modulos-y-Paquetes.md) | L1–L3 | 22/24/26 | 01 | Resolver ESM/CJS, publicar una API explícita y reproducir instalaciones mediante lockfile. | Configuración y revisión de resolución |
| [04 · E/S y streams](Modulo-04-I-O-y-Streams.md) | L1–L3 | 22/24/26 | 02 | Transferir bytes con backpressure, cancelación y propagación de errores. | Prueba de copia y limpieza |
| [05 · HTTP y servicios](Modulo-05-HTTP-y-Servicios.md) | L1–L3 | 22/24/26 | 03, 04 | Implementar un contrato HTTP y distinguir límites de tiempo del socket, parser y aplicación. | Pruebas HTTP en loopback |
| [06 · Concurrencia y recursos](Modulo-06-Concurrencia-y-Recursos.md) | L2–L4 | 22/24/26 | 02, 04 | Elegir entre concurrencia de E/S, workers y procesos. Diseñar admisión y límites. | Worker ejecutable y matriz de decisión |
| [07 · Testing e integración](Modulo-07-Testing-y-Integracion.md) | L1–L3 | 22/24/26 | 05 | Probar contratos y fallos sin puertos fijos ni servicios de terceros. | Suite node:test |
| [08 · Seguridad](Modulo-08-Seguridad.md) | L2–L4 | 22/24/26 | 03, 05 | Aplicar límites de confianza, aislamiento y controles de dependencias. | Modelo de amenazas y pruebas negativas propuestas |
| [09 · Observabilidad y rendimiento](Modulo-09-Observabilidad-y-Rendimiento.md) | L2–L4 | 22/24/26 | 02, 05, 06 | Distinguir bloqueo JS, saturación externa y presión de memoria mediante métricas. | Árbol de diagnóstico y sonda |
| [10 · Despliegue y operación](Modulo-10-Despliegue-y-Operacion.md) | L2–L4 | 22/24/26 | 05, 07–09 | Configurar despliegue y parada. Practicar recuperación y rollback. | Runbook y práctica propuesta |
| [11 · Arquitectura y resiliencia](Modulo-11-Arquitectura-y-Resiliencia.md) | L3–L4 | 22/24/26 | 05, 06, 08–10 | Tomar decisiones de escalado, entrega, persistencia y degradación con criterios medibles. | Caso de arquitectura con invariantes |
| [12 · Versiones y migraciones](Modulo-12-Versiones-y-Migraciones.md) | L2–L4 | 16–27 (por línea) | 03, 07, 10 | Identificar líneas soportadas, cambios de runtime y una ruta de migración reversible. | Calendario oficial y matriz de migración |

| Tema | Alcance | Nivel y versión | Dependencia y destino | Criterio y evidencia |
| --- | --- | --- | --- | --- |
| TypeScript nativo, SQLite, Node-API y ejecutables autocontenidos | Opcional | L2–L4, según API y parche | 03, 07, 12 | Reconocer requisitos, límites y qué verificar en la documentación versionada. Revisión documental. |
| Frameworks, SQL y administración de contenedores | Opcional | L2–L4, según integración | 05, 10, 11 | Entender el contrato de integración y seguir la guía de la tecnología para su implementación. Referencias cruzadas. |
| DOM, renderizado UI y APIs de extensiones de navegador | No aplicable | — | — | Corresponden al entorno navegador. |
| Implementación de un motor JavaScript o de la ABI del sistema operativo | No aplicable | — | 02 para sus efectos observables | Queda fuera del mantenimiento de aplicaciones Node.js. |

## Rutas de lectura

- **L0–L1**. Empieza por 01, 02 y 03. Usa 04 para entender datos binarios y 05 para levantar un servidor local.
- **L2**. Recorre 06–08. Usa el proyecto HTTP como base y completa la suite de integración.
- **L3**. Profundiza en 02, 06 y 08–10. Correlaciona perfiles, métricas y fallos controlados.
- **L4**. Usa 10–12 junto con los capítulos de recursos y seguridad para justificar decisiones de despliegue y migración.

## Consulta rápida

| Necesidad | Comando o API |
| --- | --- |
| Identificar el binario y sus componentes | `node -p "process.execPath"`, `node -p "process.versions"` |
| Comprobar la sintaxis de un script | `node --check app.mjs` |
| Instalar desde el lockfile | `npm ci` |
| Ejecutar las pruebas de la serie | `node --test examples/nodejs.test.mjs` desde esta carpeta |
| Canalizar datos con propagación de errores | `pipeline()` de `node:stream/promises` |
| Medir espera del event loop | `monitorEventLoopDelay()` de `node:perf_hooks` |
| Revisar soporte y posibles regresiones | [Versiones y migraciones](Modulo-12-Versiones-y-Migraciones.md) |

## Versiones y conexiones

La base práctica son las líneas LTS 22.x, 24.x y 26.x. El módulo 12 cubre el salto desde 16.x, 18.x y 20.x, el estado de las líneas impares retiradas y las fechas previstas de 27.x alfa. Lee la referencia del parche objetivo antes de adoptar APIs recientes.

Guías relacionadas: [GraphQL](../graphql/README.md) para contratos de API, [Docker](../../../../infrastructure/containers/docker/README.md) para empaquetado y [Redis](../../../../data/database/redis/README.md) para estado compartido.

## Fuentes y evidencia

- [Calendario del grupo de trabajo Release](https://github.com/nodejs/Release#release-schedule)
- [Referencia 22.x](https://nodejs.org/docs/latest-v22.x/api/) · [Referencia 24.x](https://nodejs.org/docs/latest-v24.x/api/) · [Referencia 26.x](https://nodejs.org/docs/latest-v26.x/api/)
- [Node.js Learn](https://nodejs.org/learn) · [Diseño de libuv](https://docs.libuv.org/en/v1.x/design.html)

## Registro de validación

Comprobaciones del 7 de diciembre de 2026.

- Las cinco pruebas pasaron en Windows con Node.js 22.23.5, 24.21.0 y 26.14.0. Cubren bytes y colisión de destino, fallo de origen, cancelación, contrato HTTP en loopback y límites de entrada del worker.
- En 24.21.0, `node --check` pasó para los siete archivos de ejemplo. También se ejecutaron el saludo y su ruta de error (código 2), el worker como CLI y la sonda de latencia. El HTTP de ejemplo se probó a través de su fábrica de servidor en un puerto asignado por el sistema.
- Mermaid analizó los cuatro diagramas. Los 49 enlaces externos únicos devolvieron HTTP 200 al seguir redirecciones. El generador del repositorio comprobó metadatos, numeración, destinos relativos y regiones dinámicas en PowerShell y desde el wrapper Bash.
- Quedan pendientes las pruebas de producción propuestas (carga, incidentes, rollback y aislamiento), la ejecución en Linux/macOS y una revisión técnica independiente. Las ramas legacy y alfa se trataron por documentación. La comprobación de sintaxis de Mermaid no incluye inspección de la presentación en GitHub.
