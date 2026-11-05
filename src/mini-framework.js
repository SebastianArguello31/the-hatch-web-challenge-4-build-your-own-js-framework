// Crea un elemento virtual o ejecuta un componente.
export function createElement(type, props, ...children) {
    if (typeof type === "function") {
        return type({ ...props, children });
    }

    return {
        type,
        props: props ?? {},
        children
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