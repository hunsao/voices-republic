// Ressaltat i fragments (KWIC) sobre el text original, sense passar per FTS.
// Es fa al navegador perquè l'índex treballa amb el text normalitzat (ela geminada),
// i el que es mostra ha de ser sempre l'original.
import { plega } from "./consulta.js";

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export { esc };

/** Text sense l'HTML de les taules (48 intervencions tenen taules de l'OCR en HTML). */
const entitats = (s) =>
  s.replace(/&#(x?)([0-9a-f]+);/gi, (m, x, n) => {
    const c = parseInt(n, x ? 16 : 10);
    return c > 31 && c < 0x110000 ? String.fromCodePoint(c) : m;
  });

/** Algunes taules de l'OCR porten entitats HTML (&#x27;): es mostren com a caràcters. */
export const textSenseEntitats = (text) => (text.includes("&#") ? entitats(text) : text);

export const textPla = (text) =>
  (text = textSenseEntitats(text)).includes("<") ? text.replace(/<\/t[dh]>\s*<t[dh][^>]*>/g, " | ").replace(/<[^>]+>/g, " ").replace(/ {2,}/g, " ") : text;

/** Torna a convertir en HTML les etiquetes de taula d'un text ja escapat (només table/tr/td/th). */
export const taules = (html) =>
  html.replace(/&lt;(\/?)(table|tr|td|th)((?:\s+(?:rowspan|colspan)=&quot;\d+&quot;)*)(?:\s+border=1)?&gt;/g,
    (_, tanca, tag, attrs) => `<${tanca}${tag}${attrs.replace(/&quot;/g, '"')}>`);

/** Paraules del text, amb la posició al text original i la forma plegada. */
function paraulesDe(text) {
  let pleg = "";
  const mapa = []; // posició a `pleg` → posició a `text`
  const chars = Array.from(text);
  let pos = 0;
  for (let k = 0; k < chars.length; k++) {
    const ch = chars[k];
    const entreEles = (ch === "·" || ch === "-") && /[lL]/.test(chars[k - 1] ?? "") && /[lL]/.test(chars[k + 1] ?? "");
    if (!entreEles) {
      for (const p of plega(ch)) {
        pleg += p;
        mapa.push(pos);
      }
    }
    pos += ch.length;
  }
  mapa.push(text.length);
  const out = [];
  for (const m of pleg.matchAll(/[\p{L}\p{N}]+/gu)) {
    const ini = mapa[m.index];
    const fiPleg = m.index + m[0].length;
    const fi = fiPleg < mapa.length - 1 ? mapa[fiPleg] : text.length;
    out.push({ w: m[0], ini, fi });
  }
  return out;
}

/** Trams [ini, fi) del text original que coincideixen amb algun terme. */
export function trams(text, termes) {
  if (!termes?.length || !text) return [];
  const ps = paraulesDe(text);
  const out = [];
  for (let i = 0; i < ps.length; i++) {
    for (const t of termes) {
      const n = t.paraules.length;
      if (i + n > ps.length) continue;
      let ok = true;
      for (let k = 0; k < n && ok; k++) {
        const w = ps[i + k].w;
        ok = k === n - 1 && t.prefix ? w.startsWith(t.paraules[k]) : w === t.paraules[k];
      }
      if (ok) {
        out.push([ps[i].ini, ps[i + n - 1].fi]);
        break;
      }
    }
  }
  return out;
}

function pinta(text, trs, ini = 0, fi = text.length) {
  let html = "";
  let pos = ini;
  for (const [a, b] of trs) {
    if (b <= ini || a >= fi) continue;
    html += esc(text.slice(pos, Math.max(a, pos))) + "<mark>" + esc(text.slice(Math.max(a, pos), Math.min(b, fi))) + "</mark>";
    pos = Math.min(b, fi);
  }
  return html + esc(text.slice(pos, fi));
}

/** Text complet amb els termes ressaltats (HTML segur). */
export function ressalta(text, termes) {
  return pinta(text, trams(text, termes));
}

/** Fragment al voltant de la primera coincidència (HTML segur). */
export function fragment(text, termes, ample = 160) {
  const trs = trams(text, termes);
  if (!trs.length) {
    const fi = text.length > 2 * ample ? text.lastIndexOf(" ", 2 * ample) : text.length;
    return esc(text.slice(0, fi > 0 ? fi : 2 * ample)) + (fi < text.length ? " …" : "");
  }
  const [a, b] = trs[0];
  let ini = Math.max(0, a - ample);
  let fi = Math.min(text.length, b + ample);
  if (ini > 0) ini = text.indexOf(" ", ini) + 1 || ini;
  if (fi < text.length) fi = text.lastIndexOf(" ", fi) > b ? text.lastIndexOf(" ", fi) : fi;
  return (ini > 0 ? "… " : "") + pinta(text, trs, ini, fi) + (fi < text.length ? " …" : "");
}

export const nCoincidencies = (text, termes) => trams(text, termes).length;
