// Gràfic de barres mensual en SVG (cadena). Es fa servir al servidor (Astro) i al navegador.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const SUSPENSIO = ["1934-11", "1936-02"];
export const MINIM = 100; // intervencions per mes per mostrar-ne la proporció

function pas(max) {
  if (max <= 0) return 1;
  const brut = max / 4;
  const p = 10 ** Math.floor(Math.log10(brut));
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((v) => v >= brut);
}

/**
 * @param {object} o
 * @param {string[]} o.mesos      "AAAA-MM"
 * @param {number[]} o.valors
 * @param {(v:number)=>string} o.num
 * @param {(i:number)=>string} o.titol  text de la barra (tooltip)
 * @param {string} o.etiqueta    descripció accessible del gràfic
 * @param {string} o.suspensio   text de la franja de suspensió
 * @param {string} [o.color]
 * @param {number} [o.H]
 */
export function svgBarres(o) {
  const W = 900, H = o.H ?? 240, ML = 46, MR = 8, MT = 12, MB = 26;
  const n = o.mesos.length;
  const bw = (W - ML - MR) / n;
  const max = Math.max(...o.valors, 0);
  const step = pas(max);
  const ymax = Math.max(step, Math.ceil(max / step) * step);
  const y = (v) => MT + (H - MT - MB) * (1 - v / ymax);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.etiqueta)}" class="grafic-barres">`;
  const s0 = o.mesos.indexOf(SUSPENSIO[0]), s1 = o.mesos.indexOf(SUSPENSIO[1]);
  if (s0 >= 0 && s1 >= 0) {
    const x0 = ML + s0 * bw, x1 = ML + (s1 + 1) * bw;
    s += `<rect x="${x0}" y="${MT}" width="${x1 - x0}" height="${H - MT - MB}" class="g-suspensio"/>`;
    s += `<text x="${(x0 + x1) / 2}" y="${MT + 16}" text-anchor="middle" class="g-nota">${esc(o.suspensio)}</text>`;
  }
  for (let v = 0; v <= ymax + 1e-9; v += step) {
    s += `<line x1="${ML}" x2="${W - MR}" y1="${y(v)}" y2="${y(v)}" class="g-reixa"/>`;
    s += `<text x="${ML - 6}" y="${y(v) + 4}" text-anchor="end" class="g-eix">${o.num(Math.round(v * 10) / 10)}</text>`;
  }
  o.mesos.forEach((m, i) => {
    if (m.endsWith("-01")) s += `<text x="${ML + i * bw}" y="${H - 8}" class="g-eix">${m.slice(0, 4)}</text>`;
    const v = o.valors[i];
    if (v > 0) {
      s += `<rect x="${ML + i * bw + 0.6}" y="${y(v)}" width="${Math.max(bw - 1.2, 1)}" height="${y(0) - y(v)}" fill="${o.color ?? "var(--accent)"}"><title>${esc(o.titol(i))}</title></rect>`;
    }
  });
  return s + "</svg>";
}
