---
id: "docker-03"
title: "Contenedores Almacenamiento Redes"
technology: "docker"
category: "infrastructure"
type: "module"
module: 3
versions: []
content: "in_progress"
technical_review: "pending"
validation: "pending"
freshness: "unknown"
---

[Índice de la serie](README.md)

# 5. Contenedores

**Un contenedor Docker es una instancia en ejecución de una imagen.** Es un proceso aislado en tu sistema operativo que se comporta como una máquina independiente, pero comparte el núcleo (kernel) del host.

> **Analogía:** Si la imagen es la receta, el contenedor es el plato servido y caliente en la mesa — puedes "ensuciarlo" (modificar archivos dentro), pero eso no afecta a la receta original. Y si tiras el plato a la basura (`docker rm`), la receta sigue intacta para cocinar otro igual.

**Sus 3 pilares:**

- **Aislamiento:** lo que pasa dentro del contenedor no afecta al host ni a otros contenedores (vía namespaces, ver 3.5).
- **Eficiencia:** arranca en segundos porque no inicia un sistema operativo completo, solo un proceso sobre un kernel que ya está corriendo.
- **Volatilidad:** por defecto, si borras el contenedor, los datos creados dentro desaparecen — a menos que uses volúmenes (sección 6).

> **Nota:** Imagen = plantilla (estática, no se ejecuta). Contenedor = imagen + ejecución + estado.

Un contenedor:
- Ejecuta uno o más procesos.
- Está aislado del sistema host (a nivel de proceso, no de kernel).
- Comparte el kernel del sistema operativo.
- Es ligero y rápido de crear/destruir.
- Tiene un ciclo de vida explícito: se crea, se inicia, se detiene, se elimina.

## Características

- **Aislamiento** vía namespaces:
  - `PID` (procesos — el contenedor solo ve sus propios procesos, no los del host)
  - `NET` (red — su propia interfaz, IP y tabla de rutas)
  - `MNT` (filesystem — su propio árbol de montajes)
  - `IPC`, `UTS`, `USER`
- **Control de recursos** vía cgroups:
  - CPU
  - Memoria
  - I/O de disco y red
- **Sistema de archivos**:
  - Capas de solo lectura (heredadas de la imagen)
  - Una capa de escritura propia del contenedor (efímera)

> **Nota:** los cambios hechos dentro del contenedor (archivos creados, logs, datos de una app) se pierden al eliminarlo, salvo que estén en un volumen o bind mount.

## Ciclo de vida de un contenedor

```text
docker create → docker start → running → docker stop → docker rm
```

| Estado | Comando que lo provoca | Qué significa |
|---|---|---|
| Created | `docker create` | El contenedor existe pero no ha arrancado el proceso principal |
| Running | `docker start` / `docker run` | El proceso principal está activo |
| Paused | `docker pause` | Procesos congelados (vía cgroups freezer), pero memoria intacta |
| Stopped (Exited) | `docker stop` | El proceso principal terminó; el contenedor sigue existiendo en disco |
| Removed | `docker rm` | El contenedor y su capa de escritura desaparecen definitivamente |

> **Diferencia clave entre `docker stop` y `docker kill`:** `stop` envía `SIGTERM` y espera (por defecto 10s) a que la app cierre limpio antes de forzar `SIGKILL`. `kill` envía `SIGKILL` inmediatamente, sin gracia. Usa `stop` siempre que puedas — apps con conexiones a base de datos o colas en proceso pueden corromper datos si se matan en seco.

## Comandos

```bash
# Crear y ejecutar
docker run ubuntu
docker run -it ubuntu bash          # modo interactivo con terminal

# Ejecutar en segundo plano (detached)
docker run -d nginx

# Asignar nombre al contenedor
docker run --name mi_nginx nginx

# Listar contenedores
docker ps          # solo los que están corriendo
docker ps -a       # incluye detenidos

# Detener, iniciar y reiniciar
docker stop mi_nginx
docker start mi_nginx
docker restart mi_nginx

# Logs
docker logs mi_nginx
docker logs -f mi_nginx              # en tiempo real (follow)
docker logs --tail 100 mi_nginx      # solo las últimas 100 líneas
docker logs --since 30m mi_nginx     # logs de los últimos 30 minutos

# Ejecutar comandos dentro de un contenedor activo
docker exec -it mi_nginx bash
docker exec mi_nginx ls /usr/share/nginx/html

# Inspeccionar: IP, volúmenes, variables de entorno, estado
docker inspect mi_nginx

# Eliminar contenedores
docker rm mi_nginx
docker rm -f mi_nginx              # fuerza eliminación aunque esté corriendo
docker container prune             # elimina TODOS los contenedores detenidos

# Ver consumo de recursos en tiempo real: CPU, RAM, red, I/O
docker stats

# Copiar archivos entre host y contenedor
docker cp archivo.txt mi_nginx:/tmp/
docker cp mi_nginx:/tmp/archivo.txt .

# Pausar y reanudar (congela los procesos sin detenerlos)
docker pause mi_nginx
docker unpause mi_nginx

# Contenedores efímeros (se autodestruyen al salir, ideal para pruebas rápidas)
docker run --rm alpine echo "Hola Docker"
```

