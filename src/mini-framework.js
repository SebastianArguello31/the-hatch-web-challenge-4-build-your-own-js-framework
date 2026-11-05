const roots = new WeakMap();

const booleanProperties = new Set(["checked", "disabled", "selected", "multiple", "required", "readOnly"]);

function normalizeChildren(children) {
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

function getAttributeName(name) {
    if (name === "className") return "class";
    if (name === "htmlFor") return "for";

    return name;
}

// Actualiza una propiedad y elimina su valor anterior si corresponde.
function updateProperty(element, name, previous, next) {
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

        // No reasignar el mismo valor ayuda a conservar el cursor.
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

    const attribute = getAttributeName(name);

    if (next === null || next === undefined) {
        element.removeAttribute(attribute);
    } else {
        element.setAttribute(attribute, String(next));
    }
}

function updateProperties(element, previous, next) {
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

    for (const child of node.children) {
        element.appendChild(createDomNode(child));
    }

    // Un select necesita sus opciones antes de asignar value.
    updateProperties(element, {}, node.props);

    return element;
}

// Compara los árboles y modifica únicamente lo necesario.
function patch(parent, domNode, previous, next) {
    if (previous === undefined) {
        parent.appendChild(createDomNode(next));
        return;
    }

    if (next === undefined) {
        parent.removeChild(domNode);
        return;
    }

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

    if (typeof next === "string") {
        if (previous !== next) {
            domNode.nodeValue = next;
        }

        return;
    }

    // La copia mantiene las referencias mientras cambia el DOM.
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