---
id: "java-02"
title: "Java · Programación orientada a objetos"
technology: "java"
category: "languages"
type: "module"
module: 2
levels: ["L1", "L2"]
versions: ["8", "9", "17"]
content: "complete"
technical_review: "pending"
validation: "partial"
freshness: "unknown"
---

# Programación orientada a objetos

[Índice de Java](README.md) · [Anterior](Modulo-01-Fundamentos-Sintaxis-y-JVM.md) · [Siguiente](Modulo-03-Genericos-y-Colecciones.md)

Usa [tipos y referencias](Modulo-01-Fundamentos-Sintaxis-y-JVM.md) como base. Aquí se definen invariantes, visibilidad, extensión y contratos entre componentes.

## En este módulo

- [Programación Orientada a objetos](#programación-orientada-a-objetos)
- [Anotaciones](#anotaciones)

## Programación Orientada a objetos

### Métodos.
Son funciones que se encargan de realizar una tarea. Pueden recibir parámetros y devolver un resultado.

Su estructura es (visibilidad) modificador tipo de retorno (si no retorna nada será void) nombre del método(parámetros) {}.

Los métodos se definen dentro de clases, para llamarlo se debe de crear un objeto de la clase y utilizar la sintaxis objeto.metodo(argumentos). En caso de que el método que queramos usar está dentro de la misma clase no es necesario crear un objeto.

Un método se puede sobrecargar, que quiere decir esto, que podemos tener el mismo método, pero con diferentes parámetros de entrada (en cantidad o tipo). El tipo de devolución no afecta en la sobrecarga, puede ser el mismo o diferente.

Cuando hay varios posibles métodos que se pueden ejecutar con la llamada, primero se intenta obtener una coincidencia exacta, después promoción de tipos (por ejemplo, de int buscar long) y en último lugar autoboxing.

#### Paso de parámetros

Java pasa todos los argumentos por valor. Para un primitivo copia el valor. Para un objeto copia el valor de la referencia. Reasignar el parámetro no cambia la variable del llamador. Mutar un objeto compartido sí puede observarse a través de otros aliases. `String` es inmutable.

### Miembros estáticos

Los métodos estáticos (también conocidos como métodos de clase) son aquellos que pertenecen a una clase en particular en lugar de pertenecer a una instancia (objeto) de la clase. Estos métodos son llamados "estáticos" porque su comportamiento y resultado son predecibles y no dependen del estado de los objetos creados a partir de la clase.

Los métodos estáticos se pueden utilizar para realizar cálculos, manipulaciones de datos o cualquier otra tarea que no dependa del estado actual de los objetos de la clase. Debido a que no dependen del estado de los objetos, los métodos estáticos no tienen acceso a las variables de instancia y no pueden hacer referencia al operador "this" en el cuerpo del método.

Un método estático solo puede llamar a métodos y atributos que también sean estáticos (no se pueden usar en su interior ni this ni super).

Para llamar a un método estático, no es necesario crear una instancia de la clase. En su lugar, el método se llama directamente en la clase, seguido del nombre del método y cualquier argumento que se requiera, aunque se puede usar con una instancia de la clase. Se declaran con la palabra static.

### Variables y bloques estáticos

Las variables estáticas compartidas por todos los objetos de la clase, se definen con la palabra static. Todos los objetos inicializados comparten el mismo valor.
Los bloques estáticos se ejecutan una vez durante la vida de una clase, solo pueden acceder a otros miembros estáticos.

### Constructores

Un constructor es un método especial que se llama automáticamente cuando se crea una instancia (objeto) de una clase. El constructor se utiliza para inicializar los valores de los atributos de la clase cuando se crea un objeto de esa clase.

Cuando creamos un objeto no es necesario definir un constructor, ya que de forma explícita en una clase el compilador agrega uno por defecto, que no tiene parámetros y tampoco ninguna instrucción. Pero si se define explícitamente un constructor, el compilador no crea el constructor por defecto.

Los constructores tienen el mismo nombre que la clase y no tienen tipo de retorno. Pueden tener parámetros o no, y se pueden sobrecargar (tener varios constructores con diferentes parámetros).

Un constructor puede llamara a otro constructor de la misma clase utilizando la expresión this(argumentos), debe de ser la primera instrucción del constructor.

Se pueden definir bloques de inicialización de instancia. Son bloques de código que se ejecutan cada vez que se crea un objeto de la clase, antes del constructor, se delimita por llaves.

### This

"this" es una palabra clave que se utiliza dentro de una clase para hacer referencia al objeto actual (la instancia de la clase en la que se está trabajando).

La palabra clave "this" se utiliza principalmente en dos situaciones:
Para referirse a un atributo o método de la clase actual: Cuando hay un atributo o método con el mismo nombre que un parámetro local, se puede utilizar "this" para hacer referencia al atributo o método de la clase actual.

Para llamar a otro constructor de la misma clase: Cuando una clase tiene varios constructores, se puede utilizar "this" para llamar a otro constructor de la misma clase.

### Modificadores de acceso

Los modificadores de acceso determinan la visibilidad de una clase y sus miembros.

<table>
  <tr>
    <th>Public</th>
    <hd>Protected</th>
    <th>Default</th>
    <th>Private</th>
  </tr>
  <tr>
    <td>SI</td>
    <td>NO</td>
    <td>SI</td>
    <td>NO</td>
  </tr>
  <tr>
    <td>SI</td>
    <td>SI</td>
    <td>SI</td>
    <td>SI</td>
  </tr>
  <tr>
    <td>SI</td>
    <td>SI</td>
    <td>SI</td>
    <td>SI</td>
  </tr>
  <tr>
    <td>SI</td>
    <td>SI</td>
    <td>SI</td>
    <td>SI</td>
  </tr>
</table>

- Public
Si una clase o miembro de la misma es public, puede utilizarse desde cualquier clase que esté en su mismo paquete o en cualquier otro. Es poco común ver que los atributos sean públicos ya que no cumplirían la encapsulación, solo son públicos si se trata de constantes.

-	Default
Es el ámbito que se aplica cuando no se indica ningún modificador. El elemento que lo lleve solo será visible desde clases de su mismo paquete.

- Private
Solo es accesible desde el interior de la clase. Muy habitual en atributos para encapsulación.

### Encapsulación

Principio que se basa en mantener como privados los atributos que definen características de un objeto, proporcionando acceso a los datos a través de métodos y constructores, evitando así corromper los objetos.

Se accede a los atributos mediante los métodos getter y setter y mediante el constructor permite inicializar los atributos durante la creación del objeto.

### Clases abstractas

Es una clase que cuenta, al menos, con un método abstracto, que es aquel que esta declarado en la clase, pero no implementado. Las clases abstractas se definen con la palabra reservada abstract.
Las clases abstractas tienen una serie restricciones, estas son:
- No es posible crear objetos de una clase abstracta
-	Pueden incluir atributos, constructores, métodos estándar aparte de los métodos abstractos.
-	Una clase que herede una clase abstracta esta obligada a sobrescribir los métodos
abstractos heredados (o declararse también como abstract).
-	El objetivo de los métodos abstractos es forzar a que todas las subclases tengan el mismo
formato de método.

### Método abstracto vs final

Un método `abstract` declara un contrato sin cuerpo. `final` impide sobrescribir un método de instancia. Combinar ambos modificadores en un método produce un error de compilación.

### Interfaces

Una interfaz es un conjunto de métodos abstractos y su objetivo es definir el formato de ciertos métodos, que posteriormente las clases se encargan de implementar. También puede incluir constantes que serán públicas y estáticas. Aunque no se especifique los métodos puede ser abstractos y públicos., en el caso de las constantes se omiten las palabras public final y static.

Las interfaces se definen usando la pablara reservada interface. Todas las clases que implemente una interfaz está obligada a sobrescribir(implementar) todos los métodos de la misma. Para implementar una interfaz deberemos de usar la palabra reservada implements.

Las interfaces nos dan una flexibilidad enorme ya que podemos implementar varias interfaces o heredar de una clase padre que implemente una o varias interfaces.

Además, una interfaz puede heredar de otra interfaz. En caso de que una clase la implemente tendrá que sobrescribir todos los métodos de las interfaces que herede dicha interfaz.
Todos los métodos de la interfaz deben de ser públicos, en caso de no estar definida la palabra public su comportamiento por defecto es public.

#### Interfaces posteriores a Java 8 y 9

Las nuevas versiones de java han proporcionado una implementación por defecto, que puede ser utilizada por las clases que implementan la interfaz, estos métodos se definen usando la palabra reservada default. Se usan para métodos genéricos que no queremos que las clases que la implementen tengan que volver a realizarlo, pero en caso de que no se desee este funcionamiento se puede sobrescribir.

Existe un problema de herencia múltiple, este caso se da cuando tu clase implementa dos interfaces con dos métodos default iguales en cada interfaz, esto va a provocar un error de compilación, para solventarlo deberemos de sobrescribir el método en nuestra clase.

Se pueden definir métodos estáticos en las interfaces, pero no están disponibles en la clase que implementa (sobrescribir) la interfaz y no podemos llamarlo con la propia clase ni con la instancia, solo puede llamarse usando la propia interfaz.

Se pueden definir métodos privados en las interfaces. Esta funcionalidad se aplica principalmente para dar soporte a los métodos default que tiene nuestra interfaz.
Interfaces funcionales

Las interfaces funcionales son aquellas interfaces que solo poseen un método abstracto, lo curioso de esta nueva funcionalidad es la implementación de las mismas sin necesidad de crear clases, sino a través de expresiones lambda. Para detectar que nos encontramos ante una interfaz funcional deberemos de buscar la anotación @FunctionalInterface (no es obligatorio).

Si una interfaz cuenta con métodos que heredan de la clase objeto no cuentan para determinar si una interfaz es funcional o no.

### Herencia

La herencia es un concepto fundamental de la programación orientada a objetos que permite crear nuevas clases basadas en clases existentes. En la herencia, una clase de hija (subclase) hereda características y comportamientos de una clase padre (superclase), ya que esta primera puede utilizar todos los campos y métodos de su clase padre, además de poder agregar nuevos campos y métodos o sobrescribir (modificar) los que ya existen.

La herencia en java se implementa utilizando la palabra clave extends, debemos de tener en cuenta que solo se puede heredar de una sola clase, aunque una superclase puede heredar a su vez a otra y así hasta n niveles, creando una jerarquía de clases. Por otro lado, solo se podrá usar el concepto de herencia en aquellas clases que no sean final.

A la hora de la privacidad una hija nunca va a poder ver los miembros privados de la superclase.

#### Herencia de Object

Por defecto java aplica a la hora de crear objeto la herencia de la clase Object de manera directa o indirectamente. Como se aplica este concepto de la siguiente manera. Si la clase no hereda explícitamente de otra clase implícitamente heredará de Object. Esta herencia nos permite el uso de los métodos toString, equals y hashCode.

#### Los constructores por herencia.

Todas las clases incluyen de forma implícita en sus constructores como primera línea de código la instrucción super();, que es una línea de ejecución que permite realizar la llamada al constructor de la clase padre en la clase hija.

Podemos seleccionar a que constructor padre podemos ejecutar usando la instancia super y le pasamos el número de parámetros que necesite con su tipo correspondiente.

#### Sobreescritura de métodos
Es un concepto importante de la programación orientada a objetos que permite a una clase hija proporcionar una implementación diferente para un método que ya esta definido en su clase padre.

A la hora de sobrescribir un método deberemos de seguir una serie de normas:
-	se debe de definir un método con el mismo nombre, parámetros y tipo de retorno del método
-	debe poseer el mismo modificador de acceso o más permisivo (menos restrictivo).
-	La nueva implementación no debe de propagar ninguna excepción que no estén definidas en el original (no afecta a las excepciones Runtime)

Para que el compilador detecte esta nueva implementación tenemos que usar la anotación @Override.

#### Uso de protected

El modificador de acceso protected puede utilizarse en la declaración de atributos y métodos. Si uno de estos elementos se declara como protected, significa que es accesible desde cualquier clase de su mismo paquete y de sus subclases, independientemente de donde estas se encuentren. Por tanto, el modificador protected establece una visibilidad a los miembros de una clase que es superior a la default (ámbito de paquete), pero inferior a la public. El acceso desde una subclase a un miembro protected de la superclase se debe hacer siempre dentro del contexto de la herencia.

Sin embargo, si desde una subclase que se encuentre en otro paquete distinto a p1 creamos un objeto de la clase Prueba, no tendremos acceso a los miembros protegidos a través de este objeto. Esto es lo que significa que el acceso solo sea a través del contexto de la herencia.
Instancias por referencia.

#### Instancias por referencia.

La instancia por referencia por herencia en Java se refiere a la creación de un objeto de una subclase y asignar una referencia a ese objeto a una variable de referencia de la clase padre. En otras palabras, se crea un objeto de una subclase y se asigna a una variable de referencia de la clase padre, lo que permite que el objeto de la subclase se trate como un objeto de la clase padre.

La instancia por referencia por herencia es útil cuando se quiere utilizar una clase padre como tipo de referencia para objetos de sus subclases, lo que permite una mayor flexibilidad y modularidad en el diseño del programa. Además, esto también facilita la implementación de polimorfismo en Java.

Tendremos que tener en cuenta que el compilador permite a ver casting der una referencia de un tipo a cualquier tipo de sus subclases, pero si el objeto no es de ese tipo se producirá una ClassCastException

### Clases anidadas

En Java, una clase anidada es una clase que se define dentro de otra clase. Las clases anidadas pueden ser de dos tipos: clases internas y clases estáticas anidadas.

Clases internas (Inner classes): Son clases que se definen dentro de otra clase y pueden tener acceso a los miembros (atributos y métodos) de la clase que las envuelve, incluso a los miembros privados. Las clases internas se utilizan principalmente para encapsular la implementación de una clase dentro de otra, y se pueden dividir en cuatro tipos:

-	Clases internas regulares (Member inner classes): Son clases que se definen como miembros de una clase y están asociadas a una instancia de la clase que las envuelve. Pueden acceder a todos los miembros de la clase que las envuelve, incluyendo los miembros privados.
A la hora de instanciar la clase se realiza de la siguiente forma:
Externa ext = new Externa();
Externa.Interna inter = new ext.new Interna();

-	Clases internas estáticas (Static nested classes): Son clases internas que se definen con la palabra clave static y no están asociadas a una instancia de la clase que las envuelve. Pueden ser accedidas directamente desde la clase que las envuelve, sin necesidad de crear una instancia de la clase externa. A la hora de instancia la clase se realiza de la siguiente forma: Externa.Interna inter = new Externa.Interna();

-	Clases internas locales a métodos: Son clases que se definen dentro de un método o un bloque de código, y solo son accesibles dentro de ese método o bloque de código. Son útiles cuando se necesita una clase que sea local a un método específico, pueden capturar variables locales finales o efectivamente finales desde Java 8.

-	Clases internas anónimas (Anonymous inner classes): Son clases internas que se definen sin un nombre y se crean y se instancian al mismo tiempo en que se necesitan. Son útiles para implementar interfaces o clases abstractas de forma rápida y concisa.

Clases estáticas anidadas (Static nested classes): Son clases anidadas que se definen con la palabra clave static y no están asociadas a una instancia de la clase que las envuelve. Son similares a las clases internas estáticas, pero no pueden acceder a los miembros no estáticos de la clase que las envuelve.

Las clases anidadas en Java proporcionan una forma de organizar y encapsular la lógica relacionada en una misma unidad de código, y se utilizan en situaciones específicas donde se requiere una relación cercana entre las clases.

### Enumeraciones

Una enumeración (enum) es un tipo de dato especial que permite definir un conjunto fijo de constantes con nombre en un tipo de dato enumerado. Una enumeración en Java se define usando la palabra clave enum y puede contener un conjunto de constantes llamadas "valores enumerados" o "elementos enumerados". Cada constante tiene un campo `public static final`. Ese campo no puede reasignarse. Una instancia enum puede tener estado mutable si su implementación lo permite. Las enumeraciones se utilizan comúnmente para representar un conjunto fijo de opciones o valores posibles en un dominio específico.

Las variables de tipo enumerado se pueden utilizar con el operador == para comprobar la igualdad. También pude utilizar en un switch.

Existen enumeraciones compuestas, estas enumeraciones son aquellas que almacenan mas de un dato, para ello se usan los constructores (que son de ámbito privado)
Los enumerados cuentas con métodos propios como:
-	Values(). Método estatico que devuelve un array con todos los valores de la enumeración.
-	Name(). Cadena de caracteres con el nombre del valor.
-	Ordinal(). Posicion del valor dentro de la enumeración, siendo 0 la posición del primero.
-	toString(). Devuelve el mismo resultado que name().

### Clases Genéricas

La programación genérica tiene como objetivo facilitar el desarrollo de algoritmos (o métodos en la POO) de manera tal que el tipo de datos especifico manipulado por el algoritmo sea especificado al momento de ejecutarlo y no al momento de desarrollarlo.
-	Se decalran en clases abstractas o interfaces
-	Pdemos especificar que los tipos extienda de una interfaz con T extends myInterfaces
-	La convención para nombrar los parámetros de tipo es
  *	E – Elemento
  *	K – Llave
  *	N – Numeros
  *	T – Tipo
  *	V – Valor

### Clases Anónimas

Una clase anónima es Java es una solución rápida para implementar una clase abstracta o una interface que solo se va a usar una vez sin necesidad de crea un archivo separado

## Anotaciones

Las anotaciones personalizadas, también conocidas como anotaciones de usuario o anotaciones definidas por el programador, son una característica de Java que permite a los desarrolladores definir sus propias anotaciones con metadatos específicos para sus programas.

Las anotaciones personalizadas son útiles para los desarrolladores que desean agregar metadatos a sus programas sin tener que crear una nueva clase o interfaz. Pueden ser utilizados para definir características específicas de una clase o método, como la documentación, la validación de entrada o la seguridad. Además, las anotaciones personalizadas también pueden ser procesadas por herramientas de compilación o frameworks para automatizar tareas repetitivas o agregar funcionalidades adicionales a un programa.

Se pueden indicar delante de clases, métodos o atributos. Siempre deben de ir delante del nombre del tipo. Las anotaciones personalizadas se definen utilizando la sintaxis de anotación de Java, que comienza con el símbolo "@" seguido del nombre de la anotación. Los desarrolladores pueden definir sus propias anotaciones personalizadas utilizando la palabra clave "interface". La interfaz debe de estar siempre anotada a su vez con dos anotaciones especiales, conocidas como metaanotaciones que son @Target y @Retention. En cuanto al interior de la interfaz, ésta está formada por una serie de métodos que determinan los atributos expuestos por la anotación.

### Metaanotacion Target

Sirve para especificar los elementos de programa a los que se puede aplicar una anotación personalizada y garantizar que solo se use en el contexto adecuado de la anotación.

-	ElementType.TYPE: Se aplica a un tipo (clase, interface, enumeración)
-	ElementType.FIELD: Se aplica a un miembro de la clase.
-	ElementType.METHOD: Se aplica a un método.
-	ElementType.PARAMETER: Se aplica a parámetros de un método.
-	ElementType.CONSTRUCTOR: Se aplica a constructores.
-	ElementType.LOCAL_VARIABLE: Se aplica a variables locales.
-	ElementType.ANNOTATION_TYPE: Indica que el tipo declarado en si es un tipo de anotación

### Metaanotacion Retention

Sirve para especificar la duración de una anotación personalizada, es decir, hasta qué punto la anotación debe ser retenida y accesible en tiempo de ejecución

-	RetentionPolicy.SOURCE: Retenida solo a nivel de código, por lo que es ignorada por el compilador.
-	RetentionPolicy.CLASS: Retenida en tiempo de compilación, pero ignorada en tiempo de ejecución.
-	RetentionPolicy.RUNTIME: Retenida en tiempo de ejecución y solo se puede acceder a ella en este tiempo.

### Metaanotacion Repetable

Sirve para permitir que una anotación personalizada se aplique múltiples veces en el mismo elemento de programa.

### Metaanotacion SuppressWarnings

Sirve para suprimir los warnings (advertencias) del compilador en un elemento de programa específico, como una variable, método o clase.

Los nombres de los warnings que se pueden suprimir varían según la versión del compilador Java, pero algunos ejemplos comunes incluyen:

-	unchecked: para suprimir warnings sobre el uso de tipos genéricos sin verificación adecuada.
-	deprecation: para suprimir warnings sobre el uso de elementos de programa que han sido marcados como obsoletos.
-	rawtypes: para suprimir warnings sobre el uso de tipos sin parámetros de tipo.

### Metaanotacion Override

Se utiliza delante de un método de instancia para indicar que dicho método esta siendo sobreescrito. Es utilizada por el compilador.

### Metaanotacion Deprecated

Se utiliza para indicar que una clase, atributo o metodo esta deprecated y no se recomiendoa su uso. Es utilizada en tiempo de ejecución.

### Metaanotacion SafeVarargs

Utilizada sobre métodos y constructores para afirmar que el parámetro vaarargs no realiza operaciones potencialmente inseguras.
