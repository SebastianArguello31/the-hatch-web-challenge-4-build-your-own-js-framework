// Flujo: JSX → createElement → árbol virtual → render → DOM.
// Al cambiar el estado, una suscripción vuelve a construir la vista y render
// compara el árbol nuevo con el anterior para reutilizar nodos compatibles.

// Cada contenedor recuerda su propio árbol. WeakMap no impide que el navegador
// libere el contenedor cuando deja de estar referenciado en la aplicación.
const roots = new WeakMap();

// Estas propiedades se asignan al elemento: disabled="false" como atributo
// igualmente deshabilitaría un botón, porque en HTML importa su presencia.
const booleanProperties = new Set(["checked", "disabled", "selected", "multiple", "required", "readOnly"]);

function normalizeChildren(children) {
    // map puede generar arrays anidados y una condición JSX puede dejar false.
    // Aplanamos las listas, omitimos valores vacíos y conservamos el número 0.
    // Convertir números a texto simplifica los casos que debe manejar patch.
    return children
        .flat(Infinity)
        .filter((child) => {
            return (
                child !== null &&
                child !== undefined &&
                typeof child !== "boolean"
            );
        })
        .map((child) => {
            return typeof child === "number" ? String(child) : child;
        });
}

// Describe una etiqueta HTML o ejecuta un componente.
export function createElement(type, props, ...children) {
    const normalizedChildren = normalizeChildren(children);

    // <App /> se transforma en createElement(App, ...). Ejecutamos el componente
    // con sus props y children; debe devolver un único elemento virtual.
    if (typeof type === "function") {
        return type({
            ...props,
            children: normalizedChildren
        });
    }

    // Para etiquetas como "div" solo describimos la vista: aún no tocamos el DOM.
    return {
        type,
        props: props ?? {},
        children: normalizedChildren
    };
}

function getAttributeName(name) {
    // Traduce los nombres usados en JSX a sus atributos HTML.
    if (name === "className") return "class";
    if (name === "htmlFor") return "for";

    return name;
}

// Actualiza una propiedad y elimina su valor anterior si corresponde.
function updateProperty(element, name, previous, next) {
    // Las listas se comparan por posición; key no identifica ni mueve nodos aquí.
    if (name === "key") return;

    if (name.startsWith("on")) {
        if (previous === next) return;

        // onClick → click. Retiramos la función anterior antes de registrar
        // la nueva para evitar acumular manejadores en cada renderizado.
        const event = name.slice(2).toLowerCase();

        if (previous != null) {
            element.removeEventListener(event, previous);
        }

        if (next != null) {
            element.addEventListener(event, next);
        }

        return;
    }

    // value es el valor actual del control, no solo un atributo HTML inicial.
    // Si desaparece de las props, el valor pasa a ser una cadena vacía.
    if (name === "value") {
        const value = String(next ?? "");

        // No reasignar el mismo valor ayuda a conservar el cursor.
        if (element.value !== value) {
            element.value = value;
        }

        return;
    }

    // Consultamos también el DOM: el usuario pudo cambiar una casilla aunque
    // su valor en el árbol virtual anterior siga siendo el mismo.
    if (booleanProperties.has(name)) {
        const value = Boolean(next);

        if (element[name] !== value) {
            element[name] = value;
        }

        return;
    }

    if (previous === next) return;

    const attribute = getAttributeName(name);

    if (next === null || next === undefined) {
        element.removeAttribute(attribute);
    } else {
        element.setAttribute(attribute, String(next));
    }
}

function updateProperties(element, previous, next) {
    // La unión incluye propiedades que desaparecieron. Para ellas next[name]
    // será undefined y updateProperty retirará su valor o su manejador.
    const names = new Set([
        ...Object.keys(previous),
        ...Object.keys(next)
    ]);

    for (const name of names) {
        updateProperty(element, name, previous[name], next[name]);
    }
}

// Construye un nodo real a partir de un nodo virtual.
function createDomNode(node) {
    if (typeof node === "string") {
        return document.createTextNode(node);
    }

    const element = document.createElement(node.type);

    // La recursión construye primero los descendientes de cada elemento.
    for (const child of node.children) {
        element.appendChild(createDomNode(child));
    }

    // Un select necesita sus opciones antes de asignar value.
    updateProperties(element, {}, node.props);

    return element;
}

// Compara los árboles y modifica únicamente lo necesario.
function patch(parent, domNode, previous, next) {
    // previous y next son descripciones virtuales; domNode es el nodo real.
    // Al comparar arrays de distinta longitud, una posición puede no existir.
    if (previous === undefined) {
        parent.appendChild(createDomNode(next));
        return;
    }

    if (next === undefined) {
        parent.removeChild(domNode);
        return;
    }

    // Texto ↔ elemento o etiquetas distintas requieren un nodo nuevo.
    const changedType =
        typeof previous !== typeof next ||
        (
            typeof next !== "string" &&
            previous.type !== next.type
        );

    if (changedType) {
        parent.replaceChild(createDomNode(next), domNode);
        return;
    }

    // Cambiar nodeValue conserva el nodo de texto y su elemento padre.
    if (typeof next === "string") {
        if (previous !== next) {
            domNode.nodeValue = next;
        }

        return;
    }

    // La copia mantiene las referencias mientras cambia el DOM.
    const domChildren = Array.from(domNode.childNodes);

    // Recorremos la longitud mayor para cubrir tanto altas como eliminaciones.
    // Comparar por posición es sencillo, pero no preserva la identidad de una
    // tarea concreta si la lista cambia de orden.
    const length = Math.max(
        previous.children.length,
        next.children.length
    );

    for (let index = 0; index < length; index++) {
        patch(
            domNode,
            domChildren[index],
            previous.children[index],
            next.children[index]
        );
    }

    updateProperties(domNode, previous.props, next.props);
}

export function render(node, container) {
    // La primera llamada monta la vista; las siguientes reutilizan el DOM.
    // El contenido de este contenedor debe quedar bajo control del framework.
    if (!roots.has(container)) {
        container.replaceChildren(createDomNode(node));
    } else {
        patch(
            container,
            container.firstChild,
            roots.get(container),
            node
        );
    }

    // Este árbol será la referencia para la próxima comparación. No debe mutarse.
    roots.set(container, node);
}

export function createStore(reducer, initialState) {
    // El cierre conserva estado y suscriptores de este store entre llamadas.
    // FLUX: evento → dispatch → reducer → estado → suscriptores → render.
    let state = initialState;
    const listeners = new Set();

    function getState() {
        // Devuelve la referencia actual; los cambios deben pasar por dispatch.
        return state;
    }

    function dispatch(action) {
        // El reducer calcula el siguiente estado sin modificar el anterior.
        // Debe ser puro y no ejecutar dispatch desde su interior.
        const nextState = reducer(state, action);

        // La misma referencia significa que no hay cambio que notificar.
        // Si el estado es un objeto o array, el reducer debe devolver uno nuevo.
        if (!Object.is(state, nextState)) {
            state = nextState;

            // La copia fija quién recibe este aviso aunque una suscripción
            // se agregue o se cancele durante el recorrido. Los avisos son síncronos.
            for (const listener of [...listeners]) {
                listener();
            }
        }

        return action;
    }

    function subscribe(listener) {
        // Registrar no ejecuta la función: el primer render se hace por separado.
        listeners.add(listener);

        // El cierre recuerda qué función retirar cuando ya no se necesite.
        return function unsubscribe() {
            listeners.delete(listener);
        };
    }

    return {
        getState,
        dispatch,
        subscribe
    };
}