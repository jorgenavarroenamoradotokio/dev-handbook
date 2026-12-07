# DEV HANDBOOK — INCORPORACIÓN DE TECNOLOGÍA

## Contrato de ejecución

```yaml
MODE: CREATE
SCOPE: TECHNOLOGY
EXECUTION: IMPLEMENT
TECHNOLOGY: [NOMBRE DE LA TECNOLOGÍA]
CATEGORY: AUTO
LEVELS: ALL
VERSIONS: ALL_RELEVANT
BASE_BRANCH: main
BRANCH: docs/guide-[tecnologia]
```

## 1. Misión

Lee y aplica AGENTS.md — Dev Handbook V5.1, junto con los estándares, plantillas, esquemas e instrucciones especializadas aplicables.

Incorpora la tecnología solicitada como una referencia técnica profesional, rigurosa y orientada a producción, desde Noob hasta Architect/Expert.

No generes únicamente una introducción o una colección de tutoriales.

Desarrolla una base de conocimiento que permita comprender, utilizar, administrar, optimizar y mantener la tecnología dentro del alcance definido.

## FASE 1 — Inspección del repositorio

Antes de redactar:

- Comprueba el estado del repositorio.
- Comprueba la rama y commit base.
- Inspecciona la arquitectura documental.
- Consulta estándares y plantillas aplicables.
- Comprueba si la tecnología ya existe.
- Identifica documentación relacionada.
- Identifica conocimiento transversal reutilizable.
- Detecta posibles duplicidades.
- Identifica dependencias con otras tecnologías.

Si la tecnología ya existe, adapta el modo a EXPAND cuando sea coherente con la solicitud.

No sobrescribas documentación existente sin analizarla.

## FASE 2 — Investigación tecnológica

Investiga mediante fuentes oficiales:

- Propósito de la tecnología.
- Problemas que resuelve.
- Casos de uso.
- Arquitectura interna.
- Componentes.
- Subsistemas.
- APIs.
- Ecosistema.
- Prerrequisitos.
- Dependencias.
- Versiones relevantes.
- Versiones LTS cuando existan.
- Versiones legacy con valor profesional.
- Compatibilidades.
- Funcionalidades deprecadas.
- Limitaciones.
- Alternativas tecnológicas.
- Escenarios de producción.

Diferencia especificación, implementación, versión y edición cuando corresponda.

Registra las fuentes utilizadas y las limitaciones de acceso.

## FASE 3 — Diseño del conocimiento

### 3.1. Clasificación

Determina:

- Categoría.
- Subcategoría.
- Ubicación dentro del repositorio.
- Tecnologías relacionadas.
- Prerrequisitos.
- Dependencias documentales.

Respeta la arquitectura existente.

No crees una categoría nueva si la tecnología encaja correctamente en una existente.

Si es necesario modificar la taxonomía, presenta una propuesta para aprobación.

### 3.2. Mapa de conocimiento

Construye un mapa que identifique:

- Áreas de conocimiento.
- Conceptos.
- Subsistemas.
- Funcionalidades.
- Niveles de profundidad.
- Versiones aplicables.
- Dependencias.
- Criterios de aceptación.
- Evidencias necesarias.

Clasifica los conocimientos como:

- Obligatorios.
- Opcionales.
- No aplicables.

### 3.3. Modularización

Determina si corresponde:

- Una guía única.
- Una serie modular.
- Una serie modular con punto de entrada y archivos complementarios.

Justifica la decisión mediante complejidad conceptual, arquitectura interna, independencia de subsistemas y mantenibilidad.

No determines la modularización únicamente por el número de líneas.

### 3.4. Plan de implementación

Define:

- Estructura de directorios.
- Documentos.
- Módulos.
- Orden de aprendizaje.
- Dependencias.
- Alcance de cada módulo.
- Niveles.
- Versiones.
- Criterios de aceptación.

## FASE 4 — Preparación Git

- Comprueba el working tree.
- Conserva los cambios locales existentes.
- Comprueba la rama base.
- Crea la rama de trabajo autorizada si no existe.
- Si existe, comprueba que corresponde a la tarea.
- No sobrescribas ramas existentes.
- No modifiques main directamente.

## FASE 5 — Desarrollo de la documentación

Desarrolla la documentación según el mapa de conocimiento y los estándares de AGENTS.md.

Incluye, cuando corresponda:

### Fundamentos

- Introducción.
- Problemas que resuelve.
- Casos de uso.
- Terminología.
- Prerrequisitos.
- Modelo mental.
- Primer ejemplo funcional.

### Arquitectura interna

- Componentes.
- Subsistemas.
- Comunicación interna.
- Ciclo de vida.
- Gestión de recursos.
- Funcionamiento detallado.
- Limitaciones.
- Diagramas Mermaid.

### Uso práctico

- Instalación.
- Configuración.
- Sintaxis.
- Comandos.
- APIs.
- Ejemplos progresivos.
- Integraciones.
- Patrones.
- Casos prácticos.

### Ingeniería avanzada

- Arquitectura de software.
- Concurrencia.
- Gestión de recursos.
- Rendimiento.
- Escalabilidad.
- Resiliencia.
- Seguridad.
- Testing.
- Observabilidad.
- Decisiones arquitectónicas.
- Trade-offs.
- Alternativas.

