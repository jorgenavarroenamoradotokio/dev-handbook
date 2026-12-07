---
id: "git-01"
title: "Modelo de Objetos"
technology: "git"
category: "version-control"
type: "module"
module: 1
versions: []
content: "in_progress"
technical_review: "pending"
validation: "pending"
freshness: "unknown"
---

[Índice de la serie](README.md)

# 1. Introducción y Filosofía de Diseño

Git es un **sistema de control de versiones distribuido** (DVCS) creado por Linus Torvalds en 2005 para gestionar el kernel de Linux. Su filosofía se apoya en tres pilares:

- **Distribuido**: Cada desarrollador posee una copia completa del historial. No existe un único punto de fallo.
- **Basado en snapshots, no en diffs**: A diferencia de SVN o CVS que almacenan deltas, Git guarda una instantánea completa del árbol de ficheros en cada commit (optimizando con punteros a blobs no modificados).
- **Integridad criptográfica**: Cada objeto se identifica con su hash SHA-1 (en tránsito a SHA-256). Es imposible modificar el historial sin que Git lo detecte.

## Características Clave

| Característica | Descripción |
|---|---|
| **Distribuido** | Copia local completa del historial; operaciones offline sin dependencia de red |
| **Snapshots** | Cada commit es una foto del proyecto completo, no un diff incremental |
| **Ramas ligeras** | Crear una rama es simplemente crear un puntero de 41 bytes (el hash del commit) |
| **Integridad SHA** | El hash de cada objeto depende de su contenido; cualquier corrupción es detectable |
| **Staging Area** | Área de preparación explícita que da control granular sobre qué va en cada commit |

# 2. Arquitectura Interna: El Modelo de Objetos

Git es, en esencia, una **base de datos de objetos inmutable con direccionamiento por contenido** (*content-addressable storage*). Todo lo que Git almacena se reduce a cuatro tipos de objetos, cada uno identificado por el hash SHA-1 de su contenido.

## Los 4 Tipos de Objetos

| Tipo | Descripción | Almacena |
|---|---|---|
| **Blob** | Contenido puro de un fichero | El contenido binario del archivo (sin nombre ni permisos) |
| **Tree** | Equivale a un directorio | Referencias a blobs (archivos) y otros trees (subdirectorios), con nombres y permisos |
| **Commit** | Snapshot del proyecto en un momento | Referencia al tree raíz, referencia(s) al(los) commit(s) padre(s), autor, committer, fecha y mensaje |
| **Tag** (anotado) | Puntero permanente a un commit | Referencia a un commit, nombre del tag, tagger, fecha y mensaje |

**Inspección directa de objetos:**

```bash
# Ver el tipo de un objeto por su hash
git cat-file -t a1b2c3d4

# Ver el contenido en texto plano de un objeto
git cat-file -p a1b2c3d4

# Ver el tree de un commit específico
git ls-tree HEAD

# Ver el tree de forma recursiva
git ls-tree -r --name-only HEAD
```

**Ejemplo real — trazando un commit hasta el contenido:**

```bash
# 1. Obtenemos el hash del último commit
git log --oneline -1
# → e19c7a1 feat: añadir autenticación JWT

# 2. Inspeccionamos el objeto commit
git cat-file -p e19c7a1
# tree 3b18e5f2...         ← hash del tree raíz
# parent 7c2e9b3a...       ← commit anterior
# author Ana García <ana@empresa.com> 1700000000 +0100
# committer Ana García <ana@empresa.com> 1700000000 +0100
# feat: añadir autenticación JWT

# 3. Inspeccionamos el tree raíz
git cat-file -p 3b18e5f2
# 100644 blob d8e8fca2... .gitignore
# 100644 blob a5c3d219... README.md
# 040000 tree 9f2e1b3c... src

# 4. Llegamos al blob (contenido puro del archivo)
git cat-file -p d8e8fca2
# node_modules/
# .env
# dist/
```

## Diagrama: Flujo de Datos Interno de Git

El siguiente diagrama muestra cómo se relacionan los objetos internos, las áreas de trabajo y el flujo de comandos:

