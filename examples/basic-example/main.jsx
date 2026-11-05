import { createElement, createStore, render } from "../../src/mini-framework.js";

function reducer(state, action) {
    switch (action.type) {
        case "incrementar":
            return state + 1;

        case "decrementar":
            return state - 1;

        case "reiniciar":
            return 0;

        default:
            return state;
    }
}

const store = createStore(reducer, 0);

function Boton({ accion, children }) {
    return (
        <button
            type="button"
            onClick={() => store.dispatch({ type: accion })}
        >
            {children}
        </button>
    );
}

function App() {
    return (
        <main>
            <h1>Mi framework</h1>

            <p>Contador: {store.getState()}</p>

            <Boton accion="decrementar">Restar</Boton>
            <Boton accion="incrementar">Sumar</Boton>
            <Boton accion="reiniciar">Reiniciar</Boton>

            <label htmlFor="nota">Nota de prueba</label>
            <input
                id="nota"
                placeholder="Este texto se conserva al contar"
            />
        </main>
    );
}

const container = document.getElementById("app");

function actualizarVista() {
    render(<App />, container);
}

store.subscribe(actualizarVista);
actualizarVista();