> **🚨 Cuidado:** `docker container prune` elimina **todos** los contenedores detenidos sin pedir confirmación detallada de cada uno. En un servidor compartido, esto puede borrar el contenedor de un compañero que lo detuvo temporalmente para debug. Verifica con `docker ps -a` antes de ejecutarlo en entornos no personales.

## Variables de `docker run`

| Opción | Descripción |
|---|---|
| `-d` | Segundo plano (detached) |
| `-it` | Modo interactivo + pseudo-TTY |
| `--name` | Nombre del contenedor |
| `-p` | Publica puertos (`host:contenedor`) |
| `-v` | Monta volúmenes o bind mounts |
| `-e` | Define variables de entorno |
| `--rm` | Elimina el contenedor automáticamente al detenerse |

> `--rm` es ideal para pruebas o tareas temporales — evita acumular contenedores "fantasma" detenidos que luego hay que limpiar manualmente.

## Seguridad en Contenedores

Esta sección no existía en el documento original y es, en la práctica, donde más errores de producción se cometen.

### No ejecutar como root

Por defecto, si no se especifica `USER` en el Dockerfile, el proceso dentro del contenedor corre como `root`. Esto no te da privilegios de root sobre el **host** automáticamente (gracias a los namespaces), pero sí amplifica el daño si hay una vulnerabilidad de "container escape" o si el contenedor tiene montado algo sensible del host.

```bash
# Verificar con qué usuario corre un contenedor
docker exec mi_contenedor whoami

# Forzar un usuario distinto en runtime (si la imagen no lo define)
docker run -u 1000:1000 miapp
```

### Limitar capacidades del kernel (`--cap-drop`)

Por defecto, Docker concede un conjunto de "capabilities" de Linux al contenedor (no es root completo, pero es más de lo que casi ninguna app necesita).

```bash
# Eliminar TODAS las capabilities y añadir solo las estrictamente necesarias
docker run --cap-drop=ALL --cap-add=NET_BIND_SERVICE nginx
```

> **Por qué importa:** si tu app web no necesita capacidad de cambiar la hora del sistema, manipular interfaces de red o montar filesystems, no se la das. Reduce drásticamente la superficie de ataque ante un proceso comprometido dentro del contenedor.

### Filesystem de solo lectura

```bash
docker run --read-only --tmpfs /tmp nginx
```

Esto impide que un atacante escriba binarios maliciosos en el filesystem del contenedor (un patrón de ataque común). `--tmpfs /tmp` provee un espacio de escritura temporal en memoria para lo que la app sí necesite escribir (cachés, archivos temporales).

### Escaneo de vulnerabilidades en imágenes

Antes de llevar una imagen a producción, escanéala:

```bash
docker scout cves miapp:1.0
```

> `docker scout` viene integrado en versiones recientes de Docker Desktop/CLI. Herramientas equivalentes ampliamente usadas en la industria: **Trivy** (Aqua Security) y **Grype** (Anchore). El objetivo es el mismo: detectar CVEs conocidos en las dependencias del sistema base antes de que lleguen a producción.

### Gestión de secretos

**Nunca** hagas esto:
```dockerfile
# ❌ MAL: el secreto queda grabado en una capa de la imagen, visible con `docker history`
ENV DB_PASSWORD=supersecreto123
```

```bash
# ✅ BIEN: inyectar en runtime, nunca en build time
docker run -e DB_PASSWORD=supersecreto123 miapp
```

O mejor aún, usar un gestor de secretos externo (Vault, AWS Secrets Manager, Docker Secrets en Swarm) y que la app los lea desde ahí en el arranque.

# 6. Volumen

