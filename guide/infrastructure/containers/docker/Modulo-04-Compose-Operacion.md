---
id: "docker-04"
title: "Compose Operacion"
technology: "docker"
category: "infrastructure"
type: "module"
module: 4
versions: []
content: "in_progress"
technical_review: "pending"
validation: "pending"
freshness: "unknown"
---

[Índice de la serie](README.md)

# 9. Docker Compose

**Docker Compose es una herramienta que permite definir y ejecutar aplicaciones multi-contenedor** mediante un único archivo de configuración declarativo: `docker-compose.yml`.

> **Analogía:** Si `docker run` es dar instrucciones a un solo cocinero para un solo plato, Compose es el **menú completo del restaurante**: defines todos los platos (servicios), cómo se relacionan entre sí (redes), de dónde sacan los ingredientes (volúmenes) y en qué orden se preparan (`depends_on`) — y con una sola orden ("¡a cocinar!" = `docker compose up`) todo el restaurante se pone en marcha de forma coordinada.

**Ventajas:**
- Define múltiples contenedores en un solo archivo versionable en Git.
- Configura volúmenes, redes y dependencias entre contenedores de forma declarativa.
- Levanta toda la aplicación con un solo comando.
- Ideal para desarrollo, pruebas, y entornos locales (en producción a gran escala se suele migrar a Kubernetes/Swarm, pero Compose sigue siendo perfectamente válido para producción de escala pequeña-mediana en un solo host).

Un `docker-compose.yml` describe:
- **Servicios** (qué contenedores se crean)
- **Imágenes** a usar, o **Dockerfiles** para construir
- **Volúmenes**
- **Redes**
- **Puertos**

Compose lee el archivo y crea toda la infraestructura descrita de una sola vez.

```bash
docker compose up
docker compose down
```

## Instalación

### Windows

**Requisitos:**
- Windows 10/11 Pro, Enterprise o Education (o Home con WSL2)
- Docker Desktop instalado

Docker Compose viene **incluido** en Docker Desktop — no se instala por separado.

```bash
docker-compose --version   # versión legacy (si existe)
docker compose version     # versión moderna (plugin)
```

> **Nota:** No es necesario instalar Compose de forma independiente en Windows si usas Docker Desktop.

### macOS

**Requisitos:**
- macOS 11 o superior
- Docker Desktop instalado (Intel o Apple Silicon)

Igual que en Windows, Compose viene incluido en Docker Desktop.

```bash
docker compose version
```

> Si prefieres instalar Compose de forma independiente (sin Docker Desktop), sigue los mismos pasos que en Linux, descargando el binario desde el repositorio oficial de GitHub.

### Linux

**Requisitos:**
- Docker Engine instalado (sección 2.3)

```bash
# Instalar el plugin de Compose
sudo apt install -y docker-compose-plugin

# Verificar instalación
docker compose version
```

> **Nota:** en distribuciones recientes de Ubuntu/Debian, el plugin `docker-compose-plugin` se instala automáticamente junto con Docker Engine (ver paso 5 de la sección 2.3), por lo que `docker compose` (sin guion) ya está disponible sin pasos extra.

Para versiones antiguas de Docker que no incluyen el plugin:

```bash
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.2/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
docker-compose --version
```

## Docker Compose moderno vs legacy

| Legacy | Moderno |
|---|---|
| `docker-compose` (con guion) | `docker compose` (subcomando) |
| Binario Python independiente | Plugin nativo de Docker CLI (Go) |
| Obsoleto, sin nuevas features | Recomendado — única opción con soporte activo |

> A partir de aquí, esta guía usa siempre la sintaxis moderna `docker compose` (sin guion). Si tu entorno solo tiene la versión legacy, el comportamiento es funcionalmente equivalente para los comandos que veremos.

## Diferencias entre Docker CLI y Docker Compose

| Docker CLI | Docker Compose |
|---|---|
| Gestiona un contenedor a la vez | Gestiona múltiples contenedores como un conjunto coherente |
| Configuración manual vía flags (`docker run -p -v -e ...`) | Configuración declarativa en `docker-compose.yml` |
| Difícil de reproducir exactamente (flags se olvidan o varían) | Reproducible y versionable en Git |
| Comandos dispersos por cada contenedor | Un solo comando (`up`/`down`) orquesta todo |

