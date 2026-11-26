// Biblioteques de l'usuari, desades a IndexedDB (només en aquest navegador).
// Una biblioteca: {id, nom, creada, modificada, items: [{id, nota, etiquetes: [], afegit}]}
// `items[].id` és l'id de la intervenció a la base (intervencions.id).

const BD = "vr-biblioteques";
const MAGATZEM = "biblioteques";
export const FORMAT = "voices-republic-biblioteca";

function obreBD() {
  return new Promise((resol, rebutja) => {
    const req = indexedDB.open(BD, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(MAGATZEM, { keyPath: "id" });
    req.onsuccess = () => resol(req.result);
    req.onerror = () => rebutja(req.error);
  });
}

let bd;
async function tx(mode, fn) {
  bd ??= await obreBD();
  return new Promise((resol, rebutja) => {
    const t = bd.transaction(MAGATZEM, mode);
    const m = t.objectStore(MAGATZEM);
    let resultat;
    Promise.resolve(fn(m)).then((r) => (resultat = r));
    t.oncomplete = () => resol(resultat);
    t.onerror = () => rebutja(t.error);
  });
}
const req = (r) => new Promise((resol, rebutja) => ((r.onsuccess = () => resol(r.result)), (r.onerror = () => rebutja(r.error))));

const ara = () => new Date().toISOString();
const nouId = () => (crypto.randomUUID?.() ?? `b${Date.now()}${Math.random().toString(16).slice(2)}`);

export const totes = () =>
  tx("readonly", (m) => req(m.getAll())).then((l) => l.sort((a, b) => a.creada.localeCompare(b.creada)));

const desa = (b) => tx("readwrite", (m) => req(m.put({ ...b, modificada: ara() })));

export async function crea(nom) {
  const b = { id: nouId(), nom: nom.trim() || "—", creada: ara(), items: [] };
  await desa(b);
  return b;
}
export async function reanomena(id, nom) {
  const b = (await totes()).find((x) => x.id === id);
  if (b) await desa({ ...b, nom: nom.trim() || b.nom });
}
export const esborra = (id) => tx("readwrite", (m) => req(m.delete(id)));

/** Afegeix o actualitza una intervenció en una biblioteca. */
export async function posaItem(bibId, item) {
  const b = (await totes()).find((x) => x.id === bibId);
  if (!b) throw new Error("Biblioteca inexistent");
  const net = {
    id: Number(item.id),
    nota: (item.nota ?? "").trim(),
    etiquetes: [...new Set((item.etiquetes ?? []).map((e) => e.trim()).filter(Boolean))],
    afegit: item.afegit ?? ara(),
  };
  const i = b.items.findIndex((x) => x.id === net.id);
  if (i >= 0) b.items[i] = { ...b.items[i], ...net, afegit: b.items[i].afegit };
  else b.items.push(net);
  await desa(b);
}
export async function treuItem(bibId, id) {
  const b = (await totes()).find((x) => x.id === bibId);
  if (!b) return;
  b.items = b.items.filter((x) => x.id !== Number(id));
  await desa(b);
}

/** Ids desats en alguna biblioteca. */
export async function idsDesats() {
  const s = new Set();
  for (const b of await totes()) for (const it of b.items) s.add(it.id);
  return s;
}

export const etiquetesDe = (b) => [...new Set(b.items.flatMap((it) => it.etiquetes))].sort((a, c) => a.localeCompare(c));

/** Objecte JSON exportable (també el que s'importa). */
export const aJSON = (b, versioDataset) => ({
  format: FORMAT,
  versio_format: 1,
  versio_dataset: versioDataset,
  exportada: ara(),
  nom: b.nom,
  items: b.items,
});

/** Valida i importa un JSON exportat. Crea sempre una biblioteca nova. */
export async function importa(obj, idsValids) {
  if (!obj || obj.format !== FORMAT || !Array.isArray(obj.items)) throw new Error("format");
  const items = obj.items
    .filter((it) => Number.isInteger(Number(it?.id)) && idsValids(Number(it.id)))
    .map((it) => ({
      id: Number(it.id),
      nota: typeof it.nota === "string" ? it.nota.slice(0, 5000) : "",
      etiquetes: Array.isArray(it.etiquetes) ? it.etiquetes.filter((e) => typeof e === "string").map((e) => e.slice(0, 80)) : [],
      afegit: typeof it.afegit === "string" ? it.afegit : ara(),
    }));
  const b = { id: nouId(), nom: String(obj.nom ?? "—").slice(0, 120), creada: ara(), items };
  await desa(b);
  return b;
}
