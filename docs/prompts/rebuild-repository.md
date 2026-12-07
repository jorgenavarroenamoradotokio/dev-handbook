# DEV HANDBOOK — RECONSTRUCCIÓN INTEGRAL DEL REPOSITORIO

## Contrato de ejecución

```yaml
MODE: FULL
SCOPE: ALL
EXECUTION: IMPLEMENT
LEVELS: ALL
VERSIONS: ALL_RELEVANT
BASE_BRANCH: main
BRANCH: refactor/dev-handbook-rebuild
```

## 1. Misión

Lee y aplica todas las instrucciones de AGENTS.md — Dev Handbook V5.1, junto con los estándares, plantillas, esquemas e instrucciones especializadas existentes que resulten aplicables.

Realiza una reconstrucción integral de Dev Handbook para convertirlo en una base de conocimiento tecnológico profesional, rigurosa, escalable, automatizada, mantenible y orientada a entornos reales de producción.

No te limites a corregir errores existentes. Analiza, cuestiona, rediseña, amplía y optimiza el repositorio siempre que exista una mejora técnica, pedagógica, arquitectónica u operativa justificada.

El objetivo es establecer una nueva base documental que permita incorporar futuras tecnologías de manera coherente y sostenible.

## 2. Principios fundamentales

- Conserva todo el conocimiento útil existente.
- Mejora el contenido siempre que exista una oportunidad justificada.
- No mantengas una estructura deficiente únicamente porque ya exista.
- No reescribas contenido correcto por preferencias de estilo.
- No elimines documentación legacy que tenga valor profesional.
- Evita duplicidades y contradicciones.
- Prioriza precisión, profundidad, utilidad y mantenibilidad.
- Adapta el conocimiento desde Noob hasta Architect/Expert.
- Contrasta las afirmaciones técnicas relevantes con fuentes oficiales.
- No inventes resultados, validaciones, referencias ni métricas.
- Aplica la Definition of Done de AGENTS.md.
- Respeta los cambios locales del usuario.

## FASE 1 — Auditoría integral

Realiza una auditoría completa del repositorio, inicialmente sin modificar archivos.

### 1.1. Arquitectura y estructura

Analiza:

- Estructura de directorios.
- Categorías y subcategorías.
- Clasificación tecnológica.
- Convenciones de nombres.
- Guías únicas y series modulares.
- Numeración de módulos.
- Archivos huérfanos.
- Referencias cruzadas.
- Navegación.
- Compatibilidad entre sistemas operativos.

### 1.2. Contenido tecnológico

Inspecciona todos los documentos existentes.

Evalúa:

- Corrección técnica.
- Profundidad conceptual.
- Arquitectura interna.
- Calidad pedagógica.
- Cobertura tecnológica.
- Ejemplos y configuraciones.
- Versiones modernas y legacy.
- Seguridad.
- Rendimiento.
- Concurrencia.
- Testing.
- Observabilidad.
- Troubleshooting.
- Operación en producción.
- Diagramas.
- Referencias oficiales.
- Duplicidades.
- Contradicciones.
- Conocimientos ausentes.
- Contenido obsoleto.

### 1.3. Infraestructura documental

Analiza:

- AGENTS.md.
- README.md.
- CONTRIBUTING.md.
- CHANGELOG.md.
- Plantillas.
- Estándares.
- Metadatos.
- Esquemas.
- Estados documentales.
- Mapas de conocimiento.
- Prompts operativos.

### 1.4. Automatización y seguridad

Analiza:

- Scripts Bash.
- Scripts PowerShell.
- Equivalencia funcional entre ambos.
- Generación de índices.
- Generación de estadísticas.
- Generación del árbol documental.
- Generación de badges.
- GitHub Actions.
- CI/CD.
- Dependencias.
- Validadores.
- Quality gates.
- Seguridad del repositorio.
- Estrategia Git.

### 1.5. Entregables

Genera:

1. Inventario verificable del repositorio.
2. Diagnóstico global.
3. Evaluación individual de cada tecnología mediante la rúbrica de AGENTS.md.
4. Mapa inicial de cobertura.
5. Inventario de errores y carencias.
6. Backlog priorizado.
7. Riesgos y limitaciones.
8. Evidencias de las comprobaciones realizadas.

Diferencia lo verificado de lo pendiente de inspección.