## Estructura de un `docker-compose.yml`

| Clave | Qué define |
|---|---|
| `services` | Los contenedores que se van a crear |
| `build` | Ruta a un Dockerfile para construir la imagen del servicio |
| `image` | Una imagen ya existente (en lugar de construir) |
| `ports` | Mapeo `host:contenedor` |
| `volumes` (dentro de un servicio) | Persistencia de datos del servicio |
| `networks` (dentro de un servicio) | A qué red(es) pertenece el contenedor |
| `volumes:` / `networks:` (a nivel raíz, fuera de `services`) | Declaran los recursos compartidos que los servicios pueden referenciar |

> **Nota sobre `version:`:** en versiones recientes de Docker Compose (v2+), el campo `version: "3.9"` al inicio del archivo es **obsoleto y se ignora silenciosamente** — Compose detecta automáticamente las capacidades disponibles. Se puede omitir por completo en archivos nuevos; lo mantenemos en el ejemplo solo como referencia de compatibilidad con archivos antiguos.

**Ejemplo corregido y comentado** *(el original tenía un error de indentación: `depends_on` estaba al mismo nivel que los servicios en lugar de estar dentro de `web` — un YAML inválido que Compose rechazaría al ejecutarlo)*:

```yaml
services:
  web:
    build: ./web                    # construye desde el Dockerfile en ./web
    ports:
      - "8080:80"                   # host:contenedor
    volumes:
      - ./web:/usr/share/nginx/html # bind mount para desarrollo
    networks:
      - app_net
    depends_on:                     # ✅ CORRECTO: depends_on va DENTRO del servicio "web"
      db:
        condition: service_healthy  # espera a que "db" esté healthy, no solo "running"

  db:
    image: mysql:8
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}   # ✅ leído desde .env, nunca hardcodeado
    volumes:
      - db_data:/var/lib/mysql
    networks:
      - app_net
    healthcheck:                    # necesario para que "condition: service_healthy" funcione
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  db_data:

networks:
  app_net:
```

> **🚨 Por qué el error del original es grave:** sin `healthcheck` en `db`, la condición `service_healthy` en `depends_on` **nunca se cumpliría** — Compose esperaría indefinidamente o fallaría, porque MySQL no tiene un healthcheck definido para reportar ese estado. `depends_on` con `condition: service_healthy` y `healthcheck` van siempre **juntos**: uno sin el otro no funciona como se espera.

> **❌ MAL — contraseña hardcodeada en el YAML** (como tenía el documento original con `MYSQL_ROOT_PASSWORD: ejemplo123`): queda versionada en Git en texto plano, visible para cualquiera con acceso al repositorio.
> **✅ BIEN:** usar `${MYSQL_ROOT_PASSWORD}` y definir el valor real en un archivo `.env` que **nunca** se sube a Git (añádelo a `.gitignore`).

## `.env` y variables de entorno

Docker Compose permite centralizar configuración sensible o variable en un archivo `.env`, leído automáticamente si está en el mismo directorio que el `docker-compose.yml`.

```env
MYSQL_ROOT_PASSWORD=secret
APP_PORT=8080
```

```yaml
services:
  web:
    ports:
      - "${APP_PORT}:80"
```

> **🔒 Buena práctica obligatoria:** añade `.env` a tu `.gitignore`. Mantén un `.env.example` (sin valores reales, solo las claves) versionado en Git para que el equipo sepa qué variables necesita definir.

## `depends_on` y `healthcheck`

- **`depends_on`:** controla el **orden de arranque** de los servicios.
  - Sin `condition`, solo espera a que el contenedor dependiente esté *iniciado* (no necesariamente *listo*).
  - Con `condition: service_healthy`, espera a que el `healthcheck` del servicio dependiente reporte `healthy`.
- **`healthcheck`:** verifica el estado **real** del servicio (no solo que el proceso esté corriendo, sino que responda correctamente).

```yaml
services:
  api:
    build: ./api
    depends_on:
      db:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 15s
      timeout: 5s
      start_period: 10s
      retries: 3
```

