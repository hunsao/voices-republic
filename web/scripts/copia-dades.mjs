// Prepara public/descarrega (fitxers publicats del corpus) a partir de ../dades.
// Els JSON dels ginys i el manifest es llegeixen directament de ../generated en el build.
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const arrel = join(aqui, "..", "..");
const desti = join(aqui, "..", "public", "descarrega");
if (!existsSync(join(arrel, "generated", "manifest.json"))) {
  console.error("Falta generated/manifest.json. Executa primer: python build/build_db.py");
  process.exit(1);
}
rmSync(desti, { recursive: true, force: true });
mkdirSync(desti, { recursive: true });
for (const f of ["README.md", "CHANGELOG.md", "CODEBOOK.pdf", "LICENSE", "CITATION.cff", "INTERVENCIONS", "DADES", "FONTS_I_REVISIO"]) {
  cpSync(join(arrel, "dades", f), join(desti, f), { recursive: true });
}
// Alguns servidors no serveixen bé fitxers sense extensió: també com a LICENSE.txt.
cpSync(join(arrel, "dades", "LICENSE"), join(desti, "LICENSE.txt"));
console.log(`Fitxers de descàrrega copiats a ${desti}`);
