---
id: "git-04"
title: "Conflictos y Recuperacion"
technology: "git"
category: "version-control"
type: "module"
module: 4
versions: []
content: "in_progress"
technical_review: "pending"
validation: "pending"
freshness: "unknown"
---

[Índice de la serie](README.md)

# 9. Resolución Avanzada de Conflictos

## El marcador de conflicto con `zdiff3`

Con `merge.conflictstyle = zdiff3` (recomendado), el conflicto muestra tres secciones:

> ```
> <<<<<<< HEAD (tu rama)
>     const timeout = 5000;
> ||||||| base (ancestro común — solo con zdiff3)
>     const timeout = 3000;
> =======
>     const timeout = 10000;
> >>>>>>> feature/optimizacion
> ```

Esto es crucial: **ves el estado original** (3000ms), así puedes tomar una decisión informada en lugar de elegir a ciegas entre los dos lados.

## Estrategias de merge para resolución automática

```bash
# Usar "nuestra" versión para todos los conflictos (útil para ramas de larga vida)
git merge -X ours feature/rama

# Usar "su" versión para todos los conflictos
git merge -X theirs feature/rama

# Aplicar estas estrategias en un archivo específico durante un conflicto
git checkout --ours  ruta/archivo.ts    # Quedarse con la versión de HEAD
git checkout --theirs ruta/archivo.ts  # Quedarse con la versión entrante
git add ruta/archivo.ts
```

## Git Mergetool — resolución visual

```bash
# Ver herramientas disponibles
git mergetool --tool-help

# Configurar Visual Studio Code como mergetool
git config --global merge.tool vscode
git config --global mergetool.vscode.cmd 'code --wait $MERGED'

# Configurar vimdiff (terminal)
git config --global merge.tool vimdiff

# Lanzar la herramienta en todos los archivos con conflicto
git mergetool
```

## Flujo recomendado para conflictos complejos

```bash
# 1. Siempre abortar si el conflicto es inesperadamente complejo
git merge --abort     # o git rebase --abort

# 2. Entender bien el historial antes de resolver
git log --oneline --graph --all  # Ver dónde divergieron las ramas
git diff ORIG_HEAD HEAD          # Qué cambió en la rama que traje

# 3. Resolver con contexto: usar diff3 para ver el ancestro común
git config merge.conflictstyle zdiff3
git merge feature/rama

# 4. Resolver cada conflicto, añadir y continuar
git add archivo-resuelto.ts
git merge --continue

# 5. Verificar el resultado
git diff HEAD~1                  # Revisar los cambios del merge commit
git log --oneline -5
```

# 10. El Fichero `.gitignore`

## Sintaxis y patrones

| Patrón | Efecto |
|---|---|
| `*.log` | Ignora todos los archivos `.log` en cualquier directorio |
| `!important.log` | Excepción: no ignorar este archivo específico |
| `/build/` | Ignora solo el directorio `build` en la raíz |
| `build/` | Ignora cualquier directorio `build` en cualquier nivel |
| `doc/**/*.pdf` | Ignora todos los `.pdf` dentro de `doc/` recursivamente |
| `*.tmp` | Ignora todos los `.tmp` |
| `[Dd]ebug` | Ignora `Debug` y `debug` |

## `.gitignore` para proyectos Node.js/TypeScript en producción

```gitignore
# ─── Dependencias ────────────────────────────────────────────
node_modules/
.pnp
.pnp.js
.yarn/cache
.yarn/unplugged
.yarn/build-state.yml
.yarn/install-state.gz

# ─── Build y compilación ─────────────────────────────────────
dist/
build/
out/
.next/
.nuxt/
.cache/
*.tsbuildinfo

# ─── Variables de entorno (CRÍTICO: nunca versionar) ─────────
.env
.env.local
.env.development.local
.env.test.local
.env.production.local
# Sí versionar el template de ejemplo
!.env.example

# ─── Cobertura de tests ───────────────────────────────────────
coverage/
.nyc_output/

# ─── Logs ─────────────────────────────────────────────────────
logs/
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# ─── IDEs y editores ──────────────────────────────────────────
.idea/
.vscode/settings.json    # Ignorar config personal, pero NO .vscode/extensions.json
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?

# ─── Sistema Operativo ────────────────────────────────────────
.DS_Store
Thumbs.db
desktop.ini

# ─── Seguridad ────────────────────────────────────────────────
*.pem
*.key
*.p12
*.pfx
secrets/
.secrets
```