```mermaid
flowchart TD
    subgraph LOCAL["🖥️ Máquina Local"]
        WD["📁 Working Directory\n(Archivos editados)"]
        SA["📋 Staging Area / Index\n(.git/index)"]
        LR["🗄️ Local Repository\n(.git/objects)"]

        subgraph OBJECTS["Objeto Store (.git/objects)"]
            BLOB["🔵 Blob\n(contenido archivo)"]
            TREE["🟢 Tree\n(directorio)"]
            COMMIT["🟠 Commit\n(snapshot + metadata)"]
            TAG["🔴 Tag Anotado\n(release)"]
        end

        subgraph REFS["Referencias (.git/refs)"]
            HEAD["HEAD\n(puntero a rama actual)"]
            BRANCH["refs/heads/main\n(último commit de la rama)"]
            RTAG["refs/tags/v1.0"]
        end
    end

    subgraph REMOTE["☁️ Repositorio Remoto (GitHub/GitLab)"]
        RR["Remote Repository"]
    end

    WD -->|"git add"| SA
    SA -->|"git commit\n(crea blob+tree+commit)"| COMMIT
    COMMIT --> TREE
    TREE --> BLOB
    COMMIT -->|"referencia padre"| COMMIT
    COMMIT --> TAG
    BRANCH -->|"apunta al"| COMMIT
    HEAD -->|"apunta a"| BRANCH

    LR -->|"git push"| RR
    RR -->|"git fetch"| LR
    RR -->|"git pull\n(fetch + merge)"| WD

    SA -->|"git restore --staged"| WD
    LR -->|"git checkout / git restore"| WD
    LR -->|"git reset"| SA

    style LOCAL fill:#1e1e2e,stroke:#89b4fa,color:#cdd6f4
    style REMOTE fill:#1e1e2e,stroke:#a6e3a1,color:#cdd6f4
    style OBJECTS fill:#181825,stroke:#fab387,color:#cdd6f4
    style REFS fill:#181825,stroke:#cba6f7,color:#cdd6f4
```

**Diagrama del protocolo de transferencia de red (git push/fetch):**

```mermaid
sequenceDiagram
    participant C as Cliente (Local)
    participant S as Servidor (Remote)

    C->>S: Handshake: solicita lista de refs (ramas/tags)
    S-->>C: Devuelve lista de commits HEAD por cada ref
    C->>C: Calcula qué objetos tiene el cliente y cuáles faltan
    C->>S: Negocia objetos comunes (have/want protocol)
    S-->>C: Empaqueta solo los objetos necesarios en un packfile (.pack)
    C->>C: Descomprime packfile y almacena objetos en .git/objects
    C->>S: (En push) Envía packfile con objetos nuevos
    S->>S: Valida integridad SHA, actualiza refs
    S-->>C: Confirma éxito o rechaza (reglas de protección de rama)
```

## La Carpeta `.git` Explicada a Fondo

```bash
.git/
├── HEAD              # Apunta a la rama actual: "ref: refs/heads/main"
├── config            # Configuración LOCAL del repositorio
├── index             # Staging Area (binario): árbol de archivos preparados
├── COMMIT_EDITMSG    # Mensaje del último commit (usado por hooks)
├── MERGE_HEAD        # Hash del commit que se está mergeando (durante un merge)
├── MERGE_MSG         # Mensaje propuesto para el merge commit
├── objects/          # Base de datos de objetos (blobs, trees, commits, tags)
│   ├── pack/         # Packfiles: objetos comprimidos juntos para eficiencia
│   └── info/
├── refs/
│   ├── heads/        # Una referencia (archivo con hash) por cada rama local
│   ├── remotes/      # Referencias a ramas remotas (origin/main, etc.)
│   └── tags/         # Referencias a tags
├── logs/
│   ├── HEAD          # Historial de todos los movimientos de HEAD (fuente de reflog)
│   └── refs/heads/   # Historial de cada rama
├── hooks/            # Scripts ejecutados en eventos del ciclo de vida
└── info/
    └── exclude       # Como .gitignore pero local y no versionado
```

# 3. Ciclo de Vida de los Archivos

Git gestiona los archivos a través de tres áreas y cuatro estados:

```mermaid
stateDiagram-v2
    [*] --> Untracked: Archivo nuevo creado

    Untracked --> Staged: git add
    Modified --> Staged: git add
    Staged --> Committed: git commit
    Committed --> Modified: Editar archivo

    Staged --> Untracked: git rm --cached
    Modified --> Modified_clean: git restore (descarta cambios)
    Modified_clean --> Committed: (mismo estado)

    note right of Staged
        El Index (.git/index) registra
        exactamente qué irá en el próximo commit
    end note
    note right of Committed
        El objeto commit ya existe en
        .git/objects con su hash SHA
    end note
```

| Estado | Área | Descripción |
|---|---|---|
| **Untracked** | Working Directory | Git no lo conoce; nunca ha sido añadido |
| **Modified** | Working Directory | Git lo rastrea pero hay cambios no preparados |
| **Staged** | Staging Area (Index) | Cambios marcados para el próximo commit |
| **Committed** | Repository (.git) | Objeto commit creado; forma parte del historial permanente |
