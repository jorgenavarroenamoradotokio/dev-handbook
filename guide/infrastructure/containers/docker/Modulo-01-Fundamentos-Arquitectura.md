---
id: "docker-01"
title: "Fundamentos Arquitectura"
technology: "docker"
category: "infrastructure"
type: "module"
module: 1
versions: []
content: "in_progress"
technical_review: "pending"
validation: "pending"
freshness: "unknown"
---

[Índice de la serie](README.md)

# 1. Introducción

**Docker es una plataforma de virtualización ligera basada en contenedores** que permite empaquetar una aplicación junto con todo lo que necesita para ejecutarse (código, dependencias, librerías, runtime) en una unidad estándar llamada **contenedor**, lo que facilita promover el mismo artefacto entre desarrollo, staging y producción.

**¿Por qué importa esto en el mundo real?** El problema que Docker resuelve no es nuevo: *"en mi máquina funciona"*. Antes de los contenedores, una app podía fallar en producción por tener una versión distinta de una librería, una variable de entorno mal configurada o un sistema operativo diferente. Docker elimina esa variable al empaquetar el entorno completo junto con el código.

> **Analogía:** Piensa en un contenedor de carga marítimo. No importa si el barco es japonés, el puerto es de Países Bajos o el camión que lo recoge es alemán — el contenedor estándar se mueve igual en cualquier infraestructura. Docker hace lo mismo con el software: empaqueta tu app en una "caja estándar" que corre igual en cualquier servidor con Docker instalado.

Un contenedor incluye:
- **Código** de la aplicación
- **Dependencias** (librerías de terceros)
- **Runtime** (el intérprete o motor: Node.js, JVM, Python, etc.)
- **Variables de entorno**
- **Configuración del sistema** mínima necesaria

> **Nota técnica:** Docker no virtualiza hardware como una VM. Comparte el **kernel** del sistema operativo host. Esto es precisamente lo que lo hace más rápido y ligero — y también su principal diferencia arquitectónica frente a una máquina virtual (lo veremos en detalle en la sección 3.6).

## Conceptos Clave

| Concepto | Descripción |
|----------|-------------|
| **Imagen** | Plantilla inmutable de solo lectura con el "molde" de la aplicación |
| **Contenedor** | Una imagen en ejecución; instancia viva y aislada |
| **Dockerfile** | Receta en texto que define cómo se construye una imagen |
| **Volumen** | Mecanismo de persistencia de datos, independiente del ciclo de vida del contenedor |
| **Network** | Capa de comunicación entre contenedores y con el exterior |
| **Registry** | Repositorio remoto o local donde se almacenan y distribuyen imágenes |

## Docker y DevOps

Docker no es solo una herramienta de desarrollo: es un habilitador de cultura DevOps porque:

- **Entornos reproducibles:** Dev, QA y Producción ejecutan exactamente la misma imagen — se elimina la deriva de configuración ("configuration drift").
- **Automatización:** Una imagen se puede construir, testear y desplegar sin intervención manual.
- **Escalabilidad:** Levantar una réplica más de un servicio es tan simple como ejecutar el mismo contenedor N veces.
- **Menos fricción entre equipos:** Desarrollo entrega una imagen, no un manual de instalación de 15 pasos.

## Docker y CI/CD

Docker se integra de forma nativa en pipelines de CI/CD. La imagen se convierte en el **artefacto de entrega** (el "build" versionado) que viaja desde el commit hasta producción sin modificarse.

Flujo típico:
```text
Commit → Build imagen → Test (dentro del contenedor) → Push a Registry → Deploy
```

> **Punto crítico de producción:** La imagen que pasa los tests debe ser **exactamente la misma** que se despliega (mismo `tag`, mismo `SHA256` de capas). Si reconstruyes la imagen entre el test y el deploy, pierdes la garantía de reproducibilidad — es uno de los errores de pipeline más comunes y más difíciles de detectar.

# 2. Instalación de Docker

## Windows

**Requisitos previos:**
- Windows 10/11 (64-bit)
- Virtualización habilitada en BIOS/UEFI
- WSL2 habilitado (recomendado y obligatorio en Windows Home)

**Pasos:**
1. Descarga Docker Desktop: https://www.docker.com/products/docker-desktop
2. Ejecuta el instalador y marca la opción **"Use WSL 2 instead of Hyper-V"**.
3. Reinicia el sistema si se solicita.
4. Verifica la instalación:

```bash
docker -v
docker info
```

> **Nota:** En Windows Home, WSL2 es obligatorio (no hay opción Hyper-V). En Windows Pro/Enterprise puedes elegir, pero WSL2 ofrece mejor rendimiento de I/O en disco para proyectos con bind mounts.