**Un volumen en Docker es el mecanismo diseñado para persistir datos** generados o utilizados por contenedores, independientemente del ciclo de vida del contenedor que los usa.

Por defecto, los contenedores son **efímeros**: si borras un contenedor, todo lo que se creó dentro de él desaparece. Los volúmenes resuelven esto.

> **Analogía:** El contenedor es como una habitación de hotel — cuando te vas (lo eliminas), la limpian y queda como nueva, sin rastro de tu estancia. El volumen es tu **maleta**: la traes contigo, la sacas de la habitación, y tus cosas (los datos) siguen existiendo aunque cambies de habitación (de contenedor).

- Los datos persisten aunque el contenedor se elimine.
- Pueden compartirse entre múltiples contenedores.
- Son independientes del sistema de archivos del contenedor — evitan que los cambios se pierdan.
- **Regla práctica:** si los datos deben sobrevivir a reinicios, destrucción o actualización del contenedor (típicamente: bases de datos), usa volúmenes.

## Contenedor vs Volumen

| Datos dentro del contenedor | Volumen Docker |
|---|---|
| Se pierden al eliminar el contenedor | Persisten después de eliminar el contenedor |
| Parte de la capa de escritura (writable) | Independiente de la capa del contenedor |
| Difícil de compartir entre contenedores | Fácil de compartir entre contenedores |

## Tipos de almacenamiento

| Tipo | Gestionado por | Persistencia | Caso de uso típico |
|---|---|---|---|
| **Volumes** | Docker | Sí, portable | Bases de datos, datos que Docker debe gestionar completamente |
| **Bind mounts** | El usuario (ruta del host) | Sí, pero atada a esa ruta exacta del host | Desarrollo local (montar tu código fuente en vivo) |
| **tmpfs** | Memoria RAM | No, se borra al detener el contenedor | Datos sensibles temporales, cachés de muy corta vida |

> **Cuándo usar cada uno — criterio práctico:** Si necesitas que Docker gestione el almacenamiento de forma portable y sin atarte a una ruta específica del host → **volumen**. Si estás desarrollando localmente y quieres ver cambios de código en vivo sin rebuild → **bind mount**. Si el dato es sensible y no debe tocar disco nunca (ej. claves temporales) → **tmpfs**.

## Comandos

```bash
# Crear un volumen
docker volume create mi_volumen
docker volume create --driver local mi_volumen

# Listar volúmenes
docker volume ls

# Inspeccionar un volumen (ruta real en el host, driver, etc.)
docker volume inspect mi_volumen

# Eliminar un volumen
docker volume rm mi_volumen
docker volume prune          # elimina TODOS los volúmenes no usados por ningún contenedor
```

> **🚨 Advertencia:** `docker volume rm` y `docker volume prune` eliminan datos de forma **irreversible**. No hay papelera de reciclaje. Antes de ejecutar `prune` en un servidor con bases de datos, verifica con `docker volume ls` y `docker inspect` qué contenedores los usan.

```bash
# Asociar un volumen con nombre a un contenedor (caso típico: base de datos)
docker run -d \
  --name mi_db \
  -v mi_volumen:/var/lib/mysql \
  mysql:8

# Crear un volumen anónimo "al vuelo" (sin especificar nombre)
docker run -d \
  --name web \
  -v /app/data \
  nginx
```

> **Nota:** sin un nombre explícito, Docker crea un volumen anónimo en `/var/lib/docker/volumes/`. Es funcionalmente igual a uno con nombre, pero mucho más difícil de identificar y gestionar después — en producción, **siempre nombra tus volúmenes explícitamente**.

```bash
# Bind mount: ruta específica del host → ruta dentro del contenedor
docker run -d \
  --name web \
  -v /home/usuario/html:/usr/share/nginx/html \
  nginx

# Compartir un mismo volumen entre dos contenedores
docker run -d --name app1 -v mi_volumen:/data alpine
docker run -d --name app2 -v mi_volumen:/data alpine
```

> **🚨 Error común con bind mounts:** problemas de permisos. Si el proceso dentro del contenedor corre como un UID distinto al propietario de la carpeta en el host, obtendrás `Permission denied` al escribir. Soluciónalo igualando el UID del usuario del contenedor (`USER 1000` en el Dockerfile) con el propietario real de la carpeta en el host, o ajustando permisos con `chown` antes de montar.

## Errores Comunes en Volúmenes