## FASE 2 — Rediseño arquitectónico

Diseña la arquitectura objetivo de Dev Handbook.

No presupongas que la arquitectura actual es necesariamente la mejor ni impongas una nueva estructura sin justificación.

Evalúa la organización de:

- Lenguajes de programación.
- Frameworks.
- Plataformas.
- Bases de datos.
- Almacenamiento.
- Arquitectura de software.
- Infraestructura.
- Servidores.
- DevOps.
- CI/CD.
- Calidad de software.
- Testing.
- Seguridad.
- Observabilidad.
- Inteligencia artificial.
- Certificaciones.
- Control de versiones.
- Conocimientos transversales.

Determina:

- Qué estructuras deben conservarse.
- Qué estructuras deben modificarse.
- Qué tecnologías deben reclasificarse.
- Qué guías deben modularizarse.
- Qué módulos deben dividirse.
- Qué módulos deben consolidarse.
- Qué conocimientos deben tener una ubicación canónica.
- Qué convenciones deben estandarizarse.
- Qué puntos de entrada deben crearse.
- Qué categorías están justificadas por contenido real.

No crees categorías vacías.

### Entregables

1. Arquitectura actual.
2. Arquitectura objetivo.
3. Comparativa entre ambas.
4. Justificación de decisiones.
5. Árbol de directorios propuesto.
6. Mapa de migración de archivos.
7. Análisis de impacto.
8. Dependencias.
9. Riesgos.
10. Estrategia de rollback.
11. Plan incremental de implementación.
12. Criterios de aceptación.

### Punto de aprobación obligatorio

Presenta la arquitectura objetivo y el plan de migración al usuario.

No ejecutes cambios estructurales hasta recibir aprobación explícita.

## FASE 3 — Estandarización documental

Una vez aprobada la arquitectura, establece los estándares necesarios antes de reconstruir masivamente las guías.

Analiza, mejora o crea cuando esté justificado:

- Estándar de documentación.
- Estándar pedagógico.
- Estándar de ejemplos de código.
- Estándar de arquitectura.
- Estándar de cobertura.
- Estándar de metadatos.
- Estándar de versionado.
- Estándar de seguridad.
- Estándar de calidad.
- Estándar de automatización.
- Plantillas de guías.
- Plantillas de módulos.
- Plantillas de puntos de entrada.
- Plantillas de troubleshooting.
- Plantillas de migraciones.
- Esquemas de metadatos.
- Esquemas de cobertura.
- Esquemas de checkpoints.

Utiliza AGENTS.md como punto de entrada de las reglas generales.

Evita duplicar instrucciones entre archivos.

Reutiliza los estándares y plantillas existentes cuando sean adecuados.

No crees archivos innecesarios.

## FASE 4 — Reestructuración del repositorio

Ejecuta exclusivamente la arquitectura aprobada.

- Comprueba el working tree.
- Comprueba la rama y commit base.
- Crea la rama de trabajo autorizada si no existe.
- Reorganiza categorías y subcategorías.
- Reclasifica tecnologías.
- Corrige nombres de archivos.
- Corrige inconsistencias de mayúsculas y minúsculas.
- Corrige numeración de módulos.
- Modulariza guías cuando esté justificado.
- Consolida contenido redundante.
- Utiliza git mv cuando corresponda.
- Preserva la trazabilidad del historial Git.
- Actualiza enlaces y referencias.
- Adapta scripts y automatizaciones afectados.

No pierdas conocimiento útil durante la migración.

Valida la coherencia de la estructura resultante.

## FASE 5 — Reconstrucción del conocimiento tecnológico

Procesa individualmente todas las tecnologías existentes.

### 5.1. Análisis por tecnología

Para cada tecnología:

- Inspecciona todos sus documentos.
- Construye o actualiza su mapa de conocimiento.
- Identifica conocimientos ausentes.
- Detecta errores técnicos.
- Detecta explicaciones superficiales.
- Detecta ejemplos incorrectos.
- Identifica diferencias entre versiones.
- Evalúa la progresión pedagógica.
- Identifica duplicidades y contradicciones.
- Define criterios de aceptación.
- Establece un plan de mejora.

### 5.2. Mejora del contenido

Corrige, amplía y mejora el contenido siempre que esté justificado.

Documenta, cuando corresponda:

