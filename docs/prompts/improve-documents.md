# DEV HANDBOOK — MEJORA INTEGRAL DE DOCUMENTOS

## Contrato de ejecución

```yaml
MODE: EXPAND
SCOPE: FILE
EXECUTION: IMPLEMENT
TECHNOLOGY: AUTO
FILES:
  - "[RUTA DEL DOCUMENTO 1]"
  - "[RUTA DEL DOCUMENTO 2]"
  - "[RUTA DEL DOCUMENTO 3]"
LEVELS: ALL
VERSIONS: ALL_RELEVANT
MODULARIZATION: AUTO
BASE_BRANCH: main
BRANCH: docs/improve-[identificador]
```

## 1. Misión

Lee y aplica AGENTS.md — Dev Handbook V5.1, junto con los estándares, plantillas, esquemas e instrucciones especializadas aplicables.

Realiza una revisión, corrección, ampliación, optimización y mejora integral de los documentos indicados.

Combina las capacidades de AUDIT, REVIEW, EXPAND, REFACTOR, UPDATE, COVERAGE, OPTIMIZE y VALIDATE dentro del alcance autorizado.

No te limites a corregir errores ortográficos o mejorar la redacción.

Analiza el conocimiento existente, identifica sus carencias y mejora todo aquello que aporte valor técnico, pedagógico, arquitectónico u operativo.

El objetivo es transformar los documentos seleccionados en referencias técnicas profesionales, rigurosas, mantenibles y orientadas a producción.

## FASE 1 — Inspección y análisis inicial

Lee íntegramente todos los documentos indicados.

Identifica:

- Tecnología o tecnologías documentadas.
- Objetivo de cada documento.
- Responsabilidad de cada documento.
- Estructura actual.
- Conceptos tratados.
- Versiones documentadas.
- Prerrequisitos.
- Dependencias entre documentos.
- Documentación relacionada dentro del repositorio.
- Nivel de profundidad actual.
- Estado documental.
- Calidad técnica y pedagógica.

Comprueba si existen conocimientos relacionados en otros documentos del repositorio.

Utiliza estos documentos adicionales como contexto, sin modificarlos fuera del alcance autorizado.

## FASE 2 — Auditoría técnica y pedagógica

Analiza individual y conjuntamente los documentos seleccionados.

Detecta:

- Errores técnicos.
- Errores conceptuales.
- Errores ortográficos y gramaticales.
- Explicaciones ambiguas.
- Explicaciones superficiales.
- Conocimientos incompletos.
- Conocimientos ausentes.
- Contradicciones.
- Duplicidades.
- Ejemplos incorrectos.
- Configuraciones inseguras.
- APIs obsoletas.
- Incompatibilidades entre versiones.
- Diagramas incorrectos o insuficientes.
- Referencias desactualizadas.
- Problemas de navegación.
- Saltos de dificultad.
- Ausencia de contexto práctico.
- Malas prácticas.
- Problemas de mantenibilidad.

Evalúa la calidad inicial mediante la rúbrica de AGENTS.md.

Diferencia los problemas verificados de aquellos pendientes de investigación.

## FASE 3 — Investigación y cobertura

Contrasta las afirmaciones técnicas relevantes mediante fuentes oficiales.

Consulta, cuando corresponda:

- Documentación oficial.
- Especificaciones.
- RFCs.
- Estándares.
- Repositorios oficiales.
- Código fuente.
- Release notes.
- Documentación de versiones.
- Guías oficiales de seguridad y rendimiento.

Construye o actualiza el mapa de conocimiento correspondiente al alcance de los documentos.

Identifica:

- Conocimientos existentes.
- Conocimientos incompletos.
- Conocimientos ausentes.
- Conocimientos duplicados.
- Conocimientos obsoletos.
- Conocimientos pendientes de verificar.
- Versiones aplicables.
- Niveles pedagógicos.
- Dependencias.
- Criterios de aceptación.

No limites el análisis a los conocimientos ya documentados.

No amplíes injustificadamente el alcance hacia tecnologías ajenas.

## FASE 4 — Rediseño documental

Evalúa si la estructura actual de los documentos es adecuada.

Determina si corresponde:

- Mantener los documentos actuales.
- Reorganizar sus secciones.
- Redistribuir conocimiento entre documentos.
- Consolidar contenido redundante.
- Dividir documentos excesivamente acoplados.
- Crear nuevos módulos.
- Crear documentos complementarios.
- Crear o mejorar un punto de entrada.

Cada documento debe tener una responsabilidad clara.

La modularización debe responder a la complejidad conceptual, independencia de conocimientos, progresión pedagógica y mantenibilidad.

No dividas documentos únicamente por su número de líneas.

### Estrategias de modularización

- AUTO: determina si es necesario modificar la estructura.
- REQUIRED: diseña una estructura modular.
- PRESERVE: conserva los archivos existentes y mejora únicamente su contenido y organización interna.

Si se requieren cambios estructurales, presenta:

