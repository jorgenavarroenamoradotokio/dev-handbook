# DEV HANDBOOK — MEJORA INTEGRAL Y MODULARIZACIÓN TECNOLÓGICA

## Contrato de ejecución

```yaml
MODE: EXPAND
SCOPE: TECHNOLOGY
EXECUTION: IMPLEMENT
TECHNOLOGY: "[NOMBRE DE LA TECNOLOGÍA]"
LEVELS: ALL
VERSIONS: ALL_RELEVANT
MODULARIZATION: AUTO
BASE_BRANCH: main
BRANCH: docs/improve-[tecnologia]
```

## 1. Misión

Lee y aplica AGENTS.md — Dev Handbook V5.1, junto con los estándares, plantillas, esquemas e instrucciones especializadas aplicables.

Realiza una revisión, mejora, ampliación y reestructuración integral de la tecnología indicada.

Combina las capacidades de AUDIT, EXPAND, REFACTOR, UPDATE, COVERAGE, OPTIMIZE y VALIDATE dentro del alcance autorizado.

No te limites a dividir documentos existentes. Reconstruye el conocimiento tecnológico cuando exista una mejora técnica, pedagógica o arquitectónica justificada.

El objetivo es convertir la tecnología en una referencia profesional completa, mantenible, escalable y orientada a producción, desde Noob hasta Architect/Expert.

## FASE 1 — Auditoría tecnológica

Inspecciona todos los documentos relacionados con la tecnología.

Analiza:

- Estructura actual.
- Guías y módulos existentes.
- Corrección técnica.
- Profundidad conceptual.
- Arquitectura interna.
- Calidad pedagógica.
- Cobertura tecnológica.
- Ejemplos y configuraciones.
- Diagramas.
- Versiones documentadas.
- Compatibilidades.
- Seguridad.
- Rendimiento.
- Testing.
- Observabilidad.
- Troubleshooting.
- Operación en producción.
- Duplicidades.
- Contradicciones.
- Conocimientos ausentes.
- Contenido obsoleto.
- Referencias oficiales.
- Dependencias con otras tecnologías.

Evalúa la calidad inicial mediante la rúbrica definida en AGENTS.md.

Diferencia lo comprobado de lo pendiente de verificar.

## FASE 2 — Investigación y mapa de conocimiento

Investiga la tecnología mediante fuentes oficiales.

Identifica:

- Fundamentos y prerrequisitos.
- Arquitectura interna.
- Componentes y subsistemas.
- Funcionalidades.
- APIs.
- Integraciones.
- Ecosistema.
- Versiones modernas.
- Versiones LTS.
- Versiones legacy con valor profesional.
- Limitaciones.
- Alternativas.
- Casos de uso reales.
- Escenarios de producción.

Construye o actualiza el mapa de conocimiento.

Para cada área identifica:

- Conocimiento existente.
- Conocimiento incompleto.
- Conocimiento ausente.
- Nivel pedagógico.
- Versiones aplicables.
- Dependencias.
- Carácter obligatorio, opcional o no aplicable.
- Criterios de aceptación.
- Evidencias necesarias.

No limites el mapa de conocimiento a los contenidos que ya existen.

## FASE 3 — Rediseño y modularización

Evalúa si la estructura actual es adecuada.

Determina si corresponde:

- Mantener una guía única.
- Transformar una guía única en una serie modular.
- Ampliar una serie modular existente.
- Reorganizar módulos.
- Dividir módulos excesivamente acoplados.
- Consolidar módulos redundantes.
- Crear nuevos módulos.
- Crear un punto de entrada tecnológico.
- Crear archivos complementarios justificados.

La modularización debe responder a:

- Complejidad conceptual.
- Arquitectura interna.
- Independencia de subsistemas.
- Responsabilidad de cada módulo.
- Dependencias.
- Progresión pedagógica.
- Mantenibilidad.
- Utilidad como referencia profesional.

No modularices únicamente por número de líneas.

Cada módulo debe tener una responsabilidad clara y un alcance definido.

### Propuesta arquitectónica

Presenta:

1. Estructura actual.
2. Estructura propuesta.
3. Justificación de la modularización.
4. Módulos que se conservan.
5. Módulos que se dividen.
6. Módulos que se consolidan.
7. Nuevos módulos.
8. Mapa de migración del contenido.
9. Dependencias entre módulos.
10. Orden recomendado de aprendizaje.
11. Análisis de impacto.
12. Criterios de aceptación.

