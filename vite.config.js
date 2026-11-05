import { defineConfig } from "vite";

const jsx = { runtime: "classic", pragma: "createElement" };

export default defineConfig({
    root: "examples/basic-example",
    oxc: { jsx },

    optimizeDeps: {
        rolldownOptions: {
            transform: { jsx }
        }
    },

    build: {
        outDir: "../../dist"
    }
});