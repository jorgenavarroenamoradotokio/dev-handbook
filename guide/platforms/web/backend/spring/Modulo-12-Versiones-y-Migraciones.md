---
id: "spring-12"
title: "Versiones, compatibilidad y migraciones"
technology: "spring"
category: "platforms"
type: "module"
module: 12
levels: ["L2","L3","L4"]
versions: ["Spring Boot 1.5, 2.7, 3.x y 4.0–4.2", "Spring Framework 4.3, 5.3, 6.x y 7.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Versiones, compatibilidad y migraciones

**Nivel L2–L4** · [Índice y mapa de conocimiento](README.md)

## Matriz de compatibilidad

Marco de referencia consultado el 8 de diciembre de 2026. Las familias muestran las versiones que Boot gestiona normalmente. Confirma la versión exacta mediante el BOM efectivo, el parche de Java y la documentación del contenedor. Java mínimo no equivale al máximo soportado.

| Boot | Framework / Security | Java mínimo | Línea Servlet | Uso en la serie |
| --- | --- | --- | --- | --- |
| 1.5 | 4.3 / 4.2 | 7 | javax, 3.1 en el Tomcat 8.5 embebido | Punto de partida histórico |
| 2.7 | 5.3 / 5.7 por defecto, 5.8 como puente | 8 | javax, 4.0 en Tomcat 9 | Última 2.x, mantenimiento legacy |
| 3.0–3.1 | 6.0 / 6.0–6.1 | 17 | jakarta, 6.0 en Tomcat 10.1 | Cruce de namespace y Security 6 |
| 3.2–3.3 | 6.1 / 6.2–6.3 | 17 | jakarta, 6.0 en Tomcat 10.1 | RestClient, JdbcClient y soporte Boot para hilos virtuales con Java 21+ |
| 3.4–3.5 | 6.2 / 6.4–6.5 | 17 | jakarta, 6.0 en Tomcat 10.1 | Puente a 4.x. Soporte OSS de 3.5 finalizado en 3.5.16 |
| 4.0–4.1 | 7.0 / 7.0–7.1 | 17 | jakarta, 6.1 en Tomcat 11 | Jakarta EE 11, Jackson 3 y starters modulares |
| 4.2 | 7.1 / 7.2 | 17 | jakarta, 6.1 en Tomcat 11 | Línea estable del laboratorio |

El soporte OSS y el comercial tienen calendarios distintos. Boot 2.7 y 3.5 son últimas menores de su generación, contempladas en la extensión empresarial de Spring. En Framework, el soporte OSS de 5.3 terminó en agosto de 2024 y el de 6.2 en junio de 2026. La política LTS del JDK se consulta con su proveedor. Comprueba fechas, artefactos disponibles y contrato para tu distribución. Verifica también compatibilidad de Cloud, Security, Data, JDBC, JPA y extensiones antes de sobreescribir dependencias gestionadas.

## Secuencia de migración

| Tramo | Cambios y comprobaciones |
| --- | --- |
| 1.5 → 2.x → 2.7 | Revisa la guía 2.0, propiedades de Actuator y configuración. En el salto posterior a 2.4 revisa Config Data y fuentes externas |
| 2.7 → 3.x | Actualiza primero al último 2.7 disponible para tu canal. Sube Java a 17 y prepara Security 5.8. Cambia APIs Java EE a Jakarta y comprueba bibliotecas transitivas, Hibernate y validación |
| 3.x → 3.5 | Actualiza por menores según los cambios de terceros. Limpia deprecaciones y deja pruebas caracterizadoras de configuración, HTTP y SQL |
| 3.5 → 4.0 | Ajusta starters e imports de tests, revisa Jackson 3 y Security 7, y usa un contenedor Servlet 6.1 si empaquetas WAR. Verifica serialización, infraestructura y compatibilidad de librerías |
| 4.0 → 4.1 → 4.2 | Lee las notas de cada menor. Migra `RestTemplate` y `TestRestTemplate` hacia `RestClient` y `RestTestClient`. Si usas RabbitMQ con AMQP 0.9, cambia a `spring-boot-starter-rabbitmq`. Revisa las nuevas propiedades de encabezados reenviados |

Para el salto Jakarta, diferencia APIs Java EE como `javax.servlet` de paquetes del JDK como `javax.sql`. Evita una sustitución global. Inventaría imports desde aplicación, dependencias, descriptores y librerías internas. Verifica todos los contenedores externos de la ruta. Para Jackson, conserva fixtures de fechas, números, nulos, polimorfismo permitido y errores HTTP. El migrador de propiedades de Boot es un apoyo temporal al diagnóstico y debe retirarse tras corregir las propiedades.

## Control de riesgo y rollback

1. Congela un inventario con `mvn dependency:tree`, POM efectivo, JDK, imagen, esquema y configuración. Identifica bibliotecas bloqueantes para la migración.
2. Captura latencia, errores, arranque y memoria con tráfico representativo. Añade pruebas de login, contratos, migraciones y SQL en el motor objetivo.
3. Aplica cambios compatibles de esquema (expandir), despliega una canary y contrasta series con la línea base.
4. Si falla, restaura binario y configuración compatibles con el esquema compartido. Si el cambio de datos es irreversible, usa un procedimiento probado de recuperación o corrección hacia delante.
5. Retira estructuras antiguas cuando ninguna versión activa las necesite. Repite pruebas de rollback antes de retirar la compatibilidad.

**Pregunta de entrevista.** Un WAR que compiló con Boot 3 falla al desplegar en Tomcat 9. Identifica en qué capa existe la incompatibilidad, qué evidencia buscarías y por qué arreglar únicamente el código fuente del controlador resulta insuficiente.

## Referencias oficiales

- [Boot 1.5 y requisitos](https://docs.spring.io/spring-boot/docs/1.5.22.RELEASE/reference/htmlsingle/)
- [Boot 2.7 y requisitos](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/getting-started.html)
- [Versiones de Framework](https://github.com/spring-projects/spring-framework/wiki/Spring-Framework-Versions)
- [Política de soporte](https://spring.io/support-policy/) y [fin de soporte OSS de Boot 3.5](https://spring.io/blog/2026/06/25/spring-boot-3-5-16-available-now/)
- [Migración a Boot 3.0](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide)
- [Migración a Boot 4.0](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- [Notas Boot 4.1](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.1-Release-Notes) y [notas Boot 4.2](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.2-Release-Notes)

[Anterior](Modulo-11-Arquitectura-y-Resiliencia.md)
