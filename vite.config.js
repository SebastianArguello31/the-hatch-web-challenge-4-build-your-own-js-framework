import { defineConfig } from "vite";

// Transforma JSX en llamadas a nuestra función, sin importar React.
const jsx = { runtime: "classic", pragma: "createElement" };

export default defineConfig({
    // El servidor sirve el ejemplo; /tests/ corresponde a su subcarpeta tests.
    root: "examples/basic-example",
    // Transformación de los archivos JSX de la aplicación.
    oxc: { jsx },

    // El análisis de dependencias debe utilizar la misma transformación JSX.
    optimizeDeps: {
        rolldownOptions: {
            transform: { jsx }
        }
    },

    build: {
        // La salida se resuelve desde root y queda en la raíz del repositorio.
        outDir: "../../dist"
    }
});
