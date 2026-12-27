"""Construeix la base de l'explorador i els JSON de la web a partir de dades/.

    python build/build_db.py            # escriu generated/
    python build/build_db.py --sortida X

Productes (a generated/, que no es puja al repositori):
- corpus.sqlite i corpus.sqlite.gz: taules + índex FTS5 per a l'explorador;
- manifest.json: versió, mides, SHA-256 i xifres clau (totes les xifres de la web
  surten d'aquí);
- ginys/*.json: dades petites per a la pàgina d'inici;
- informe_cerca.json: recomptes de proves de cerca, per vigilar la qualitat.

Només fa servir la biblioteca estàndard. El build falla (codi 1) si alguna
comprovació no quadra.
"""
from __future__ import annotations

import argparse
import csv
import datetime as dt
import gzip
import hashlib
import json
import re
import shutil
import sqlite3
import sys
from collections import Counter, defaultdict
from pathlib import Path

ARREL = Path(__file__).resolve().parent.parent
DADES = ARREL / "dades"
TERMES = Path(__file__).resolve().parent / "termes.json"
VERSIO_DATASET = "1.0"

# Xifres publicades a README/CODEBOOK: si les dades canvien, el build ho ha de dir.
ESPERAT = {
    "intervencions": 33329,
    "documents": 864,
    "sessions": 259,
    "persones": 89,
    "dubtoses": 328,
    "identificades_pct": 97.7,
    "diputats": 83,
    "annexos": 141,
}
NO_ES_PARLA = {"secretari_lectura", "anonim", "document"}
# Els annexos impresos (lleis, pressupostos) són files a part, al final de la sessió: es poden llegir
# i cercar, però no compten com a intervencions ni com a paraules de ningú.
ANNEX = "annex"
# Els documents llegits o impresos enmig de la sessió (decrets, dictàmens, esmenes, votacions) són files pròpies
# de les intervencions, al seu lloc; com els annexos, no compten com a intervencions ni com a paraules de ningú.
DOCUMENT = "document"
TOKENITZADOR = "unicode61 remove_diacritics 2"
# La ela geminada surt de tres maneres a l'OCR: «col·lectiu», «col-lectiu» i «collectiu».
# L'índex FTS les indexa totes com «collectiu»; l'explorador ha d'aplicar la mateixa
# substitució a la consulta abans de cercar (vegeu la clau «normalitzacio» de meta).
GEMINADA = [("l·l", "ll"), ("L·L", "LL"), ("L·l", "Ll"), ("l-l", "ll"), ("L-L", "LL"), ("L-l", "Ll")]


def normalitza(text: str) -> str:
    for a, b in GEMINADA:
        text = text.replace(a, b)
    return text


def sql_normalitza(expr: str) -> str:
    for a, b in GEMINADA:
        expr = f"replace({expr}, '{a}', '{b}')"
    return expr
csv.field_size_limit(1 << 24)  # la intervenció més llarga passa de 130.000 caràcters


