---
id: "docker-02"
title: "Imagenes"
technology: "docker"
category: "infrastructure"
type: "module"
module: 2
versions: []
content: "in_progress"
technical_review: "pending"
validation: "pending"
freshness: "unknown"
---

[Índice de la serie](README.md)

# 4. Imagen

**Una imagen Docker es una plantilla inmutable de solo lectura** que contiene todo lo necesario para ejecutar una aplicación: sistema base, runtime, dependencias, código, y las instrucciones de cómo arrancarla.

> **Analogía:** La imagen es la **receta de cocina**. El contenedor es **el plato ya cocinado**. Puedes cocinar el mismo plato (contenedor) cien veces a partir de la misma receta (imagen), y cada plato es independiente — si uno se quema, no afecta a la receta original.

Incluye:
- Sistema de archivos base ligero (ej. Alpine, Debian slim, Ubuntu)
- Runtime (Java, Python, Node, etc.)
- Librerías y dependencias
- Código de la aplicación
- Instrucciones de ejecución (`CMD` / `ENTRYPOINT`)

> Una imagen **no se ejecuta**: sirve como plantilla para crear contenedores. Un contenedor es una **instancia en ejecución** de una imagen.

## Características

- **Inmutable:** una vez creada, no se modifica. Si necesitas un cambio, construyes una nueva imagen (con un nuevo `tag`).
- **Basada en capas (layers):** Docker reutiliza capas no modificadas para ahorrar espacio en disco y acelerar tanto descargas como builds.

```text
Capa 1: Sistema base (Ubuntu)
Capa 2: Runtime (Python)
Capa 3: Dependencias
Capa 4: Código de la aplicación
```

> **Por qué importa en producción:** Si cambias solo tu código (capa 4) pero no tus dependencias (capa 3), Docker reutiliza las capas 1-3 desde caché. Esto es la base de builds rápidos en CI/CD — y la razón por la que el **orden de instrucciones en tu Dockerfile** afecta directamente la velocidad de tu pipeline (ver sección 4.4.1).

## Imagen vs. Contenedor

| Característica | Imagen | Contenedor |
|---|---|---|
| Estado | Estática (archivo en disco) | Viva (proceso en ejecución) |
| Mutabilidad | Inmutable | Mutable (capa de escritura propia) |
| Analogía | La receta de cocina | El plato ya cocinado |

## Comandos

```bash
# Ver imágenes locales (repository, tag, image id, size)
docker images
docker image ls

# Descargar una imagen
docker pull nginx
docker pull nginx:1.25

# Construir una imagen desde un Dockerfile en el directorio actual
docker build -t miapp:1.0 .
docker build --no-cache -t miapp:1.0 .   # ignora caché, fuerza rebuild completo

# Etiquetar una imagen (tag)
docker tag miapp:1.0 miusuario/miapp:1.0

# Eliminar una imagen
docker rmi miapp:1.0
docker rmi 3f2c1a
docker rmi -f miapp:1.0          # fuerza eliminación aunque haya contenedores parados usándola
docker image prune               # elimina imágenes "dangling" (sin tag, huérfanas)
docker image prune -a            # elimina TODAS las imágenes no usadas por ningún contenedor

# Inspeccionar una imagen: capas, env vars, CMD/ENTRYPOINT, arquitectura
docker inspect nginx

# Historial de capas: tamaño e instrucciones del Dockerfile que la generaron
docker history nginx

# Ejecutar una imagen (la descarga si no existe localmente, crea el contenedor y arranca el proceso)
docker run nginx
```

> **Cuidado con `docker image prune -a`:** elimina cualquier imagen no usada activamente, incluidas las que descargaste para usar "más tarde". En CI/CD compártelo con el equipo antes de automatizarlo en un cron — puede borrar imágenes base que otro pipeline necesita en caché.

## Cómo se crea una imagen

### Desde un Dockerfile

Un **Dockerfile** es un archivo de texto plano (sin extensión, literalmente se llama `Dockerfile`) con una serie de instrucciones que Docker ejecuta en orden para construir una imagen.

**El contexto de construcción (Build Context):**
Cuando ejecutas `docker build .`, Docker envía **todos los archivos de esa carpeta** al daemon antes de empezar a construir. Si tienes carpetas pesadas que no necesitas dentro de la imagen (`node_modules`, `.git`), debes excluirlas con un `.dockerignore` — si no, tu build será más lento y tu imagen innecesariamente pesada.

**El orden importa (caché de capas):**
Docker es inteligente: si no cambiaste `package.json`, Docker reutiliza la capa cacheada de `RUN npm install` en lugar de reinstalar todo. Por eso la convención es **copiar primero los archivos de dependencias, instalar, y copiar el código después.**

