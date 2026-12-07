---
id: "git-02"
title: "Configuracion y Commits"
technology: "git"
category: "version-control"
type: "module"
module: 2
versions: []
content: "in_progress"
technical_review: "pending"
validation: "pending"
freshness: "unknown"
---

[Índice de la serie](README.md)

# 4. Configuración de Git

## Niveles de Configuración

Los niveles tienen precedencia: **local** sobreescribe **global**, que sobreescribe **system**.

```bash
# SYSTEM: /etc/gitconfig — todos los usuarios del SO
git config --system core.autocrlf input

# GLOBAL: ~/.gitconfig — todos los repos del usuario actual
git config --global user.name "Ana García"
git config --global user.email "ana@empresa.com"

# LOCAL: .git/config — solo este repositorio
git config --local core.hooksPath .githooks

# Ver qué valor está en efecto y de dónde viene
git config --show-origin user.email
```

## Tabla de Directivas Clave

| Directiva | Valores | Descripción | Recomendación |
|---|---|---|---|
| `user.name` | String | Nombre del autor en cada commit | Obligatorio |
| `user.email` | Email | Correo del autor en cada commit | Obligatorio |
| `core.editor` | `vim`, `nano`, `code --wait` | Editor para mensajes de commit | `code --wait` en equipos modernos |
| `core.autocrlf` | `true` (Win) / `input` (Unix) | Conversión de saltos de línea | `input` en Linux/Mac; `true` en Windows |
| `core.fileMode` | `true` / `false` | Rastrea cambios de permisos de archivo | `false` en entornos mixtos |
| `pull.rebase` | `true` / `false` / `merges` | Estrategia al hacer `git pull` | `true` para historial limpio |
| `fetch.prune` | `true` / `false` | Elimina automáticamente ramas remotas borradas | `true` recomendado |
| `merge.conflictstyle` | `merge` / `diff3` / `zdiff3` | Formato del marcador de conflicto | `zdiff3` (muestra ancestro común) |
| `rebase.autosquash` | `true` / `false` | Aplica automáticamente fixup!/squash! | `true` en flujos con rebase |
| `diff.algorithm` | `myers` / `patience` / `histogram` | Algoritmo de diff | `histogram` para diffs más legibles |
| `init.defaultBranch` | `main` / `master` | Nombre de la rama inicial | `main` (estándar moderno) |
| `commit.gpgsign` | `true` / `false` | Firma todos los commits automáticamente | `true` en producción |
| `core.hooksPath` | Ruta relativa | Directorio personalizado de hooks (versionable) | `.githooks/` para compartir en equipo |
| `alias.*` | Comandos | Atajos personalizados | Ver sección de alias |

**Configuración global recomendada para un equipo profesional:**

```bash
# Identidad
git config --global user.name "Ana García"
git config --global user.email "ana@empresa.com"

# Comportamiento
git config --global init.defaultBranch main
git config --global pull.rebase true          # pull = fetch + rebase, no merge
git config --global fetch.prune true          # limpia ramas remotas eliminadas
git config --global rebase.autosquash true    # aplica fixup! automáticamente

# Calidad de diffs y conflictos
git config --global merge.conflictstyle zdiff3 # muestra la versión ancestro
git config --global diff.algorithm histogram

# Editor y paginador
git config --global core.editor "code --wait"
git config --global core.pager "delta"         # instalar: brew install git-delta

# Alias de productividad
git config --global alias.st status
git config --global alias.co checkout
git config --global alias.br branch
git config --global alias.lg "log --oneline --graph --decorate --all"
git config --global alias.undo "reset HEAD~1 --mixed"
git config --global alias.fixup "commit --fixup"
```

## Seguridad: Firma de Commits con GPG/SSH

En entornos de producción, un atacante podría suplantar tu identidad en un commit (el campo `user.name` es solo texto). La firma criptográfica garantiza la autenticidad.

**Opción A: Firma con GPG (método clásico)**

