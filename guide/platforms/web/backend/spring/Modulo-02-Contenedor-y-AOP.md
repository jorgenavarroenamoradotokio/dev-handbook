---
id: "spring-02"
title: "Contenedor IoC, ciclo de vida y AOP"
technology: "spring"
category: "platforms"
type: "module"
module: 2
levels: ["L1","L2","L3"]
versions: ["Spring Framework 5.3, 6.x y 7.x"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Contenedor IoC, ciclo de vida y AOP

**Nivel L1–L3** · [Índice y mapa de conocimiento](README.md)

## Del metadato al objeto publicado

`BeanFactory` resuelve definiciones y gestiona instancias. `ApplicationContext` añade eventos, recursos, internacionalización y una fase de actualización del contexto. Una `BeanDefinition` describe cómo crear un bean. Puede proceder de `@ComponentScan`, de un método `@Bean`, de una importación o de XML. `@Bean` resulta apropiado para construir objetos de terceros y para publicar una composición explícita.

```mermaid
flowchart TD
  Def["Registrar definiciones"] --> Factory["BeanFactoryPostProcessor"]
  Factory --> Instantiate["Resolver constructor e instanciar"]
  Instantiate --> Inject["Inyectar propiedades y callbacks Aware"]
  Inject --> Before["Postprocesamiento previo a inicialización"]
  Before --> Init["Callbacks de inicialización"]
  Init --> After["Postprocesamiento posterior y eventual proxy"]
  After --> Ready["Publicar instancia"]
  Ready --> Close["Cerrar contexto y destruir singletons gestionados"]
```

Esta secuencia describe el caso habitual. Algunos postprocesadores intervienen antes de instanciar, y la exposición temprana de referencias introduce caminos adicionales. `BeanFactoryPostProcessor` modifica definiciones antes de la creación ordinaria de beans. `BeanPostProcessor` trabaja con instancias, puede envolverlas y participa en callbacks como `@PostConstruct`. Usa `@PreDestroy` para cerrar recursos propios de un singleton y `SmartLifecycle` cuando el arranque o apagado exige fases. En Framework 5.3 los callbacks habituales usan `javax.annotation`. Desde 6.x se usa `jakarta.annotation`.

| Alcance | Vida útil | Implicación |
| --- | --- | --- |
| singleton | Una instancia por definición en un contenedor | Evita estado mutable de una petición en campos compartidos |
| prototype | Instancia nueva en cada resolución | Si se inyecta una vez en un singleton, ese singleton conserva la misma instancia. Usa `ObjectProvider` si necesitas nuevas resoluciones |
| request o session | Petición o sesión en contexto web | Una dependencia desde un singleton requiere resolución diferida o proxy de alcance |

El contenedor crea un prototype pero el consumidor debe gestionar su destrucción. Dos candidatos del mismo tipo se resuelven con un contrato explícito como `@Qualifier`, o con `@Primary` si existe un candidato general. Un ciclo entre constructores suele revelar responsabilidades mal separadas. Extrae una colaboración común antes de introducir inicialización diferida.

## AOP y semántica de llamadas

El proxy recibe la invocación, ejecuta interceptores y delega en el objeto. Un proxy JDK expone interfaces. Un proxy basado en subclase necesita poder extender la clase y sobrescribir los métodos que intercepta. Métodos privados y finales quedan fuera de esa interceptación. Una llamada interna `this.reserve()` salta el proxy aunque `reserve` tenga `@Transactional`. Mueve el límite a un bean colaborador o usa `TransactionTemplate` cuando el control programático represente mejor la unidad de trabajo.

**Diagnóstico.** Ante `NoSuchBeanDefinitionException`, comprueba el paquete raíz, las condiciones de configuración y el perfil activo. Ante `NoUniqueBeanDefinitionException`, inventaría nombres y tipos y verifica el calificador con un test ligero de contexto. Si un interceptor no se ejecuta, comprueba por dónde entra la llamada y el tipo real de proxy. Una prueba unitaria que construye un servicio con `new` ejerce su lógica Java, mientras que la interceptación necesita una prueba con el contexto.

## Referencias oficiales

- [Contenedor IoC](https://docs.spring.io/spring-framework/reference/core/beans.html)
- [Mecanismos de proxy AOP](https://docs.spring.io/spring-framework/reference/core/aop/proxying.html)

[Anterior](Modulo-01-Fundamentos.md) · [Siguiente](Modulo-03-Spring-Boot.md)