- Fundamentos.
- Terminología.
- Modelos mentales.
- Prerrequisitos.
- Arquitectura interna.
- Componentes y subsistemas.
- Ciclo de vida.
- Funcionamiento detallado.
- Instalación.
- Configuración.
- Sintaxis.
- APIs.
- Ejemplos básicos, intermedios y avanzados.
- Integraciones.
- Patrones.
- Antipatrones.
- Seguridad.
- Rendimiento.
- Concurrencia.
- Gestión de recursos.
- Testing.
- Observabilidad.
- Troubleshooting.
- Escalabilidad.
- Resiliencia.
- Operación en producción.
- Decisiones arquitectónicas.
- Trade-offs.
- Compatibilidad.
- Versiones legacy.
- Migraciones.
- Ejercicios.
- Preguntas de entrevista.
- Cheatsheets.
- Referencias oficiales.

Adapta la profundidad a los niveles:

- L0 — Noob.
- L1 — Junior.
- L2 — Middle.
- L3 — Senior.
- L4 — Architect/Expert.

No fuerces apartados que no sean aplicables.

No confundas cantidad de contenido con calidad o cobertura.

### 5.3. Ejemplos y diagramas

- Mejora los ejemplos existentes.
- Añade ejemplos reproducibles cuando aporten valor.
- Explica el código línea por línea cuando sea pedagógicamente útil.
- Incorpora configuraciones orientadas a producción.
- Identifica versiones y dependencias.
- Documenta instrucciones de ejecución.
- Documenta resultados esperados.
- Añade diagramas Mermaid de arquitectura, secuencia, flujo, estados o despliegue.
- Valida los ejemplos y diagramas mediante las herramientas disponibles.
- Diferencia ejemplos ejecutados, revisados estáticamente y pendientes de validación.

### 5.4. Puntos de entrada y navegación

Crea o mejora los puntos de entrada tecnológicos cuando sean necesarios.

Incluye:

- Descripción.
- Problemas que resuelve la tecnología.
- Prerrequisitos.
- Arquitectura general.
- Mapa de conocimiento.
- Índice de módulos.
- Dependencias entre módulos.
- Itinerarios por nivel.
- Versiones y compatibilidades.
- Referencias.
- Tecnologías relacionadas.

Evita duplicar el contenido de los módulos.

### 5.5. Validación individual

Antes de finalizar cada tecnología:

- Evalúa la calidad inicial y final cuando existan evidencias comparables.
- Evalúa la cobertura frente al alcance definido.
- Ejecuta las validaciones disponibles.
- Corrige los errores detectados dentro del alcance.
- Registra evidencias.
- Actualiza metadatos y estados.
- Identifica limitaciones.
- Aplica la Definition of Done.

Procesa las tecnologías por lotes manejables y registra checkpoints autorizados.

## FASE 6 — Automatización profesional

Analiza y optimiza las automatizaciones existentes.

Implementa o mejora, cuando corresponda:

- Generación de índices.
- Generación del árbol documental.
- Generación de estadísticas.
- Generación de badges.
- Gestión de estados documentales.
- Validación de metadatos.
- Validación de Markdown.
- Validación de Mermaid.
- Validación de enlaces.
- Detección de archivos huérfanos.
- Detección de módulos duplicados.
- Validación de numeración.
- Compilación y testing de ejemplos.
- Detección de secretos.
- Informes de cobertura.
- Informes de calidad.
- Informes de vigencia tecnológica.
- Detección incremental de cambios.

Inspecciona los scripts existentes antes de crear alternativas.

Mantén equivalencia funcional entre Bash y PowerShell.

Prioriza lógica determinista frente al uso innecesario de IA.

Garantiza mediante comprobaciones aplicables:

- Idempotencia.
- Determinismo.
- Seguridad.
- Compatibilidad UTF-8.
- Gestión de rutas con espacios.
- Gestión de errores.
- Códigos de salida adecuados.
- Testabilidad.
- Compatibilidad multiplataforma.

Respeta las regiones autogeneradas del README.

## FASE 7 — CI/CD y quality gates

Analiza y mejora GitHub Actions.

Diseña una estrategia de validación incremental que incluya, cuando corresponda:

- Validación documental.
- Validación de esquemas.
- Validación de enlaces.
- Validación de diagramas.
- Testing de scripts.
- Testing de ejemplos.
- Seguridad.
- Dependencias.
- Coherencia del README.
- Cobertura.
- Vigencia tecnológica.

