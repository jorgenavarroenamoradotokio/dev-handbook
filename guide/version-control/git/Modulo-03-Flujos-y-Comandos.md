---
id: "git-03"
title: "Flujos y Comandos"
technology: "git"
category: "version-control"
type: "module"
module: 3
versions: []
content: "in_progress"
technical_review: "pending"
validation: "pending"
freshness: "unknown"
---

[Índice de la serie](README.md)

# 6. Estrategias de Branching

## GitFlow

Diseñado por Vincent Driessen (2010). Ideal para proyectos con releases planificadas y versionado explícito.

```mermaid
gitGraph
   commit id: "init"
   branch develop
   checkout develop
   commit id: "setup proyecto"

   branch feature/login
   checkout feature/login
   commit id: "feat: formulario login"
   commit id: "feat: validación"
   checkout develop
   merge feature/login id: "merge feature/login"

   branch release/1.0.0
   checkout release/1.0.0
   commit id: "chore: bump version 1.0.0"
   commit id: "fix: corrección QA"
   checkout main
   merge release/1.0.0 id: "v1.0.0" tag: "v1.0.0"
   checkout develop
   merge release/1.0.0 id: "back-merge release"

   checkout main
   branch hotfix/xss-fix
   commit id: "fix: sanitizar inputs XSS"
   checkout main
   merge hotfix/xss-fix id: "v1.0.1" tag: "v1.0.1"
   checkout develop
   merge hotfix/xss-fix id: "back-merge hotfix"
```

**Comandos con la extensión `git-flow`:**

```bash
# Instalar (macOS)
brew install git-flow-avh

# Inicializar en el repositorio (acepta nombres por defecto con -d)
git flow init -d

# Ciclo de vida de una feature
git flow feature start nueva-funcionalidad    # Crea y cambia a feature/nueva-funcionalidad
# ... desarrollo y commits ...
git flow feature finish nueva-funcionalidad   # Merge a develop, borra la rama feature

# Ciclo de vida de un release
git flow release start 2.1.0                  # Crea release/2.1.0 desde develop
# ... commits de preparación, bump de versión, QA ...
git flow release finish 2.1.0                 # Merge a main Y develop, crea tag v2.1.0

# Ciclo de vida de un hotfix
git flow hotfix start fix-sql-injection       # Crea hotfix desde main
git flow hotfix finish fix-sql-injection      # Merge a main Y develop, crea tag
```

## GitHub Flow

Flujo simplificado para despliegue continuo. Solo existe `main` y ramas de feature/fix con vida corta.

```mermaid
gitGraph
   commit id: "en producción"
   branch feature/nuevo-endpoint
   checkout feature/nuevo-endpoint
   commit id: "feat: GET /products"
   commit id: "test: añadir tests"
   commit id: "docs: documentar endpoint"
   checkout main
   merge feature/nuevo-endpoint id: "merge via PR" tag: "deploy"
   commit id: "en producción 2"
```

**Flujo de trabajo:**

```bash
# 1. Siempre partir de main actualizado
git switch main && git pull

# 2. Crear rama descriptiva
git switch -c feat/stripe-payment-integration

# 3. Commits frecuentes y pequeños
git add src/payments/stripe.service.ts
git commit -m "feat(payments): integrar SDK de Stripe"

# 4. Push y abrir Pull Request en GitHub
git push -u origin feat/stripe-payment-integration
# → Abrir PR en GitHub → Revisión de código → CI pasa → Merge

# 5. Limpiar después del merge
git switch main
git pull
git branch -d feat/stripe-payment-integration
```

## Trunk-Based Development (TBD)

Estándar en Google, Meta y empresas con alto volumen de deploys. Todos los desarrolladores integran a `main` (trunk) varias veces al día. Se apoya en **feature flags** para ocultar funcionalidades incompletas.

```mermaid
gitGraph
   commit id: "deploy #1"
   commit id: "feat: flag=off" tag: "deploy #2"
   commit id: "fix: hotfix"
   commit id: "feat: flag=on" tag: "deploy #3"
   commit id: "refactor"
   commit id: "feat: flag=off 2" tag: "deploy #4"
```

**Conceptos clave de TBD:**

