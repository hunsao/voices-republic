// Gràfic de barres mensual en SVG, sense dependències.
import { colorPartit, ORDRE } from "./partits.js";
import { esc } from "./ressalta.js";

const SUSPENSIO = ["1934-11", "1936-02"]; // Parlament suspès: 14-10-1934 – 29-2-1936

function pas(max) {
  if (max <= 0) return 1;
  const brut = max / 4;
  const p = 10 ** Math.floor(Math.log10(brut));
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((v) => v >= brut);
}

/**
 * @param {object} o
 * @param {string[]} o.mesos
 * @param {Record<string, number[]>} o.series   per partit ('' = sense partit) o {total: [...]}
 * @param {number[]} o.denominador              intervencions per mes amb els mateixos filtres
 * @param {"taxa"|"nombre"} o.mode
 * @param {(mes: string) => void} o.onMes
 * @param {(n: number) => string} o.num
 * @param {object} o.textos  {suspensio, taxa, nombre}
 */
export function dibuixaTendencia(contenidor, o) {
  const W = 820, H = 210, ML = 44, MR = 8, MT = 10, MB = 26;
  const n = o.mesos.length;
  const bw = (W - ML - MR) / n;
  const claus = Object.keys(o.series).sort((a, b) => {
    const ia = ORDRE.indexOf(a), ib = ORDRE.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  const valor = (k, i) => {
    const v = o.series[k][i] ?? 0;
    if (o.mode === "nombre") return v;
    return o.denominador[i] ? (1000 * v) / o.denominador[i] : 0;
  };
  const totals = o.mesos.map((_, i) => claus.reduce((s, k) => s + valor(k, i), 0));
  const max = Math.max(...totals, 0);
  const step = pas(max);
  const ymax = Math.max(step, Math.ceil(max / step) * step);
  const y = (v) => MT + (H - MT - MB) * (1 - v / ymax);

  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.textos.titol)}" class="grafic">`;
  const s0 = o.mesos.indexOf(SUSPENSIO[0]), s1 = o.mesos.indexOf(SUSPENSIO[1]);
  if (s0 >= 0 && s1 >= 0) {
    const x0 = ML + s0 * bw, x1 = ML + (s1 + 1) * bw;
    svg += `<rect x="${x0}" y="${MT}" width="${x1 - x0}" height="${H - MT - MB}" class="g-suspensio"/>`;
    svg += `<text x="${(x0 + x1) / 2}" y="${MT + 14}" text-anchor="middle" class="g-nota">${esc(o.textos.suspensio)}</text>`;
  }
  for (let v = 0; v <= ymax + 1e-9; v += step) {
    svg += `<line x1="${ML}" x2="${W - MR}" y1="${y(v)}" y2="${y(v)}" class="g-reixa"/>`;
    svg += `<text x="${ML - 6}" y="${y(v) + 4}" text-anchor="end" class="g-eix">${o.num(Math.round(v * 10) / 10)}</text>`;
  }
  o.mesos.forEach((m, i) => {
    if (m.endsWith("-01") || (i === 0 && n > 1 && !o.mesos.slice(1, 4).some((x) => x.endsWith("-01")))) {
      svg += `<text x="${ML + i * bw}" y="${H - 8}" class="g-eix">${m.slice(0, 4)}</text>`;
    }
    let base = 0;
    let barres = "";
    for (const k of claus) {
      const v = valor(k, i);
      if (!v) continue;
      const color = k === "total" ? "var(--accent)" : colorPartit(k);
      barres += `<rect x="${ML + i * bw + 0.5}" y="${y(base + v)}" width="${Math.max(bw - 1, 1)}" height="${y(base) - y(base + v)}" fill="${color}"/>`;
      base += v;
    }
    const detall = claus
      .filter((k) => o.series[k][i])
      .map((k) => `${k === "total" ? "" : (k || "—") + ": "}${o.num(o.series[k][i])}`)
      .join(" · ");
    const taxa = o.mode === "taxa" ? ` (${o.num(Math.round(totals[i] * 10) / 10)} ‰)` : "";
    svg += `<g class="g-mes" data-mes="${m}"><rect x="${ML + i * bw}" y="${MT}" width="${bw}" height="${H - MT - MB}" class="g-zona"/>${barres}<title>${m}: ${esc(detall || "0")}${taxa}</title></g>`;
  });
  svg += `</svg>`;
  contenidor.innerHTML = svg;
  contenidor.querySelectorAll(".g-mes").forEach((g) => g.addEventListener("click", () => o.onMes(g.dataset.mes)));
}