1. Estructura actual.
2. Estructura propuesta.
3. Justificación.
4. Responsabilidad de cada documento.
5. Mapa de migración del conocimiento.
6. Dependencias.
7. Análisis de impacto.
8. Criterios de aceptación.

Solicita aprobación antes de ejecutar cambios estructurales.

## FASE 5 — Preparación Git

Antes de modificar archivos:

- Comprueba el working tree.
- Comprueba la rama y commit base.
- Conserva los cambios locales del usuario.
- Crea la rama de trabajo autorizada si no existe.
- Si existe, comprueba que corresponde a la tarea.
- No sobrescribas ramas existentes.
- No modifiques main directamente.

## FASE 6 — Mejora integral del contenido

Revisa, corrige, amplía y mejora todos los documentos seleccionados.

Desarrolla, cuando corresponda:

### Fundamentos

- Introducción.
- Objetivos.
- Problemas que resuelve.
- Terminología.
- Prerrequisitos.
- Modelos mentales.
- Conceptos fundamentales.
- Casos de uso.

### Arquitectura y funcionamiento

- Arquitectura interna.
- Componentes.
- Subsistemas.
- Comunicación interna.
- Ciclo de vida.
- Funcionamiento detallado.
- Gestión de recursos.
- Limitaciones.
- Decisiones de diseño.

### Uso práctico

- Instalación.
- Configuración.
- Sintaxis.
- Comandos.
- APIs.
- Ejemplos progresivos.
- Integraciones.
- Casos prácticos.
- Patrones.
- Antipatrones.

### Ingeniería avanzada

- Seguridad.
- Rendimiento.
- Concurrencia.
- Escalabilidad.
- Resiliencia.
- Gestión de recursos.
- Testing.
- Observabilidad.
- Decisiones arquitectónicas.
- Trade-offs.
- Alternativas.

### Operación en producción

- Configuraciones por entorno.
- Despliegue.
- Administración.
- Monitorización.
- Diagnóstico.
- Troubleshooting.
- Recuperación.
- Mantenimiento.
- Compatibilidad.
- Migraciones.

### Aprendizaje y consulta

- Ejercicios.
- Laboratorios.
- Casos prácticos.
- Preguntas de entrevista.
- Cheatsheets.
- Referencias oficiales.
- Tecnologías relacionadas.

Completa los conocimientos ausentes mediante investigación técnica.

No fuerces apartados que no sean aplicables al objetivo de cada documento.

No elimines conocimiento útil para reducir el tamaño de los archivos.

No reescribas contenido correcto únicamente por preferencias de estilo.

## FASE 7 — Profundidad pedagógica

Adapta los documentos a los niveles definidos en AGENTS.md:

- L0 — Noob: propósito, terminología, modelo mental y primer ejemplo funcional.
- L1 — Junior: sintaxis, APIs, configuración y operaciones habituales.
- L2 — Middle: integraciones, patrones, testing, refactorización y problemas complejos.
- L3 — Senior: arquitectura interna, concurrencia, rendimiento, seguridad avanzada y producción.
- L4 — Architect/Expert: decisiones arquitectónicas, alternativas, trade-offs, escalabilidad, resiliencia y evolución.

Garantiza una progresión coherente entre los documentos.

No dupliques contenido artificialmente para cubrir todos los niveles.

Mantén tanto la modalidad de aprendizaje progresivo como la consulta rápida.

## FASE 8 — Ejemplos de código

Revisa todos los ejemplos existentes.

Cuando corresponda:

- Corrige errores.
- Completa imports.
- Completa dependencias.
- Identifica versiones compatibles.
- Añade prerrequisitos.
- Añade instrucciones de ejecución.
- Documenta resultados esperados.
- Mejora la gestión de errores.
- Incorpora consideraciones de seguridad.
- Incorpora buenas prácticas.
- Añade ejemplos reproducibles.
- Explica el código línea por línea cuando aporte valor pedagógico.
- Explica las decisiones técnicas en ejemplos avanzados.
- Incorpora ejemplos orientados a producción.

Clasifica los ejemplos como:

- Conceptuales.
- Mínimos ejecutables.
- Completos.
- Orientados a producción.
- Antipatrones.

Ejecuta o valida los ejemplos cuando las herramientas disponibles lo permitan.

Diferencia ejemplos ejecutados, revisados estáticamente y pendientes de validación.

## FASE 9 — Diagramas y recursos visuales

Revisa los diagramas existentes.

Crea o mejora diagramas Mermaid cuando faciliten la comprensión de:

- Arquitectura.
- Componentes.
- Flujos.
- Secuencias.
- Ciclos de vida.
- Estados.
- Integraciones.
- Despliegues.
- Dependencias.
- Procesos internos.

Utiliza tablas comparativas cuando permitan comprender diferencias, alternativas, configuraciones o versiones.

No añadas diagramas meramente decorativos.

Valida su sintaxis mediante las herramientas disponibles.

## FASE 10 — Versiones y compatibilidad

