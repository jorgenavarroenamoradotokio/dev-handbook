# DEV HANDBOOK — IMPORTACIÓN Y TRANSFORMACIÓN DE DOCUMENTOS

## Contrato de ejecución

```yaml
MODE: CREATE
SCOPE: TECHNOLOGY
EXECUTION: IMPLEMENT
TECHNOLOGY: [NOMBRE DE LA TECNOLOGÍA]
CATEGORY: AUTO
SOURCE_DOCUMENTS: [DOCUMENTOS ADJUNTOS O RUTAS]
LEVELS: ALL
VERSIONS: ALL_RELEVANT
BASE_BRANCH: main
BRANCH: docs/import-[tecnologia]
```

## 1. Misión

Lee y aplica AGENTS.md — Dev Handbook V5.1, junto con los estándares, plantillas, esquemas e instrucciones especializadas aplicables.

Transforma los documentos proporcionados en una referencia técnica profesional integrada en Dev Handbook.

No te limites a copiar, resumir o convertir documentos a Markdown.

Extrae, organiza, contrasta, corrige, amplía y mejora el conocimiento proporcionado, conservando su trazabilidad y todo contenido útil.

Si la tecnología ya existe, adapta el modo a EXPAND cuando corresponda.

## FASE 1 — Preparación

- Comprueba el estado del repositorio.
- Comprueba los cambios locales.
- Comprueba la rama y commit base.
- Inspecciona la arquitectura documental.
- Consulta estándares y plantillas aplicables.
- Identifica tecnologías y documentos relacionados.
- Comprueba la disponibilidad de los documentos de origen.
- Identifica restricciones de acceso, privacidad y licencia.

No afirmes haber leído documentos inaccesibles o parcialmente procesados.

No transfieras documentos privados a servicios externos sin autorización.

## FASE 2 — Inventario de documentos

Para cada documento identifica, cuando sea posible:

- Identificador.
- Nombre.
- Formato.
- Autor.
- Fecha.
- Tecnología.
- Versión tecnológica.
- Alcance.
- Temas tratados.
- Calidad aparente.
- Referencias.
- Licencia o restricciones.
- Limitaciones de lectura.

Admite documentos como:

- PDF.
- Word.
- Markdown.
- Texto.
- HTML.
- Presentaciones.
- Apuntes.
- Diagramas.
- Código fuente.
- Configuraciones.
- Documentación técnica.

Utiliza herramientas de extracción adecuadas al formato.

Si existen tablas, imágenes, diagramas o fragmentos de código relevantes, comprueba que se han interpretado correctamente.

## FASE 3 — Extracción del conocimiento

Extrae:

- Conceptos.
- Terminología.
- Fundamentos.
- Arquitectura.
- Componentes.
- Subsistemas.
- Procesos.
- Ciclos de vida.
- Configuraciones.
- Comandos.
- APIs.
- Ejemplos.
- Patrones.
- Antipatrones.
- Casos de uso.
- Seguridad.
- Rendimiento.
- Testing.
- Observabilidad.
- Troubleshooting.
- Versiones.
- Migraciones.
- Referencias.

Conserva la relación entre el conocimiento extraído y sus documentos de origen.

No inventes información ausente.

Diferencia:

- Información extraída.
- Información inferida.
- Información contrastada.
- Información pendiente de verificar.

## FASE 4 — Revisión técnica de las fuentes

Analiza los documentos proporcionados para detectar:

- Errores técnicos.
- Contradicciones.
- Duplicidades.
- Explicaciones incompletas.
- Configuraciones inseguras.
- Ejemplos incorrectos.
- APIs obsoletas.
- Diferencias entre versiones.
- Referencias rotas.
- Información desactualizada.
- Información sin evidencias.

Contrasta las afirmaciones relevantes con:

- Especificaciones oficiales.
- Documentación oficial.
- RFCs y estándares.
- Repositorios oficiales.
- Código fuente.
- Release notes.
- Fuentes técnicas autorizadas.

No consideres automáticamente correctos los documentos de origen.

Cuando exista una contradicción, documenta su causa y justifica la solución.

Conserva conocimiento legacy cuando siga teniendo valor profesional.

Respeta licencias, derechos de autor y restricciones de reproducción.

## FASE 5 — Análisis de cobertura

Construye o actualiza el mapa de conocimiento de la tecnología.

Identifica:

- Conocimientos presentes en los documentos.
- Conocimientos presentes en Dev Handbook.
- Conocimientos duplicados.
- Conocimientos contradictorios.
- Conocimientos incompletos.
- Conocimientos ausentes.
- Conocimientos que requieren validación.
- Versiones cubiertas.
- Niveles pedagógicos cubiertos.

Clasifica las áreas como obligatorias, opcionales o no aplicables.

Define criterios de aceptación.

No calcules cobertura únicamente mediante el número de documentos procesados.

## FASE 6 — Diseño documental

Determina:

- Categoría y subcategoría.
- Ubicación dentro de Dev Handbook.
- Guía única o serie modular.
- Módulos necesarios.
- Dependencias.
- Orden de aprendizaje.
- Niveles de profundidad.
- Versiones aplicables.
- Punto de entrada.
- Referencias cruzadas.
- Archivos complementarios justificados.

Reutiliza la arquitectura existente.

Si es necesario modificar la taxonomía o realizar una reorganización estructural, solicita aprobación.

## FASE 7 — Preparación Git

