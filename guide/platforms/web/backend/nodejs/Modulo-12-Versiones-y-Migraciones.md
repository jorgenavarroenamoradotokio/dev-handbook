---
id: "nodejs-12"
title: "Node.js · Versiones y migraciones"
technology: "nodejs"
category: "platforms"
type: "module"
module: 12
versions: ["16.x","18.x","20.x","22.x","24.x","26.x","27.x alpha"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Versiones y migraciones

[Índice de Node.js](README.md) · [Anterior](Modulo-11-Arquitectura-y-Resiliencia.md)

## Soporte por línea

Calendario consultado el 7 de diciembre de 2026. Las fechas de fin de vida son las del grupo de trabajo Release y pueden cambiar. La fecha del último binario y el fin de mantenimiento son datos distintos.

| Línea | Situación | Fin de vida del calendario | Uso en la serie |
| --- | --- | --- | --- |
| 27.x | Alpha, fase Current prevista para abril de 2027 | 2030-04-30, previsto | Seguimiento del calendario anual. |
| 26.x Lithium | Active LTS | 2029-04-30 | Destino de evaluación para nuevos despliegues. |
| 24.x Krypton | Maintenance LTS | 2028-04-30 | Base de ejecución local de los ejemplos. |
| 22.x Jod | Maintenance LTS | 2027-04-30 | Línea soportada para contrastar compatibilidad de aplicaciones existentes. |
| 20.x Iron | EOL | 2026-04-30 | Migración reciente, cambios del event loop y adopción de APIs modernas. |
| 18.x Hydrogen | EOL | 2025-04-30 | Migración de fetch, OpenSSL 3 y herramientas. |
| 16.x Gallium | EOL | 2023-09-11 | Código CJS, dependencias antiguas y transición a OpenSSL 3. |
| 14.x y anteriores, 17/19/21/23/25 | EOL | Según línea | Referencia histórica. Planifica migración a una LTS soportada. |

Desde 27.x el calendario oficial pasa a un ciclo anual con fase alfa. Verifica promoción y parche disponible al desplegar.

## Compatibilidad funcional y de binarios

| Área | Qué cambia | Prueba de migración |
| --- | --- | --- |
| ESM y CJS | `require(esm)` cambia de flags y advertencias en revisiones de 20 y 22. Conserva `import()` para grafos ESM asíncronos. | Ejecuta todos los entrypoints y pruebas de publicación en el parche mínimo admitido. |
| TypeScript | Type stripping se estabiliza en 24.12 y 25.2. En 26 se retira `--experimental-transform-types`. La compatibilidad de 22 depende de la revisión. | Separa type checking del arranque. Verifica sintaxis, imports `type`, extensiones y artefacto compilado. |
| Seguridad y TLS | Node.js 18 usa OpenSSL 3. Saltos de major o parche pueden cambiar políticas de algoritmos o cadena de confianza. | Reproduce handshake con certificados y proxies representativos. Actualiza algoritmos o certificados incompatibles. |
| Deprecaciones | Usa `Buffer.from()` y `Buffer.alloc()` en lugar del constructor ambiguo. Migra imports de `node:punycode` al paquete o API que corresponda. | Ejecuta pruebas con `--trace-deprecation` y revisa el catálogo de la línea objetivo. |
| Addons | Node-API garantiza estabilidad ABI para APIs cubiertas, dentro de la versión Node-API admitida. Enlaces directos a V8 u otras bibliotecas tienen sus propios contratos. | Instala o recompila para sistema, arquitectura y libc de destino. Ejecuta integración en el artefacto. |
| SQLite integrado y ejecutable autocontenido | Comprueba estabilidad de `node:sqlite` y proceso de empaquetado SEA en el parche. Evalúa el impacto de APIs síncronas sobre el loop. | Prueba bloqueo, concurrencia y copia de seguridad. Firma y prueba el binario de cada destino si distribuyes SEA. |

## Runbook de actualización

1. Inventaría Node.js, npm, V8, libuv y OpenSSL con `process.versions` y `npm --version`. Registra imagen base, flags, dependencias nativas, plug-ins de build y formato de módulos.
2. Contrasta changelogs de cada major atravesada. Prueba primero lo que el proyecto publica, incluido arranque de scripts, dependencias y CJS/ESM. Usa una instalación limpia, con lockfile y binarios reconstruidos para la nueva plataforma.
3. Crea una matriz del último parche vigente de origen y destino, más la versión mínima contractual. Repite pruebas de HTTP, shutdown, TLS, ruteo, perfiles y límites. Prueba restauración de la imagen previa frente al estado real de datos.
4. Despliega un canario con criterios acordados de tasa de error, latencia, memoria y reinicios. Reduce tráfico o revierte cuando se incumplan. Una versión EOL restaurada como contingencia necesita ventana y plan de salida explícitos.

- [Calendario de Release](https://github.com/nodejs/Release#release-schedule) · [Cambio de calendario](https://nodejs.org/en/blog/announcements/evolving-the-nodejs-release-schedule)
- [Changelogs de Node.js](https://github.com/nodejs/node/blob/main/CHANGELOG.md)
- [CJS en 22.x](https://nodejs.org/docs/latest-v22.x/api/modules.html) · [TypeScript en 26.x](https://nodejs.org/docs/latest-v26.x/api/typescript.html)
- [Deprecaciones en 26.x](https://nodejs.org/docs/latest-v26.x/api/deprecations.html)
- [Node-API](https://nodejs.org/api/n-api.html) · [SQLite](https://nodejs.org/api/sqlite.html) · [SEA](https://nodejs.org/api/single-executable-applications.html)