> **💡 Recurso:** [gitignore.io](https://www.toptal.com/developers/gitignore) genera `.gitignore` combinando múltiples tecnologías.

**Si accidentalmente ya commiteaste un archivo que debería estar ignorado:**

```bash
# 1. Añadir la regla al .gitignore
echo "secrets.json" >> .gitignore

# 2. Quitar del tracking de Git sin borrar el archivo local
git rm --cached secrets.json

# 3. Si es un directorio completo
git rm --cached -r directorio/

# 4. Commit del cambio
git commit -m "chore: dejar de rastrear secrets.json"
```

# 11. Antipatrones y Errores Comunes

| Antipatrón | Por qué es problemático | Solución |
|---|---|---|
| `git push --force` en rama compartida | Reescribe el historial remoto; los commits de otros compañeros quedan huérfanos | Usar siempre `git push --force-with-lease` |
| Commits gigantes ("god commits") | Imposible hacer revert selectivo; diffs ilegibles en revisiones | Commits pequeños y atómicos; un commit = un cambio lógico |
| Mensajes vagos (`"fix"`, `"cambios"`, `"WIP"`) | Historial inútil para auditorías, bisect o depuración | Seguir Conventional Commits |
| Versionar archivos `.env` con secrets | Expone credenciales al remoto; el historial es permanente | `.gitignore` + git-secrets o detect-secrets |
| `git rebase` en rama compartida (ya pusheada) | Genera SHA distintos para los mismos commits; rompe el historial del equipo | Rebase solo en ramas locales; `--force-with-lease` si es imprescindible |
| No limpiar ramas mergeadas | Contaminación del repositorio; confusión sobre qué está activo | `git branch --merged | xargs git branch -d` periódicamente |
| `git add .` sin revisar | Incluye archivos de depuración, logs o secretos accidentalmente | `git add -p` para staging granular |
| No usar tags para releases | Imposible identificar rápidamente qué código estaba en producción | `git tag -a v1.2.3 -m "Release 1.2.3"` en cada deploy |
| Historial lineal sin información de ramas | Con `--squash` o `--ff` siempre se pierde contexto del trabajo realizado | `git merge --no-ff` para preservar la historia de la feature |
| Ignorar `git reflog` | "Perdí mis commits" — cuando la solución está a un comando de distancia | Consultar `git reflog` siempre antes de darse por vencido |

# 12. Recetas de Producción (Cheatsheet)

```bash
# ─── RECUPERACIÓN DE EMERGENCIA ──────────────────────────────

# Recuperar commits tras un reset --hard accidental
git reflog
git reset --hard <hash-de-antes>

# Recuperar un archivo borrado en un commit anterior
git log -- ruta/archivo-borrado.ts    # Encontrar el commit donde existía
git checkout <hash>^ -- ruta/archivo-borrado.ts  # Restaurarlo

# Encontrar qué commit introdujo un bug (bisect)
git bisect start
git bisect bad                         # El commit actual tiene el bug
git bisect good v1.2.0                 # Esta versión estaba bien
# Git hace checkout automáticamente; probar y marcar:
git bisect good   # o git bisect bad
# Cuando encuentre el commit culpable:
git bisect reset  # Volver al estado original

# ─── LIMPIEZA DE HISTORIAL ANTES DE MERGE ────────────────────

# Squash interactivo de los últimos 5 commits en uno
git rebase -i HEAD~5
# En el editor: cambiar 'pick' a 'squash' (o 's') en los commits a combinar

# Cambiar el autor de los últimos 3 commits
git rebase -i HEAD~3
# En el editor: marcar como 'edit'
git commit --amend --author="Nuevo Autor <email@empresa.com>" --no-edit
git rebase --continue

# ─── COLABORACIÓN EN FORKS ───────────────────────────────────

# Sincronizar fork con el repositorio original
git remote add upstream https://github.com/original/repo.git
git fetch upstream
git switch main
git merge upstream/main
git push origin main

# ─── ANÁLISIS Y AUDITORÍA ────────────────────────────────────

# Encontrar cuándo se introdujo una cadena de texto
git log -S "nombre_funcion_sospechosa" --oneline

# Ver todos los archivos que cambió un commit
git show --stat <hash>

# Exportar un rango de commits como parches (para enviar por email)
git format-patch main..feature/mi-rama -o patches/

# Aplicar un parche
git am patches/0001-feat-nueva-funcionalidad.patch

# ─── MANTENIMIENTO DEL REPOSITORIO ───────────────────────────

# Limpiar objetos huérfanos y optimizar el repo
git gc --aggressive --prune=now

# Verificar integridad del repositorio
git fsck --full

# Ver el tamaño de los objetos más grandes (detectar archivos grandes commiteados)
git rev-list --objects --all | \
  git cat-file --batch-check='%(objecttype) %(objectname) %(objectsize) %(rest)' | \
  sort -k3 -rn | head -20

# Eliminar un archivo de TODO el historial (nuclear option — coordinar con el equipo)
git filter-repo --path archivo-secreto.env --invert-paths
```

## Recuperar una referencia local

Tras un reset o rebase local, inspecciona `git reflog` y confirma el commit con `git show <sha>`. Crea una rama de rescate con `git branch rescue <sha>` antes de modificar la rama original. El reflog pertenece al repositorio local y caduca según configuración.

[Referencia oficial](https://git-scm.com/docs/git-reflog)
