---
id: "spring-07"
title: "Spring Security para aplicaciones y APIs"
technology: "spring"
category: "platforms"
type: "module"
module: 7
levels: ["L2","L3","L4"]
versions: ["Spring Security 5.8, 6.x y 7.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Spring Security para aplicaciones y APIs

**Nivel L2–L4** · [Índice y mapa de conocimiento](README.md)

## Límites de seguridad

En Servlet, `DelegatingFilterProxy` conecta el contenedor web con `FilterChainProxy`. La primera `SecurityFilterChain` que coincide procesa la petición. La cadena carga el contexto, autentica y autoriza. `Authentication` contiene la identidad y autoridades resultantes. `AuthenticationManager` puede delegar a proveedores específicos. WebFlux usa `SecurityWebFilterChain` y contexto reactivo.

Para una API de reservas con un proveedor externo, usa el starter de resource server y configura `spring.security.oauth2.resourceserver.jwt.issuer-uri`. El Resource Server valida el token mediante el decodificador configurado. Comprueba firma, expiración e issuer y exige la audiencia esperada mediante configuración o un validador. Traduce scopes a permisos explícitos. Verifica la propiedad de cada reserva en la capa de servicio con la identidad verificada.

Ejemplo conceptual para Security 7 con credenciales exclusivamente Bearer en el encabezado Authorization. Añade el starter de resource server al proyecto que lo use. Si también hay autenticación por cookies, cambia el diseño y conserva defensas CSRF para sus rutas.

```java
@Bean
SecurityFilterChain apiSecurity(HttpSecurity http) throws Exception {
    return http
        .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .csrf(csrf -> csrf.disable())
        .authorizeHttpRequests(auth -> auth
            .requestMatchers(HttpMethod.GET, "/reservations/**").hasAuthority("SCOPE_reservations.read")
            .requestMatchers(HttpMethod.POST, "/reservations").hasAuthority("SCOPE_reservations.write")
            .anyRequest().denyAll())
        .oauth2ResourceServer(oauth -> oauth.jwt(Customizer.withDefaults()))
        .build();
}
```

El método pertenece a una clase `@Configuration`. Usa tipos de `org.springframework.security.config.annotation.web.builders`, `org.springframework.security.config.http`, `org.springframework.security.config`, `org.springframework.security.web` y `org.springframework.http`. Para inicio de sesión web, usa `oauth2Login` con OIDC según el proveedor, protege la sesión y conserva CSRF. CORS controla qué orígenes pueden leer respuestas desde el navegador. Configura orígenes, métodos y credenciales explícitos y permite el procesamiento de preflight antes de exigir autenticación.

| Prueba | Resultado esperado |
| --- | --- |
| Token ausente, inválido o expirado | 401 |
| Token válido con scope insuficiente | 403 |
| Scope correcto y recurso de otro usuario | Denegación según contrato de la API |
| Token de otra audiencia o issuer | Rechazo en autenticación |
| Mutación autenticada por cookie sin token CSRF | Rechazo |
| Rotación de claves del proveedor | Tokens válidos siguen verificándose durante la transición prevista |

**Diagnóstico.** Distingue un rechazo del gateway de uno de la aplicación mediante correlación y respuesta. Revisa orden de cadenas, scopes resueltos, expiración, reloj, issuer y acceso a claves. Registra el motivo sin incluir tokens. Para rutas de administración, revisa red, exposición Actuator y autorización específica.

## Referencias oficiales

- [Arquitectura de seguridad Servlet](https://docs.spring.io/spring-security/reference/servlet/architecture.html)
- [Resource Server JWT](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html)
- [Protección CSRF](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html)

[Anterior](Modulo-06-Datos-y-Transacciones.md) · [Siguiente](Modulo-08-Testing.md)