**Inmutabilidad:**
Una vez que el build termina, la imagen resultante no cambia. Si modificas una línea de código, debes volver a ejecutar `docker build` para generar una **nueva** imagen (idealmente con un nuevo tag).

**Para qué sirve:**
- Crear imágenes reproducibles
- Automatizar instalaciones
- Versionar infraestructura como código
- Eliminar configuraciones manuales ("works on my machine")
- Garantizar comportamiento idéntico en cualquier entorno

**Funcionamiento interno:**
1. Docker lee el Dockerfile línea por línea.
2. Ejecuta cada instrucción en orden.
3. Cada instrucción genera una **capa nueva**.
4. Si una capa no cambió respecto al build anterior, se reutiliza desde caché.
5. Al final, todas las capas se ensamblan en la imagen final.

> **Nota crítica:** Si una instrucción cambia, **todas las capas siguientes se invalidan y se reconstruyen**, aunque no hayan cambiado. Por eso el orden de las instrucciones no es estético: es una decisión de rendimiento.

**Estructura básica de un Dockerfile (comentado):**

```dockerfile
# 1. Imagen base oficial de Node.js, versión 18 (fijar versión exacta evita sorpresas)
FROM node:18

# 2. Crea (si no existe) y establece el directorio de trabajo dentro del contenedor
WORKDIR /usr/src/app

# 3. Copiamos SOLO los archivos de dependencias primero
#    Así, si el código cambia pero las dependencias no, Docker reutiliza la capa de "npm install" desde caché
COPY package*.json ./

# 4. Instalamos las dependencias (esta capa se cachea mientras package*.json no cambie)
RUN npm install

# 5. Copiamos el resto del código de la aplicación
COPY . .

# 6. Documentamos que la app escucha en el puerto 3000 (no lo publica, ver sección 3.8)
EXPOSE 3000

# 7. Comando que arranca la app cuando el contenedor inicia
CMD ["node", "app.js"]
```

> Cada instrucción crea una capa nueva en la imagen final.

**Referencia rápida de instrucciones:**

| Instrucción | Qué hace | Detalle clave |
|---|---|---|
| `FROM` | Define la imagen base | Obligatoria (salvo `FROM scratch`). Puede repetirse en multi-stage builds. |
| `WORKDIR` | Define el directorio de trabajo | Evita usar `cd`. Se crea automáticamente si no existe. |
| `COPY` | Copia archivos del host a la imagen | Solo puede copiar desde el build context. |
| `ADD` | Similar a `COPY`, pero además descomprime archivos y puede descargar URLs | **Menos recomendado**: su "magia" es impredecible. Usa `COPY` salvo que necesites explícitamente esas funciones. |
| `RUN` | Ejecuta comandos durante el build | Crea una capa nueva. Ideal para instalar dependencias del sistema. |
| `CMD` | Comando por defecto al iniciar el contenedor | Sobrescribible desde `docker run` (ver 4.4.2). |
| `ENTRYPOINT` | Comando fijo de ejecución | No se sobrescribe con un argumento simple; ideal para imágenes "ejecutable". |
| `EXPOSE` | Documenta el puerto usado | No publica el puerto (ver 3.8). |
| `ENV` | Define variables de entorno | Disponibles en build y en runtime. |
| `ARG` | Variables solo disponibles durante el build | No persisten en la imagen final ni en el contenedor. |
| `VOLUME` | Declara un punto de montaje | No crea un volumen con nombre en el host; Docker crea uno anónimo si no se especifica otro en runtime. |
| `USER` | Cambia el usuario de ejecución | **Crítico en seguridad** — evita ejecutar como root (ver 4.5). |
| `HEALTHCHECK` | Define cómo verificar si el contenedor está sano | Docker marca el contenedor como `healthy` / `unhealthy` (ver ejemplo abajo). |

**Ejemplo de `HEALTHCHECK` (lo que el documento original solo mencionaba sin código):**

```dockerfile
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1
```
- `--interval`: cada cuánto se ejecuta el chequeo.
- `--timeout`: tiempo máximo de espera antes de considerar el chequeo fallido.
- `--start-period`: periodo de gracia inicial (útil si tu app tarda en arrancar).
- `--retries`: fallos consecutivos antes de marcar `unhealthy`.

### CMD vs ENTRYPOINT (y cómo combinarlos)

