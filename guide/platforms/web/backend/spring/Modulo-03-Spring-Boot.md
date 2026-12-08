---
id: "spring-03"
title: "Spring Boot, configuración y empaquetado"
technology: "spring"
category: "platforms"
type: "module"
module: 3
levels: ["L1","L2","L3"]
versions: ["Spring Boot 3.5 y 4.0–4.2"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Spring Boot, configuración y empaquetado

**Nivel L1–L3** · [Índice y mapa de conocimiento](README.md)

## Qué ocurre al arrancar

`SpringApplication.run` prepara el entorno, elige el tipo de aplicación, crea y actualiza el contexto, y ejecuta los runners antes de anunciar que la aplicación está lista. `@SpringBootApplication` combina configuración, escaneo y habilitación de autoconfiguración. Colócala por encima de controladores y servicios en la jerarquía de paquetes.

Un **starter** agrupa dependencias para una capacidad. Un **BOM** controla sus versiones compatibles. La **autoconfiguración** aporta definiciones cuando se cumplen condiciones de classpath, propiedades, tipo de aplicación o existencia de beans. Por ejemplo, aportar un `DataSource` propio puede desactivar la configuración predeterminada de ese componente. Los starters web traen infraestructura diferente según elijas MVC o WebFlux. Desde 4.0, Boot divide la autoconfiguración en módulos más pequeños. En una biblioteca propia, registra tus clases de autoconfiguración en `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` y prueba tanto coincidencias como exclusiones.

## Configuración por entorno

| Mecanismo | Uso | Comprobación |
| --- | --- | --- |
| `application.yaml` | Valores base empaquetados o externos | Arranque con la configuración mínima |
| `application-prod.yaml` | Diferencias controladas por perfil | Verificar perfiles y origen de valores efectivos |
| `@ConfigurationProperties` | Configuración agrupada, tipada y validable | Prueba de binding y fallo temprano ante errores |
| `spring.config.import` | Importar archivos o árboles de configuración | Verificar arranque con montaje presente y ausente |
| Variable de entorno o argumento CLI | Ajuste del despliegue o diagnóstico local | Comprobar que la fuente con mayor precedencia gana |

En un servicio que usa reservas externas, modela `reservations.timeout` como `Duration` y documenta unidades como `750ms`. Usa valores de entorno para parámetros del despliegue y un montaje gestionado para secretos. `optional:configtree:/run/secrets/` tolera un directorio ausente, por lo que un secreto obligatorio requiere importación estricta o validación de la propiedad. Con `@ConfigurationPropertiesScan` o `@EnableConfigurationProperties` registras propiedades tipadas como beans. Mantén los perfiles por entorno o capacidad operativa y limita sus combinaciones.

**Diagnóstico.** `mvn dependency:tree` muestra qué incorporó cada starter. `java -jar app.jar --debug` imprime el informe de condiciones. Si falta un bean, busca la primera condición negativa. Si el mismo JAR funciona localmente pero falla al desplegar, compara argumentos, directorio de trabajo, variables, montajes y perfil sin volcar secretos.

En Maven, el plugin de Boot reempaqueta el archivo con dependencias y lanzador. Para ejecutar en contenedores, compara una imagen producida con buildpacks y un Dockerfile cuando necesites controlar la imagen base. Consulta [Maven](../../../../infrastructure/build-tools/maven/README.md) y [Docker](../../../../infrastructure/containers/docker/README.md).

## Referencias oficiales

- [Autoconfiguración](https://docs.spring.io/spring-boot/reference/using/auto-configuration.html)
- [Configuración externalizada](https://docs.spring.io/spring-boot/reference/features/external-config.html)
- [Plugin Maven de Spring Boot](https://docs.spring.io/spring-boot/maven-plugin/index.html)

[Anterior](Modulo-02-Contenedor-y-AOP.md) · [Siguiente](Modulo-04-MVC-y-Contratos-HTTP.md)
