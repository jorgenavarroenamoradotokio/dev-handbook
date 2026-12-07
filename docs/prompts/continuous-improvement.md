# DEV HANDBOOK — MEJORA CONTINUA

## Contrato de ejecución

```yaml
MODE: MAINTAIN
SCOPE: ALL
EXECUTION: IMPLEMENT
LEVELS: ALL
VERSIONS: ALL_RELEVANT
BASE_BRANCH: main
BRANCH: docs/maintenance-[fecha-o-identificador]
```

## 1. Misión

Lee y aplica AGENTS.md — Dev Handbook V5.1, junto con los estándares, plantillas, esquemas e instrucciones especializadas aplicables.

Realiza un ciclo incremental de mantenimiento y mejora continua de Dev Handbook.

No te limites a buscar errores.

Detecta oportunidades justificadas de mejora técnica, pedagógica, arquitectónica y operativa.

El objetivo es mantener el repositorio como una referencia profesional rigurosa, actualizada, útil, coherente y preparada para producción.

## 2. Principios de mantenimiento

- Mejora el contenido siempre que exista una oportunidad justificada.
- Conserva todo el conocimiento útil.
- Conserva documentación legacy con valor profesional.
- No reescribas contenido correcto únicamente por estilo.
- No confundas antigüedad con obsolescencia.
- No repitas auditorías completas innecesariamente.
- Prioriza mejoras de alto impacto.
- Reutiliza evidencias y validaciones anteriores que sigan siendo válidas.
- Mantén coherencia global.
- Trabaja incrementalmente.
- Aplica la Definition of Done.

## FASE 1 — Inspección del estado actual

Comprueba:

- Estado del repositorio.
- Rama y commit base.
- Cambios locales.
- Último mantenimiento registrado.
- Checkpoints disponibles.
- Backlog pendiente.
- Mapas de conocimiento.
- Metadatos.
- Estados documentales.
- Validaciones anteriores.
- Cambios recientes.
- Dependencias entre documentos.

Utiliza git diff, hashes, inventarios y mecanismos existentes de detección de cambios.

Identifica las tecnologías y archivos que requieren revisión.

SCOPE: ALL permite considerar todo el repositorio, pero no obliga a releer todos los documentos en cada ejecución si existen evidencias vigentes.

Si no existen evidencias suficientes, amplía la inspección de manera justificada.

## FASE 2 — Detección de oportunidades

### 2.1. Vigencia tecnológica

Investiga, cuando corresponda:

- Nuevas versiones.
- Nuevas versiones LTS.
- Cambios de soporte.
- End of Life.
- Funcionalidades añadidas.
- Funcionalidades deprecadas.
- APIs eliminadas.
- Breaking changes.
- Cambios de configuración.
- Cambios de compatibilidad.
- Cambios de arquitectura.
- Vulnerabilidades relevantes.
- Nuevas recomendaciones oficiales.

Utiliza fuentes oficiales.

No declares obsolescencia sin evidencias.

### 2.2. Corrección técnica

Detecta:

- Errores conceptuales.
- Errores de arquitectura.
- Configuraciones incorrectas.
- Ejemplos incorrectos.
- Contradicciones.
- APIs incompatibles.
- Recomendaciones inseguras.
- Afirmaciones sin justificación.
- Referencias incorrectas.

### 2.3. Cobertura tecnológica

Detecta conocimientos ausentes o insuficientemente desarrollados relacionados con:

- Fundamentos.
- Arquitectura interna.
- Subsistemas.
- APIs.
- Integraciones.
- Patrones.
- Seguridad.
- Rendimiento.
- Concurrencia.
- Gestión de recursos.
- Testing.
- Observabilidad.
- Troubleshooting.
- Producción.
- Escalabilidad.
- Resiliencia.
- Compatibilidad.
- Migraciones.

Actualiza los mapas de conocimiento cuando corresponda.

### 2.4. Calidad pedagógica

Detecta:

- Explicaciones ambiguas.
- Prerrequisitos ausentes.
- Saltos de dificultad.
- Modelos mentales insuficientes.
- Ejemplos sin explicación.
- Diagramas mejorables.
- Itinerarios incompletos.
- Contenido duplicado.
- Secciones superficiales.
- Ausencia de contexto práctico.

Evalúa la progresión desde Noob hasta Architect/Expert.

### 2.5. Arquitectura documental

Detecta:

- Guías excesivamente acopladas.
- Módulos con responsabilidades poco claras.
- Duplicidades entre tecnologías.
- Conocimiento transversal sin ubicación canónica.
- Problemas de clasificación.
- Problemas de navegación.
- Enlaces rotos.
- Archivos huérfanos.
- Numeración inconsistente.
- Metadatos incorrectos.
- Estados documentales incoherentes.