```bash
# Las ramas de feature son muy cortas (< 2 días) o no existen

# Uso de feature flags en código:
# if (featureFlags.isEnabled('new-checkout-flow')) { ... }

# Commits directos a main con tests sólidos
git switch main
git pull --rebase
# ... cambio pequeño ...
git push  # CI/CD despliega automáticamente si pasa
```

## Tabla Comparativa de Estrategias

| Criterio | GitFlow | GitHub Flow | Trunk-Based Dev |
|---|---|---|---|
| **Complejidad** | Alta | Baja | Media |
| **Nº de ramas activas** | 5+ tipos | 2 (main + feature) | 1-2 (main + short-lived) |
| **Frecuencia de releases** | Planificada (semanal/mensual) | Continua (diaria) | Continua (múltiple/día) |
| **Ideal para** | Apps con versiones, móviles, librerías | SaaS, APIs, proyectos web | Equipos maduros con CI/CD robusto |
| **Requiere** | Disciplina de flujo | PRs y revisión de código | Feature flags, tests exhaustivos |
| **Riesgo de merge conflicts** | Alto (ramas de larga vida) | Bajo | Muy bajo |
| **Curva de aprendizaje** | Alta | Baja | Media-Alta |

# 7. Git Hooks: Automatización en Producción

Los hooks son scripts que Git ejecuta automáticamente antes o después de eventos. Son la base de la **automatización de calidad** en equipos profesionales.

```mermaid
flowchart LR
    A["git commit"] --> B{"pre-commit\nhook"}
    B -->|"❌ exit 1"| C["Commit ABORTADO\n(muestra error)"]
    B -->|"✅ exit 0"| D{"commit-msg\nhook"}
    D -->|"❌ exit 1"| E["Commit ABORTADO\n(mensaje inválido)"]
    D -->|"✅ exit 0"| F["Commit CREADO"]
    F --> G{"post-commit\nhook"}
    G --> H["Notificaciones,\nlogs, etc."]

    I["git push"] --> J{"pre-push\nhook"}
    J -->|"❌ exit 1"| K["Push ABORTADO\n(tests fallidos)"]
    J -->|"✅ exit 0"| L["Push EJECUTADO"]
```

## Hooks más útiles en producción

| Hook | Cuándo se ejecuta | Casos de uso |
|---|---|---|
| `pre-commit` | Antes de crear el commit | Linting, formateo, detección de secrets |
| `commit-msg` | Después de escribir el mensaje | Validar Conventional Commits |
| `pre-push` | Antes de enviar al remoto | Ejecutar tests, comprobar rama destino |
| `post-commit` | Después del commit | Notificaciones internas |
| `post-merge` | Después de un merge | Instalar dependencias si cambia package.json |
| `pre-rebase` | Antes del rebase | Evitar rebase en ramas protegidas |

**Ejemplo real: hook `pre-commit` con linting y detección de secrets**

```bash
#!/bin/sh
# .githooks/pre-commit
# Instalar: git config core.hooksPath .githooks

set -e  # Salir inmediatamente si algún comando falla

echo "🔍 Ejecutando pre-commit checks..."

# 1. Linting con ESLint (solo archivos en staging)
STAGED_JS=$(git diff --cached --name-only --diff-filter=ACM | grep -E '\.(js|ts|jsx|tsx)$' || true)
if [ -n "$STAGED_JS" ]; then
  echo "  → Ejecutando ESLint..."
  npx eslint $STAGED_JS --max-warnings=0 || {
    echo "❌ ESLint encontró errores. Corrígelos antes de hacer commit."
    exit 1
  }
fi

# 2. Detección de secrets con truffleHog o detect-secrets
if command -v detect-secrets-hook &> /dev/null; then
  echo "  → Escaneando por secrets..."
  git diff --cached | detect-secrets-hook --baseline .secrets.baseline || {
    echo "❌ Posible secret detectado. Revisa los cambios."
    exit 1
  }
fi

# 3. Evitar commits de archivos de entorno
if git diff --cached --name-only | grep -qE '^\.env$|^\.env\.(local|production|staging)$'; then
  echo "❌ No hagas commit de archivos .env directamente."
  exit 1
fi

echo "✅ pre-commit checks pasados."
```

**Ejemplo real: hook `commit-msg` validando Conventional Commits**