# --------------------------------------------------------------------------- lectura
def llegeix(cami: Path) -> list[dict]:
    with open(cami, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def buit(v: str | None) -> str | None:
    v = (v or "").strip()
    return v or None


def boolea(v: str) -> int:
    return 1 if v.strip() == "True" else 0


def enter(v: str) -> int | None:
    """Primer nombre d'un camp com «1 (PCR)»; None si és buit."""
    m = re.match(r"\s*(\d+)", v or "")
    return int(m.group(1)) if m else None


def sha256(cami: Path) -> str:
    h = hashlib.sha256()
    with open(cami, "rb") as f:
        for tros in iter(lambda: f.read(1 << 20), b""):
            h.update(tros)
    return h.hexdigest()


def mesos(primer: str, darrer: str) -> list[str]:
    a, m = map(int, primer.split("-"))
    fa, fm = map(int, darrer.split("-"))
    out = []
    while (a, m) <= (fa, fm):
        out.append(f"{a:04d}-{m:02d}")
        a, m = (a + 1, 1) if m == 12 else (a, m + 1)
    return out


# --------------------------------------------------------------------------- build
class Comprovacions:
    def __init__(self) -> None:
        self.errors: list[str] = []
        self.avisos: list[str] = []

    def igual(self, nom: str, obtingut, esperat) -> None:
        if obtingut != esperat:
            self.errors.append(f"{nom}: {obtingut!r} (s'esperava {esperat!r})")

    def cert(self, nom: str, condicio: bool, detall: str = "") -> None:
        msg = f"{nom}{': ' + detall if detall else ''}"
        if not condicio and msg not in self.errors:
            self.errors.append(msg)


def construeix(sortida: Path) -> int:
    c = Comprovacions()
    interv = llegeix(DADES / "INTERVENCIONS" / "intervencions_1932_1938.csv")
    persones_csv = llegeix(DADES / "INTERVENCIONS" / "_persones.csv")
    diputats = llegeix(DADES / "DADES" / "diputats.csv")
    partits = llegeix(DADES / "DADES" / "partits.csv")
    governs = llegeix(DADES / "DADES" / "governs.csv")
    canvis = llegeix(DADES / "DADES" / "canvis_partit.csv")
    carrecs = llegeix(DADES / "DADES" / "carrecs.csv")
    annexos = llegeix(DADES / "ANNEXOS" / "annexos.csv")
    pdfs = {int(r["numero"]): r for r in llegeix(DADES / "sessions_pdf.csv")}

    # ---- sessions
    sessions: dict[str, dict] = {}
    for r in interv:
        s = sessions.setdefault(r["sessio"], {"data": r["data"], "files": 0, "n": 0, "paraules": 0})
        c.cert("data única per sessió", s["data"] == r["data"], r["sessio"])
    for nom, s in sessions.items():
        m = re.search(r"_Sessio_(\d+)$", nom)
        c.cert("format del nom de sessió", bool(m), nom)
        s["id"] = int(m.group(1))
        pdf = pdfs.get(s["id"])
        c.cert("URL del PDF per a cada sessió", pdf is not None, nom)
        if pdf:
            c.cert("data de l'Excel = data de la sessió", pdf["data"] == s["data"], nom)
            s["url_pdf"] = pdf["url_pdf"]

    # ---- governs (per data)
    gov = []
    for i, g in enumerate(governs, start=1):
        gov.append({**g, "id": i, "partits_l": [p for p in g["partits"].split("|") if p]})

    def govern_a(data: str) -> dict | None:
        """Govern en funcions a la data; None si no n'hi ha cap a governs.csv o és la suspensió."""
        for g in gov:
            if not g["partits_l"]:
                continue
            if g["data_inici"] <= data <= g["data_fi"]:
                return g
        return None

    # ---- persones
    dip = {d["id"]: d for d in diputats}
    pers_party = {p["nom_sencer"]: p for p in persones_csv}
    ids_persona = sorted({r["id_persona"] for r in interv if r["id_persona"]})
    persona_num = {pid: i for i, pid in enumerate(ids_persona, start=1)}
    nom_de = {r["id_persona"]: r["nom_sencer"] for r in interv if r["id_persona"]}

    # ---- intervencions
    files = []
    sense_govern = Counter()
    for i, r in enumerate(interv, start=1):
        text = r["text"]
        es_document = r["resolucio"] == DOCUMENT
        paraules = len((re.sub(r"<[^>]+>", " ", text) if es_document else text).split())
        s = sessions[r["sessio"]]
        s["files"] += 1
        if not es_document:
            s["n"] += 1
            s["paraules"] += paraules
        party = buit(r["party_data"])
        g = govern_a(r["data"])
        if g is None:
            sense_govern[r["sessio"]] += 1
        es_govern = None
        if g and party and party != "IND":
            es_govern = 1 if party in g["partits_l"] else 0
        files.append((
            i, s["id"], int(r["ordre"]), int(r["pagina"]), r["data"], r["data"][:7], int(r["any"]),
            persona_num.get(r["id_persona"]), buit(r["orador"]), buit(r["orador_cru"]), buit(r["carrec"]),
            party, r["resolucio"], boolea(r["assignacio_dubtosa"]), boolea(r["es_carrec"]),
            boolea(r["es_anonim"]), boolea(r["te_taula"]), 0 if r["resolucio"] in NO_ES_PARLA else 1,
            es_govern, g["id"] if g else None, buit(r["acotacio"]), paraules, text, None,
        ))

    # ---- annexos (ids després de totes les intervencions; ordre després de l'última de la sessió)
    files_annexos = []
    darrer_ordre = {nom: s["files"] - 1 for nom, s in sessions.items()}
    for i, r in enumerate(annexos, start=len(interv) + 1):
        c.cert("annex d'una sessió coneguda", r["sessio"] in sessions, r["sessio"])
        c.cert("annex amb títol i text", bool(r["titol"].strip() and r["text"].strip()), r["sessio"])
        s = sessions[r["sessio"]]
        darrer_ordre[r["sessio"]] += 1
        g = govern_a(s["data"])
        # Alguns annexos es van imprimir amb el Diari d'una altra sessió.
        altre_pdf = sessions[r["sessio_pdf"]]["url_pdf"] if r["sessio_pdf"] != r["sessio"] else None
        nom = f"Annex núm. {r['numero']}" if r["numero"] else "Annex"
        files_annexos.append((
            i, s["id"], darrer_ordre[r["sessio"]], int(r["pagina"]), s["data"], s["data"][:7], int(s["data"][:4]),
            None, f"{nom}: {r['titol']}", None, None, None, ANNEX, 0, 0, 0, int("<table" in r["text"]), 0,
            None, g["id"] if g else None, None, len(re.sub(r"<[^>]+>", " ", r["text"]).split()), r["text"], altre_pdf,
        ))

    # ---- comprovacions de dades
    parlades = [r for r in interv if r["resolucio"] != DOCUMENT]
    n = len(parlades)
    identificades = sum(1 for r in interv if r["nom_sencer"])
    c.igual("intervencions", n, ESPERAT["intervencions"])
    c.igual("documents", len(interv) - n, ESPERAT["documents"])
    c.cert("documents sense persona ni partit", not any(r["id_persona"] or r["party_data"] for r in interv if r["resolucio"] == DOCUMENT))
    c.igual("annexos", len(annexos), ESPERAT["annexos"])
    c.igual("sessions", len(sessions), ESPERAT["sessions"])
    c.igual("persones", len(ids_persona), ESPERAT["persones"])
    c.igual("persones a _persones.csv", len(persones_csv), ESPERAT["persones"])
    c.igual("diputats", len(diputats), ESPERAT["diputats"])
    c.igual("assignacio_dubtosa", sum(boolea(r["assignacio_dubtosa"]) for r in interv), ESPERAT["dubtoses"])
    c.igual("% identificades", round(100 * identificades / n, 1), ESPERAT["identificades_pct"])
    sigles = {p["sigla"] for p in partits}
    for camp in ("party", "party_data"):
        fora = {r[camp] for r in interv if r[camp]} - sigles
        c.cert(f"{camp} dins partits.csv", not fora, str(fora))
    ordres = defaultdict(list)
    for r in interv:
        ordres[r["sessio"]].append(int(r["ordre"]))
    c.cert("ordre consecutiu dins cada sessió",
           all(sorted(o) == list(range(len(o))) for o in ordres.values()))
    for pid in ids_persona:
        c.cert("cada persona amb nom", bool(nom_de.get(pid)), pid)
    no_diputats = [pid for pid in ids_persona if pid not in dip]
    c.igual("persones que no són diputats", len(no_diputats),
            sum(1 for p in persones_csv if p["es_diputat"] != "True"))
    for ca in canvis:
        c.cert("canvis_partit: persona coneguda", ca["nom_sencer"] in pers_party, ca["nom_sencer"])
    if sense_govern:
        c.avisos.append(
            f"{sum(sense_govern.values())} intervencions en {len(sense_govern)} sessions sense govern a "
            f"governs.csv; es_govern hi queda buit: "
            + ", ".join(f"{k} ({v})" for k, v in sorted(sense_govern.items()))
        )

    # ---- base de dades
    sortida.mkdir(parents=True, exist_ok=True)
    db_cami = sortida / "corpus.sqlite"
    if db_cami.exists():
        db_cami.unlink()
    db = sqlite3.connect(db_cami)
    db.executescript(f"""
        PRAGMA page_size = 4096;
        CREATE TABLE meta (clau TEXT PRIMARY KEY, valor TEXT);
        CREATE TABLE partits (
            sigla TEXT PRIMARY KEY, nom TEXT, tipus TEXT, candidatura_1932 TEXT,
            escons_1932 INTEGER, diputats_fullet INTEGER);
        CREATE TABLE governs (
            id INTEGER PRIMARY KEY, govern TEXT, data_inici TEXT, data_fi TEXT,
            president TEXT, partits TEXT);
        CREATE TABLE sessions (
            id INTEGER PRIMARY KEY, sessio TEXT UNIQUE, data TEXT, any INTEGER, mes TEXT,
            url_pdf TEXT, govern_id INTEGER REFERENCES governs(id),
            n_intervencions INTEGER, paraules INTEGER);
        CREATE TABLE persones (
            id INTEGER PRIMARY KEY, id_persona TEXT UNIQUE, nom_sencer TEXT, party TEXT,
            es_diputat INTEGER, circumscripcio TEXT,
            n_intervencions INTEGER, paraules INTEGER, paraules_sense_presidencia INTEGER);
        CREATE TABLE canvis_partit (
            persona_id INTEGER REFERENCES persones(id), data_inici TEXT, party_data TEXT);
        CREATE TABLE intervencions (
            id INTEGER PRIMARY KEY, sessio_id INTEGER REFERENCES sessions(id), ordre INTEGER,
            pagina INTEGER, data TEXT, mes TEXT, any INTEGER,
            persona_id INTEGER REFERENCES persones(id), orador TEXT, orador_cru TEXT, carrec TEXT,
            party_data TEXT, resolucio TEXT, dubtosa INTEGER, es_carrec INTEGER, es_anonim INTEGER,
            te_taula INTEGER, es_parla INTEGER, es_govern INTEGER,
            govern_id INTEGER REFERENCES governs(id), acotacio TEXT, paraules INTEGER, text TEXT,
            url_pdf_propi TEXT);
        CREATE VIEW intervencions_cerca AS SELECT id, {sql_normalitza("text")} AS text FROM intervencions;
        CREATE VIRTUAL TABLE fts USING fts5(
            text, content='intervencions_cerca', content_rowid='id', tokenize='{TOKENITZADOR}');
    """)
    db.executemany("INSERT INTO partits VALUES (?,?,?,?,?,?)", [
        (p["sigla"], p["nom"], p["tipus"], buit(p["candidatura_1932"]),
         enter(p["escons_1932_viquipedia"]), enter(p["diputats_fullet"])) for p in partits])
    db.executemany("INSERT INTO governs VALUES (?,?,?,?,?,?)", [
        (g["id"], g["govern"], g["data_inici"], g["data_fi"], buit(g["president"]), g["partits"]) for g in gov])
    db.executemany("INSERT INTO sessions VALUES (?,?,?,?,?,?,?,?,?)", [
        (s["id"], nom, s["data"], int(s["data"][:4]), s["data"][:7], s.get("url_pdf"),
         (govern_a(s["data"]) or {}).get("id"), s["n"], s["paraules"])
        for nom, s in sorted(sessions.items(), key=lambda kv: kv[1]["id"])])
    db.executemany("INSERT INTO intervencions VALUES (" + ",".join("?" * 24) + ")", files + files_annexos)

    pers_files = []
    for pid, num in persona_num.items():
        nom = nom_de[pid]
        d = dip.get(pid, {})
        pers_files.append((num, pid, nom, buit(d.get("party")) or buit(pers_party.get(nom, {}).get("party")),
                           1 if pid in dip else 0, buit(d.get("circumscripcio"))))
    db.executemany("INSERT INTO persones (id, id_persona, nom_sencer, party, es_diputat, circumscripcio) "
                   "VALUES (?,?,?,?,?,?)", pers_files)
    db.execute("""UPDATE persones SET
        n_intervencions = (SELECT count(*) FROM intervencions i WHERE i.persona_id = persones.id),
        paraules = (SELECT sum(paraules) FROM intervencions i WHERE i.persona_id = persones.id),
        paraules_sense_presidencia = (SELECT coalesce(sum(paraules), 0) FROM intervencions i
            WHERE i.persona_id = persones.id AND i.resolucio <> 'presidencia_sessio')""")
    num_per_nom = {nom_de[pid]: num for pid, num in persona_num.items()}
    db.executemany("INSERT INTO canvis_partit VALUES (?,?,?)", [
        (num_per_nom.get(ca["nom_sencer"]), ca["data_inici"], ca["party_data"]) for ca in canvis])
    db.executescript("""
        CREATE INDEX ix_interv_sessio ON intervencions(sessio_id, ordre);
        CREATE INDEX ix_interv_data ON intervencions(data);
        CREATE INDEX ix_interv_persona ON intervencions(persona_id);
        CREATE INDEX ix_interv_partit ON intervencions(party_data);
        INSERT INTO fts(fts) VALUES ('rebuild');
        INSERT INTO fts(fts) VALUES ('optimize');
    """)
    build_data = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    db.executemany("INSERT INTO meta VALUES (?,?)", [
        ("versio_dataset", VERSIO_DATASET), ("data_build", build_data), ("tokenitzador", TOKENITZADOR),
        ("normalitzacio", json.dumps(GEMINADA, ensure_ascii=False))])
    db.commit()

    c.igual("files a l'índex FTS", db.execute("SELECT count(*) FROM fts").fetchone()[0], len(files) + len(annexos))
    c.igual("paraules (sessions = intervencions)",
            db.execute("SELECT sum(paraules) FROM sessions").fetchone()[0],
            db.execute("SELECT sum(paraules) FROM intervencions WHERE resolucio NOT IN (?, ?)", (ANNEX, DOCUMENT)).fetchone()[0])
    c.cert("integritat referencial",
           not db.execute("PRAGMA foreign_key_check").fetchall())

    # ---- proves de cerca
    def compta(q: str, on: str = "") -> int:
        return db.execute(f"SELECT count(*) FROM fts JOIN intervencions i ON i.id = fts.rowid "
                          f"WHERE fts MATCH ? AND i.resolucio NOT IN ('annex', 'document') {on}", (q,)).fetchone()[0]

    proves = ["públic", "public", "Tarradellas", "Tarradelles", "Tarradell*", "estatut*",
              '"ordre public"', "rabassa*", "Catalunya", "col·lectivització",
              "Macià", "Macia", '"contractes de conreu"', "col·lectivitat*", "col-lectivitat*", "collectivitat*"]
    informe = {q: compta(normalitza(q)) for q in proves}
    c.igual("la cerca ignora els accents", informe["públic"], informe["public"])
    c.igual("la cerca ignora els accents (Macià)", informe["Macià"], informe["Macia"])
    c.igual("la cerca unifica la ela geminada", informe["col·lectivitat*"], informe["collectivitat*"])
    c.igual("la cerca unifica la ela geminada (guionet)", informe["col-lectivitat*"], informe["collectivitat*"])

    # ---- ginys
    ginys = sortida / "ginys"
    ginys.mkdir(exist_ok=True)
    totes_mesos = mesos(min(s["data"] for s in sessions.values())[:7], max(s["data"] for s in sessions.values())[:7])
    escriu = lambda nom, obj: (ginys / nom).write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")),
                                                      encoding="utf-8")

    def per_mes(sql: str, params=()) -> list[int]:
        d = dict(db.execute(sql, params).fetchall())
        return [d.get(m, 0) for m in totes_mesos]

    termes = json.loads(TERMES.read_text(encoding="utf-8"))
    for t in termes:
        t["n"] = per_mes("SELECT i.mes, count(*) FROM fts JOIN intervencions i ON i.id = fts.rowid "
                         "WHERE fts MATCH ? AND i.es_parla = 1 GROUP BY i.mes", (normalitza(t["consulta"]),))
        c.cert("terme suggerit amb resultats", sum(t["n"]) > 0, t["id"])
    escriu("termes.json", {
        "mesos": totes_mesos,
        "intervencions": per_mes("SELECT mes, count(*) FROM intervencions WHERE es_parla = 1 GROUP BY mes"),
        "paraules": per_mes("SELECT mes, sum(paraules) FROM intervencions WHERE es_parla = 1 GROUP BY mes"),
        "termes": termes,
    })

    escriu("hemicicle.json", {
        "diputats": [{"id": d["id"], "nom": d["nom_sencer"], "party": d["party"],
                      "circumscripcio": d["circumscripcio"]} for d in diputats],
        "canvis": [{"nom": ca["nom_sencer"], "data": ca["data_inici"], "party": ca["party_data"]} for ca in canvis],
        "governs": [{"govern": g["govern"], "inici": g["data_inici"], "fi": g["data_fi"],
                     "president": buit(g["president"]), "partits": g["partits_l"]} for g in gov],
        "sessions": sorted(s["data"] for s in sessions.values()),
    })

    escriu("cronologia.json", {
        "mesos": totes_mesos,
        "sessions": per_mes("SELECT mes, count(*) FROM sessions GROUP BY mes"),
        "governs": [{"govern": g["govern"], "inici": g["data_inici"], "fi": g["data_fi"],
                     "president": buit(g["president"])} for g in gov],
        "presidents_parlament": [{"nom": r["nom_sencer"], "inici": r["data_inici"], "fi": r["data_fi"],
                                  "party": r["party"]} for r in carrecs if r["carrec"] == "President del Parlament"],
    })

    escriu("oradors.json", {
        "persones": [dict(zip(("id", "nom", "party", "es_diputat", "n", "paraules", "paraules_sense_presidencia"), f))
                     for f in db.execute("SELECT id, nom_sencer, party, es_diputat, n_intervencions, paraules, "
                                         "paraules_sense_presidencia FROM persones ORDER BY paraules DESC")],
        "partits": [dict(zip(("sigla", "escons_1932", "diputats_fullet", "n", "paraules"), f))
                    for f in db.execute("""
            SELECT p.sigla, p.escons_1932, p.diputats_fullet, count(i.id), coalesce(sum(i.paraules), 0)
            FROM partits p LEFT JOIN intervencions i ON i.party_data = p.sigla
                 AND i.es_parla = 1 AND i.resolucio <> 'presidencia_sessio'
            GROUP BY p.sigla ORDER BY 5 DESC""")],
    })
    db.close()

    # ---- compressió i manifest
    db_gz = sortida / "corpus.sqlite.gz"
    with open(db_cami, "rb") as fi, gzip.GzipFile(db_gz, "wb", compresslevel=9, mtime=0) as fo:
        shutil.copyfileobj(fi, fo)
    xifres = {
        "intervencions": n,
        "documents": len(interv) - n,
        "annexos": len(annexos),
        "sessions": len(sessions),
        "persones": len(ids_persona),
        "diputats": len(diputats),
        "paraules": sum(f[21] for f in files if f[12] != DOCUMENT),
        "identificades_pct": round(100 * identificades / n, 1),
        "dubtoses": sum(f[13] for f in files),
        "primera_sessio": min(s["data"] for s in sessions.values()),
        "darrera_sessio": max(s["data"] for s in sessions.values()),
    }
    fitxers = [{"cami": p.relative_to(DADES).as_posix(), "bytes": p.stat().st_size, "sha256": sha256(p)}
               for p in sorted(DADES.rglob("*")) if p.is_file()]
    manifest = {
        "dataset": {"titol": "Voices of the Republic: A Speech Corpus of the Parliament of Catalonia (1932–1938)",
                    "versio": VERSIO_DATASET, "llicencia": "CC-BY-4.0", "doi": None},
        "data_build": build_data,
        "db": {"fitxer": db_gz.name, "bytes": db_cami.stat().st_size, "bytes_gz": db_gz.stat().st_size,
               "sha256_gz": sha256(db_gz), "tokenitzador": TOKENITZADOR, "normalitzacio": GEMINADA},
        "xifres": xifres,
        "fitxers": fitxers,
    }
    (sortida / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    (sortida / "informe_cerca.json").write_text(json.dumps(informe, ensure_ascii=False, indent=2), encoding="utf-8")

    # ---- resum
    mb = lambda b: f"{b / 1e6:.1f} MB"
    print(f"Base: {mb(manifest['db']['bytes'])} · comprimida: {mb(manifest['db']['bytes_gz'])}")
    print("Xifres:", json.dumps(xifres, ensure_ascii=False))
    print("Proves de cerca:", json.dumps(informe, ensure_ascii=False))
    for a in c.avisos:
        print("AVÍS:", a)
    if c.errors:
        print(f"\n{len(c.errors)} comprovacions han fallat:", file=sys.stderr)
        for e in c.errors[:50]:
            print("  -", e, file=sys.stderr)
        return 1
    print(f"Totes les comprovacions superades. Sortida: {sortida}")
    return 0


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--sortida", type=Path, default=ARREL / "generated")
    sys.exit(construeix(ap.parse_args().sortida))