> **Error muy común que el original no advertía:** asumir que `depends_on` (sin `condition`) garantiza que el servicio dependiente ya puede recibir tráfico. Solo garantiza que el contenedor **arrancó**, no que la app dentro ya inicializó (ej. una base de datos que tarda 5-10s en aceptar conexiones tras arrancar el proceso). Por eso siempre se combina con `healthcheck` + `condition: service_healthy` cuando el orden real de disponibilidad importa.

## Seguridad y Límites de Recursos en Compose

Sección no presente en el documento original.

```yaml
services:
  web:
    build: ./web
    user: "1000:1000"            # evita ejecutar como root
    read_only: true              # filesystem de solo lectura
    tmpfs:
      - /tmp                     # espacio de escritura temporal en memoria
    cap_drop:
      - ALL                      # elimina todas las capabilities por defecto
    deploy:
      resources:
        limits:
          cpus: "0.50"           # máximo 50% de un núcleo de CPU
          memory: 256M           # máximo 256MB de RAM
        reservations:
          cpus: "0.25"
          memory: 128M
    restart: unless-stopped      # reinicia automáticamente salvo detención manual explícita
```

> **Por qué los límites de recursos importan en producción:** sin `limits`, un contenedor con una fuga de memoria (memory leak) puede consumir toda la RAM del host y afectar a **otros** contenedores y servicios que comparten esa máquina. `deploy.resources` es la forma declarativa de Compose de aplicar lo que en `docker run` equivaldría a `--memory` y `--cpus`.

> **`restart` — políticas disponibles:**
> - `no` (por defecto): nunca reinicia automáticamente.
> - `always`: reinicia siempre, incluso tras un `docker stop` manual al reiniciar el daemon.
> - `on-failure`: solo reinicia si el contenedor termina con código de error.
> - `unless-stopped`: reinicia automáticamente salvo que se haya detenido manualmente — **la más usada en producción**, porque sobrevive a reinicios del host sin pelear contra paradas intencionales.

## Comandos

```bash
# Levantar la aplicación
docker compose up
docker compose up -d              # en segundo plano

# Detener y eliminar contenedores y redes creadas
docker compose down
docker compose down -v            # además elimina los volúmenes (⚠️ borra datos persistentes)

# Construir imágenes definidas con "build"
docker compose build

# Reiniciar servicios
docker compose restart

# Parar servicios sin eliminarlos
docker compose stop

# Listar contenedores gestionados por este Compose
docker compose ps

# Ejecutar comandos dentro de un servicio
docker compose exec web bash

# Ver logs
docker compose logs
docker compose logs -f            # tiempo real
docker compose logs -f web        # solo del servicio "web"

# Escalar un servicio a N réplicas (requiere no fijar "container_name" ni puertos fijos en conflicto)
docker compose up -d --scale web=3
```

> **🚨 Advertencia sobre `docker compose down -v`:** elimina también los volúmenes con nombre asociados a los servicios. Si `db_data` contiene tu base de datos de desarrollo con horas de trabajo, este comando la borra sin posibilidad de recuperación. Resérvalo para cuando realmente quieras un entorno limpio desde cero.

## Errores Comunes en Docker Compose

| Problema | Causa típica | Solución |
|---|---|---|
| `depends_on` con `condition: service_healthy` nunca se cumple / timeout | El servicio dependiente no tiene `healthcheck` definido | Definir siempre un `healthcheck` en cualquier servicio referenciado con `condition: service_healthy` |
| YAML inválido / Compose no arranca | Indentación incorrecta (ej. una clave de servicio fuera del nivel correcto, como en el bug corregido en 9.4) | Validar con `docker compose config` antes de `up` — muestra el YAML final interpretado y falla claramente si hay errores de sintaxis |
| `docker compose up --scale web=3` falla | El servicio tiene `ports` fijos (`"8080:80"`) o `container_name` fijo — no pueden coexistir 3 réplicas con el mismo puerto/nombre | Quitar `container_name`; usar rangos de puertos o dejar que Compose asigne automáticamente, o anteponer un balanceador (nginx/Traefik) delante de las réplicas |
| Variables de `.env` no se aplican | El archivo `.env` no está en el mismo directorio que `docker-compose.yml`, o se nombró distinto | Verificar ubicación exacta; usar `docker compose config` para confirmar qué valores se están resolviendo realmente |
| Contraseñas u otros secretos visibles en el repositorio Git | Se hardcodean directamente en `docker-compose.yml` | Usar `${VARIABLE}` + `.env` (excluido de Git vía `.gitignore`) |

