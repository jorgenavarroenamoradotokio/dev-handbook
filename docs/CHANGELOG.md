# Changelog — dev-handbook

Todas las guías y cambios relevantes de este repositorio se documentan aquí.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es/1.0.0/).
Las versiones siguen [Semantic Versioning](https://semver.org/lang/es/): `MAJOR.MINOR.PATCH`

> **Convención de versiones para este repo:**
> - `MAJOR`: reestructuración completa del repositorio
> - `MINOR`: nueva guía añadida
> - `PATCH`: correcciones, mejoras o actualizaciones de una guía existente

---

## [Unreleased]

- Añadida la [serie de Apache Kafka](../guide/data/kafka/README.md), con doce módulos L0–L4, laboratorios y una guía de migración de ZooKeeper a KRaft.
- Añadida la [serie de Spring](../guide/platforms/web/backend/spring/README.md), con doce módulos L0–L4, un laboratorio HTTP con Spring Boot 4.2 y una matriz de migración desde Boot 2.7 y 3.x.
- Añadida la [serie de FastAPI](../guide/platforms/web/backend/fastapi/README.md), con diez módulos L0–L4, un laboratorio de reservas y una matriz de migración desde Pydantic v1.
- Añadida la [serie de Python](../guide/languages/python/README.md), con diez módulos L0–L4 y una matriz de compatibilidad y migración.
- Añadida la [serie de Express.js](../guide/platforms/web/backend/expressjs/README.md), con diez módulos L0–L4, un laboratorio HTTP y una guía de migración de Express 3 y 4 a 5.
- Incorporada la [serie de Java](../guide/languages/java/README.md) con siete módulos, ejemplos y una matriz de compatibilidad y migración.
- Añadida la [serie de Node.js](../guide/platforms/web/backend/nodejs/README.md), con mapa L0–L4, doce módulos, ejemplos ejecutables y una matriz de migración.
- Migradas las rutas de Redis, Security+ y testing unitario. Maven, Docker y Git pasan a series con índice.
- Incorporados metadatos por documento y un generador compartido para las tres regiones del README.

> Guías planificadas o en progreso.

### En progreso 🟡

- Sin plantillas en progreso

### Planificadas 🔜

- Sin planificaciones pendientes

---

## [1.0.1] — 2026-08

### Refactor
  - Reorganizamos la estructura del proyecto para crear un directorio raiz para almacenar todas las guias y tener mejor organiazcion
  - Actualizamos el contenido de `CONTRIBUTING.md` y `README.md`
  - Actualizamos el documento de versiones

### Fix
  - Actualizamos los script para actualizar el documento README.md

### Added
- `infreastructure/build-tools/Maven.md` — Guía definitiva de Maven
- `platforms/mobile/JetpackCompose.md` — Guía definitiva de JetpackCompose
- `platforms/web/backend/` — 8 módulos
- `languagues/kotlin/` — 8 módulos
- `data/database/cache/redis/` - 10 módulos

---

## [0.4.0] — 2026-06

### Added
- `infrastructure/containers/Docker.md` — Guía definitiva de Docker
- `testing/unitario/JUnit.md` — Guía definitiva de jUnit
- `testing/unitario/Mockito.md` — Guía definitiva de Mockito

---

## [0.3.1] — 2026-06

### Fixed
- Normalización de índices (TOC) en todas las guías existentes:
  - `infrastructure/os/linux/` — 5 módulos
- Normalización de índices (TOC) en todas las guías existentes:
  - `infrastructure/server/tomcat/` — 10 módulos
- Normalización de índices (TOC) en todas las guías existentes:
  - `version-control/` — 1 guia

---

## [0.3.0] — 2026-06

### Added
- `infrastructure/os/linux/` — Guía modular de Linux en progreso (5 módulos):
  - `Modulo-01-Fundamentos-Arquitectura.md` — Arquitectura del kernel, syscalls y sistema de ficheros
  - `Modulo-02-CLI-Procesamiento-Texto.md` — Shell, pipes, redirecciones y herramientas de texto
  - `Modulo-03-Administracion-Sistema.md` — Procesos, servicios systemd y gestión de usuarios
  - `Modulo-04-Almacenamiento-Red.md` — Discos, LVM, sistemas de ficheros y networking
  - `Modulo-05-Automatizacion-Operaciones.md` — Scripting bash, cron y automatización de operaciones
- `certifications/compTIA/` — Guía modular de CompTIA Security+ (16 módulos):
  - `Modulo-01-Fundamentos-Arquitectura.md` — Arquitectura del kernel, syscalls y sistema de ficheros
  - `Modulo-02-CLI-Procesamiento-Texto.md` — Shell, pipes, redirecciones y herramientas de texto
  - `Modulo-03-Administracion-Sistema.md` — Procesos, servicios systemd y gestión de usuarios
  - `Modulo-04-Almacenamiento-Red.md` — Discos, LVM, sistemas de ficheros y networking
  - `Modulo-05-Automatizacion-Operaciones.md` — Scripting bash, cron y automatización de operaciones

---

## [0.2.0] — 2026-06

### Added
- `infrastructure/server/tomcat/` — Guía completa de Apache Tomcat dividida en 10 módulos:
  - `Modulo-01-Arquitectura.md` — Arquitectura interna, componentes y modelo de procesamiento
  - `Modulo-02-Instalacion.md` — Instalación y configuración inicial de producción
  - `Modulo-03-ServerXml.md` — Configuración detallada de `server.xml`
  - `Modulo-04-Conectores.md` — Conectores HTTP/1.1, HTTP/2 y AJP
  - `Modulo-05-Web.md` — Despliegue y gestión de aplicaciones web
  - `Modulo-06-Seguridad.md` — Hardening, TLS/SSL, autenticación y autorización
  - `Modulo-07-Pool.md` — Connection pooling y gestión de recursos JDBC
  - `Modulo-08-Sesiones-Clustering.md` — Gestión de sesiones y clustering
  - `Modulo-09-Rendimiento-Monitorizacion.md` — Tuning de JVM, GC y monitorización con JMX
  - `Modulo-10-Migraciones.md` — Migraciones entre versiones y estrategias de actualización

---

## [0.1.0] — 2026-05

### Added
- Estructura inicial del repositorio
  - `README.md` con índice de guías y estado del repositorio
  - `docs/CONTRIBUTING.md` con convenciones y proceso de contribución
  - `docs/CHANGELOG.md` (este fichero)
  - `script/` actualizar de manera automatica el documento README.md
- `version-control/Git.md` — Guía definitiva de Git y Version Control
