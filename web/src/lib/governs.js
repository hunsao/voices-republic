// Display labels for governments, keyed by start date (data_inici in governs.csv), so they do
// not depend on the dataset's `govern` identifiers. The dataset itself is not changed.
// Heads of government checked against the BOGC/DOGC and the corpus headings.

// cap: who led the government; carrec: their title (null = the President of the Generalitat himself).
export const CAPS = {
  "1932-12-19": { cap: "Joan Lluhí i Vallescà", nom: "Lluhí", carrec: "cap" },
  "1933-01-24": { cap: "Carles Pi i Sunyer", nom: "Pi i Sunyer", carrec: "delegat" },
  "1933-10-04": { cap: "Miquel Santaló i Parvorell", nom: "Santaló", carrec: "primer" },
  "1934-01-03": { nom: "Companys", carrec: null },
  "1936-03-01": { nom: "Companys", carrec: null },
  "1936-05-26": { nom: "Companys", carrec: null },
  "1936-07-31": { cap: "Joan Casanovas i Maristany", nom: "Casanovas", carrec: "primer" },
  "1936-08-06": { cap: "Joan Casanovas i Maristany", nom: "Casanovas", carrec: "primer" },
  "1936-09-26": { cap: "Josep Tarradellas i Joan", nom: "Tarradellas", carrec: "primer" },
  "1936-12-17": { cap: "Josep Tarradellas i Joan", nom: "Tarradellas", carrec: "primer" },
  "1937-04-03": { nom: "Companys", carrec: null, discutit: true },
  "1937-04-16": { cap: "Josep Tarradellas i Joan", nom: "Tarradellas", carrec: "primer" },
  "1937-05-05": { nom: "Companys", carrec: null, provisional: true },
  "1937-06-29": { nom: "Companys", carrec: null },
};

const T = {
  ca: {
    govern: (n) => `Govern ${n}`,
    provisional: (n) => `Govern provisional ${n}`,
    cap: "cap del Consell Executiu",
    delegat: "conseller delegat (conseller primer des del 30-5-1933)",
    primer: "conseller primer",
    president: "president de la Generalitat",
    presidit: (p) => `presidit pel president de la Generalitat, ${p}`,
    discutit: "atribució discutida",
  },
  en: {
    govern: (n) => `${n} government`,
    provisional: (n) => `${n} provisional government`,
    cap: "head of the Executive Council",
    delegat: "delegate minister (first minister from 30-5-1933)",
    primer: "first minister (conseller primer)",
    president: "President of the Generalitat",
    presidit: (p) => `led by the President of the Generalitat, ${p}`,
    discutit: "disputed",
  },
};

export function nomGovern(g, llengua) {
  const t = T[llengua] ?? T.ca;
  const c = CAPS[g.inici];
  if (!c) return g.govern;
  return c.provisional ? t.provisional(c.nom) : t.govern(c.nom);
}

// "gen.–oct. 1933" or "juny 1937 – febr. 1939".
export function periode(inici, fi, llengua) {
  const loc = llengua === "en" ? "en-GB" : "ca-ES";
  const mes = new Intl.DateTimeFormat(loc, { month: "short" });
  const d = (s) => new Date(`${s}T12:00:00`);
  const [a, b] = [d(inici), d(fi)];
  if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) return `${mes.format(a)} ${a.getFullYear()}`;
  if (a.getFullYear() === b.getFullYear()) return `${mes.format(a)}–${mes.format(b)} ${b.getFullYear()}`;
  return `${mes.format(a)} ${a.getFullYear()} – ${mes.format(b)} ${b.getFullYear()}`;
}

// Who led it, as a short phrase: "conseller primer: Josep Tarradellas i Joan · president de la Generalitat: Lluís Companys i Jover".
export function direccio(g, llengua) {
  const t = T[llengua] ?? T.ca;
  const c = CAPS[g.inici];
  if (!c) return g.president ? `${t.president}: ${g.president}` : "";
  if (!c.carrec) return t.presidit(g.president) + (c.discutit ? ` (${t.discutit})` : "");
  return `${t[c.carrec]}: ${c.cap} · ${t.president}: ${g.president}`;
}

// Person who led the government and the office they held, as separate pieces for the table.
export function dirigent(g, llengua) {
  const t = T[llengua] ?? T.ca;
  const c = CAPS[g.inici];
  if (!c?.carrec) return { nom: g.president, carrec: t.president + (c?.discutit ? ` (${t.discutit})` : "") };
  return { nom: c.cap, carrec: t[c.carrec] };
}

export function etiquetaGovern(g, llengua) {
  return `${nomGovern(g, llengua)} (${periode(g.inici, g.fi, llengua)}) · ${direccio(g, llengua)}`;
}

export const NOTA_GOVERNS = {
  ca: "Cada govern porta el nom de qui el dirigia. El president de la Generalitat podia delegar la direcció del govern en un conseller: cap del Consell Executiu (Lluhí), conseller delegat (Pi i Sunyer) o conseller primer (Pi i Sunyer, Santaló, Casanovas i Tarradellas). Companys va dirigir ell mateix els governs del 1934 al juliol de 1936 i, després de suprimir la Conselleria Primera el 5-5-1937, els de la resta de la guerra.",
  en: "Each government is named after the person who led it. The President of the Generalitat could delegate the leadership of the government to a minister: head of the Executive Council (Lluhí), delegate minister (Pi i Sunyer) or first minister (Pi i Sunyer, Santaló, Casanovas and Tarradellas). Companys led the governments himself from 1934 to July 1936 and, after the office of first minister was abolished on 5-5-1937, for the rest of the war.",
};