```bash
#!/bin/sh
# .githooks/commit-msg

COMMIT_MSG_FILE=$1
COMMIT_MSG=$(cat "$COMMIT_MSG_FILE")

# Patrón de Conventional Commits
PATTERN="^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\(.+\))?(!)?: .{1,72}"

if ! echo "$COMMIT_MSG" | grep -qE "$PATTERN"; then
  echo ""
  echo "❌ Mensaje de commit inválido."
  echo "   Formato requerido: <tipo>[alcance]: <descripción>"
  echo "   Ejemplo: feat(auth): implementar login con Google"
  echo "   Tipos: feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert"
  echo ""
  exit 1
fi
```

**Ejemplo real: hook `post-merge` para instalar dependencias automáticamente**

```bash
#!/bin/sh
# .githooks/post-merge
# Se ejecuta después de git pull o git merge

CHANGED_FILES=$(git diff-tree -r --name-only --no-commit-id ORIG_HEAD HEAD)

check_run() {
  echo "$CHANGED_FILES" | grep -q "$1" && echo "  → $2" && eval "$3"
}

check_run "package-lock.json" "Instalando dependencias npm..." "npm ci"
check_run "requirements.txt"  "Instalando dependencias Python..." "pip install -r requirements.txt"
check_run "Gemfile.lock"      "Instalando gemas Ruby..." "bundle install"
```

**Compartir hooks con el equipo (recomendado):**

```bash
# Crear directorio versionado
mkdir .githooks
# ... crear los scripts ...
chmod +x .githooks/*

# Configurar en el repo (local)
git config core.hooksPath .githooks

# O mejor: automatizar en el setup del proyecto (package.json)
# "scripts": { "prepare": "git config core.hooksPath .githooks" }
```

# 8. Comandos Esenciales

## Configuración e Inicialización

```bash
# Inicializar un repositorio nuevo
git init
git init --initial-branch=main  # Especificar nombre de rama inicial

# Clonar un repositorio
git clone https://github.com/org/repo.git
git clone https://github.com/org/repo.git mi-carpeta  # En directorio específico
git clone --depth=1 https://github.com/org/repo.git   # Shallow clone (sin historial completo, más rápido)
git clone --branch develop https://github.com/org/repo.git  # Clonar una rama específica

# Ver configuración activa con su origen
git config --list --show-origin

# Ayuda integrada
git help <comando>
git <comando> --help  # Equivalente
```

## Staging y Commits

```bash
# Añadir al staging
git add archivo.ts                 # Un archivo específico
git add src/                       # Todo un directorio
git add .                          # Todo lo modificado/nuevo
git add -p                         # Interactivo: elige hunks específicos (⭐ muy útil)
git add -u                         # Solo archivos ya rastreados (no nuevos)

# Ver el estado
git status
git status -s                      # Formato compacto

# Commits
git commit -m "feat: mensaje"
git commit                         # Abre el editor para mensaje multilínea
git commit -am "fix: mensaje"      # add + commit (solo archivos ya rastreados)
git commit --amend                 # Modificar el último commit
git commit --amend --no-edit       # Añadir al último commit sin cambiar el mensaje
git commit --fixup <hash>          # Marcar como fixup de otro commit (para rebase -i autosquash)
```

## Historial y Comparación

```bash
# Log con formato útil
git log --oneline --graph --decorate --all       # Vista gráfica completa
git log --oneline -10                             # Últimos 10 commits
git log --author="Ana"                            # Filtrar por autor
git log --since="2 weeks ago" --until="yesterday" # Rango de fechas
git log -p --follow -- ruta/al/archivo            # Historial de un archivo con diffs

# Shortlog — resumen por autor
git shortlog -sn --all            # Conteo de commits por autor (todos los commits)

# Diff
git diff                          # Working directory vs Staging
git diff --staged                 # Staging vs último commit
git diff main..feature            # Entre dos ramas
git diff HEAD~3..HEAD             # Últimos 3 commits
git diff --stat                   # Resumen de archivos cambiados

# Show
git show <hash>                   # Detalles de un commit
git show <hash>:ruta/archivo      # Contenido de un archivo en ese commit
git show v1.0.0                   # Detalles de un tag anotado

# Blame — auditoría de líneas
git blame archivo.ts
git blame -L 20,40 archivo.ts     # Solo líneas 20 a 40
git blame --ignore-rev <hash>     # Ignorar un commit de reformateo masivo

# Describe — versión legible del commit actual
git describe --tags --long
```

## Repositorios Remotos

