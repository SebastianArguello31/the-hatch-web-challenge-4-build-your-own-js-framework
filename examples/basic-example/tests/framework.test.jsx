import {
    createElement,
    render,
    createStore
} from "../../../src/mini-framework.js";

const resultados = document.getElementById("resultados");

let total = 0;
let aprobadas = 0;

function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

function test(name, run) {
    total++;

    const container = document.createElement("div");
    document.body.appendChild(container);

    try {
        run(container);
        aprobadas++;
        resultados.textContent += `✅ ${name}\n`;
    } catch (error) {
        resultados.textContent += `❌ ${name}: ${error.message}\n`;
    } finally {
        container.remove();
    }
}

test("Componentes JSX, listas y condiciones", (container) => {
    function Lista() {
        return (
            <ul>
                {false}
                {null}
                {[0, 1].map((numero) => <li>{numero}</li>)}
            </ul>
        );
    }

    render(<Lista />, container);

    assert(container.querySelectorAll("li").length === 2, "Faltan hijos");
    assert(container.textContent === "01", "Texto incorrecto");
});

test("Actualiza texto conservando los nodos", (container) => {
    render(<p>Antes</p>, container);

    const paragraph = container.firstChild;
    const text = paragraph.firstChild;

    render(<p>Después</p>, container);

    assert(container.firstChild === paragraph, "Recreó el párrafo");
    assert(paragraph.firstChild === text, "Recreó el texto");
    assert(text.nodeValue === "Después", "No actualizó el texto");
});

test("Agrega, elimina y reemplaza hijos", (container) => {
    render(<div><p>A</p></div>, container);
    render(<div><p>A</p><span>B</span></div>, container);

    assert(container.firstChild.childNodes.length === 2, "No agregó");

    render(<div><h2>C</h2></div>, container);

    assert(container.firstChild.childNodes.length === 1, "No eliminó");
    assert(container.querySelector("h2")?.textContent === "C", "No reemplazó");
});

test("Actualiza y elimina propiedades", (container) => {
    render(<input className="campo" value="A" disabled />, container);

    const input = container.firstChild;

    render(<input value="B" disabled={false} />, container);

    assert(container.firstChild === input, "Recreó el input");
    assert(input.value === "B", "No actualizó value");
    assert(input.disabled === false, "No actualizó disabled");
    assert(!input.hasAttribute("class"), "No eliminó class");
});

test("Sustituye y elimina eventos", (container) => {
    let previousCalls = 0;
    let nextCalls = 0;

    render(
        <button onClick={() => previousCalls++}>Probar</button>,
        container
    );

    const button = container.firstChild;
    button.click();

    render(
        <button onClick={() => nextCalls++}>Probar</button>,
        container
    );

    button.click();

    render(<button>Probar</button>, container);
    button.click();

    assert(previousCalls === 1, "Mantuvo el evento anterior");
    assert(nextCalls === 1, "Duplicó o no eliminó el evento");
});

test("Conserva foco y texto al actualizar un hermano", (container) => {
    function Vista({ contador }) {
        return (
            <div>
                <input />
                <span>{contador}</span>
            </div>
        );
    }

    render(<Vista contador={0} />, container);

    const input = container.querySelector("input");
    input.value = "Mi nota";
    input.focus();

    render(<Vista contador={1} />, container);

    assert(container.querySelector("input") === input, "Recreó el input");
    assert(document.activeElement === input, "Perdió el foco");
    assert(input.value === "Mi nota", "Perdió el texto");
});

test("FLUX actualiza la vista y permite cancelar la suscripción", (container) => {
    const store = createStore((state, action) => {
        return action.type === "sumar" ? state + 1 : state;
    }, 0);

    let notifications = 0;

    function actualizar() {
        notifications++;
        render(<p>{store.getState()}</p>, container);
    }

    const unsubscribe = store.subscribe(actualizar);

    actualizar();
    store.dispatch({ type: "sumar" });

    assert(container.textContent === "1", "No actualizó la vista");

    store.dispatch({ type: "desconocida" });
    assert(notifications === 2, "Notificó sin cambio de estado");

    unsubscribe();
    store.dispatch({ type: "sumar" });

    assert(store.getState() === 2, "No actualizó el estado");
    assert(container.textContent === "1", "No canceló la suscripción");
});

resultados.textContent += `\n${aprobadas}/${total} pruebas aprobadas`;