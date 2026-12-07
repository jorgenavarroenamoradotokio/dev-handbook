---
id: "nodejs-03"
title: "Node.js · Módulos y paquetes"
technology: "nodejs"
category: "platforms"
type: "module"
module: 3
versions: ["22.x","24.x","26.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Módulos y paquetes

[Índice de Node.js](README.md) · [Anterior](Modulo-02-Runtime-y-Event-Loop.md) · [Siguiente](Modulo-04-I-O-y-Streams.md)

## Resolución y contrato de un paquete

| Contrato | ESM | CommonJS |
| --- | --- | --- |
| Formato explícito | `.mjs` o `.js` bajo `"type": "module"` | `.cjs` o `.js` bajo `"type": "commonjs"` |
| Carga | `import` estático y `import()` dinámico | `require()`; `import()` para cargar ESM asíncrono |
| Relativos | Incluye extensión y archivo de entrada | `require()` aplica reglas históricas de extensiones y directorios |
| Contexto de archivo | `import.meta.url`; usa `fileURLToPath` para APIs que requieren rutas | `__filename` y `__dirname` |
| Caché | Identidad por URL de módulo | Identidad por nombre de archivo resuelto, con matices del sistema de archivos |

Usa `node:` para identificar módulos internos. Desde ESM, importar por defecto un módulo CJS accede a `module.exports`. Las exportaciones nombradas inferidas dependen del análisis estático. En parches que soportan `require(esm)`, el grafo ESM cargado así debe ser síncrono, incluido el código transitivo. Si aparece top-level `await`, usa `import()`. Declara `type` para evitar que la autodetección convierta errores o cambios de sintaxis en cambios de resolución.

**Configuración conceptual de una biblioteca ESM.**

```json
{
  "name": "@example/reporting",
  "type": "module",
  "exports": {
    ".": "./dist/index.js",
    "./format": "./dist/format.js"
  },
  "engines": { "node": "^22 || ^24 || ^26" },
  "files": ["dist"]
}
```

`exports` delimita el contrato de importación por nombre de paquete. Añadirlo a un paquete existente puede romper imports de rutas privadas. Las condiciones se evalúan en orden y `default` suele ir al final. Para publicar dos formatos, evita que ESM y CJS inicialicen sendos singletons. Prueba ambas entradas en el mismo consumidor y verifica estado, identidad de clases y sus tipos. `engines` expresa compatibilidad y por sí solo normalmente produce advertencias en npm. Haz de la matriz de pruebas el criterio de soporte.

## Dependencias reproducibles

Ejecuta `npm install` para actualizar dependencias deliberadamente y revisa el diff de `package-lock.json`. En CI usa `npm ci`: requiere lockfile compatible, elimina `node_modules` si existe y falla cuando el manifiesto difiere. Conserva opciones que afectaron a la resolución en la configuración versionada del proyecto. Los workspaces permiten compartir instalación y vincular paquetes de un monorepo. Prueba también el paquete empaquetado con `npm pack --dry-run` y un consumidor externo para detectar archivos omitidos y dependencias que solo existen gracias al hoisting.

TypeScript nativo elimina sintaxis de tipos admitida en las versiones que lo ofrecen. Conserva `tsc --noEmit` para comprobar tipos y deja a un compilador las transformaciones y opciones de resolución de `tsconfig.json` que Node.js no aplica. Consulta el [módulo de migración](Modulo-12-Versiones-y-Migraciones.md) antes de retirar una herramienta de build.

**Diagnóstico.** Para `ERR_PACKAGE_PATH_NOT_EXPORTED`, captura el especificador y la versión realmente instalada, inspecciona `exports` y elige una entrada pública. Reproduce el import desde un consumidor limpio. Para `MODULE_NOT_FOUND`, distingue el fallo del módulo solicitado del fallo de una dependencia durante su inicialización con la pila y el lockfile.

- [Packages](https://nodejs.org/api/packages.html)
- [CommonJS](https://nodejs.org/api/modules.html) · [ESM](https://nodejs.org/api/esm.html)
- [npm ci](https://docs.npmjs.com/cli/v11/commands/npm-ci) · [npm workspaces](https://docs.npmjs.com/cli/v11/using-npm/workspaces)
- [TypeScript](https://nodejs.org/docs/latest-v24.x/api/typescript.html)