# 10. Límites de Recursos y Resiliencia (docker run)

Esta sección no existía en el documento original. Complementa lo visto en Compose (9.7) para cuando se usa `docker run` directamente, sin Compose.

## Limitar CPU y memoria

```bash
docker run -d \
  --name miapp \
  --memory=256m \
  --memory-swap=256m \
  --cpus="0.5" \
  miapp:1.0
```

| Flag | Qué hace |
|---|---|
| `--memory` | Límite duro de RAM. Si el contenedor lo excede, el kernel lo mata (`OOMKilled`) |
| `--memory-swap` | Límite combinado de RAM + swap. Igualarlo a `--memory` desactiva el swap para ese contenedor |
| `--cpus` | Límite de núcleos de CPU (acepta decimales: `0.5` = medio núcleo) |

> **Por qué esto es obligatorio en producción multi-tenant:** sin estos límites, un único contenedor con una fuga de memoria o un bucle infinito de CPU puede degradar **todos** los demás servicios del mismo host. Es la diferencia entre un incidente contenido y una caída general.

## Políticas de reinicio

```bash
docker run -d --restart=unless-stopped miapp:1.0
```

| Política | Comportamiento |
|---|---|
| `no` | Nunca reinicia automáticamente (default) |
| `always` | Reinicia siempre, incluso después de reiniciar el host |
| `on-failure[:N]` | Reinicia solo si sale con código de error; opcionalmente limita a N intentos |
| `unless-stopped` | Reinicia automáticamente excepto si se detuvo manualmente — la más recomendada en producción |

## Healthcheck en runtime (sin Dockerfile)

Si no defines `HEALTHCHECK` en el Dockerfile, puedes inyectarlo en `docker run`:

```bash
docker run -d \
  --health-cmd="curl -f http://localhost:3000/health || exit 1" \
  --health-interval=30s \
  --health-retries=3 \
  miapp:1.0
```

# 11. Troubleshooting General de Docker

Tabla de diagnóstico consolidada — problemas que no son específicos de imágenes, volúmenes, redes o Compose (ya cubiertos en sus respectivas secciones), sino del entorno Docker en general.

| Síntoma | Diagnóstico | Solución |
|---|---|---|
| `docker: command not found` tras instalar | El PATH no se actualizó, o la instalación falló a mitad | Reinicia la terminal; verifica con `which docker`; reinstala si persiste |
| `Cannot connect to the Docker daemon` | El daemon (`dockerd`) no está corriendo | Linux: `sudo systemctl start docker`. Desktop: abre la app y espera a que el ícono indique "running" |
| `permission denied while trying to connect to the Docker daemon socket` | Tu usuario no está en el grupo `docker` (Linux) | `sudo usermod -aG docker $USER && newgrp docker` (ver advertencia de seguridad en sección 2.3) |
| `no space left on device` durante un build o pull | Acumulación de imágenes, contenedores parados, volúmenes huérfanos y caché de build | Ver sección 11.1 (gestión de espacio en disco) |
| Un contenedor muere inmediatamente después de iniciar (`Exited (1)`) | El proceso principal (`CMD`/`ENTRYPOINT`) falla o termina solo | `docker logs nombre_contenedor` para ver el error real; verifica que el proceso principal no termine (Docker detiene el contenedor cuando el PID 1 termina) |
| El contenedor está `unhealthy` pero la app "parece" funcionar | El comando del `HEALTHCHECK` está mal escrito, o la app responde en una ruta/puerto distinta a la chequeada | `docker inspect --format='{{json .State.Health}}' nombre_contenedor` para ver el detalle exacto del fallo |
| Build extremadamente lento incluso sin cambios | No se está usando BuildKit, o el `.dockerignore` no excluye carpetas pesadas | Activar BuildKit (`DOCKER_BUILDKIT=1`, activado por defecto en versiones recientes); revisar `.dockerignore` (sección 12) |
| Cambios en el código no se reflejan al rebuildear | Caché de capas reutilizando una capa antigua por error, o se está usando `image:` en vez de `build:` en Compose | `docker build --no-cache`; verificar que Compose esté usando `build:` y no una imagen vieja con el mismo tag |

