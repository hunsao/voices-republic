// Worker de la base de dades: descarrega corpus.sqlite.gz, en comprova el SHA-256,
// el descomprimeix i el carrega en memòria (sqlite3_deserialize). Després respon
// consultes de només lectura: {id, sql, bind} → {id, files} o {id, error}.
import sqlite3InitModule from "@sqlite.org/sqlite-wasm";

let db = null;

const envia = (m) => self.postMessage(m);

async function baixa(url, total) {
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`HTTP ${resp.status} en descarregar ${url}`);
  const llegidor = resp.body.getReader();
  const trossos = [];
  let rebut = 0;
  for (;;) {
    const { done, value } = await llegidor.read();
    if (done) break;
    trossos.push(value);
    rebut += value.byteLength;
    envia({ tipus: "progres", rebut, total });
  }
  const bytes = new Uint8Array(rebut);
  let pos = 0;
  for (const t of trossos) {
    bytes.set(t, pos);
    pos += t.byteLength;
  }
  return bytes;
}

async function hex256(bytes) {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return Array.from(h, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function obre({ url, sha256, bytesGz }) {
  const [sqlite3, gz] = await Promise.all([sqlite3InitModule(), baixa(url, bytesGz)]);
  let cru;
  if (gz[0] === 0x1f && gz[1] === 0x8b) {
    const suma = await hex256(gz);
    if (sha256 && suma !== sha256) {
      throw new Error(`La suma SHA-256 de la base no coincideix amb el manifest (${suma.slice(0, 12)}…).`);
    }
    envia({ tipus: "fase", fase: "descomprimint" });
    const flux = new Blob([gz]).stream().pipeThrough(new DecompressionStream("gzip"));
    cru = new Uint8Array(await new Response(flux).arrayBuffer());
  } else {
    // Algun servidor ja l'ha descomprimit (Content-Encoding: gzip): no es pot comprovar la suma.
    cru = gz;
  }
  envia({ tipus: "fase", fase: "obrint" });
  const { capi, wasm, oo1 } = sqlite3;
  db = new oo1.DB(":memory:", "r");
  const p = wasm.allocFromTypedArray(cru);
  const rc = capi.sqlite3_deserialize(
    db.pointer, "main", p, cru.byteLength, cru.byteLength,
    capi.SQLITE_DESERIALIZE_FREEONCLOSE | capi.SQLITE_DESERIALIZE_READONLY,
  );
  db.checkRc(rc);
  return { versioSqlite: sqlite3.version.libVersion };
}

self.onmessage = async ({ data }) => {
  const { id, tipus } = data;
  try {
    if (tipus === "obre") {
      envia({ id, resultat: await obre(data) });
    } else if (tipus === "consulta") {
      if (!db) throw new Error("La base encara no és oberta.");
      const files = db.exec({ sql: data.sql, bind: data.bind ?? [], rowMode: "object", returnValue: "resultRows" });
      envia({ id, resultat: files });
    }
  } catch (e) {
    envia({ id, error: String(e?.message ?? e) });
  }
};