Identifica las versiones relevantes para los documentos.

- Conserva conocimiento legacy útil.
- Documenta diferencias entre versiones.
- Identifica funcionalidades añadidas.
- Identifica funcionalidades deprecadas.
- Identifica breaking changes.
- Documenta compatibilidades.
- Documenta requisitos.
- Documenta migraciones.
- Verifica la vigencia mediante fuentes oficiales.

No sustituyas automáticamente ejemplos antiguos por alternativas modernas incompatibles.

## FASE 11 — Coherencia entre documentos

Revisa conjuntamente todos los documentos seleccionados.

Comprueba:

- Consistencia terminológica.
- Coherencia técnica.
- Progresión pedagógica.
- Responsabilidades.
- Dependencias.
- Ausencia de contradicciones.
- Ausencia de duplicidades injustificadas.
- Consistencia de ejemplos.
- Consistencia de versiones.
- Consistencia de configuraciones.
- Referencias cruzadas.
- Navegación.
- Cobertura conjunta.

Establece una ubicación canónica para cada conocimiento compartido.

Utiliza referencias cruzadas en lugar de duplicar explicaciones completas.

Conserva el contexto necesario para que cada documento pueda consultarse individualmente.

## FASE 12 — Integración en Dev Handbook

Cuando corresponda:

- Aplica las convenciones del repositorio.
- Actualiza metadatos.
- Actualiza estados documentales.
- Actualiza mapas de conocimiento.
- Actualiza referencias cruzadas.
- Actualiza índices.
- Actualiza navegación.
- Regenera README y artefactos derivados mediante las automatizaciones existentes.

No edites manualmente regiones autogeneradas.

Limita los cambios externos a los estrictamente necesarios para integrar los documentos seleccionados.

## FASE 13 — Validación integral

Ejecuta las comprobaciones disponibles y aplicables:

- Corrección técnica.
- Cobertura temática.
- Profundidad pedagógica.
- Conservación del conocimiento útil.
- Coherencia entre documentos.
- Ejemplos.
- Compilación.
- Tests.
- Markdown.
- Mermaid.
- Enlaces.
- Metadatos.
- Seguridad.
- Compatibilidad.
- Navegación.

Evalúa la calidad final mediante la rúbrica de AGENTS.md.

Compara el estado inicial y final cuando existan evidencias comparables.

Corrige los errores detectados dentro del alcance autorizado.

Aplica la Definition of Done.

No inventes métricas ni porcentajes de mejora.

No declares cobertura completa ni estado Verified sin evidencias suficientes.

## FASE 14 — Informe final

Entrega:

1. Documentos inspeccionados.
2. Diagnóstico inicial.
3. Errores detectados.
4. Errores corregidos.
5. Conocimientos añadidos.
6. Explicaciones mejoradas.
7. Ejemplos mejorados.
8. Diagramas incorporados.
9. Duplicidades consolidadas.
10. Contradicciones resueltas.
11. Cambios estructurales aprobados.
12. Versiones documentadas.
13. Calidad inicial y final verificable.
14. Cobertura inicial y final verificable.
15. Validaciones ejecutadas.
16. Archivos modificados.
17. Limitaciones.
18. Trabajo pendiente.
19. Estado de cumplimiento de la Definition of Done.

## Autorizaciones

Se autoriza:

- Leer los documentos indicados.
- Consultar documentación relacionada como contexto.
- Investigar fuentes oficiales.
- Crear la rama de trabajo.
- Corregir errores.
- Ampliar conocimientos.
- Reorganizar secciones internas.
- Mejorar ejemplos y diagramas.
- Ejecutar validaciones seguras.
- Actualizar referencias y artefactos derivados estrictamente necesarios.
- Crear commits locales mediante Conventional Commits.

Requiere aprobación:

- Dividir o consolidar archivos.
- Crear módulos adicionales.
- Eliminar documentos.
- Renombrar o trasladar archivos.
- Modificar tecnologías fuera del alcance.
- Cambiar la taxonomía del repositorio.
- Introducir dependencias relevantes.
- Utilizar servicios de pago.
- Ampliar significativamente el alcance.

No se autoriza:

- Push remoto.
- Merge a main.
- Force push.
- Reescritura del historial.
- Sobrescribir cambios locales.
- Transferir información privada sin autorización.

## Continuidad

Trabaja incrementalmente por documentos y secciones.

Utiliza checkpoints autorizados cuando la extensión del trabajo lo requiera.

Registra el progreso, decisiones, fuentes, validaciones, bloqueos y trabajo pendiente.

Al reanudar, comprueba el estado del repositorio y la vigencia del checkpoint.

No repitas trabajo completado que siga siendo válido.

Continúa autónomamente dentro del alcance autorizado.

Solicita intervención únicamente ante bloqueos reales o decisiones que requieran aprobación.

El objetivo final no es simplemente mejorar la redacción, sino elevar la calidad técnica, pedagógica, arquitectónica y operativa de todos los documentos seleccionados.