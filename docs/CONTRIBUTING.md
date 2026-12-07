# Guía de Contribución

Las rutas de categorías de esta guía son relativas a `guide/`.

---

## ¿Dónde va cada tecnología?

| Tecnología / Herramienta | Carpeta destino |
|:-------------------------|:----------------|
| Lenguajes (Go, Python, TypeScript, Rust, Java) | `languages/` |
| Frameworks web backend (FastAPI, Gin, Spring) | `platforms/web/backend/` |
| Frameworks web frontend (Next.js, Remix, SvelteKit) | `platforms/web/frontend/` |
| Frameworks móvil (React Native, Flutter, Jetpack Compose) | `platforms/mobile/` |
| Microservicios (gRPC, Temporal, Dapr) | `platforms/microservices/` |
| Bases de datos relacionales (PostgreSQL, MySQL) | `data/database/relational/` |
| Bases de datos NoSQL (MongoDB, DynamoDB) | `data/database/nosql/` |
| Redis | `data/database/redis/` |
| Testing (Vitest, Pytest, Playwright, k6, JUnit, Mockito) | `testing/unit/` para JUnit y Mockito |
| Herramientas de build (Maven, Gradle, Bazel) | `infrastructure/build-tools/` |
| Docker y contenedores | `infrastructure/containers/` |
| CI/CD (GitHub Actions, GitLab CI, ArgoCD) | `infrastructure/ci-cd/` |
| Servidores y proxies de red (Nginx, Caddy, HAProxy) | `infrastructure/server/<nombre>/` |
| Servidores de aplicaciones (Tomcat, JBoss, Jetty) | `infrastructure/server/<nombre>/` |
| Sistemas operativos (Linux, administración) | `infrastructure/os/<os>/` |
| Control de versiones, Git workflows | `version-control/` |
| Shell, CLI tools (bash, zsh, awk, jq) | `infrastructure/os/` |
| Certificaciones (CompTIA, AWS, CKA, Terraform) | `certifications/<proveedor>/<certificacion>/` |


Si una tecnología no encaja en las categorías existentes, documenta el criterio de clasificación y presenta el cambio estructural para aprobación.

---

## Guías modulares vs. guías únicas

Algunas tecnologías con mucho contenido se dividen en **módulos numerados** dentro de su carpeta:

```
guide/infrastructure/server/tomcat/
├── Modulo-01-Arquitectura.md
├── Modulo-02-Instalacion.md
└── ...

infrastructure/os/linux/
├── Modulo-01-Fundamentos-Arquitectura.md
├── Modulo-02-CLI-Procesamiento-Texto.md
└── ...
```

**Criterio:** usar módulos cuando la tecnología cubre dominios claramente separables (instalación, seguridad, rendimiento, etc.). En ese caso, crear una carpeta con el nombre de la tecnología y numerar los ficheros con prefijo `Modulo-NN-`.

---

## Proceso para añadir una guía

1. Trabaja en una rama de documentación creada desde la base acordada.
2. Comprueba si ya existe un documento canónico para el concepto. Define el alcance, las versiones y los criterios de aceptación.
3. Copia la [plantilla](templates/template-guide.md) a la ruta de destino. Para un módulo, ajusta `type` a `module`, añade `module` y enlázalo desde el índice de la serie.
4. Redacta y contrasta las afirmaciones técnicas con fuentes primarias. Distingue los ejemplos ejecutados de los pendientes.
5. Regenera el README con `pwsh -NoProfile -File ./scripts/documento.ps1` y ejecuta el mismo comando con `-Check`.
6. Registra el cambio en `[Unreleased]` del [CHANGELOG](CHANGELOG.md). Revisa el diff y prepara un commit local mediante Conventional Commits cuando esté autorizado.
7. Integra mediante el flujo de revisión acordado y con autorización para publicar o fusionar.


---

## Convenciones de escritura

### Commits

Usar [Conventional Commits](https://www.conventionalcommits.org):

```
docs(<scope>): <descripción en imperativo>

# Scopes válidos: languages, platforms, data, testing, infrastructure,
#                 tooling, certifications, version-control, meta
```

### Nombres de archivo

- Siempre en **PascalKebab** para guías únicas: `React-Native.md`, `JUnit.md`, `Mockito.md`
- Para guías modulares: prefijo `Modulo-NN-` en **PascalKebab**: `Modulo-01-Arquitectura.md`
- Sin espacios, sin caracteres especiales

### Diagramas

- Usar **Mermaid.js** dentro de bloques ` ```mermaid `
- Toda arquitectura relevante debe tener al menos un diagrama
- Los diagramas de secuencia para flujos de request son obligatorios en guías de frameworks

### Tablas comparativas

Cuando existan opciones, configuraciones o versiones, organizarlas siempre en tabla Markdown:

```markdown
| Opción | Cuándo usarlo | Cuándo NO usarlo |
|--------|--------------|-----------------|
| ...    | ...          | ...             |
```

### Estado de una guía

Usa los cuatro campos del [contrato de metadatos](standards/documentation.md).
Registra evidencias antes de marcar una revisión o validación como realizada.

## Niveles de profundidad

Aplica los [niveles L0–L4 de AGENTS.md](../AGENTS.md#42-niveles-de-conocimiento)
según los objetivos de cada módulo. El nivel expresa profundidad pedagógica.
El estado editorial y la evidencia técnica se registran en los metadatos.

---

## Convención de versiones del CHANGELOG

- `MAJOR`: reestructuración completa del repositorio
- `MINOR`: nueva guía añadida
- `PATCH`: correcciones, mejoras o actualizaciones de una guía existente

**Regla de asignación:** el número de versión siempre es el último publicado + 1 en el campo correspondiente. Nunca se reutiliza ni se retrocede un número, aunque dos cambios ocurran el mismo mes. Antes de añadir una entrada, revisar la cabecera de versión más reciente en `CHANGELOG.md` y confirmar que la nueva no coincide con ninguna ya existente.

---

## Lo que NO entra en este repositorio

- Tutoriales paso a paso tipo curso (para eso hay plataformas dedicadas)
- Opiniones sin respaldo técnico
- Código sin comentarios ni contexto
- Capturas de pantalla como sustituto de comandos escritos
- Información sin fuente cuando sea opinable
## Validación antes de integrar

Consulta el [contrato de metadatos](standards/documentation.md). Ejecuta el generador y su modo de comprobación. Registra por separado qué afirmaciones se contrastaron, qué ejemplos se ejecutaron y qué compatibilidades siguen pendientes.