| | `CMD` | `ENTRYPOINT` |
|---|---|---|
| Rol | Comando/argumentos **por defecto** | Comando **principal**, fijo |
| Sobrescritura | Se sobrescribe fácilmente (`docker run imagen otro-comando`) | No se sobrescribe con un argumento simple (requiere `--entrypoint`) |
| Caso de uso típico | Apps donde el usuario podría querer cambiar el comportamiento | Imágenes pensadas como "binarios ejecutables" |

> **Lo que casi ninguna guía explica bien — el patrón combinado:** en producción, lo más habitual no es elegir uno u otro, sino **combinarlos**. `ENTRYPOINT` fija el binario, `CMD` provee los argumentos por defecto que el usuario puede sobrescribir:

```dockerfile
ENTRYPOINT ["node", "app.js"]
CMD ["--port=3000"]
```

Con esto:
```bash
docker run miapp                  # ejecuta: node app.js --port=3000
docker run miapp --port=8080      # ejecuta: node app.js --port=8080 (CMD se sobrescribe, ENTRYPOINT no)
```

### Multi-stage build

**Qué es y por qué importa:** un multi-stage build usa **varios `FROM`** en el mismo Dockerfile para separar la fase de *compilación* de la fase de *ejecución*. El resultado final solo contiene lo que la app necesita para correr — no el compilador, no las herramientas de build, no el código fuente intermedio.

> **Analogía:** Es como construir un mueble en un taller lleno de herramientas, sierras y restos de madera, y luego entregar **solo el mueble terminado** al cliente — no le envías el taller entero.

**Ejemplo real con Node.js (build de TypeScript → imagen final mínima):**

```dockerfile
# ---- Etapa 1: build ----
# Esta etapa tiene TODO lo necesario para compilar, pero no viajará a producción
FROM node:18 AS builder

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build      # genera /app/dist (TypeScript compilado a JS)

# ---- Etapa 2: producción ----
# Partimos de una imagen base mucho más ligera (alpine)
FROM node:18-alpine AS production

WORKDIR /app

# Copiamos SOLO lo necesario desde la etapa "builder", no el código fuente ni node_modules de dev
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./

# Instalamos solo dependencias de producción (sin devDependencies)
RUN npm install --omit=dev

USER node
EXPOSE 3000
CMD ["node", "dist/app.js"]
```

**Beneficio medible:** una imagen que con un único `FROM node:18` podría pesar 1.2 GB (con todo el toolchain de build incluido) puede bajar a 150-200 MB usando este patrón con `node:18-alpine` en la etapa final. Menos peso significa: despliegues más rápidos, menos superficie de ataque, menos costo de almacenamiento en el registry.

### A partir de un contenedor existente

```bash
docker commit contenedor imagen_nueva
```

> **No recomendado en producción.** Esta imagen no es reproducible: nadie puede saber qué pasos exactos la generaron, a diferencia de un Dockerfile versionado en Git. Útil únicamente para debugging puntual o capturar un estado exploratorio.

## Errores Comunes en Imágenes

| Problema | Causa típica | Solución |
|---|---|---|
| La imagen pesa varios GB sin razón aparente | No usar multi-stage, copiar `node_modules`/`.git`, no usar `.dockerignore` | Aplicar multi-stage build (4.4.3) + `.dockerignore` completo |
| Cada cambio de código reconstruye TODO desde cero | `COPY . .` antes de instalar dependencias | Copiar primero los manifiestos de dependencias (`package.json`, `requirements.txt`, `pom.xml`), instalar, y copiar el código después |
| El contenedor corre como `root` | No se especifica `USER` en el Dockerfile | Añadir `USER node` (o un usuario no privilegiado) antes del `CMD`/`ENTRYPOINT` |
| `docker build` falla con "no space left on device" | Acumulación de capas e imágenes intermedias sin limpiar | `docker system df` para ver consumo, `docker system prune -a` para limpiar (ver sección global de Troubleshooting) |
| La imagen funciona en tu Mac M1 pero falla en el servidor | Diferencia de arquitectura (`arm64` vs `amd64`) | Construir con `docker buildx build --platform linux/amd64,linux/arm64` para multi-arquitectura |
| Secretos (API keys, contraseñas) quedan visibles con `docker history` | Se pasan como `ARG` o se hace `RUN echo $SECRET > file` | Usar `RUN --mount=type=secret` (BuildKit) o gestionarlos en runtime, nunca en build time |

> **🔒 Nota de seguridad ampliada:** Ejecutar contenedores como `root` (el comportamiento por defecto si no defines `USER`) significa que si un atacante logra ejecutar código dentro del contenedor, tiene privilegios de root *dentro* de ese namespace — y un "container escape" exitoso le daría root en el host. Definir un usuario no privilegiado con `USER` es una de las medidas de seguridad más baratas y más frecuentemente ignoradas.