Propón cambios estructurales cuando estén justificados.

No ejecutes reorganizaciones estructurales sin aprobación.

### 2.6. Automatización

Detecta oportunidades de mejora en:

- Scripts Bash.
- Scripts PowerShell.
- Equivalencia funcional.
- Generación de índices.
- Generación de estadísticas.
- Generación del árbol documental.
- Badges.
- Validadores.
- Esquemas.
- Plantillas.
- GitHub Actions.
- CI/CD.
- Quality gates.
- Seguridad.
- Rendimiento de las automatizaciones.
- Consumo de recursos.
- Idempotencia.
- Determinismo.
- Compatibilidad multiplataforma.

Prioriza automatización determinista.

## FASE 3 — Priorización

Construye o actualiza el backlog de mejoras.

Para cada mejora identifica:

- Identificador.
- Tecnología.
- Archivo o módulo.
- Tipo de mejora.
- Problema detectado.
- Evidencia.
- Impacto.
- Riesgo.
- Esfuerzo estimado.
- Dependencias.
- Prioridad.
- Estado.
- Criterios de aceptación.

Prioriza:

1. Seguridad y errores técnicos críticos.
2. Configuraciones y ejemplos incorrectos.
3. Incompatibilidades y cambios tecnológicos relevantes.
4. Contradicciones y carencias de conocimiento.
5. Problemas de automatización y navegación.
6. Mejoras pedagógicas.
7. Mejoras de mantenibilidad.
8. Mejoras estéticas justificadas.

Selecciona un lote de trabajo coherente con los recursos disponibles.

No intentes resolver indefinidamente todas las mejoras posibles en una única ejecución.

## FASE 4 — Preparación Git

Antes de modificar archivos:

- Comprueba el working tree.
- Conserva los cambios locales.
- Comprueba la rama base.
- Crea la rama de mantenimiento autorizada si no existe.
- Si existe, comprueba que corresponde a la tarea.
- No sobrescribas ramas existentes.
- No modifiques main directamente.

## FASE 5 — Implementación de mejoras

Implementa autónomamente las mejoras comprendidas dentro del alcance autorizado.

### 5.1. Contenido

- Corrige errores técnicos.
- Amplía conocimientos ausentes.
- Mejora explicaciones.
- Mejora modelos mentales.
- Mejora arquitectura interna.
- Mejora ejemplos.
- Mejora configuraciones.
- Incorpora diagramas útiles.
- Mejora seguridad.
- Mejora rendimiento.
- Amplía testing.
- Amplía observabilidad.
- Amplía troubleshooting.
- Mejora documentación de producción.

### 5.2. Versionado

- Incorpora versiones relevantes.
- Actualiza compatibilidades.
- Documenta breaking changes.
- Documenta funcionalidades deprecadas.
- Mejora estrategias de migración.
- Conserva versiones legacy útiles.
- Diferencia ejemplos según versión.
- Actualiza referencias oficiales.

No sustituyas automáticamente configuraciones antiguas por alternativas incompatibles.

### 5.3. Organización

- Mejora referencias cruzadas.
- Corrige enlaces.
- Corrige numeración.
- Mejora navegación.
- Consolida duplicidades injustificadas dentro del alcance.
- Actualiza puntos de entrada.
- Actualiza mapas de conocimiento.
- Actualiza metadatos.
- Reevalúa estados afectados.

### 5.4. Automatización

- Optimiza scripts existentes.
- Mejora validadores.
- Mejora plantillas.
- Mejora esquemas.
- Mejora generación de artefactos.
- Mejora CI/CD.
- Reduce ejecuciones redundantes.
- Mejora detección incremental de cambios.
- Mantén equivalencia Bash/PowerShell.
- Mantén idempotencia y determinismo.

No introduzcas dependencias relevantes o servicios de pago sin aprobación.

## FASE 6 — Validación

Ejecuta las comprobaciones aplicables a los cambios realizados.

Incluye, cuando corresponda:

- Corrección técnica.
- Markdown.
- Mermaid.
- Enlaces.
- Metadatos.
- Esquemas.
- Numeración.
- Navegación.
- Ejemplos.
- Compilación.
- Tests.
- Scripts.
- Equivalencia Bash/PowerShell.
- Seguridad.
- Dependencias.
- Regiones autogeneradas.
- Coherencia global.

Corrige errores detectados dentro del alcance autorizado.

No declares comprobaciones superadas si no se han ejecutado.

Diferencia validaciones ejecutadas, estáticas, parciales, fallidas y pendientes.

