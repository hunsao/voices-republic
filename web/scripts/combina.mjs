// Posa l'explorador construït dins el lloc: dist/explorador/.
import { cpSync, existsSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const origen = join(aqui, "..", "..", "explorador", "dist");
const desti = join(aqui, "..", "dist", "explorador");
if (!existsSync(join(origen, "index.html"))) {
  console.error("Falta explorador/dist. Executa: npm --prefix ../explorador run build");
  process.exit(1);
}
rmSync(desti, { recursive: true, force: true });
cpSync(origen, desti, { recursive: true });
console.log(`Explorador copiat a ${desti}`);