## macOS

**Requisitos previos:**
- macOS 11 o superior
- Procesador Intel o Apple Silicon (M1/M2/M3)

**Pasos:**
1. Descarga Docker Desktop: https://www.docker.com/products/docker-desktop
2. Instala el `.dmg` y mueve Docker a `Applications`.
3. Inicia Docker Desktop.
4. Verifica la instalación:

```bash
docker -v
docker info
```

> **Nota para Apple Silicon:** Si trabajas con imágenes que solo existen para `linux/amd64` (x86), necesitarás emulación vía `--platform linux/amd64` o reconstruir la imagen para `arm64`. Esto puede impactar el rendimiento — no es un detalle menor en equipos M1/M2/M3.

## Linux (Ubuntu/Debian)

```bash
# 1. Actualizar el sistema
sudo apt update
sudo apt upgrade -y

# 2. Instalar dependencias necesarias para añadir repositorios HTTPS
sudo apt install -y ca-certificates curl gnupg lsb-release

# 3. Agregar la clave GPG oficial de Docker
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg

# 4. Agregar el repositorio oficial de Docker
echo \
"deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
https://download.docker.com/linux/ubuntu \
$(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list

# 5. Instalar Docker Engine + plugin de Compose
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# 6. Habilitar Docker al inicio del sistema
sudo systemctl enable docker
sudo systemctl start docker

# 7. Ejecutar Docker sin sudo (recomendado para desarrollo)
sudo usermod -aG docker $USER
newgrp docker

# 8. Verificar instalación
docker -v
docker run hello-world
```

> **🚨 Advertencia de seguridad:** Añadir tu usuario al grupo `docker` (paso 7) es equivalente a darle privilegios de **root** sobre el host. El daemon de Docker corre como root, y cualquier usuario en el grupo `docker` puede montar el filesystem completo del host dentro de un contenedor (`docker run -v /:/host alpine`). En servidores compartidos o de producción, evalúa usar **rootless mode** (`dockerd-rootless`) en lugar de este paso.

# 3. Arquitectura de Docker

La arquitectura de Docker sigue un **modelo cliente-servidor**: tú (o tu script de CI) hablas con un **cliente**, el cliente le pide cosas a un **daemon**, y el daemon es quien realmente crea y gestiona los **objetos** (imágenes, contenedores, redes, volúmenes), pudiendo traer o enviar imágenes a un **Registry**.

```text
Cliente (CLI) → API REST → Daemon (dockerd) → Objetos (imágenes/contenedores/redes/volúmenes)
                                    ↕
                                Registry
```

> **Analogía:** El **Client** es como el mostrador de un restaurante donde pides tu comanda. El **Daemon** es la cocina: recibe el pedido y realmente cocina (crea contenedores, gestiona recursos). El **Registry** es el proveedor de ingredientes al que la cocina recurre cuando no tiene algo en stock (`docker pull`).

## Docker Client

Es la herramienta de línea de comandos (CLI) con la que interactúas directamente. Cuando escribes `docker run`, el cliente traduce ese comando en una petición a la **API REST** del daemon. Un cliente puede comunicarse con un daemon local o con uno remoto (útil para gestionar Docker en un servidor desde tu laptop).

```bash
docker build
docker pull
docker run
docker ps
```

## Docker Daemon (dockerd)

Es el proceso en segundo plano (background) que realmente hace el trabajo pesado.

- **Función:** Escucha peticiones de la API de Docker y gestiona el ciclo de vida completo de imágenes, contenedores, redes y volúmenes.
- **Comunicación:** Puede comunicarse con otros daemons para gestionar servicios de forma distribuida (relevante en Swarm/orquestación).

> **Punto clave para entrevistas técnicas:** El daemon corre con privilegios elevados. Si comprometen el socket de Docker (`/var/run/docker.sock`), comprometen el host completo — no solo un contenedor.

## Docker Objects (Objetos)

Son los elementos que creas y gestionas día a día:

- **Imágenes:** Plantillas de solo lectura con las instrucciones para crear un contenedor. Suelen basarse en otra imagen (ej. una imagen de Python parte de una base Debian/Alpine). Se construyen por **capas (layers)**:

```text
Base OS
 └── Runtime (Java, Python, Node)
      └── Dependencias
           └── Aplicación
```