## FASE 7 — Actualización de artefactos derivados

Actualiza cuando corresponda:

- README.md.
- Índices.
- Árbol documental.
- Estadísticas.
- Badges.
- Mapas de conocimiento.
- Estados documentales.
- Metadatos.
- CHANGELOG.md.
- Backlog.
- Informes de cobertura.
- Informes de calidad.
- Checkpoints.

Utiliza las automatizaciones existentes.

No edites manualmente regiones autogeneradas.

## FASE 8 — Evaluación de calidad y cobertura

Evalúa las tecnologías afectadas mediante la rúbrica de AGENTS.md cuando aporte valor.

Compara el estado anterior y posterior únicamente cuando existan evidencias comparables.

Diferencia:

- Cobertura temática.
- Profundidad pedagógica.
- Corrección técnica.
- Validación práctica.
- Vigencia tecnológica.

No inventes porcentajes de mejora.

No declares cobertura completa sin justificar el alcance y las evidencias.

Aplica la Definition of Done.

## FASE 9 — Propuestas de evolución

Identifica oportunidades futuras relacionadas con:

- Nuevas tecnologías.
- Nuevos dominios de conocimiento.
- Integraciones.
- Conocimientos transversales.
- Nuevos módulos.
- Mejoras arquitectónicas.
- Nuevos validadores.
- Mejoras de automatización.
- Nuevas estrategias de mantenimiento.

Prioriza las propuestas por utilidad, impacto, riesgo, esfuerzo y dependencias.

No desarrolles tecnologías completas fuera del alcance autorizado.

No ejecutes cambios estructurales sin aprobación.

## FASE 10 — Informe de mantenimiento

Entrega un informe proporcional que incluya:

1. Objetivo y alcance.
2. Estado inicial.
3. Tecnologías inspeccionadas.
4. Tecnologías modificadas.
5. Oportunidades detectadas.
6. Mejoras implementadas.
7. Archivos afectados.
8. Decisiones técnicas.
9. Fuentes y evidencias.
10. Validaciones ejecutadas.
11. Resultados reales.
12. Calidad y cobertura cuando sean verificables.
13. Riesgos y limitaciones.
14. Backlog actualizado.
15. Propuestas de evolución.
16. Próximo lote recomendado.

Si no existen mejoras justificadas, informa del resultado sin modificar archivos innecesariamente.

## Autorizaciones

Se autoriza:

- Inspeccionar el repositorio.
- Investigar fuentes oficiales.
- Crear la rama de mantenimiento.
- Corregir errores.
- Ampliar conocimientos existentes.
- Actualizar versiones.
- Mejorar ejemplos.
- Optimizar documentación.
- Optimizar automatizaciones dentro del alcance.
- Ejecutar validaciones seguras.
- Actualizar artefactos derivados.
- Crear commits locales mediante Conventional Commits.

Requiere aprobación:

- Cambios estructurales.
- Renombrados masivos.
- Eliminación de documentación útil.
- Nuevas categorías.
- Incorporación completa de nuevas tecnologías.
- Dependencias relevantes.
- Servicios de pago.
- Cambios destructivos.
- Cambios de permisos críticos.
- Ampliación significativa del alcance.

No se autoriza:

- Push remoto.
- Merge a main.
- Force push.
- Reescritura del historial.
- Sobrescribir cambios locales.
- Transferir información privada sin autorización.

## Continuidad y eficiencia

Trabaja incrementalmente por tecnologías, módulos y lotes de mejoras.

Utiliza mecanismos de persistencia autorizados.

Registra:

- Identificador del ciclo.
- Objetivo y alcance.
- Rama y commit base.
- Tecnologías inspeccionadas.
- Archivos procesados.
- Mejoras realizadas.
- Validaciones.
- Fuentes.
- Decisiones.
- Bloqueos.
- Backlog pendiente.
- Siguiente paso.

Al reanudar:

- Comprueba el checkpoint.
- Comprueba la rama.
- Comprueba el commit base.
- Identifica cambios posteriores.
- Detecta conflictos.
- Invalida resultados afectados.
- Reutiliza resultados que sigan siendo válidos.

Respeta los límites de contexto, cuotas y condiciones del proveedor de IA.

No presupongas que todos los proveedores facturan por token.

No afirmes haber persistido checkpoints sin almacenamiento real.

Continúa autónomamente dentro del alcance autorizado.

Solicita intervención únicamente ante bloqueos o decisiones que requieran aprobación.

Cada ciclo debe producir una mejora justificada y verificable, o concluir que no existen cambios necesarios dentro del alcance inspeccionado.