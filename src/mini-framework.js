// Guarda el último árbol renderizado en cada contenedor.
const roots = new WeakMap();

const booleanProperties = new Set(["checked", "disabled", "selected", "multiple", "required", "readOnly"]);

// Crea un elemento virtual o ejecuta un componente.
export function createElement(type, props, ...children) {
    children = children.flat(Infinity).filter((child) => {
        return (
            child !== null &&
            child !== undefined &&
            typeof child !== "boolean"
        );
    });

    // Todos los textos se representan como strings.
    children = children.map((child) => {
        return typeof child === "number" ? String(child) : child;
    });

    if (typeof type === "function") {
        return type({ ...props, children });
    }

    return {
        type,
        props: props ?? {},
        children
    };
}

function attributeName(name) {
    if (name === "className") return "class";
    if (name === "htmlFor") return "for";

    return name;
}

// Agrega, actualiza o elimina una propiedad.
function updateProperty(element, name, previous, next) {
    // Esta versión no implementa reconciliación por claves.
    if (name === "key") return;

    if (name.startsWith("on")) {
        if (previous === next) return;

        const event = name.slice(2).toLowerCase();

        if (previous != null) {
            element.removeEventListener(event, previous);
        }

        if (next != null) {
            element.addEventListener(event, next);
        }

        return;
    }

    if (name === "value") {
        const value = String(next ?? "");

        // Evita mover el cursor por una asignación innecesaria.
        if (element.value !== value) {
            element.value = value;
        }

        return;
    }

    if (booleanProperties.has(name)) {
        const value = Boolean(next);

        if (element[name] !== value) {
            element[name] = value;
        }

        return;
    }

    if (previous === next) return;

    const attribute = attributeName(name);

    if (next === null || next === undefined) {
        element.removeAttribute(attribute);
    } else {
        element.setAttribute(attribute, String(next));
    }
}

// Recorre también las propiedades eliminadas.
function updateProperties(element, previous, next) {
    const names = new Set([
        ...Object.keys(previous),
        ...Object.keys(next)
    ]);

    for (const name of names) {
        updateProperty(element, name, previous[name], next[name]);
    }
}

// Construye un nodo real y sus hijos.
function createDomNode(node) {
    if (typeof node === "string") {
        return document.createTextNode(node);
    }

    const element = document.createElement(node.type);

    for (const child of node.children) {
        element.appendChild(createDomNode(child));
    }

    // Un select necesita sus opciones antes de recibir value.
    updateProperties(element, {}, node.props);

    return element;
}

// Compara dos nodos virtuales y actualiza el nodo real.
function patch(parent, domNode, previous, next) {
    if (previous === undefined) {
        parent.appendChild(createDomNode(next));
        return;
    }

    if (next === undefined) {
        parent.removeChild(domNode);
        return;
    }

    // Si cambia entre texto y elemento, o cambia la etiqueta,
    // reemplazamos solamente este nodo.
    if (
        typeof previous !== typeof next ||
        (
            typeof next !== "string" &&
            previous.type !== next.type
        )
    ) {
        parent.replaceChild(createDomNode(next), domNode);
        return;
    }

    if (typeof next === "string") {
        if (previous !== next) {
            domNode.nodeValue = next;
        }

        return;
    }

    // La copia conserva las referencias aunque el DOM cambie.
    const domChildren = Array.from(domNode.childNodes);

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

// Monta la vista o actualiza la que ya existe.
export function render(node, container) {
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

    roots.set(container, node);
}

// Implementa el flujo acción → reducer → estado → vista.
export function createStore(reducer, initialState) {
    let state = initialState;
    const listeners = new Set();

    function getState() {
        return state;
    }

    function dispatch(action) {
        const nextState = reducer(state, action);

        if (!Object.is(state, nextState)) {
            state = nextState;

            for (const listener of [...listeners]) {
                listener();
            }
        }

        return action;
    }

    function subscribe(listener) {
        listeners.add(listener);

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