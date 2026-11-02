import { defineConfig } from "vite";

const jsx = { runtime: "classic", pragma: "createElement" };

export default defineConfig({
    // Las rutas del navegador parten de esta carpeta; /tests/ carga su subcarpeta tests.
    root: "examples/basic-example",

    // El modo clásico traduce JSX a llamadas a createElement, importada por cada módulo JSX.
    oxc: { jsx },

    // El escáner de dependencias de Vite también necesita el modo clásico.
    optimizeDeps: {
        rolldownOptions: { transform: { jsx } }
    },

    // La ruta de salida es relativa a la raíz del ejemplo y apunta a dist en el repositorio.
    build: {
        outDir: "../../dist"
    }
});