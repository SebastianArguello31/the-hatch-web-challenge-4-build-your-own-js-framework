// Crea un objeto que describe un elemento HTML.
export function createElement(type, props, ...children) {
    return {
        type,
        props: props ?? {},
        children
    };
}

// Convierte un elemento virtual en un nodo real del DOM.
function createDomNode(node) {
    // Los textos y números se convierten en nodos de texto.
    if (typeof node === "string" || typeof node === "number") {
        return document.createTextNode(String(node));
    }

    // Crea la etiqueta HTML.
    const element = document.createElement(node.type);

    // Agrega los atributos.
    for (const name in node.props) {
        element.setAttribute(name, node.props[name]);
    }

    // Crea y agrega los hijos.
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