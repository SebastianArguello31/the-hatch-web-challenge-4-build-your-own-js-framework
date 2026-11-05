const booleanProperties = new Set(["checked", "disabled", "selected", "multiple", "required", "readOnly"]);

// Prepara listas y contenido condicional.
function normalizeChildren(children) {
    return children.flat(Infinity).filter((child) => {
        return (
            child !== null &&
            child !== undefined &&
            typeof child !== "boolean"
        );
    });
}

// Crea un elemento virtual o ejecuta un componente.
export function createElement(type, props, ...children) {
    const normalizedChildren = normalizeChildren(children);

    if (typeof type === "function") {
        return type({
            ...props,
            children: normalizedChildren
        });
    }

    return {
        type,
        props: props ?? {},
        children: normalizedChildren
    };
}

// Aplica una propiedad al elemento real.
function setProperty(element, name, value) {
    if (name === "key" || value === null || value === undefined) {
        return;
    }

    if (name.startsWith("on")) {
        const event = name.slice(2).toLowerCase();

        element.addEventListener(event, value);
        return;
    }

    if (name === "value") {
        element.value = String(value);
        return;
    }

    if (booleanProperties.has(name)) {
        element[name] = Boolean(value);
        return;
    }

    if (name === "className") {
        name = "class";
    }

    if (name === "htmlFor") {
        name = "for";
    }

    element.setAttribute(name, String(value));
}

// Convierte un elemento virtual en un nodo real del DOM.
function createDomNode(node) {
    if (typeof node === "string" || typeof node === "number") {
        return document.createTextNode(String(node));
    }

    const element = document.createElement(node.type);

    for (const child of node.children) {
        element.appendChild(createDomNode(child));
    }

    // Los hijos deben existir antes de asignar el value de un select.
    for (const name in node.props) {
        setProperty(element, name, node.props[name]);
    }

    return element;
}

// Muestra el elemento dentro del contenedor.
export function render(node, container) {
    const element = createDomNode(node);

    container.replaceChildren(element);
}

// Guarda el estado y permite escuchar sus cambios.
export function createStore(reducer, initialState) {
    let state = initialState;
    const listeners = new Set();

    function getState() {
        return state;
    }

    function dispatch(action) {
        const nextState = reducer(state, action);

        if (Object.is(state, nextState)) {
            return;
        }

        state = nextState;

        for (const listener of [...listeners]) {
            listener();
        }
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