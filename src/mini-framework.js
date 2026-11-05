// Prepara los hijos para que el renderizador pueda recorrerlos.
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

// Convierte un elemento virtual en un nodo real del DOM.
function createDomNode(node) {
    if (typeof node === "string" || typeof node === "number") {
        return document.createTextNode(String(node));
    }

    const element = document.createElement(node.type);

    for (const name in node.props) {
        const value = node.props[name];

        if (name.startsWith("on")) {
            const event = name.slice(2).toLowerCase();

            element.addEventListener(event, value);
        } else {
            element.setAttribute(name, value);
        }
    }

    for (const child of node.children) {
        element.appendChild(createDomNode(child));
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