```bash
# Gestión de remotos
git remote -v                                      # Listar remotos con URLs
git remote add origin https://github.com/org/repo.git
git remote add upstream https://github.com/original/repo.git  # Para forks
git remote set-url origin https://nuevo-url.git
git remote remove upstream
git remote rename origin nuevo-nombre

# Fetch — descarga sin integrar
git fetch origin                   # Actualiza origin/* localmente
git fetch --all                    # Todos los remotos
git fetch --prune                  # Elimina refs de ramas remotas ya borradas

# Pull — fetch + integración
git pull                           # Según pull.rebase config
git pull --rebase                  # Siempre rebase (historial limpio)
git pull --no-rebase               # Siempre merge
git pull origin main --rebase      # Explícito

# Push
git push origin main
git push -u origin feature/nueva   # Establece upstream tracking
git push --force-with-lease        # Force push SEGURO (falla si hubo cambios remotos)
git push --tags                    # Enviar todos los tags
git push origin :rama-a-eliminar   # Eliminar rama remota
git push origin --delete rama      # Alternativa para eliminar rama remota
```

## Ramas, Merge y Rebase

```bash
# Branch
git branch                         # Listar locales
git branch -a                      # Listar todas (locales + remotas)
git branch -vv                     # Listar con info de upstream y estado
git branch nueva-rama
git branch -d rama                 # Borrar (solo si ya mergeada)
git branch -D rama                 # Borrar forzado
git branch -m nuevo-nombre         # Renombrar rama actual
git branch --merged main           # Ver ramas ya mergeadas en main

# Switch (moderno, reemplaza checkout para cambio de ramas)
git switch main
git switch -c nueva-rama           # Crear y cambiar
git switch -c nueva desde-commit   # Crear desde un commit específico

# Merge
git merge feature/login            # Merge desde rama actual
git merge --no-ff feature/login    # Siempre crear merge commit (sin fast-forward)
git merge --squash feature/login   # Squash todos los commits en uno
git merge --abort                  # Abortar merge con conflictos

# Rebase
git rebase main                    # Rebase de la rama actual sobre main
git rebase -i HEAD~5               # Rebase interactivo: editar los últimos 5 commits
git rebase --onto main old-base    # Mover commits a nueva base
git rebase --continue              # Continuar tras resolver conflictos
git rebase --abort                 # Cancelar rebase en curso

# Cherry-pick
git cherry-pick <hash>             # Aplicar un commit específico
git cherry-pick <hash1>..<hash2>   # Rango de commits
git cherry-pick --no-commit <hash> # Aplica cambios sin crear commit
git cherry-pick --abort

# Tags
git tag v1.0.0                     # Tag ligero
git tag -a v1.0.0 -m "Release 1.0" # Tag anotado (recomendado para releases)
git tag -a v1.0.0 <hash>           # Tag en un commit específico
git tag -d v1.0.0                  # Borrar tag local
git push origin --delete v1.0.0   # Borrar tag remoto
```

**Opciones del rebase interactivo (`git rebase -i`):**

| Comando | Abrev. | Acción |
|---|---|---|
| `pick` | `p` | Mantener el commit tal como está |
| `reword` | `r` | Mantener el commit pero editar el mensaje |
| `edit` | `e` | Pausar para modificar el commit (amend) |
| `squash` | `s` | Combinar con el commit anterior (fusiona mensajes) |
| `fixup` | `f` | Combinar con el anterior (descarta este mensaje) |
| `drop` | `d` | Eliminar el commit del historial |
| `exec` | `x` | Ejecutar un comando de shell tras el commit |

## Deshacer Cambios: Reset, Revert y Restore

> ⚠️ **Regla de oro:** `git revert` es siempre seguro en ramas compartidas. `git reset --hard` en commits ya publicados romperá el historial de tus compañeros.

```bash
# RESTORE — deshacer cambios sin tocar el historial
git restore archivo.ts              # Descarta cambios en working directory
git restore .                       # Descarta TODOS los cambios locales
git restore --staged archivo.ts     # Quita del staging (unstage)
git restore --source=HEAD~2 archivo.ts  # Restaura el contenido de hace 2 commits

# RESET — mover el puntero de la rama
git reset --soft HEAD~1    # Deshace el último commit; cambios quedan en staging
git reset --mixed HEAD~1   # (por defecto) Deshace commit; cambios en working dir
git reset --hard HEAD~1    # ⚠️ Deshace commit y ELIMINA los cambios locales

# REVERT — crear un nuevo commit que invierte los cambios (SEGURO en shared branches)
git revert HEAD                 # Revertir el último commit
git revert <hash>               # Revertir un commit específico
git revert <hash1>..<hash2>     # Revertir un rango
git revert --no-commit <hash>   # Aplica la inversión sin crear commit todavía
```

