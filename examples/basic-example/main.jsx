// Vite transforma el JSX en llamadas a createElement, por eso se importa
// aunque no aparezca invocada explícitamente en este archivo.
import { createElement, createStore, render } from "../../src/mini-framework.js";

// Recibe el estado actual y una acción; devuelve el siguiente estado.
// No modifica el DOM: la suscripción se encargará de actualizar la vista.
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

// Una única fuente de estado para este ejemplo, inicialmente con valor 0.
const store = createStore(reducer, 0);

// App pasa el tipo de acción y el texto del botón mediante props y children.
// El clic despacha la acción; construir el componente no la ejecuta.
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

// Cada ejecución describe la vista usando el estado vigente.
// El input no tiene value controlado: al conservar su nodo, se conserva lo escrito.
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
    // <App /> ejecuta el componente y produce un árbol virtual nuevo.
    // render monta la primera vez y compara con el árbol anterior después.
    render(<App />, container);
}

// Conecta cambios futuros: dispatch → reducer → aviso → actualizarVista.
store.subscribe(actualizarVista);
// subscribe no dibuja por sí mismo; esta llamada muestra la vista inicial.
actualizarVista();
