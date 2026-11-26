import { defineConfig } from "astro/config";

// A GitHub Pages el lloc viu a /voices-republic/; en local, a l'arrel.
// Es pot canviar amb BASE_PATH (p. ex. BASE_PATH=/ si s'usa un domini propi).
export default defineConfig({
  site: "https://hunsao.github.io",
  base: process.env.BASE_PATH ?? "/",
  trailingSlash: "always",
  build: { format: "directory" },
});
