import { defineConfig } from "vite";

export default defineConfig({
  // Rutes relatives: l'explorador ha de funcionar dins una subcarpeta de GitHub Pages.
  base: "./",
  optimizeDeps: { exclude: ["@sqlite.org/sqlite-wasm"] },
  worker: { format: "es" },
  build: { target: "es2022" },
});