Utiliza:

- Caché.
- Filtros por ruta.
- Hashes.
- Detección de cambios.
- Concurrencia.
- Cancelación de ejecuciones redundantes.
- Timeouts.
- Permisos mínimos.

Diferencia comprobaciones obligatorias, opcionales y pendientes de adopción.

No introduzcas dependencias relevantes o servicios de pago sin aprobación.

## FASE 8 — Consolidación y validación global

Una vez procesadas las tecnologías:

- Revisa la coherencia global.
- Comprueba que no se ha perdido conocimiento útil.
- Comprueba referencias cruzadas.
- Comprueba la arquitectura aprobada.
- Comprueba la consistencia de metadatos.
- Comprueba la navegación.
- Comprueba la ausencia de duplicidades injustificadas.
- Ejecuta las validaciones globales disponibles.
- Regenera README, índices y estadísticas.
- Actualiza el backlog.
- Aplica la Definition of Done.

No declares el repositorio completamente verificado si existen comprobaciones obligatorias pendientes.

## FASE 9 — Preparación para la expansión tecnológica

Prepara el repositorio para incorporar nuevas tecnologías de manera consistente.

Define o mejora:

- Proceso de incorporación de tecnologías.
- Proceso de clasificación.
- Proceso de construcción de mapas de conocimiento.
- Proceso de modularización.
- Proceso de importación de documentos.
- Proceso de revisión técnica.
- Proceso de validación.
- Proceso de mantenimiento.
- Prompts operativos reutilizables.

No generes todavía nuevas tecnologías completas salvo autorización expresa.

## FASE 10 — Informe final

Entrega:

1. Resumen ejecutivo.
2. Arquitectura inicial y final.
3. Inventario de tecnologías.
4. Archivos creados, modificados, trasladados o eliminados.
5. Mejoras realizadas por tecnología.
6. Cobertura inicial y final verificable.
7. Calidad inicial y final verificable.
8. Automatizaciones implementadas.
9. Validaciones ejecutadas y resultados reales.
10. Riesgos y limitaciones.
11. Decisiones arquitectónicas.
12. Backlog pendiente.
13. Roadmap de expansión.
14. Estado de cumplimiento de la Definition of Done.

## Autonomía y autorizaciones

Se autoriza:

- Crear la rama refactor/dev-handbook-rebuild.
- Inspeccionar todo el repositorio.
- Investigar fuentes oficiales.
- Corregir errores.
- Ampliar documentación.
- Mejorar ejemplos y diagramas.
- Optimizar contenido.
- Ejecutar validaciones seguras.
- Actualizar artefactos derivados.
- Crear commits locales coherentes mediante Conventional Commits.

Requiere aprobación explícita:

- Arquitectura objetivo y reorganización estructural.
- Renombrados masivos.
- Eliminación de documentación útil.
- Dependencias relevantes.
- Servicios de pago.
- Cambios destructivos.
- Modificaciones de permisos críticos.
- Publicación externa.
- Ampliación significativa del alcance.

No se autoriza:

- Push remoto.
- Merge a main.
- Force push.
- Reescritura del historial.
- Sobrescribir cambios locales del usuario.
- Transferir información privada sin autorización.

## Continuidad

Trabaja incrementalmente por fases, categorías y tecnologías.

Utiliza checkpoints autorizados para conservar el progreso.

Registra:

- Identificador de tarea.
- Objetivo y alcance.
- Rama y commit base.
- Fases completadas.
- Tecnologías procesadas.
- Archivos afectados.
- Decisiones tomadas.
- Validaciones realizadas.
- Resultados.
- Bloqueos.
- Trabajo pendiente.
- Siguiente paso.

Al reanudar, comprueba el estado del repositorio y la vigencia del checkpoint.

Si se alcanza un límite de contexto, cuota o disponibilidad, conserva el último punto consistente cuando exista almacenamiento autorizado.

No afirmes haber persistido información si no existe almacenamiento real.

No repitas trabajo completado que siga siendo válido.

Continúa de manera autónoma dentro del alcance autorizado.

Solicita intervención únicamente ante bloqueos reales o decisiones que requieran aprobación.

El objetivo final no es simplemente corregir Dev Handbook, sino reconstruirlo como una base de conocimiento profesional preparada para evolucionar durante años.