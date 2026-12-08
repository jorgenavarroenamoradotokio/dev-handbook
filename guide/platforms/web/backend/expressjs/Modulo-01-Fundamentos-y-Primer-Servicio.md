---
id: "expressjs-01"
title: "Fundamentos y primer servicio"
technology: "expressjs"
category: "platforms"
type: "module"
module: 1
versions: ["4.x", "5.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Fundamentos y primer servicio

Nivel L0–L1 · [Índice y mapa](README.md) · [Siguiente](Modulo-02-Routing-y-Middleware.md)

Comprueba que puedes describir método, ruta, cabeceras, cuerpo y estado antes de añadir middleware. Una API HTTP recibe mensajes de clientes como navegadores o procesos, aplica reglas y devuelve otro mensaje. Express se ocupa del despacho y ofrece utilidades de HTTP sobre los objetos del servidor de Node.js.

| Término | Significado en el servicio |
| --- | --- |
| Aplicación | Función que Node puede utilizar como listener HTTP. Registra ajustes, rutas y middleware. |
| Ruta | Combinación de método y patrón de URL con uno o varios handlers. |
| Middleware | Función que recibe `req`, `res` y `next`. Puede responder o continuar el despacho. |
| Puerto | Número con el que el sistema operativo identifica el punto de escucha local. |
| JSON | Representación textual de datos. El contrato de campos pertenece a la aplicación. |

## Ejemplo mínimo ejecutable

En una carpeta de práctica, con Node.js 24 LTS y npm, instala Express. Guarda el código en `hello.cjs`. La extensión selecciona CommonJS incluso si un directorio superior configura ESM.

```bash
npm init -y
npm install --save-exact express@5.3.0
node hello.cjs
```

```js
const express = require('express');
const app = express();

app.get('/hello', (req, res) => {
  res.json({ message: 'Hola, Express' });
});

app.listen(3000, '127.0.0.1', () => {
  console.log('Listening on http://127.0.0.1:3000');
});
```

`require` carga la dependencia. `express()` crea la aplicación. `app.get` registra una ruta; el callback se ejecuta por petición. `res.json` serializa el objeto, define el tipo de contenido y completa el envío. `listen` abre el socket en loopback. La barra de la ruta forma parte de la URL; el puerto pertenece al servidor.

En otra terminal, ejecuta `curl -i http://127.0.0.1:3000/hello` (`curl.exe` en Windows si existe un alias). Espera `200 OK`, tipo JSON y `{"message":"Hola, Express"}`. Prueba `/other` y comprueba el 404. Detén el proceso con Ctrl+C. Si aparece `EADDRINUSE`, identifica primero qué proceso posee el puerto o elige otro y ajusta la URL. Si aparece `MODULE_NOT_FOUND`, confirma que ejecutas el archivo bajo el proyecto donde se instaló la dependencia.

## Siguiente paso

Antes de presentar el servicio a clientes, especifica los datos permitidos, los posibles errores y la forma de verificar el contrato. El laboratorio compartido amplía este ejemplo con un router, validación y un repositorio inyectado. El ejemplo mínimo usa APIs disponibles también en Express 4. Consulta la [instalación oficial](https://expressjs.com/en/starter/installing/) y la [introducción a routing](https://expressjs.com/en/starter/basic-routing/).
