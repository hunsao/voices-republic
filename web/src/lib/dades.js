// Dades per a la web, llegides en temps de build de ../generated i ../dades.
// Totes les xifres de la web surten d'aquí (manifest.json), no s'escriuen a mà.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ARREL = join(process.cwd(), "..");
const llegeixJSON = (...p) => JSON.parse(readFileSync(join(ARREL, ...p), "utf-8"));

export const manifest = llegeixJSON("generated", "manifest.json");
export const ginys = {
  termes: llegeixJSON("generated", "ginys", "termes.json"),
  hemicicle: llegeixJSON("generated", "ginys", "hemicicle.json"),
  cronologia: llegeixJSON("generated", "ginys", "cronologia.json"),
  oradors: llegeixJSON("generated", "ginys", "oradors.json"),
};

/** CSV mínim (cometes dobles, BOM) per a les taules petites de DADES/. */
export function llegeixCSV(...p) {
  const text = readFileSync(join(ARREL, ...p), "utf-8").replace(/^﻿/, "");
  const files = [];
  let fila = [], camp = "", cometes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (cometes) {
      if (c === '"' && text[i + 1] === '"') camp += '"', i++;
      else if (c === '"') cometes = false;
      else camp += c;
    } else if (c === '"') cometes = true;
    else if (c === ",") fila.push(camp), (camp = "");
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      fila.push(camp), files.push(fila), (fila = []), (camp = "");
    } else camp += c;
  }
  if (camp || fila.length) fila.push(camp), files.push(fila);
  const [cap, ...cos] = files.filter((f) => f.length > 1 || f[0]);
  return cos.map((f) => Object.fromEntries(cap.map((k, i) => [k, f[i] ?? ""])));
}

export const partits = Object.fromEntries(llegeixCSV("dades", "DADES", "partits.csv").map((p) => [p.sigla, p]));

/** Fitxers publicats, amb mida i SHA-256 del manifest. */
export const fitxers = manifest.fitxers.filter((f) => !f.cami.startsWith("sessions_pdf"));

export const fmtBytes = (b, llengua) => {
  const nf = new Intl.NumberFormat(llengua === "ca" ? "ca-ES" : "en-GB", { maximumFractionDigits: 1 });
  if (b >= 1e6) return `${nf.format(b / 1e6)} MB`;
  if (b >= 1e3) return `${nf.format(b / 1e3)} kB`;
  return `${b} B`;
};
export const fmtNum = (n, llengua) => new Intl.NumberFormat(llengua === "ca" ? "ca-ES" : "en-GB").format(n);