## Gestión de espacio en disco

Docker acumula con el tiempo: imágenes intermedias, contenedores detenidos, volúmenes huérfanos, caché de build. Esto **no se limpia solo**.

```bash
# Ver cuánto espacio ocupa cada categoría
docker system df

# Ver detalle por imagen/contenedor/volumen
docker system df -v

# Limpieza completa: contenedores detenidos + redes no usadas + imágenes dangling + caché de build
docker system prune

# Limpieza agresiva: incluye TODAS las imágenes no usadas por ningún contenedor (no solo dangling)
docker system prune -a

# Incluir también volúmenes no usados (⚠️ irreversible, revisa antes con docker volume ls)
docker system prune -a --volumes
```

> **🚨 Antes de automatizar `prune` en un cron job de servidor:** `prune -a --volumes` es la opción más agresiva posible. En un servidor compartido por varios equipos, puede eliminar imágenes en caché que otro pipeline necesita, o volúmenes que alguien pensaba usar "más tarde". Recomendación: empieza con `docker system df` para entender qué se está acumulando, y aplica `prune` de forma incremental (sin `-a` primero) antes de la versión agresiva.

# 12. Archivos clave

## `.dockerignore`

Evita copiar archivos innecesarios al **build context**, acelerando el build y reduciendo el tamaño final de la imagen (relacionado directamente con lo explicado en la sección 4.4.1 sobre el contexto de construcción).

**Ejemplo ampliado** (el original solo tenía 3 líneas; esta versión cubre los casos reales más comunes):

```dockerignore
# Dependencias (se reinstalan dentro del contenedor, no se copian del host)
node_modules
vendor/
__pycache__/
*.pyc

# Control de versiones
.git
.gitignore

# Variables de entorno y secretos — NUNCA deben terminar dentro de una imagen
.env
.env.*
*.pem
*.key

# Archivos de build/artefactos locales que se regeneran en el build
dist/
build/
*.log

# Archivos de IDE y sistema operativo
.vscode/
.idea/
.DS_Store
Thumbs.db

# Documentación y archivos que no afectan el runtime
README.md
docs/
```

> **Por qué `.env` en `.dockerignore` es crítico:** aunque ya recomendamos no commitear `.env` a Git (sección 9.5), si **no** está en `.dockerignore` y existe en tu carpeta local al momento del build, `COPY . .` lo copiaría dentro de la imagen — exponiendo secretos a cualquiera con acceso a esa imagen, incluso si nunca tocó tu repositorio Git.


# Resumen ejecutivo de buenas prácticas (checklist final)

Antes de llevar cualquier imagen/proyecto Docker a producción, verifica:

- [ ] La imagen usa multi-stage build si hay un paso de compilación (sección 4.4.3)
- [ ] El contenedor corre con un `USER` no privilegiado, nunca root por defecto (5.5.1)
- [ ] Se aplican `--cap-drop=ALL` + solo las capabilities estrictamente necesarias (5.5.2)
- [ ] La imagen fue escaneada con `docker scout`/Trivy antes de publicarse (5.5.4)
- [ ] Ningún secreto está hardcodeado en `Dockerfile`, `docker-compose.yml`, ni copiado por accidente vía `.dockerignore` mal configurado (5.5.5, 9.4, 12.1)
- [ ] Los servicios con dependencias de arranque usan `healthcheck` + `depends_on: condition: service_healthy` correctamente emparejados (9.6)
- [ ] Existen límites de `--memory`/`--cpus` (o `deploy.resources` en Compose) en todo servicio de producción (10.1, 9.7)
- [ ] La política de `restart` está definida explícitamente (`unless-stopped` recomendado) (10.2)
- [ ] El versionado de imágenes usa tags semánticos o SHA — nunca solo `latest` (8.2)
- [ ] Se valida el YAML con `docker compose config` antes de cada `up` en CI/CD (9.9)