| Problema | Causa típica | Solución |
|---|---|---|
| Los datos desaparecen tras `docker compose down` | Se usó `docker compose down -v` sin querer, o nunca se declaró un volumen con nombre | Usar volúmenes con nombre explícito; usar `down` sin `-v` salvo que realmente quieras borrar datos |
| `Permission denied` al escribir en un bind mount | UID del proceso del contenedor ≠ propietario de la carpeta en el host | Igualar UID/GID, o usar `chown` en el host antes de montar |
| El volumen ocupa espacio pero no sabes de qué contenedor es | Volumen anónimo (sin nombre) | Nombrar siempre los volúmenes explícitamente; usar `docker volume inspect` y `docker ps -a --filter volume=` para auditar |
| Datos de un volumen no se ven entre dos contenedores que deberían compartirlos | Cada contenedor monta un volumen con nombre *distinto*, aunque parezca el mismo dato | Verificar que ambos `-v` usan el mismo nombre de volumen exacto |

# 7. Network

**Una network (red) de Docker es un entorno de comunicación aislado** donde los contenedores pueden enviarse y recibir datos entre sí y, opcionalmente, con el exterior.

> **Analogía:** Piensa en una red Docker como el **WiFi de una oficina**. Los dispositivos conectados al mismo WiFi (contenedores en la misma red) se ven y pueden comunicarse por su nombre, como si fuera un DNS interno. Un dispositivo en el WiFi del edificio de al lado (otra red, u otro host) no puede verlos a menos que abras una puerta específica hacia el exterior (publicar un puerto).

Características:
- Permite comunicación entre contenedores sin necesidad de conocer IPs fijas (Docker resuelve por nombre del contenedor).
- Aísla contenedores de otras redes o del host, si así se desea.
- Si no especificas nada, Docker conecta el contenedor a la red `bridge` por defecto.
- Un contenedor puede estar conectado a una o más redes simultáneamente.
- Las redes pueden ser **user-defined** (creadas explícitamente por ti) o **built-in** (las que trae Docker por defecto).

> **Punto que el documento original no explicaba y es clave en producción:** en la red `bridge` **por defecto** (la que existe sin que la crees), los contenedores **no se resuelven por nombre entre sí** — solo por IP. Si creas una red **user-defined** (`docker network create`), Docker activa resolución DNS automática por nombre de contenedor. Esta es la razón principal por la que casi nadie usa la red `bridge` por defecto en proyectos reales: siempre se crea una red propia.

## Tipos de redes

| Tipo | Descripción | Uso típico |
|---|---|---|
| **bridge** | Red privada por defecto para contenedores en el mismo host | Comunicación local entre contenedores de una misma app |
| **host** | El contenedor comparte directamente la pila de red del host (sin aislamiento de red) | Rendimiento máximo, cuando el aislamiento de red no es prioridad |
| **none** | Sin red, aislamiento total | Contenedores batch que no necesitan comunicarse con nada |
| **overlay** | Conecta contenedores entre múltiples hosts físicos | Clústeres (Swarm/Kubernetes) |
| **macvlan** | Asigna una MAC e IP propia y real al contenedor, visible en la red física | Integración con infraestructura de red existente (poco común fuera de casos avanzados) |

## Comandos

```bash
# Listar redes: NETWORK ID, NAME, DRIVER, SCOPE
docker network ls

# Inspeccionar una red: contenedores conectados, subred, gateway, driver
docker network inspect nombre_red

# Crear una red user-defined (recomendado: habilita DNS por nombre de contenedor)
docker network create --driver bridge mi_red

# Conectar un contenedor existente a una red
docker run -d --name web nginx
docker network connect mi_red web
```

> Una vez conectado, `web` puede comunicarse con cualquier otro contenedor en `mi_red` usando su **nombre** como hostname (ej. `ping web` desde otro contenedor en la misma red).

```bash
# Desconectar un contenedor de una red
docker network disconnect mi_red mi_contenedor

# Eliminar una red (solo si no tiene contenedores conectados)
docker network rm mi_red

# Publicar un puerto del contenedor hacia el host
docker run -d -p 8080:80 --name web nginx
```

> **Diferencia que genera confusión constante:** `docker network connect` conecta contenedores **entre sí** (comunicación interna). `-p host:contenedor` publica un puerto **hacia afuera**, hacia tu máquina/red externa. Son mecanismos distintos para problemas distintos — no son intercambiables.

## Troubleshooting de Red

