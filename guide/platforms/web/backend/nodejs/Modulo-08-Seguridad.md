---
id: "nodejs-08"
title: "Node.js · Seguridad"
technology: "nodejs"
category: "platforms"
type: "module"
module: 8
versions: ["22.x","24.x","26.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Seguridad

[Índice de Node.js](README.md) · [Anterior](Modulo-07-Testing-y-Integracion.md) · [Siguiente](Modulo-09-Observabilidad-y-Rendimiento.md)

## Modelo de amenazas

| Entrada o frontera | Riesgo | Control y comprobación |
| --- | --- | --- |
| Cliente → HTTP | Agotamiento de CPU, memoria o sockets | Limita bytes, duración y concurrencia. Prueba peticiones lentas y cuerpos progresivos en un entorno autorizado. |
| Usuario → URL para `fetch()` | Acceso a destinos internos | Usa destinos permitidos, controla DNS, resolución final, redirecciones y salida de red. Prueba que destinos fuera de política fallan. |
| Usuario → ruta de archivo | Lectura fuera del área autorizada | Usa identificadores lógicos, raíz con permisos separados y controles de enlaces simbólicos. La comprobación de prefijo de texto sola es insuficiente. |
| Usuario → comando | Interpretación por shell o por opciones del binario | Selecciona ejecutable y argumentos permitidos, usa `spawn` sin shell y valida valores contra el contrato de la herramienta. |
| Proxy → servicio | Falsificación de identidad, esquema o IP | Confía en cabeceras reenviadas únicamente desde proxies explícitos. Elimina las del cliente en el borde. |
| Registro npm → build | Dependencias o scripts de instalación maliciosos | Revisa lockfile, limita secretos y permisos del build y verifica diferencias en CI. |
| Operador → diagnósticos | Exposición de datos del heap, entorno o tokens | Aísla inspector y perfiles. Redacta logs y controla almacenamiento y acceso. |

La autenticación determina identidad. La autorización se comprueba por recurso y acción, incluso si un middleware ya validó el token. Valida algoritmo, audiencia, emisor y expiración según el contrato. Define rotación de claves y cómo localizar un incidente por identificador sin registrar la credencial. Si el proxy termina TLS, protege también el tramo interno según el modelo de confianza. Mantén activada la validación del certificado en clientes.

El Permission Model de Node.js restringe capacidades de un programa confiable. Consulta la referencia por línea y parche, porque cambian los permisos disponibles. Para código de terceros sin confianza usa límites del sistema operativo y aislamiento adecuado. `node:vm` ejecuta JavaScript en otro contexto y comparte el proceso. Los workers tampoco son una frontera de seguridad.

## Dependencias y recuperación

Registra versiones del runtime, sistema base y paquetes en el artefacto desplegado. `npm audit` compara el árbol con avisos conocidos y transmite información de dependencias al registro configurado. Revisa cambios de versión y rutas de dependencia antes de aplicar actualizaciones. `npm ci --ignore-scripts` evita scripts de instalación cuando el proyecto lo permite. Aísla y audita la ejecución de los que necesiten compilar binarios. Una instalación reproducible puede reproducir también una dependencia vulnerable.

Ante una credencial filtrada, revoca y rota primero, identifica accesos y artefactos afectados, redespliega con el secreto nuevo y verifica que el antiguo ya falla. Enumera también copias en logs, perfiles y artefactos de CI. Para gestión del runtime sigue los [avisos de Node.js](https://nodejs.org/en/security/) y el circuito de actualización del [módulo 12](Modulo-12-Versiones-y-Migraciones.md).

- [Buenas prácticas de seguridad de Node.js](https://nodejs.org/en/learn/getting-started/security-best-practices)
- [Permissions](https://nodejs.org/api/permissions.html) · [VM](https://nodejs.org/api/vm.html)
- [npm audit](https://docs.npmjs.com/cli/v11/commands/npm-audit)