### Operación en producción

- Configuraciones por entorno.
- Despliegue.
- Monitorización.
- Administración.
- Diagnóstico.
- Troubleshooting.
- Recuperación.
- Mantenimiento.
- Migraciones.
- Compatibilidad.

### Aprendizaje y consulta

- Ejercicios.
- Proyectos prácticos.
- Preguntas de entrevista.
- Cheatsheets.
- Referencias oficiales.
- Navegación.
- Tecnologías relacionadas.

No fuerces secciones que no sean aplicables.

## FASE 6 — Profundidad pedagógica

Adapta el contenido a:

- L0 Noob: propósito, terminología, modelo mental y primer ejemplo funcional.
- L1 Junior: sintaxis, APIs, configuración básica y operaciones habituales.
- L2 Middle: integraciones, patrones, testing, refactorización y problemas complejos.
- L3 Senior: arquitectura interna, rendimiento, concurrencia, seguridad avanzada y producción.
- L4 Architect/Expert: decisiones arquitectónicas, alternativas, trade-offs, escalabilidad, resiliencia y evolución.

No dupliques contenido artificialmente para cubrir todos los niveles.

Mantén una progresión coherente.

## FASE 7 — Ejemplos y diagramas

Los ejemplos deben incluir, cuando corresponda:

- Objetivo.
- Contexto.
- Versión.
- Prerrequisitos.
- Dependencias.
- Imports.
- Código.
- Explicación.
- Instrucciones de ejecución.
- Resultado esperado.
- Gestión de errores.
- Consideraciones de seguridad.
- Validaciones.

Explica línea por línea los ejemplos didácticos cuando aporte valor.

En ejemplos avanzados, explica las decisiones técnicas relevantes.

Utiliza diagramas Mermaid cuando faciliten la comprensión.

No declares ejemplos ejecutados si únicamente se han revisado estáticamente.

## FASE 8 — Punto de entrada tecnológico

Cuando exista una serie modular, crea un punto de entrada si aporta valor.

Incluye:

- Descripción de la tecnología.
- Objetivos.
- Prerrequisitos.
- Arquitectura general.
- Mapa de conocimiento.
- Índice de módulos.
- Dependencias entre módulos.
- Itinerarios por nivel.
- Versiones.
- Compatibilidades.
- Tecnologías relacionadas.
- Referencias oficiales.

Evita duplicar las explicaciones completas de los módulos.

## FASE 9 — Integración en Dev Handbook

- Aplica las convenciones existentes.
- Incorpora metadatos validables.
- Actualiza estados documentales.
- Actualiza referencias cruzadas.
- Actualiza mapas de conocimiento.
- Actualiza navegación.
- Actualiza índices.
- Regenera README y artefactos derivados mediante las automatizaciones existentes.

No edites manualmente regiones autogeneradas.

## FASE 10 — Validación y calidad

Ejecuta las comprobaciones disponibles y aplicables:

- Corrección técnica.
- Cobertura temática.
- Profundidad pedagógica.
- Ejemplos.
- Markdown.
- Mermaid.
- Enlaces.
- Metadatos.
- Numeración.
- Navegación.
- Seguridad.
- Coherencia con otras tecnologías.

Evalúa la calidad mediante la rúbrica de AGENTS.md.

Evalúa la cobertura frente al mapa de conocimiento.

Corrige los errores detectados dentro del alcance autorizado.

Aplica la Definition of Done.

No declares cobertura completa o estado Verified sin evidencias suficientes.

## FASE 11 — Entrega

Presenta:

1. Resumen de la tecnología.
2. Clasificación y ubicación.
3. Justificación de la modularización.
4. Estructura creada.
5. Mapa de conocimiento.
6. Módulos desarrollados.
7. Niveles cubiertos.
8. Versiones documentadas.
9. Cobertura verificable.
10. Evaluación de calidad.
11. Validaciones ejecutadas.
12. Limitaciones.
13. Trabajo pendiente.
14. Archivos y commits realizados.

## Autorizaciones

Se autoriza:

- Crear la rama de trabajo.
- Investigar fuentes oficiales.
- Crear documentación dentro del alcance.
- Ampliar documentación relacionada cuando sea necesario para la integración.
- Ejecutar validaciones seguras.
- Actualizar artefactos derivados.
- Crear commits locales mediante Conventional Commits.

Requiere aprobación:

- Cambios estructurales globales.
- Nuevas categorías que alteren la taxonomía.
- Dependencias relevantes.
- Eliminación de documentación útil.
- Servicios de pago.
- Ampliación significativa del alcance.

No se autoriza:

- Push remoto.
- Merge a main.
- Force push.
- Reescritura del historial.
- Sobrescribir cambios locales.
- Transferir información privada sin autorización.

## Continuidad

Trabaja incrementalmente por módulos.

Utiliza checkpoints autorizados para tareas extensas.

Al reanudar, comprueba rama, commit base, cambios posteriores y vigencia de las validaciones.

No repitas trabajo completado que siga siendo válido.

Continúa autónomamente dentro del alcance autorizado.

Solicita intervención únicamente ante bloqueos o decisiones que requieran aprobación.