Solicita aprobación antes de ejecutar cambios estructurales.

## FASE 4 — Preparación Git

- Comprueba el working tree.
- Comprueba la rama y commit base.
- Conserva los cambios locales del usuario.
- Crea la rama de trabajo autorizada si no existe.
- Si existe, comprueba que corresponde a la tarea.
- No sobrescribas ramas existentes.
- No modifiques main directamente.

## FASE 5 — Reestructuración documental

Una vez aprobada la modularización:

- Ejecuta la estructura acordada.
- Redistribuye el conocimiento existente.
- Conserva todo el contenido útil.
- Utiliza git mv cuando corresponda.
- Corrige nombres de archivos.
- Corrige numeración de módulos.
- Actualiza referencias cruzadas.
- Consolida duplicidades injustificadas.
- Mantén la trazabilidad del conocimiento trasladado.
- Conserva documentación legacy útil.
- Evita archivos huérfanos.
- Actualiza las dependencias documentales.

No elimines conocimiento simplemente para reducir el tamaño de los documentos.

## FASE 6 — Mejora y ampliación del contenido

Revisa y mejora cada módulo individualmente.

Desarrolla, cuando corresponda:

### Fundamentos

- Introducción.
- Problemas que resuelve.
- Terminología.
- Prerrequisitos.
- Modelo mental.
- Casos de uso.
- Primer ejemplo funcional.

### Arquitectura interna

- Componentes.
- Subsistemas.
- Comunicación interna.
- Ciclo de vida.
- Funcionamiento detallado.
- Gestión de recursos.
- Limitaciones.
- Diagramas de arquitectura.

### Desarrollo y uso práctico

- Instalación.
- Configuración.
- Sintaxis.
- Comandos.
- APIs.
- Ejemplos progresivos.
- Integraciones.
- Patrones.
- Antipatrones.
- Casos prácticos.

### Ingeniería avanzada

- Concurrencia.
- Seguridad.
- Rendimiento.
- Gestión de recursos.
- Escalabilidad.
- Resiliencia.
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
- Proyectos prácticos.
- Preguntas de entrevista.
- Cheatsheets.
- Referencias oficiales.
- Tecnologías relacionadas.

Completa los conocimientos ausentes mediante investigación técnica.

No fuerces apartados que no sean aplicables.

## FASE 7 — Profundidad pedagógica

Adapta el conocimiento a los cinco niveles definidos en AGENTS.md:

- L0 Noob: propósito, terminología, modelo mental y primer ejemplo funcional.
- L1 Junior: sintaxis, APIs, configuración y operaciones habituales.
- L2 Middle: integraciones, patrones, testing, refactorización y problemas complejos.
- L3 Senior: arquitectura interna, concurrencia, rendimiento, seguridad avanzada y producción.
- L4 Architect/Expert: decisiones arquitectónicas, alternativas, trade-offs, escalabilidad, resiliencia y evolución.

Garantiza una progresión coherente.

No dupliques contenido artificialmente para cubrir todos los niveles.

Mantén tanto la modalidad de aprendizaje progresivo como la consulta rápida.

## FASE 8 — Mejora de ejemplos y diagramas

Revisa todos los ejemplos existentes.

- Corrige errores.
- Completa imports y dependencias.
- Identifica versiones compatibles.
- Añade instrucciones de ejecución.
- Documenta resultados esperados.
- Mejora la gestión de errores.
- Incorpora consideraciones de seguridad.
- Añade ejemplos reproducibles.
- Explica línea por línea cuando aporte valor pedagógico.
- Explica decisiones técnicas en ejemplos avanzados.
- Diferencia ejemplos conceptuales y orientados a producción.

Crea o mejora diagramas Mermaid de:

- Arquitectura.
- Componentes.
- Secuencia.
- Flujo.
- Ciclo de vida.
- Estados.
- Despliegue.
- Integraciones.

Utiliza únicamente diagramas que aporten valor.

Valida los ejemplos y diagramas mediante las herramientas disponibles.

Diferencia lo ejecutado, revisado estáticamente y pendiente de validación.

## FASE 9 — Versiones y compatibilidad

Identifica las versiones relevantes de la tecnología.