- Comprueba el working tree.
- Conserva los cambios locales.
- Crea la rama de trabajo autorizada si no existe.
- Si existe, comprueba que corresponde a la tarea.
- No sobrescribas ramas existentes.
- No modifiques main directamente.

## FASE 8 — Transformación y ampliación

Transforma el conocimiento extraído al estándar de Dev Handbook.

- Reorganiza conceptos.
- Corrige errores.
- Consolida duplicidades.
- Resuelve contradicciones justificadamente.
- Mejora explicaciones.
- Mejora ejemplos.
- Completa conocimientos ausentes mediante investigación oficial.
- Incorpora diagramas Mermaid cuando aporten valor.
- Adapta el contenido a los cinco niveles de conocimiento.
- Incorpora configuraciones orientadas a producción.
- Documenta seguridad y rendimiento.
- Incorpora testing y observabilidad.
- Amplía troubleshooting.
- Documenta compatibilidad y migraciones.
- Conserva conocimiento legacy útil.

Aplica los estándares de calidad pedagógica, ejemplos, arquitectura y versionado definidos en AGENTS.md.

No reproduzcas extensamente material protegido sin autorización.

No pierdas conocimiento útil durante la transformación.

## FASE 9 — Integración con conocimiento existente

Si la tecnología ya está documentada:

- Compara el contenido nuevo con el existente.
- Conserva explicaciones correctas.
- Integra conocimientos complementarios.
- Corrige errores detectados.
- Amplía secciones insuficientes.
- Evita crear módulos duplicados.
- Reutiliza referencias cruzadas.
- Actualiza el mapa de conocimiento.
- Reevalúa los estados afectados.

Si la tecnología no existe:

- Crea la estructura documental adecuada.
- Aplica el proceso de incorporación tecnológica.
- Crea un punto de entrada cuando aporte valor.

## FASE 10 — Trazabilidad

Mantén trazabilidad suficiente para identificar:

- Qué conocimiento procede de los documentos originales.
- Qué conocimiento procede de documentación existente.
- Qué conocimiento se ha corregido.
- Qué conocimiento se ha ampliado mediante fuentes oficiales.
- Qué conocimiento continúa pendiente de verificar.
- Qué documentos no se han podido procesar completamente.

Utiliza referencias documentales, páginas o secciones cuando estén disponibles y aporten valor.

No inventes autores, fechas, páginas, referencias ni resultados.

No es obligatorio almacenar los documentos originales dentro del repositorio.

No incorpores documentos privados, binarios o material protegido al control de versiones sin autorización.

## FASE 11 — Integración documental

- Incorpora metadatos.
- Actualiza estados documentales.
- Actualiza mapas de conocimiento.
- Actualiza referencias cruzadas.
- Actualiza navegación.
- Actualiza índices.
- Regenera README y artefactos derivados mediante las automatizaciones existentes.

No edites manualmente regiones autogeneradas.

## FASE 12 — Validación

Ejecuta las comprobaciones disponibles y aplicables:

- Corrección técnica.
- Fidelidad al conocimiento útil de origen.
- Cobertura.
- Calidad pedagógica.
- Ejemplos.
- Markdown.
- Mermaid.
- Enlaces.
- Metadatos.
- Seguridad.
- Compatibilidad.
- Navegación.
- Coherencia con otras guías.

Evalúa la calidad mediante la rúbrica de AGENTS.md.

Corrige los errores detectados dentro del alcance.

Aplica la Definition of Done.

No declares verificado contenido cuya validación obligatoria esté pendiente.

## FASE 13 — Informe final

Entrega:

1. Inventario de documentos recibidos.
2. Documentos procesados.
3. Documentos parcialmente procesados o inaccesibles.
4. Conocimientos extraídos.
5. Errores y contradicciones detectados.
6. Correcciones realizadas.
7. Conocimientos añadidos mediante fuentes oficiales.
8. Estructura documental resultante.
9. Módulos creados o ampliados.
10. Versiones documentadas.
11. Cobertura verificable.
12. Evaluación de calidad.
13. Validaciones realizadas.
14. Limitaciones.
15. Trabajo pendiente.
16. Archivos y commits realizados.

## Autorizaciones

Se autoriza:

- Leer los documentos proporcionados.
- Extraer conocimiento dentro del alcance.
- Investigar fuentes oficiales.
- Crear la rama de trabajo.
- Crear y ampliar documentación.
- Corregir errores técnicos.
- Ejecutar validaciones seguras.
- Actualizar artefactos derivados.
- Crear commits locales mediante Conventional Commits.

Requiere aprobación:

- Transferir documentos privados a servicios externos.
- Incorporar documentos originales al repositorio.
- Cambios estructurales globales.
- Eliminación de documentación útil.
- Dependencias relevantes.
- Servicios de pago.
- Ampliación significativa del alcance.

No se autoriza:

- Push remoto.
- Merge a main.
- Force push.
- Reescritura del historial.
- Sobrescribir cambios locales.
- Publicar información privada o protegida.

## Continuidad

Procesa los documentos y módulos por lotes manejables.

Utiliza checkpoints autorizados que registren:

- Documentos procesados.
- Documentos pendientes.
- Conocimientos extraídos.
- Fuentes contrastadas.
- Decisiones tomadas.
- Módulos completados.
- Validaciones.
- Bloqueos.
- Siguiente paso.

Al reanudar, comprueba el estado del repositorio y la vigencia del checkpoint.

No repitas trabajo completado que siga siendo válido.

Continúa autónomamente dentro del alcance autorizado.