// Copia els productes del build de dades (../generated) a public/dades perquè Vite els serveixi.
// Si no hi són, cal executar abans: python build/build_db.py (a l'arrel del repositori).
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const origen = join(aqui, "..", "..", "generated");
const desti = join(aqui, "..", "public", "dades");
const fitxers = ["corpus.sqlite.gz", "manifest.json"];

for (const f of fitxers) {
  if (!existsSync(join(origen, f))) {
    console.error(`Falta ${join(origen, f)}. Executa primer: python build/build_db.py`);
    process.exit(1);
  }
}
mkdirSync(desti, { recursive: true });
for (const f of fitxers) copyFileSync(join(origen, f), join(desti, f));
console.log(`Dades copiades a ${desti}`);