- **Contenedores:** Instancias ejecutables de una imagen. Son procesos aislados que corren sobre el kernel del host, no máquinas independientes.
- **Volúmenes:** Permiten que los datos persistan aunque el contenedor se elimine. Críticos para bases de datos y archivos compartidos.
- **Redes (Networks):** Permiten la comunicación entre contenedores y con el exterior.
  - `bridge` (por defecto)
  - `host`
  - `none`
  - `overlay` (Swarm/clusters)

## Docker Registry

Es el repositorio donde se almacenan y distribuyen las imágenes.

- **Docker Hub:** Registro público por defecto donde cualquiera puede publicar imágenes.
- **Flujo:** `docker pull` descarga una imagen del registro hacia tu daemon local. `docker push` sube tu imagen al registro.

> Profundizamos en tipos de registry (público, privado, local) en la sección de Registry más adelante en esta guía.

## Arquitectura interna (Linux)

Docker no inventa virtualización nueva: se apoya en funcionalidades que ya existen en el kernel de Linux desde hace años.

| Mecanismo | Qué hace | Analogía |
|-----------|----------|----------|
| **Namespaces** (`PID`, `NET`, `MNT`, `IPC`, `UTS`, `USER`) | Aíslan lo que un proceso puede *ver*: sus propios PIDs, su propia red, su propio filesystem | Es como ponerle a cada inquilino de un edificio una llave que solo abre su apartamento — viven en el mismo edificio (kernel) pero no se ven entre sí |
| **cgroups** (control groups) | Limitan lo que un proceso puede *consumir*: CPU, RAM, I/O | Es el medidor de luz y agua de cada apartamento: pones un límite de consumo aunque comparten la misma red eléctrica del edificio |
| **Union File Systems** (OverlayFS) | Permiten apilar capas de solo lectura + una capa de escritura encima | Como hojas de papel transparente apiladas: cada capa añade algo, pero solo la última (de arriba) se puede escribir |

> **Por qué importa:** Esto explica por qué Docker en Linux es nativo y eficiente, mientras que en Windows/macOS necesita una VM ligera (la que gestiona Docker Desktop) para tener un kernel Linux disponible.

## Docker vs Máquinas Virtuales

| Característica | Docker (Contenedores) | Máquinas Virtuales |
|---|---|---|
| Kernel | Comparte el del host | Kernel propio por VM |
| Peso | Ligero (MBs) | Pesado (GBs) |
| Arranque | Segundos (o menos) | Minutos |
| Aislamiento | A nivel de proceso (namespaces/cgroups) | A nivel de hardware virtualizado (hypervisor) |
| Caso de uso ideal | Microservicios, apps cloud-native | SO completos, cargas que requieren aislamiento total de kernel |

> **Matiz importante para nivel senior:** El aislamiento de Docker es **más débil** que el de una VM, porque comparten kernel. Una vulnerabilidad de "container escape" (fuga del contenedor) compromete el host directamente. Una VM, al tener su propio kernel, añade una capa extra de aislamiento. Esto es relevante en entornos multi-tenant: por eso existen soluciones híbridas como **Kata Containers** o **gVisor**, que dan aislamiento tipo VM con la velocidad de un contenedor.

## Docker y Orquestación

Cuando pasas de "un contenedor en mi laptop" a "cientos de contenedores en producción, en varios servidores", necesitas un **orquestador**:

- **Docker Swarm** (nativo de Docker, más simple, menos adoptado en la industria)
- **Kubernetes** (el estándar de facto de la industria; más complejo, pero con un ecosistema mucho mayor)

> No profundizamos en orquestación en esta guía — es un tema independiente que merece su propia guía dedicada.

## EXPOSE vs ports

| `EXPOSE` (Dockerfile) | `-p` / `ports` (runtime) |
|---|---|
| Documenta qué puerto usa la app | Publica realmente el puerto hacia el host |
| Vive en la **imagen** | Se aplica en **runtime** (`docker run` o Compose) |
| No abre nada por sí solo | Sin esto, el puerto no es accesible desde fuera del contenedor |

> **Error común:** Pensar que `EXPOSE 3000` en el Dockerfile hace que tu app sea accesible desde el host. **No es así.** `EXPOSE` es metadata informativa (útil para otras herramientas y para quien lea el Dockerfile). El puerto solo se publica realmente con `-p host:contenedor` en `docker run`, o con `ports:` en Compose.

## Portabilidad entre entornos

Fija el digest de la imagen probada y registra la plataforma de destino. El mismo artefacto conserva su contenido, pero el kernel, los límites del host, los volúmenes y los servicios externos pueden cambiar su comportamiento. Comprueba en staging la arquitectura, los permisos del volumen y los límites de memoria con la misma configuración del despliegue.

[Referencia oficial](https://docs.docker.com/build/building/multi-platform/)
