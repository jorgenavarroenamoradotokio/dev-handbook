---
id: "expressjs-06"
title: "Seguridad y fronteras de confianza"
technology: "expressjs"
category: "platforms"
type: "module"
module: 6
versions: ["4.x", "5.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Seguridad y fronteras de confianza

Nivel L2–L4 · [Índice y mapa](README.md) · [Anterior](Modulo-05-Integraciones-y-Arquitectura.md) · [Siguiente](Modulo-07-Testing-y-Contratos.md)

## Fronteras de confianza

Confía en configuración proporcionada al proceso por operadores autorizados. Considera externos URL, cabeceras, cookies, campos de formularios y JSON, incluidos los datos relayados por clientes internos. Verifica identidad al entrar al área protegida y autoriza cada recurso con el sujeto autenticado. Construye consultas parametrizadas y limita la respuesta a los campos publicados.

| Control | Configuración y comprobación |
| --- | --- |
| TLS y proxy | Termina TLS en infraestructura autorizada. Mantén `trust proxy` en su valor por defecto `false` si la instancia recibe tráfico directo. Para activarlo, verifica IP o red de proxies y que el último proxy autorizado sanee las cabeceras forwarded. |
| Cabeceras de navegador | Evalúa Helmet y configura CSP según el frontend. Verifica que una política con nonces funcione con caché y con HTML renderizado. |
| CORS y CSRF | CORS define qué orígenes pueden leer respuestas desde navegadores. Con credenciales, restringe orígenes explícitamente. Para acciones con sesión de cookie, aplica una estrategia CSRF conforme al flujo y comprueba peticiones cross-site. |
| Cuerpo y archivos | Selecciona tipos de medio, limita tamaño y añade cuotas en el borde y en la aplicación. Guarda archivos fuera del directorio público y asigna nombres controlados por el servidor. |
| Autenticación | Valida firma, algoritmo permitido, audiencia, emisor y expiración cuando uses tokens. Usa secretos de un gestor autorizado y prepara rotación. |
| Rate limiting | Aplica límites al recurso protegido y considera identidad, IP confiable y coste. Entre réplicas usa un contador compartido si el límite debe ser global. |
| Dependencias | Instala desde un lockfile revisado, consulta avisos y prueba la actualización con la matriz de contratos. |

## Sesiones y rutas protegidas

`express-session` guarda la sesión en un store y normalmente envía sólo un identificador en la cookie. `MemoryStore` está destinado al desarrollo. En producción, verifica TTL, tamaño de payload, concurrencia de guardado y disponibilidad del store. Usa `HttpOnly`, `Secure` para HTTPS y un `SameSite` que encaje con el flujo de autenticación. Regenera la sesión al elevar privilegios e invalida el estado en el store al cerrar sesión. Una cookie firmada protege integridad y requiere un mecanismo adicional si debes cifrar su contenido.

En una topología con balanceador, compara `req.ip`, `req.protocol` y la política de cookies en todos los caminos autorizados. Si `Secure` impide establecer la cookie, verifica TLS en el borde y qué ve Express, ajusta la frontera de confianza y repite la prueba. Si cambias CSP o CORS, conserva una configuración anterior aprobada para revertir el despliegue, y prueba un origen autorizado y otro denegado.

Los registros de acceso pueden contener identificadores sensibles en URLs. Registra la plantilla de ruta, el identificador de correlación, el estado y la latencia; redacta tokens, credenciales y cuerpos. En el laboratorio los controles de entrada son ejecutables. La integración con un proveedor de identidad y un store requiere su propia batería.

[Seguridad de Express](https://expressjs.com/en/advanced/best-practice-security/) · [Proxies de confianza](https://expressjs.com/en/5x/guide/behind-proxies/) · [Sesiones](https://expressjs.com/en/resources/middleware/session/).