| Síntoma | Causa probable | Solución |
|---|---|---|
| `docker run -p 8080:80` falla con "port is already allocated" | Otro proceso (o contenedor) ya usa el puerto 8080 en el host | `sudo lsof -i :8080` (Linux/Mac) o `netstat -ano \| findstr :8080` (Windows) para identificar el proceso; cambia el puerto o libéralo |
| Un contenedor no puede resolver el nombre de otro (`ping: unknown host`) | Ambos están en la red `bridge` por defecto, que no tiene DNS interno | Crear y usar una red user-defined (`docker network create`) y conectar ambos contenedores a ella |
| La app responde dentro del contenedor (`docker exec ... curl localhost`) pero no desde el host | Falta `-p` al ejecutar, o la app escucha en `127.0.0.1` en vez de `0.0.0.0` dentro del contenedor | Verificar que la app escuche en `0.0.0.0`; añadir `-p host:contenedor` |
| Dos contenedores en redes distintas no se ven | Cada uno está en una red Docker diferente y nunca se conectaron | Conectar ambos a una red común con `docker network connect` |
| Cambios de IP rompen la conexión entre servicios | Se está usando la IP del contenedor en vez de su nombre | Nunca hardcodees IPs de contenedores — usa siempre el nombre del servicio/contenedor como hostname dentro de una red user-defined |

# 8. Registry

**Un Docker Registry es un almacén centralizado** donde se guardan y distribuyen las imágenes Docker.

> **Analogía:** Si Docker es el sistema de mensajería que mueve contenedores entre sitios, el Registry es el **centro logístico**. Sin él, no podrías compartir tus imágenes con otros desarrolladores ni desplegarlas en servidores de producción de forma sistemática — tendrías que copiar archivos manualmente, perdiendo versionado y trazabilidad.

El flujo de trabajo se basa en tres acciones principales:
- **Login:** te identificas ante el registro.
- **Push:** subes una imagen local desde tu máquina al registro.
- **Pull:** descargas una imagen del registro a tu máquina.

**El concepto de "Tagging" (etiquetado):**
Para subir una imagen, su nombre debe seguir un formato específico para que Docker sepa exactamente a dónde enviarla:

```text
[usuario_o_url_servidor]/[nombre_imagen]:[etiqueta]
```

## Tipos de Registry

| Tipo | Descripción | Ejemplo |
|---|---|---|
| **Público** | Accesible para todos | Docker Hub |
| **Privado** | Solo accesible a tu organización | Harbor, AWS ECR, GCP Artifact Registry, Azure ACR |
| **Local** | Registry corriendo en tu propia máquina o red interna | `docker run -d -p 5000:5000 registry` |

> **Criterio de decisión para producción:** Docker Hub público está bien para proyectos open source o personales. En entornos empresariales, usa siempre un registry **privado** (ECR/ACR/GCP Artifact Registry/Harbor) — entre otras razones, porque Docker Hub aplica **rate limits** de pull para cuentas no autenticadas y planes gratuitos, lo cual puede romper despliegues en CI/CD si no estás autenticado o excedes el límite.

## Comandos

```bash
# Iniciar sesión
docker login
docker login registry.example.com

# Cerrar sesión
docker logout

# Buscar imágenes en Docker Hub (nombre, descripción, stars, si es oficial)
docker search mysql

# Descargar imágenes
docker pull nginx
docker pull usuario/miapp:1.0

# Etiquetar y subir una imagen propia
docker tag miapp:1.0 usuario/miapp:1.0
docker push usuario/miapp:1.0

# Etiquetar apuntando a un registry privado específico
docker tag miapp:1.0 registry.example.com/usuario/miapp:1.0

# Listar / eliminar imágenes locales
docker images
docker rmi miapp:1.0

# Levantar un Registry local (útil para testing o redes internas)
docker run -d -p 5000:5000 --name registry registry:2
docker tag miapp:1.0 localhost:5000/miapp:1.0
docker push localhost:5000/miapp:1.0
docker pull localhost:5000/miapp:1.0
```

> **🚨 Buena práctica de versionado que el documento original no mencionaba:** **nunca uses solo `latest` en producción.** `docker pull miapp:latest` no garantiza qué versión exacta obtienes — `latest` es simplemente un tag más, no un puntero especial a "la versión más reciente y estable". Usa versionado semántico explícito (`miapp:1.4.2`) o el SHA del commit (`miapp:a3f9c21`) para que cada despliegue sea reproducible y auditable.
