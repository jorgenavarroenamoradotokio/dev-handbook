---
id: "spring-01"
title: "Fundamentos y primer servicio"
technology: "spring"
category: "platforms"
type: "module"
module: 1
levels: ["L0","L1"]
versions: ["Spring Boot 4.2", "Spring Framework 7.1"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Fundamentos y primer servicio

**Nivel L0–L1** · [Índice y mapa de conocimiento](README.md)

## Qué problema resuelve Spring

Una aplicación de reservas necesita recibir peticiones HTTP, aplicar reglas y acceder a una base de datos. Spring Framework proporciona infraestructura para conectar esas piezas. Spring Boot aporta una selección compatible de bibliotecas y una forma de iniciar el proceso. Puedes usar el contenedor de Framework en un programa sin servidor web o usar Boot en un proceso batch.

Un **bean** es un objeto gestionado por el contenedor. La **inyección de dependencias** entrega a cada objeto las colaboraciones declaradas en su constructor. El servicio puede recibir una implementación distinta durante una prueba. La **inversión de control** describe quién construye y conecta los objetos. El **classpath** es el conjunto de clases y recursos que Java puede encontrar cuando ejecuta el programa.

## Laboratorio mínimo ejecutable

Necesitas JDK 17 o posterior, Maven 3.6.3 o posterior y acceso a Maven Central o un caché preparado. La [aplicación](examples/reservations/pom.xml) fija Boot 4.2.0 y el nivel de compilación Java 17. El laboratorio usa H2 en memoria, escucha en loopback y pierde las reservas al reiniciar. Ejecuta desde la raíz del repositorio.

```sh
cd guide/platforms/web/backend/spring/examples/reservations
mvn verify
java -jar target/reservations-0.0.1-SNAPSHOT.jar
```

En otra terminal, PowerShell permite comprobar el contrato sin escapar JSON para un ejecutable externo.

```powershell
$uri = 'http://127.0.0.1:8080/reservations'
$body = @{ seat = 'A1'; customer = 'Ada' } | ConvertTo-Json
Invoke-RestMethod -Uri $uri -Method Post -ContentType 'application/json' -Body $body
Invoke-RestMethod -Uri "$uri/A1"
```

La primera petición devuelve **201** con `Location: /reservations/A1`. La segunda devuelve **200** y el asiento con su cliente. Repetir el POST devuelve **409**. Consulta los [casos de prueba HTTP](examples/reservations/src/test/java/handbook/spring/reservations/ReservationHttpTests.java) y el [registro de validación](#validación).

La [clase principal](examples/reservations/src/main/java/handbook/spring/reservations/ReservationsApplication.java) inicializa el contexto y busca componentes en su paquete y subpaquetes. El [controlador](examples/reservations/src/main/java/handbook/spring/reservations/ReservationController.java) recibe el JSON, valida y llama al servicio. El [servicio](examples/reservations/src/main/java/handbook/spring/reservations/ReservationService.java) usa `JdbcClient` para ejecutar SQL con parámetros y devuelve un registro Java que MVC serializa.

| Síntoma | Diagnóstico | Acción y verificación |
| --- | --- | --- |
| Maven usa otro Java | Compara `java -version` con `mvn -version` | Ajusta el JDK usado por Maven y repite `mvn verify` |
| El proceso no abre HTTP | Busca el puerto en uso en el log de arranque | Inicia el JAR con `--server.port=8081` y solicita el nuevo puerto |
| Falla al resolver un artefacto | Revisa la primera coordenada fallida y el mirror efectivo | Usa un mirror autorizado o prepara el caché y vuelve a compilar |

**Ejercicio.** Reserva dos asientos, intenta repetir uno y reinicia el proceso. Explica cuál de las respuestas demuestra una restricción de persistencia y por qué las filas desaparecen al reiniciar.

## Validación

El 8 de diciembre de 2026, `mvn verify` compiló y empaquetó el JAR ejecutable con Java 17.0.10, Maven 3.9.8 y Boot 4.2.0. Las cuatro pruebas HTTP pasaron con Tomcat 11 y H2 en memoria, incluida la carrera de dos clientes sobre el mismo asiento. También se inició el JAR empaquetado y se comprobaron las respuestas 201, 200 y 409. La compatibilidad con otros motores o versiones requiere ejecutar la suite en esos entornos.

## Referencias oficiales

- [Requisitos de Spring Boot](https://docs.spring.io/spring-boot/system-requirements.html)
- [Primer proyecto con Spring Boot](https://docs.spring.io/spring-boot/tutorial/first-application/index.html)

[Siguiente](Modulo-02-Contenedor-y-AOP.md)
