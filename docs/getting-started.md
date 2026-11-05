# Cómo usar el framework

## 1. Incorporar el archivo

Copia src/mini-framework.js a tu proyecto.

El framework no necesita dependencias de ejecución, pero utiliza el DOM: debe ejecutarse en un navegador.

Los ejemplos siguientes suponen que mini-framework.js está junto al módulo que lo importa.

## 2. Crear un contenedor

Agrega al HTML:

```html
<div id="app"></div>
```

Carga tu archivo JavaScript con un script de tipo module.

## 3. Renderizar con JavaScript

```javascript
import { createElement, render } from "./mini-framework.js";

const titulo = createElement("h1", null, "Hola mundo");

render(titulo, document.getElementById("app"));
```

## 4. Utilizar JSX

JSX necesita una transformación durante el desarrollo y la compilación.
Configura tu herramienta para usar createElement como fábrica de JSX.

Este repositorio incluye esa configuración en vite.config.js.
Si la adaptas a otro proyecto, ajusta también root y build.outDir.

Cada archivo JSX debe importar createElement:

```jsx
import { createElement, render } from "./mini-framework.js";

function Saludo({ nombre }) {
    return <h1>Hola, {nombre}</h1>;
}

render(
    <Saludo nombre="Sebastián" />,
    document.getElementById("app")
);
```

Los componentes deben devolver un único elemento virtual.
Para agrupar elementos, utiliza una etiqueta contenedora.

## 5. Conectar el estado

```jsx
import {
    createElement,
    createStore,
    render
} from "./mini-framework.js";

function reducer(state, action) {
    if (action.type === "sumar") {
        return state + 1;
    }

    return state;
}

const store = createStore(reducer, 0);

function App() {
    return (
        <button onClick={() => store.dispatch({ type: "sumar" })}>
            Contador: {store.getState()}
        </button>
    );
}

const container = document.getElementById("app");

function actualizar() {
    render(<App />, container);
}

const unsubscribe = store.subscribe(actualizar);
actualizar();
```

subscribe registra las actualizaciones posteriores.
La primera vista se muestra llamando a actualizar.

Cuando dejes de utilizar esa suscripción, ejecuta unsubscribe().

## 6. Formularios y eventos

Los eventos reciben funciones: onClick, onInput, onChange y onSubmit.

Para evitar el envío tradicional de un formulario, llama a event.preventDefault() desde su manejador.

Utiliza value para controlar el contenido de un campo y checked para controlar una casilla. Los booleanos deben ser valores JavaScript, por ejemplo disabled={false}.

## 7. Reglas de uso

- No modifiques el estado directamente; utiliza dispatch.
- Devuelve un nuevo objeto o array cuando cambien los datos.
- No modifiques objetos virtuales después de renderizarlos.
- No alteres externamente los nodos controlados por el framework.
- Usa className o class para clases y htmlFor para etiquetas.
- Usa texto para style; no se admiten objetos de estilos.

## 8. Comprobar el repositorio

Ejecuta npm run dev y prueba el contador.

Escribe en el campo de nota y cambia el contador:
su contenido debe conservarse.

Abre /tests/ para ejecutar las pruebas.
Ejecuta npm run build y npm run preview para comprobar la compilación.