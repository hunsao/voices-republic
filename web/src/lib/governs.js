// Display names for governments: "1937-06 Tarradellas V" -> "Govern Tarradellas (juny 1937 – febr. 1939)".
// The dataset keeps its own identifiers; this only changes how they are shown.

const base = (govern) =>
  govern
    .replace(/^\d{4}-\d{2}\s+/, "")
    .replace(/\s+\(restitució\)$/, "")
    .replace(/\s+[IVX]+$/, "");

export function nomGovern(govern, llengua) {
  const b = base(govern);
  if (b === "provisional") return llengua === "en" ? "Provisional government" : "Govern provisional";
  return llengua === "en" ? `${b} government` : `Govern ${b}`;
}

export function etiquetaGovern(g, llengua) {
  const fmt = new Intl.DateTimeFormat(llengua === "en" ? "en-GB" : "ca-ES", { month: "short", year: "numeric" });
  const d = (s) => fmt.format(new Date(`${s}T12:00:00`));
  return `${nomGovern(g.govern, llengua)} (${d(g.inici)} – ${d(g.fi)})`;
}

export const NOTA_GOVERNS = {
  ca: "Cada govern porta el nom de qui l'encapçalava. Des del juliol de 1936, el president Companys en va delegar la direcció en un conseller primer: Joan Casanovas i, des del setembre, Josep Tarradellas.",
  en: "Each government is named after the person who led it. From July 1936, President Companys delegated its leadership to a first minister (conseller primer): Joan Casanovas and, from September, Josep Tarradellas.",
};
