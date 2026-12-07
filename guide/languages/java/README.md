---
id: "java"
title: "Java"
technology: "java"
category: "languages"
type: "series"
levels: ["L0", "L1", "L2", "L3", "L4"]
versions: ["8", "11", "17", "21", "25", "26", "27"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Java

Java es un lenguaje de tipado estático y parte de una plataforma que especifica el lenguaje, la máquina virtual y las bibliotecas de Java SE. Esta serie cubre programación de aplicaciones, compatibilidad del bytecode, gestión de recursos y operación de servicios JVM.

Empieza con un JDK, una terminal y un editor. El primer módulo compila un programa sin dependencias externas. En proyectos existentes, identifica primero la versión del compilador, la del entorno de ejecución y la versión mínima contractual.

## Mapa de conocimiento

| Módulo obligatorio | Niveles | Base y extensiones | Depende de | Criterio y evidencia |
| --- | --- | --- | --- | --- |
| [01 · Fundamentos, sintaxis y JVM](Modulo-01-Fundamentos-Sintaxis-y-JVM.md) | L0–L3 | 8+, con cambios en 11 y 18 | — | Compilar el primer programa y distinguir bytecode, inicialización, recursos y heap. Ejemplo y diagrama JVM. |
| [02 · Programación orientada a objetos](Modulo-02-Programacion-Orientada-a-Objetos.md) | L1–L2 | 8+; interfaces privadas desde 9 | 01 | Aplicar encapsulación, selección de métodos y contratos de extensión. Referencia de visibilidad y anotaciones. |
| [03 · Genéricos y colecciones](Modulo-03-Genericos-y-Colecciones.md) | L1–L3 | 8+; incorporaciones en 9, 10 y 21 | 01–02 | Seleccionar una estructura según orden, igualdad, mutabilidad y coste. Prueba de catálogo y copia defensiva. |
| [04 · Entrada, salida y excepciones](Modulo-04-Entrada-Salida-y-Excepciones.md) | L1–L3 | 8+; cambios en 9 y 11 | 01–02 | Cerrar recursos y conservar el error principal. Prueba de excepciones suprimidas y casos de diagnóstico. |
| [05 · Programación funcional y Java moderno](Modulo-05-Programacion-Funcional-y-Java-Moderno.md) | L2–L3 | 8+; sintaxis moderna entre 14 y 21 | 02–03 | Explicar orden, reducción y consumo de streams. Distinguir cambios de lenguaje por versión. |
| [06 · Concurrencia y paralelismo](Modulo-06-Concurrencia-y-Paralelismo.md) | L2–L4 | 8+; hilos virtuales desde 21 | 02–04 | Verificar admisión y plazos, y justificar visibilidad de memoria y uso de hilos. Ejemplo con cola acotada y diagrama de secuencia. |
| [07 · Integración, operación y migración](Modulo-07-Integracion-Operacion-y-Migracion.md) | L2–L4 | 8–27; JPMS desde 9 | 01, 04, 06 | Compilar un módulo, delimitar transacciones, diagnosticar saturación y planificar el rollback. Ejercicio JPMS y matriz de migración. |

JDBC y JPMS se incluyen por sus contratos en Java SE. El detalle de ORM, drivers y opciones de GC específicas de cada proveedor se consulta en su documentación. Las interfaces gráficas, Android y el desarrollo de compiladores quedan fuera del alcance de la serie.

- **L0–L1**. Sigue 01–04 en orden y ejecuta los ejemplos.
- **L2–L3**. Usa 03–06 para diseñar contratos, gestionar flujos y diagnosticar fallos.
- **L4**. Consulta 06–07 para decisiones de admisión, escalado y compatibilidad de despliegue.

## Guías relacionadas

- [Maven](../../infrastructure/build-tools/maven/README.md) para el ciclo de build, dependencias y proyectos multimódulo.
- [JUnit](../../testing/unit/JUnit.md) y [Mockito](../../testing/unit/Mockito.md) para probar código Java.
- [Docker](../../infrastructure/containers/docker/README.md) para empaquetar y operar aplicaciones en contenedores.

## Procedencia y alcance de la validación

Adaptación de tres apuntes Markdown del Manual de Referencia Técnica, revisión local `0246659`. `01-Fundametos_Sintaxis.md` se integró en el módulo 01, `02-Colecciones_POO.md` en 02–04 y `03-Funcional_Concurrencias_Moderno.md` en 05–07. Se conservaron los temas legacy en el módulo donde afectan a un contrato o a una migración.

La serie separa garantías del lenguaje y la JVM de detalles de HotSpot. Las versiones posteriores a Java 17 se tratan mediante documentación oficial. El módulo 07 distingue las APIs estables de las que siguen en *preview* y documenta las diferencias por versión. [JLS](https://docs.oracle.com/javase/specs/jls/se25/html/index.html) · [JVMS](https://docs.oracle.com/javase/specs/jvms/se25/html/index.html) · [Roadmap de Oracle](https://www.oracle.com/java/technologies/java-se-support-roadmap.html)

### Evidencia de ejecución

El 7 de diciembre de 2026 se ejecutaron los cuatro programas autónomos (`OrderTotal`, `StockCatalog`, `CloseOrder` y `BoundedWork`) en Windows con JDK 17.0.10. Cada programa se compiló con `--release 8`, `11` y `17` y se verificó su salida usando el mismo runtime 17. También se compilaron 17 fragmentos en contexto y se completó el ejercicio JPMS con `javac`, `jar`, `java`, `jdeps` y `jmod`.

Mermaid analizó los tres diagramas. Se comprobaron los destinos y las anclas de la serie, y los 23 destinos externos únicos respondieron con HTTP 200 al seguir redirecciones. El generador de Dev Handbook comprobó los metadatos, la numeración y el README desde PowerShell y el wrapper Bash.

Quedan pendientes la revisión técnica independiente, las ejecuciones en otros runtimes y plataformas, y las pruebas con un motor JDBC o tráfico de producción.
