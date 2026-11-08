# Referencia técnica

## Arquitectura

El framework contiene tres funciones públicas:

- createElement: describe la interfaz.
- render: sincroniza esa descripción con el DOM.
- createStore: administra el estado y sus suscripciones.

No depende de otros frameworks.
Vite transforma JSX y sirve o compila el ejemplo.

## Elementos virtuales

Un elemento virtual contiene:

- type: nombre de la etiqueta HTML.
- props: atributos, propiedades y eventos.
- children: array de textos y elementos virtuales.

Los arrays de hijos se aplanan.
Los números se convierten en strings.
Los hijos null, undefined y booleanos se descartan.

## createElement(type, props, ...children)

Si type es una etiqueta, devuelve un elemento virtual.

Si type es una función, la ejecuta pasando las propiedades y children.
La función debe devolver un elemento virtual.

Los componentes se ejecutan de nuevo cuando se construye la siguiente
vista. No mantienen estado local ni tienen ciclo de vida.

## render(node, container)

Recibe un elemento virtual y un contenedor del DOM.

La primera llamada reemplaza el contenido del contenedor.
Las siguientes comparan el árbol anterior y el nuevo mediante patch.

Un WeakMap asocia cada contenedor con su último árbol virtual.
Esto permite utilizar varios contenedores independientes.

## Comparación de árboles

patch utiliza estas reglas:

1. Si no existe un nodo anterior, agrega el nuevo.
2. Si no existe un nodo siguiente, elimina el anterior.
3. Si cambia entre texto y elemento, o cambia la etiqueta, lo reemplaza.
4. Si ambos son textos, actualiza su contenido cuando cambia.
5. Si mantienen la etiqueta, compara sus hijos y propiedades.

Los hijos se comparan por posición. Se copia childNodes antes de
modificar el DOM para conservar las referencias a los nodos originales.

La comparación recorre los árboles. La optimización consiste en evitar
recrear los nodos compatibles y en reducir escrituras innecesarias.

No implementa reconciliación por claves. La propiedad key se ignora.
Al reordenar listas, la identidad de cada elemento no está garantizada.

## Propiedades

Los atributos ordinarios se actualizan cuando cambia su valor.
null y undefined eliminan un atributo.

className se convierte en class.
htmlFor se convierte en for.

value se asigna como propiedad del DOM, evitando escribir el mismo valor.
checked, disabled, selected, multiple, required y readOnly se asignan
como propiedades booleanas.

Las propiedades se aplican después de los hijos para que los select
tengan sus opciones antes de asignar value.

## Eventos

Las propiedades que comienzan con on se interpretan como eventos.
Por ejemplo, onClick se convierte en click.

Sus valores deben ser funciones o null/undefined.
Si cambia el manejador, se retira el anterior y se registra el nuevo.
Si desaparece la propiedad, se elimina el manejador.

## createStore(reducer, initialState)

Crea un store independiente y devuelve getState, dispatch y subscribe.

### getState()

Devuelve el estado actual.

No crea una copia. Quien utiliza el framework debe tratar ese estado
como inmutable.

### dispatch(action)

Ejecuta reducer(state, action) de forma síncrona.

Si el resultado cambia según Object.is, guarda el nuevo estado y avisa
a los suscriptores. Devuelve la acción recibida.

Las acciones de los ejemplos son objetos con un campo type.
El reducer debe devolver un estado válido, ser puro y no llamar
a dispatch.

### subscribe(listener)

Registra una función en un Set y devuelve una función para retirarla.

Las notificaciones recorren una copia del Set para que los cambios
de suscripción no alteren la notificación actual.

## FLUX y renderizado automático

El flujo es:

Vista → acción → dispatch → reducer → estado → suscripción → render.

La aplicación conecta una vez la vista mediante subscribe.
Después, cada cambio de estado provoca su actualización.

El primer renderizado se solicita explícitamente.
Las actualizaciones son síncronas y no se agrupan.

## Referencias de estado y efectos secundarios

`Object.is` compara la referencia de objetos y arrays, no su contenido. Si un reducer devuelve un objeto nuevo con los mismos datos, se notifica igualmente. Si modifica el objeto anterior y devuelve la misma referencia, no se notifica; por eso debe tratarse el estado como inmutable.

El store no conoce el DOM ni guarda datos en disco. La aplicación puede registrar una suscripción para renderizar y otra para persistir. Las funciones se ejecutan en el orden del Set; un error no capturado interrumpe esa notificación.

## Ejemplo incluido

El contador despacha `incrementar`, `decrementar` y `reiniciar`. Su reducer devuelve un número y una suscripción construye de nuevo `<App />`.

El campo de nota no tiene `value` controlado. Permite observar que cambiar el contador conserva el nodo del input y su texto. Esta conservación depende de mantener una estructura compatible; no es una garantía de identidad al reordenar listas.

## Decisiones y evolución

La primera versión utilizaba replaceChildren en cada render.
Era sencilla, pero recreaba todos los elementos y perdía el foco.

La versión actual conserva nodos compatibles mediante comparación
de árboles. Mantiene la comparación por posición para limitar
la complejidad.

Se usa un archivo único para facilitar su incorporación en otros
proyectos. La configuración de JSX pertenece a la herramienta
de construcción del proyecto consumidor.

## Límites

- Solo DOM del navegador y etiquetas HTML.
- Sin fragmentos JSX ni componentes que devuelvan arrays.
- Sin reconciliación por claves.
- Sin hooks ni ciclo de vida.
- Sin estilos como objetos.
- Sin renderizado en servidor ni hidratación.
- Sin persistencia ni middleware de estado.
- Sin aislamiento de errores en suscriptores.
- Se esperan entradas válidas; no hay validación exhaustiva de API.

## Verificación

La suite del ejemplo comprueba componentes JSX, listas, condiciones,
actualización de texto, inserción y eliminación de hijos, propiedades,
eventos, conservación de foco y funcionamiento del store.

No constituye una prueba de rendimiento ni garantiza todos los casos
posibles del DOM.
