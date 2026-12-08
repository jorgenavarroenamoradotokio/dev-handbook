---
id: "fastapi-06"
title: "Seguridad, identidad y autorización"
technology: "fastapi"
category: "platforms"
type: "module"
module: 6
levels: ["L2","L3","L4"]
versions: ["0.165.2"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Seguridad, identidad y autorización

[Índice de FastAPI](README.md) · [Anterior](Modulo-05-Integraciones-y-Persistencia.md) · [Siguiente](Modulo-07-Testing-y-Contratos.md)


## Identidad, permisos y propiedad

La autenticación identifica al llamante. La autorización decide si puede operar sobre un recurso concreto. Separa el verificador de credenciales de la consulta de negocio. Usa `Security` para declarar scopes requeridos en dependencias y reflejarlos en OpenAPI. La declaración del esquema ayuda a clientes, mientras que el verificador y la política del servidor aplican controles efectivos.

| Caso | Respuesta o control |
| --- | --- |
| Credencial ausente o inválida | 401 con `WWW-Authenticate` adecuado |
| Identidad válida con permiso insuficiente | 403, o 404 si la política oculta la existencia |
| Lectura o escritura multi-tenant | Restringe por tenant y recurso en cada consulta |
| Petición de navegador con cookies | Política CSRF y atributos de cookie adecuados |
| Proceso autenticado con alcance amplio | Credencial con audiencia y permisos mínimos |

Para identidad de usuario, delega en un IdP y usa Authorization Code con PKCE para clientes adecuados. OAuth 2.0 regula autorización y OpenID Connect añade identidad de usuario. Para servicios, emplea identidad de carga o credenciales de cliente según la infraestructura. En un access token JWT valida firma, algoritmo permitido configurado, emisor, audiencia, caducidad y claims requeridos. Usa claves del emisor configurado con rotación y caché acotada. Para tokens opacos, usa introspección autenticada. Aplica la autorización del recurso después de verificar el token. Consulta la práctica vigente de OAuth en [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html).

## Navegador, proxy y datos

CORS es una política del navegador para peticiones entre orígenes, donde un origen contiene esquema, host y puerto. Configura orígenes concretos, métodos y cabeceras necesarios. Con credenciales de navegador, declara allowlists explícitas. Para cookies con efectos sobre estado, añade protección CSRF acorde al flujo, junto con atributos Secure, HttpOnly y SameSite adecuados. Para WebSocket verifica el encabezado Origin de forma explícita cuando corresponda.

Aplica TLS, límites de tamaño y tasa y timeouts en el borde y valida semánticamente en la aplicación. Mantén secretos fuera de la imagen, configura su rotación y evita registrar credenciales, cookies, PII o cuerpos por defecto. Los modelos de respuesta públicos reducen la exposición accidental y las respuestas directas requieren el mismo control. Protege las superficies de documentación según audiencia si el contrato contiene información interna.

El [laboratorio](examples/app.py) usa credenciales ficticias y solo se ejecuta en loopback. Demuestra el reto 401 y la búsqueda por propietario con respuesta 404 homogénea. En producción, sustituye la dependencia de identidad por un verificador real y conserva las pruebas de aislamiento. Añade pruebas negativas para emisor, audiencia, caducidad, scopes, origen y credenciales tras rotación.

**Pregunta de entrevista.** ¿Qué compruebas después de una firma válida? Identidad, vigencia, destinatario y autorización efectiva para la operación y el objeto. Un token válido de otro tenant sigue siendo insuficiente.

[CORS en FastAPI](https://fastapi.tiangolo.com/tutorial/cors/) · [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html)