**Tabla comparativa: cuándo usar cada uno**

| Comando | Modifica historial | Seguro en rama compartida | Caso de uso |
|---|---|---|---|
| `git restore` | No | ✅ Sí | Descartar cambios no commiteados |
| `git reset --soft` | Sí (local) | ⚠️ Solo antes de push | Reorganizar el último commit |
| `git reset --mixed` | Sí (local) | ⚠️ Solo antes de push | Deshacer commit, editar y rehacer |
| `git reset --hard` | Sí (local) | ❌ Nunca después de push | Descartar commits y cambios locales |
| `git revert` | No (añade commits) | ✅ Sí | Deshacer cambios en producción |

**Diagrama del comportamiento de reset:**

```
Historial:  A --- B --- C --- D  (HEAD)

git reset --soft  B:  A --- B  (HEAD)   Cambios de C,D → Staging
git reset --mixed B:  A --- B  (HEAD)   Cambios de C,D → Working Dir
git reset --hard  B:  A --- B  (HEAD)   Cambios de C,D → 🗑️ ELIMINADOS
```

## Herramientas de Productividad

**Git Stash — trabajo temporal en pausa**

```bash
git stash                           # Guarda todo (tracked + staged)
git stash push -m "WIP: login form" # Con mensaje descriptivo (recomendado)
git stash push -u                   # Incluye archivos untracked
git stash list                      # Ver todos los stashes
git stash show -p stash@{0}         # Ver el diff del stash más reciente
git stash apply stash@{1}           # Aplicar sin eliminar del stash
git stash pop                       # Aplicar el más reciente y eliminarlo
git stash drop stash@{1}            # Eliminar un stash específico
git stash clear                     # Eliminar TODOS (⚠️ irreversible)
git stash branch mi-rama stash@{0} # Crear rama a partir de un stash
```

**Git Reflog — la red de seguridad definitiva**

```bash
# Muestra TODOS los movimientos de HEAD, incluso los que ya no aparecen en git log
git reflog
git reflog --date=relative          # Con fechas relativas

# Recuperar un commit "perdido" tras un reset --hard
git reflog                          # Encontrar el hash del commit perdido
git reset --hard <hash-perdido>     # Restaurarlo
# O crear una rama desde él:
git switch -c recuperado <hash-perdido>
```

**Git Clean — limpiar archivos no rastreados**

```bash
git clean -n          # Dry run: muestra qué se eliminaría (SIEMPRE hacer primero)
git clean -f          # Eliminar archivos no rastreados
git clean -fd         # Eliminar también directorios
git clean -fX         # Eliminar solo archivos en .gitignore
git clean -fdx        # Eliminar TODO (no rastreados + en .gitignore)
```

**Git Grep — búsqueda en el repositorio**

```bash
git grep "TODO"                     # Buscar en archivos del commit actual
git grep -n "console.log"           # Con número de línea
git grep -i "error"                 # Case-insensitive
git grep "password" -- "*.ts"       # Solo en archivos .ts
git grep "api_key" HEAD~10          # Buscar en un commit anterior
git grep -l "deprecated"            # Solo nombres de archivos
```

**Git Alias — atajos avanzados**

```bash
# Log visual completo
git config --global alias.lg "log --graph --pretty=format:'%Cred%h%Creset -%C(yellow)%d%Creset %s %Cgreen(%cr) %C(bold blue)<%an>%Creset' --abbrev-commit"

# Buscar el commit que introdujo una cadena de texto
git config --global alias.find-bug "log -S"
# Uso: git find-bug "nombre_de_función"

# Ver archivos modificados en el último commit
git config --global alias.changed "diff-tree --no-commit-id -r --name-status HEAD"

# Push seguro por defecto
git config --global alias.pushsafe "push --force-with-lease"

# Deshacer el último commit con los cambios en staging
git config --global alias.undo "reset HEAD~1 --mixed"
```
