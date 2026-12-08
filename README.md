# dev-handbook

> Referencia técnica personal de ingeniería de software. Guías de producción sobre lenguajes, frameworks, bases de datos, infraestructura, testing y certificaciones — con arquitectura interna, ejemplos reales y antipatrones.

---

<!-- BADGES:START -->
![Tecnologias](https://img.shields.io/badge/Tecnologias-20-blue)
![Guias unicas](https://img.shields.io/badge/Guias_unicas-3-blue)
![Modulos](https://img.shields.io/badge/Modulos-154-blue)
![Categorias](https://img.shields.io/badge/Categorias-7-blue)
<!-- BADGES:END -->

---

## ¿Qué es este repositorio?

Mi **sistema personal de gestión del conocimiento técnico**. No es un blog ni un curso — es la referencia que consulto cuando necesito recordar cómo funciona algo, cuál es el comando exacto, o cuál es la práctica correcta en producción.

- Arquitectura interna y modelo mental
- Instalación y configuración de producción
- Ejemplos de código reales, comentados línea por línea
- Buenas prácticas, seguridad y rendimiento
- Antipatrones comunes y cómo evitarlos
- Recursos y documentación oficial

---

## 📐 Convención de Modularización

Regla fija para decidir si un tema es **una guía única** o **una serie de módulos**:

| Criterio | Formato | Ejemplo |
|:---------|:--------|:--------|
| Tema acotado, una sola superficie de API o herramienta puntual | `<tecnologia>.md` único | `JUnit.md` |
| Tema extenso con subsistemas independientes (arquitectura, instalación, seguridad, rendimiento son bloques separados) | Serie `Modulo-XX-Nombre.md` dentro de `/<tecnologia>/` | `tomcat/Modulo-01-Arquitectura.md` |

**Antes de crear una guía nueva, decide explícitamente cuál de las dos aplica.** Si dudas a mitad de la redacción, es señal de que el tema es más grande de lo que pensabas — divide en módulos en lugar de seguir alargando un único archivo.

---

## 🏗️ Estructura del Repositorio

<!-- TREE:START -->
```text
guide/
  certifications/comptia/security-plus/Modulo-01-Fundamentales-Seguridad.md
  certifications/comptia/security-plus/Modulo-02-Tipos-Amenazas.md
  certifications/comptia/security-plus/Modulo-03-Criptografia.md
  certifications/comptia/security-plus/Modulo-04-Gestion-Identidades-Accesos.md
  certifications/comptia/security-plus/Modulo-05-Arquitectura-Red-Empresarial.md
  certifications/comptia/security-plus/Modulo-06-Arquitectura-Nube.md
  certifications/comptia/security-plus/Modulo-07-Gestion-Activos-Estrategias-Redundancia.md
  certifications/comptia/security-plus/Modulo-08-Gestion-Vulnerabilidades.md
  certifications/comptia/security-plus/Modulo-09-Evaluacion-Seguridad-Red.md
  certifications/comptia/security-plus/Modulo-10-Seguridad-Puntos-Conexion.md
  certifications/comptia/security-plus/Modulo-11-Seguridad-Aplicaciones.md
  certifications/comptia/security-plus/Modulo-12-Incidentes-Monitoreo.md
  certifications/comptia/security-plus/Modulo-13-Indicadores-Actividad-Maliciosa.md
  certifications/comptia/security-plus/Modulo-14-Gobernanza.md
  certifications/comptia/security-plus/Modulo-15-Gestion-Riesgos.md
  certifications/comptia/security-plus/Modulo-16-Proteccion-Datos.md
  certifications/comptia/security-plus/README.md
  data/database/redis/Modulo-01-Instalacion.md
  data/database/redis/Modulo-02-Arquitectura.md
  data/database/redis/Modulo-03-Datos-Tipo.md
  data/database/redis/Modulo-04-Persistencia.md
  data/database/redis/Modulo-05-Seguridad-ACL-TLS.md
  data/database/redis/Modulo-06-Patrones-Arquitectura.md
  data/database/redis/Modulo-07-Alta-Disponibilidad-Escalabilidad.md
  data/database/redis/Modulo-08-Optimizacion-Rendimiento.md
  data/database/redis/Modulo-09-Observabilidad-Troubleshooting.md
  data/database/redis/Modulo-10-Testing-Validacion.md
  data/database/redis/README.md
  data/kafka/Modulo-01-Fundamentos-y-Laboratorio.md
  data/kafka/Modulo-02-Log-Replicacion-y-KRaft.md
  data/kafka/Modulo-03-Productores-y-Contratos.md
  data/kafka/Modulo-04-Consumidores-y-Grupos.md
  data/kafka/Modulo-05-Garantias-y-Transacciones.md
  data/kafka/Modulo-06-Kafka-Connect-y-CDC.md
  data/kafka/Modulo-07-Kafka-Streams.md
  data/kafka/Modulo-08-Seguridad-y-Gobernanza.md
  data/kafka/Modulo-09-Operacion-y-Troubleshooting.md
  data/kafka/Modulo-10-Rendimiento-y-Resiliencia.md
  data/kafka/Modulo-11-Testing-y-Proyecto.md
  data/kafka/Modulo-12-Versiones-y-Migraciones.md
  data/kafka/README.md
  infrastructure/build-tools/maven/Modulo-01-Ciclo-de-Vida.md
  infrastructure/build-tools/maven/Modulo-02-Modelo-POM.md
  infrastructure/build-tools/maven/Modulo-03-Dependencias.md
  infrastructure/build-tools/maven/Modulo-04-Plugins.md
  infrastructure/build-tools/maven/Modulo-05-Reactor.md
  infrastructure/build-tools/maven/Modulo-06-Repositorios.md
  infrastructure/build-tools/maven/Modulo-07-Perfiles.md
  infrastructure/build-tools/maven/Modulo-08-Configuracion.md
  infrastructure/build-tools/maven/README.md
  infrastructure/ci-cd/jenkins/Modulo-01-Funcamentos-Instalacion.md
  infrastructure/ci-cd/jenkins/Modulo-02-Arquitectura-Distribuida-y-Agentes.md
  infrastructure/ci-cd/jenkins/Modulo-03-Pipelines-as-Code.md
  infrastructure/ci-cd/jenkins/Modulo-04-Seguridad-y-Hardening.md
  infrastructure/ci-cd/jenkins/Modulo-05-Configuration-as-Code-JCasC.md
  infrastructure/ci-cd/jenkins/Modulo-06-Observabilidad.md
  infrastructure/ci-cd/jenkins/Modulo-07-Integraciones-Kubernetes-y-Cloud.md
  infrastructure/ci-cd/jenkins/Modulo-08-Casos-de-Uso-y-Troubleshooting.md
  infrastructure/ci-cd/jenkins/README.md
  infrastructure/containers/docker/Modulo-01-Fundamentos-Arquitectura.md
  infrastructure/containers/docker/Modulo-02-Imagenes.md
  infrastructure/containers/docker/Modulo-03-Contenedores-Almacenamiento-Redes.md
  infrastructure/containers/docker/Modulo-04-Compose-Operacion.md
  infrastructure/containers/docker/README.md
  infrastructure/os/linux/Modulo-01-Fundamentos-Arquitectura.md
  infrastructure/os/linux/Modulo-02-CLI-Procesamiento-Texto.md
  infrastructure/os/linux/Modulo-03-Administracion-Sistema.md
  infrastructure/os/linux/Modulo-04-Almacenamiento-Redes.md
  infrastructure/os/linux/Modulo-05-Automatizacion-Operaciones.md
  infrastructure/os/linux/README.md
  infrastructure/server/tomcat/Modulo-01-Arquitectura.md
  infrastructure/server/tomcat/Modulo-02-Instalacion.md
  infrastructure/server/tomcat/Modulo-03-ServerXml.md
  infrastructure/server/tomcat/Modulo-04-Conectores.md
  infrastructure/server/tomcat/Modulo-05-Web.md
  infrastructure/server/tomcat/Modulo-06-Seguridad.md
  infrastructure/server/tomcat/Modulo-07-Pool.md
  infrastructure/server/tomcat/Modulo-08-Sesiones-Clustering.md
  infrastructure/server/tomcat/Modulo-09-Rendimiento-Monitorizacion.md
  infrastructure/server/tomcat/Modulo-10-Migracion.md
  infrastructure/server/tomcat/README.md
  languages/java/Modulo-01-Fundamentos-Sintaxis-y-JVM.md
  languages/java/Modulo-02-Programacion-Orientada-a-Objetos.md
  languages/java/Modulo-03-Genericos-y-Colecciones.md
  languages/java/Modulo-04-Entrada-Salida-y-Excepciones.md
  languages/java/Modulo-05-Programacion-Funcional-y-Java-Moderno.md
  languages/java/Modulo-06-Concurrencia-y-Paralelismo.md
  languages/java/Modulo-07-Integracion-Operacion-y-Migracion.md
  languages/java/README.md
  languages/kotlin/Modulo-01-Fundamentos-Sintaxis.md
  languages/kotlin/Modulo-02-Colecciones.md
  languages/kotlin/Modulo-03-POO.md
  languages/kotlin/Modulo-04-POO-Avanzada.md
  languages/kotlin/Modulo-05-Programacion-Funcional.md
  languages/kotlin/Modulo-06-Excepciones.md
  languages/kotlin/Modulo-07-Corrutinas.md
  languages/kotlin/Modulo-08-Anotaciones-JVM.md
  languages/kotlin/README.md
  languages/python/Modulo-01-Fundamentos.md
  languages/python/Modulo-02-Datos-y-Funciones.md
  languages/python/Modulo-03-Objetos-y-Tipado.md
  languages/python/Modulo-04-Entrada-Salida-y-Errores.md
  languages/python/Modulo-05-Imports-y-Empaquetado.md
  languages/python/Modulo-06-Testing-y-Diseno.md
  languages/python/Modulo-07-Runtime-y-Rendimiento.md
  languages/python/Modulo-08-Concurrencia.md
  languages/python/Modulo-09-Operacion-y-Seguridad.md
  languages/python/Modulo-10-Compatibilidad-y-Arquitectura.md
  languages/python/README.md
  platforms/mobile/JetpackCompose.md
  platforms/web/backend/expressjs/Modulo-01-Fundamentos-y-Primer-Servicio.md
  platforms/web/backend/expressjs/Modulo-02-Routing-y-Middleware.md
  platforms/web/backend/expressjs/Modulo-03-API-HTTP-y-Validacion.md
  platforms/web/backend/expressjs/Modulo-04-Internals-y-Errores.md
  platforms/web/backend/expressjs/Modulo-05-Integraciones-y-Arquitectura.md
  platforms/web/backend/expressjs/Modulo-06-Seguridad.md
  platforms/web/backend/expressjs/Modulo-07-Testing-y-Contratos.md
  platforms/web/backend/expressjs/Modulo-08-Rendimiento-y-Observabilidad.md
  platforms/web/backend/expressjs/Modulo-09-Despliegue-y-Resiliencia.md
  platforms/web/backend/expressjs/Modulo-10-Versiones-y-Migraciones.md
  platforms/web/backend/expressjs/README.md
  platforms/web/backend/fastapi/Modulo-01-Fundamentos.md
  platforms/web/backend/fastapi/Modulo-02-Contratos-HTTP.md
  platforms/web/backend/fastapi/Modulo-03-Dependencias-y-Ciclo-de-Vida.md
  platforms/web/backend/fastapi/Modulo-04-Arquitectura-ASGI-y-Concurrencia.md
  platforms/web/backend/fastapi/Modulo-05-Integraciones-y-Persistencia.md
  platforms/web/backend/fastapi/Modulo-06-Seguridad.md
  platforms/web/backend/fastapi/Modulo-07-Testing-y-Contratos.md
  platforms/web/backend/fastapi/Modulo-08-Despliegue-y-Observabilidad.md
  platforms/web/backend/fastapi/Modulo-09-Rendimiento-y-Resiliencia.md
  platforms/web/backend/fastapi/Modulo-10-Compatibilidad-y-Arquitectura.md
  platforms/web/backend/fastapi/README.md
  platforms/web/backend/graphql/Modulo-01-Fundamentos-Arquitectura.md
  platforms/web/backend/graphql/Modulo-02-Diseno-Estructuracion-Schema.md
  platforms/web/backend/graphql/Modulo-03-Resolvers-DataLoader-Problema-N+1.md
  platforms/web/backend/graphql/Modulo-04-Autenticacion-Autorizacion.md
  platforms/web/backend/graphql/Modulo-05-Seguridad.md
  platforms/web/backend/graphql/Modulo-06-Testing.md
  platforms/web/backend/graphql/Modulo-07-Integracion-Frontend.md
  platforms/web/backend/graphql/Modulo-08-Arquitecturas-Distribuidas.md
  platforms/web/backend/graphql/README.md
  platforms/web/backend/nodejs/Modulo-01-Fundamentos-y-CLI.md
  platforms/web/backend/nodejs/Modulo-02-Runtime-y-Event-Loop.md
  platforms/web/backend/nodejs/Modulo-03-Modulos-y-Paquetes.md
  platforms/web/backend/nodejs/Modulo-04-I-O-y-Streams.md
  platforms/web/backend/nodejs/Modulo-05-HTTP-y-Servicios.md
  platforms/web/backend/nodejs/Modulo-06-Concurrencia-y-Recursos.md
  platforms/web/backend/nodejs/Modulo-07-Testing-y-Integracion.md
  platforms/web/backend/nodejs/Modulo-08-Seguridad.md
  platforms/web/backend/nodejs/Modulo-09-Observabilidad-y-Rendimiento.md
  platforms/web/backend/nodejs/Modulo-10-Despliegue-y-Operacion.md
  platforms/web/backend/nodejs/Modulo-11-Arquitectura-y-Resiliencia.md
  platforms/web/backend/nodejs/Modulo-12-Versiones-y-Migraciones.md
  platforms/web/backend/nodejs/README.md
  platforms/web/backend/spring/Modulo-01-Fundamentos.md
  platforms/web/backend/spring/Modulo-02-Contenedor-y-AOP.md
  platforms/web/backend/spring/Modulo-03-Spring-Boot.md
  platforms/web/backend/spring/Modulo-04-MVC-y-Contratos-HTTP.md
  platforms/web/backend/spring/Modulo-05-WebFlux-y-Concurrencia.md
  platforms/web/backend/spring/Modulo-06-Datos-y-Transacciones.md
  platforms/web/backend/spring/Modulo-07-Seguridad.md
  platforms/web/backend/spring/Modulo-08-Testing.md
  platforms/web/backend/spring/Modulo-09-Integraciones-y-Mensajeria.md
  platforms/web/backend/spring/Modulo-10-Operacion-y-Rendimiento.md
  platforms/web/backend/spring/Modulo-11-Arquitectura-y-Resiliencia.md
  platforms/web/backend/spring/Modulo-12-Versiones-y-Migraciones.md
  platforms/web/backend/spring/README.md
  testing/unit/JUnit.md
  testing/unit/Mockito.md
  version-control/git/Modulo-01-Modelo-de-Objetos.md
  version-control/git/Modulo-02-Configuracion-y-Commits.md
  version-control/git/Modulo-03-Flujos-y-Comandos.md
  version-control/git/Modulo-04-Conflictos-y-Recuperacion.md
  version-control/git/README.md
```
<!-- TREE:END -->

---

## 🗺️ Índice de Guías
<!-- INDEX:START -->
| Categoria | Tecnologia | Formato |
| --- | --- | --- |
| certifications | [CompTIA Security+](./guide/certifications/comptia/security-plus/README.md) | series |
| data | [Redis](./guide/data/database/redis/README.md) | series |
| data | [Apache Kafka](./guide/data/kafka/README.md) | series |
| infrastructure | [Apache Maven](./guide/infrastructure/build-tools/maven/README.md) | series |
| infrastructure | [Jenkins](./guide/infrastructure/ci-cd/jenkins/README.md) | series |
| infrastructure | [Docker](./guide/infrastructure/containers/docker/README.md) | series |
| infrastructure | [Linux](./guide/infrastructure/os/linux/README.md) | series |
| infrastructure | [Apache Tomcat](./guide/infrastructure/server/tomcat/README.md) | series |
| languages | [Java](./guide/languages/java/README.md) | series |
| languages | [Kotlin](./guide/languages/kotlin/README.md) | series |
| languages | [Python](./guide/languages/python/README.md) | series |
| platforms | [Jetpack Compose](./guide/platforms/mobile/JetpackCompose.md) | guide |
| platforms | [Express.js](./guide/platforms/web/backend/expressjs/README.md) | series |
| platforms | [FastAPI](./guide/platforms/web/backend/fastapi/README.md) | series |
| platforms | [GraphQL](./guide/platforms/web/backend/graphql/README.md) | series |
| platforms | [Node.js](./guide/platforms/web/backend/nodejs/README.md) | series |
| platforms | [Spring](./guide/platforms/web/backend/spring/README.md) | series |
| testing | [JUnit](./guide/testing/unit/JUnit.md) | guide |
| testing | [Mockito](./guide/testing/unit/Mockito.md) | guide |
| version-control | [Git](./guide/version-control/git/README.md) | series |
<!-- INDEX:END -->

---

## 🚀 Uso Local

```bash
# Clonar el repositorio
git clone https://github.com/jorgenavarroenamoradotokio/dev-handbook.git
cd dev-handbook

# Actualizar con los últimos apuntes
git pull origin main
```

---

## Añadir o revisar una guía

Consulta el [proceso de contribución](docs/CONTRIBUTING.md) y el
[contrato de metadatos](docs/standards/documentation.md). Antes de ampliar una
tecnología, identifica los módulos existentes, las versiones aplicables y las
pruebas que se pueden repetir.

## Mantenimiento automatizado

Ejecuta con PowerShell 7.4 o posterior desde cualquier directorio, ajustando la
ruta al script si hace falta.

```powershell
pwsh -NoProfile -File ./scripts/documento.ps1
pwsh -NoProfile -File ./scripts/documento.ps1 -Check
```

Desde Bash, `bash scripts/documento.sh` ejecuta el mismo generador con `pwsh`.
La opción `-Check` valida sin modificar el README.
