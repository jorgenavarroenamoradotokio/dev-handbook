---
id: "nodejs-01"
title: "Node.js · Fundamentos y CLI"
technology: "nodejs"
category: "platforms"
type: "module"
module: 1
versions: ["22.x","24.x","26.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Fundamentos y CLI

[Índice de Node.js](README.md) · [Siguiente](Modulo-02-Runtime-y-Event-Loop.md)

## Qué ejecuta Node.js

JavaScript define objetos, funciones y promesas. El runtime añade entrada y salida, sockets y acceso al proceso. El navegador añade APIs distintas, como el DOM. Un programa Node.js comienza con un archivo o módulo de entrada y mantiene el proceso vivo mientras existen recursos activos que lo referencian, como un servidor escuchando.

| Término | Significado práctico |
| --- | --- |
| Runtime | Entorno que ejecuta el programa y expone APIs. |
| Proceso | Instancia del runtime con PID, argumentos, memoria y permisos. |
| Módulo | Unidad de código que declara importaciones y exportaciones. |
| Paquete | Unidad de distribución con manifiesto y, normalmente, una o más entradas. |
| npm | CLI y ecosistema de paquetes. Su versión es independiente de la versión de Node.js. |

## Instalación y primer programa

Selecciona una línea soportada según la [matriz](Modulo-12-Versiones-y-Migraciones.md). Usa las distribuciones oficiales para tu sistema y arquitectura o el gestor aprobado por tu equipo. Comprueba `node --version`, `npm --version` y `node -p "process.execPath"`. Ejecuta estos comandos también en CI y contenedores si observas diferencias. `node` sin argumentos abre el REPL. Cierra la sesión con `.exit`.

**Mínimo ejecutable.** Desde la carpeta de la guía ejecuta `node examples/hello.mjs Ada`. Espera `Hola, Ada` en la salida estándar y código 0. Sin argumentos espera `Uso: node hello.mjs <nombre>` en stderr y código 2. Consulta el código con [hello.mjs](examples/hello.mjs).

- `process.argv` contiene el ejecutable, la ruta del script y después los argumentos del usuario.
- `trim()` convierte un argumento compuesto solo de espacios en una entrada vacía.
- `process.exitCode = 2` fija el resultado y deja que el proceso vacíe la salida antes de terminar.

En Bash consulta el código con `echo $?`. En PowerShell usa `$LASTEXITCODE`. Utiliza `node --check examples/hello.mjs` para comprobar sintaxis y `node --inspect-brk examples/hello.mjs Ada` para depuración local con pausa. El inspector permite controlar el proceso. Restringe su acceso a una interfaz y un entorno de confianza.

**Ejercicio L0.** Admite un nombre que contenga espacios, prueba un argumento vacío entre comillas y documenta qué interpreta el shell antes de que el script reciba el valor.

- [Descargas oficiales](https://nodejs.org/en/download)
- [Process](https://nodejs.org/docs/latest-v24.x/api/process.html)
- [CLI](https://nodejs.org/docs/latest-v24.x/api/cli.html)
