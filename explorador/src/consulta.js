// De la consulta de l'usuari a FTS5 i SQL.
//
// Sintaxi acceptada: paraula, "frase exacta", prefix*, AND, OR (o |), NOT, parèntesis.
// Dues paraules seguides equivalen a AND. Les paraules es posen sempre entre cometes
// perquè apòstrofs i guionets («d'octubre») no trenquin la sintaxi FTS5.

let parelles = [];
/** Substitucions de la ela geminada, les mateixes que l'índex (manifest.db.normalitzacio). */
export function configuraNormalitzacio(p) {
  parelles = p ?? [];
}
export function normalitza(text) {
  for (const [a, b] of parelles) text = text.split(a).join(b);
  return text;
}

const OPERADORS = new Set(["AND", "OR", "NOT"]);

function tokens(entrada) {
  const out = [];
  const re = /\s*(?:"([^"]*)"(\*?)|(\()|(\))|(\|)|([^\s"()|]+))/gy;
  let m;
  while ((m = re.exec(entrada)) && m[0] !== "") {
    if (m[1] !== undefined) out.push({ tipus: "terme", text: m[1], prefix: !!m[2], frase: true });
    else if (m[3]) out.push({ tipus: "(" });
    else if (m[4]) out.push({ tipus: ")" });
    else if (m[5]) out.push({ tipus: "op", text: "OR" });
    else if (OPERADORS.has(m[6])) out.push({ tipus: "op", text: m[6] });
    else {
      const prefix = m[6].endsWith("*");
      out.push({ tipus: "terme", text: m[6].replace(/\*+$/, ""), prefix, frase: false });
    }
  }
  return out;
}

const teLletres = (s) => /[\p{L}\p{N}]/u.test(s);

/**
 * @returns {{fts: string|null, termes: {paraules: string[], prefix: boolean}[]}}
 *   fts: expressió per a MATCH (null si no hi ha res a cercar);
 *   termes: per ressaltar el text al navegador.
 */
export function analitza(entrada) {
  let text = normalitza(entrada ?? "").trim();
  // Una cometa sense parella: es descarta l'última perquè la resta es pugui cercar.
  if ((text.match(/"/g) ?? []).length % 2) {
    const k = text.lastIndexOf('"');
    text = text.slice(0, k) + " " + text.slice(k + 1);
  }
  const toks = tokens(text).filter((t) => t.tipus !== "terme" || teLletres(t.text));
  // Treu operadors penjats i parèntesis desaparellats.
  const net = [];
  let obertes = 0;
  for (const t of toks) {
    const ant = net[net.length - 1];
    if (t.tipus === "op") {
      if (!ant || ant.tipus === "op" || ant.tipus === "(") continue;
    } else if (t.tipus === ")") {
      if (obertes === 0 || !ant || ant.tipus === "(" || ant.tipus === "op") continue;
      obertes--;
    } else if (t.tipus === "(") obertes++;
    net.push(t);
  }
  while (net.length && net[net.length - 1].tipus === "op") net.pop();
  for (; obertes > 0; obertes--) net.push({ tipus: ")" });

  const parts = [];
  const termes = [];
  for (const t of net) {
    if (t.tipus === "terme") {
      parts.push(`"${t.text.replace(/"/g, "")}"${t.prefix ? "*" : ""}`);
      const paraules = plega(t.text).match(/[\p{L}\p{N}]+/gu) ?? [];
      if (paraules.length) termes.push({ paraules, prefix: t.prefix });
    } else parts.push(t.tipus === "op" ? t.text : t.tipus);
  }
  const fts = parts.join(" ").replace(/\( /g, "(").replace(/ \)/g, ")");
  return { fts: termes.length ? fts : null, termes };
}

/** Minúscules i sense diacrítics, com fa el tokenitzador unicode61 remove_diacritics 2. */
export function plega(s) {
  return s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

// ------------------------------------------------------------------ SQL

export const FILTRES_PER_DEFECTE = {
  q: "",
  des: "",
  fins: "",
  persona: "",
  partit: "",
  govern: "",
  rol: "",
  circ: "",
  parla: "1",
  pres: "1",
  dub: "1",
  annex: "0",
  ordre: "rellevancia",
};

/** Construeix FROM + WHERE a partir de l'estat. ambText=false ignora la cerca (per als denominadors). */
export function clausules(estat, fts, ambText = true) {
  const where = [];
  const bind = [];
  let from = "intervencions i";
  if (ambText && fts) {
    from = "fts JOIN intervencions i ON i.id = fts.rowid";
    where.push("fts MATCH ?");
    bind.push(fts);
  }
  from += " JOIN sessions s ON s.id = i.sessio_id LEFT JOIN persones p ON p.id = i.persona_id";
  if (estat.des) where.push("i.data >= ?"), bind.push(estat.des);
  if (estat.fins) where.push("i.data <= ?"), bind.push(estat.fins);
  if (estat.persona) where.push("i.persona_id = ?"), bind.push(Number(estat.persona));
  if (estat.partit) where.push("i.party_data = ?"), bind.push(estat.partit);
  if (estat.govern === "govern") where.push("i.es_govern = 1");
  if (estat.govern === "oposicio") where.push("i.es_govern = 0");
  if (estat.rol === "diputat") where.push("i.es_carrec = 0 AND i.resolucio NOT IN ('annex', 'document')");
  if (estat.rol === "carrec") where.push("i.es_carrec = 1 AND i.resolucio <> 'presidencia_sessio'");
  if (estat.circ) where.push("p.circumscripcio = ?"), bind.push(estat.circ);
  // Els documents llegits o impresos i els annexos no els diu ningú: només surten si es demanen expressament.
  const annexos = estat.annex === "1";
  if (!annexos) where.push("i.resolucio NOT IN ('annex', 'document')");
  if (estat.parla === "1") where.push(annexos ? "(i.es_parla = 1 OR i.resolucio IN ('annex', 'document'))" : "i.es_parla = 1");
  if (estat.pres === "0") where.push("i.resolucio <> 'presidencia_sessio'");
  if (estat.dub === "0") where.push("i.dubtosa = 0");
  return { from, where: where.length ? `WHERE ${where.join(" AND ")}` : "", bind };
}

export const COLUMNES = `i.id, i.data, i.ordre, i.pagina, i.sessio_id, s.sessio,
  coalesce(i.url_pdf_propi, s.url_pdf) AS url_pdf, i.persona_id,
  p.nom_sencer, i.orador, i.carrec, i.party_data, i.resolucio, i.dubtosa, i.es_govern, i.paraules`;

export function ordenacio(estat, fts) {
  if (estat.ordre === "data") return "ORDER BY i.data, i.sessio_id, i.ordre";
  if (estat.ordre === "data_desc") return "ORDER BY i.data DESC, i.sessio_id DESC, i.ordre DESC";
  if (estat.ordre === "llargada") return "ORDER BY i.paraules DESC";
  return fts ? "ORDER BY bm25(fts)" : "ORDER BY i.data, i.sessio_id, i.ordre";
}