- Conserva conocimiento legacy útil.
- Documenta diferencias entre versiones.
- Identifica funcionalidades añadidas.
- Identifica funcionalidades deprecadas.
- Identifica breaking changes.
- Documenta compatibilidades.
- Documenta requisitos.
- Documenta estrategias de migración.
- Documenta limitaciones y alternativas.
- Verifica soporte y vigencia mediante fuentes oficiales.

No sustituyas automáticamente ejemplos antiguos por alternativas modernas incompatibles.

## FASE 10 — Punto de entrada tecnológico

Crea o mejora el README.md específico de la tecnología cuando corresponda.

Incluye:

- Descripción.
- Problemas que resuelve.
- Casos de uso.
- Prerrequisitos.
- Arquitectura general.
- Mapa de conocimiento.
- Índice de módulos.
- Descripción de cada módulo.
- Dependencias entre módulos.
- Orden recomendado de aprendizaje.
- Itinerario Noob.
- Itinerario Junior.
- Itinerario Middle.
- Itinerario Senior.
- Itinerario Architect/Expert.
- Versiones y compatibilidades.
- Tecnologías relacionadas.
- Referencias oficiales.
- Estado documental verificable.

No dupliques las explicaciones completas de los módulos.

## FASE 11 — Integración en Dev Handbook

- Aplica las convenciones del repositorio.
- Actualiza metadatos.
- Actualiza estados documentales.
- Actualiza mapas de conocimiento.
- Actualiza referencias cruzadas.
- Actualiza índices.
- Actualiza navegación.
- Regenera README, estadísticas y artefactos derivados mediante las automatizaciones correspondientes.

No edites manualmente regiones autogeneradas.

No reorganices otras tecnologías fuera del alcance autorizado.

## FASE 12 — Validación integral

Ejecuta las comprobaciones disponibles y aplicables:

- Corrección técnica.
- Cobertura tecnológica.
- Profundidad pedagógica.
- Arquitectura documental.
- Conservación del conocimiento existente.
- Ejemplos.
- Compilación.
- Tests.
- Markdown.
- Mermaid.
- Enlaces.
- Metadatos.
- Numeración.
- Seguridad.
- Compatibilidad.
- Navegación.
- Coherencia entre módulos.

Evalúa la calidad final mediante la rúbrica de AGENTS.md.

Compara el estado inicial y final cuando existan evidencias comparables.

Corrige los errores detectados dentro del alcance autorizado.

Aplica la Definition of Done.

No declares cobertura completa ni estado Verified sin evidencias suficientes.

## FASE 13 — Informe final

Entrega:

1. Diagnóstico inicial.
2. Arquitectura inicial.
3. Arquitectura final.
4. Justificación de la modularización.
5. Módulos conservados.
6. Módulos divididos o consolidados.
7. Módulos nuevos.
8. Conocimientos añadidos.
9. Errores corregidos.
10. Ejemplos mejorados.
11. Diagramas incorporados.
12. Versiones documentadas.
13. Cobertura inicial y final verificable.
14. Calidad inicial y final verificable.
15. Validaciones ejecutadas.
16. Limitaciones.
17. Trabajo pendiente.
18. Archivos y commits realizados.
19. Estado de cumplimiento de la Definition of Done.

## Autorizaciones

Se autoriza:

- Inspeccionar toda la documentación de la tecnología.
- Investigar fuentes oficiales.
- Crear la rama de trabajo.
- Corregir errores.
- Ampliar conocimientos.
- Mejorar ejemplos y diagramas.
- Crear módulos dentro de la estructura aprobada.
- Ejecutar validaciones seguras.
- Actualizar artefactos derivados.
- Crear commits locales mediante Conventional Commits.

Requiere aprobación:

- Modularización y reorganización estructural.
- Renombrados masivos.
- Eliminación de documentación útil.
- Cambios en la taxonomía global.
- Dependencias relevantes.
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

Utiliza checkpoints autorizados para registrar el progreso, decisiones, validaciones, bloqueos y trabajo pendiente.

Al reanudar, comprueba el estado del repositorio y la vigencia del checkpoint.

No repitas trabajo completado que siga siendo válido.

Continúa autónomamente dentro del alcance autorizado.

El objetivo final no es simplemente dividir archivos, sino reconstruir la tecnología como una referencia profesional completa, modular, rigurosa y mantenible.