```bash
# 1. Generar par de claves GPG
gpg --full-generate-key
# Elige: RSA and RSA, 4096 bits, sin expiración para uso personal

# 2. Obtener el ID de la clave
gpg --list-secret-keys --keyid-format=long
# → sec   rsa4096/3AA5C34371567BD2  (el ID es: 3AA5C34371567BD2)

# 3. Configurar Git para usar esta clave
git config --global user.signingkey 3AA5C34371567BD2
git config --global commit.gpgsign true      # firmar TODOS los commits
git config --global tag.gpgsign true         # firmar TODOS los tags

# 4. Exportar la clave pública a GitHub/GitLab
gpg --armor --export 3AA5C34371567BD2
# Pega la salida en: GitHub → Settings → SSH and GPG keys → New GPG key

# 5. Verificar la firma de un commit
git log --show-signature -1
```

**Opción B: Firma con SSH (método moderno, recomendado desde Git 2.34)**

```bash
# 1. Configurar la clave SSH existente para firma
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true

# 2. Crear el archivo de claves permitidas (para verificación local)
mkdir -p ~/.config/git
echo "ana@empresa.com namespaces=\"git\" $(cat ~/.ssh/id_ed25519.pub)" \
  >> ~/.config/git/allowed_signers
git config --global gpg.ssh.allowedSignersFile ~/.config/git/allowed_signers

# 3. Verificar
git log --show-signature -1
```

> **💡 Tip de Producción:** En GitHub, activa "Vigilant mode" en Settings → SSH and GPG keys. Esto marca los commits NO firmados de tu cuenta como "Unverified", dificultando suplantaciones.

# 5. Convenciones de Commits (Conventional Commits)

El estándar [Conventional Commits](https://www.conventionalcommits.org) permite automatizar changelogs, versionado semántico (SemVer) y la generación de release notes.

**Formato:**

```
<tipo>[alcance opcional]: <descripción corta>

[cuerpo opcional — explica el "por qué", no el "qué"]

[pie opcional — referencias a issues, breaking changes]
```

## Tipos y su impacto en SemVer

| Tipo | Descripción | Impacto SemVer |
|---|---|---|
| `feat` | Nueva funcionalidad | MINOR (1.x.0) |
| `fix` | Corrección de bug | PATCH (1.0.x) |
| `feat!` o `BREAKING CHANGE:` en el pie | Cambio que rompe compatibilidad | MAJOR (x.0.0) |
| `docs` | Solo documentación | Sin versión |
| `style` | Formato, espacios, punto y coma | Sin versión |
| `refactor` | Reestructuración sin fix ni feat | Sin versión |
| `perf` | Mejora de rendimiento | PATCH |
| `test` | Añadir o corregir tests | Sin versión |
| `build` | Sistema de build, dependencias | Sin versión |
| `ci` | Configuración de CI/CD | Sin versión |
| `chore` | Tareas de mantenimiento | Sin versión |
| `revert` | Revertir un commit anterior | Depende del commit revertido |

**Ejemplos reales de commits bien formados:**

```bash
# ✅ CORRECTO — Feature con alcance
git commit -m "feat(auth): implementar login con OAuth2 Google

Añade proveedor Google al flujo de autenticación. Utiliza
la librería passport-google-oauth20.

Closes #142"

# ✅ CORRECTO — Fix con breaking change
git commit -m "fix!: cambiar formato de respuesta del endpoint /users

BREAKING CHANGE: el campo 'nombre' ha sido renombrado a 'fullName'
para alinear con el estándar de la API REST corporativa.
Los consumidores deben actualizar sus integraciones."

# ❌ INCORRECTO — Mensajes vagos (antipatrón)
git commit -m "fix"
git commit -m "cambios"
git commit -m "WIP"
git commit -m "arreglado el bug ese"
```

**Herramientas que leen Conventional Commits:**

```bash
# standard-version: genera CHANGELOG.md y hace bump de versión automático
npx standard-version

# commitlint: valida el formato en el hook commit-msg (ver sección Hooks)
npm install --save-dev @commitlint/cli @commitlint/config-conventional
```
