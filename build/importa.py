"""Copia la versió publicada del corpus a dades/ i extreu les URL dels PDF.

Només cal tornar-lo a executar quan canviï la versió publicada del corpus:

    python build/importa.py --release <carpeta VOICES_REPUBLIC_...> --excel <Diaris_sessions_...xlsx>

- Copia README, CODEBOOK, LICENSE, CITATION, CHANGELOG, INTERVENCIONS/, ANNEXOS/, DADES/ i
  FONTS_I_REVISIO/ (no copia codebook_src/).
- Escriu dades/sessions_pdf.csv (numero, data, url_pdf) a partir de l'Excel del
  Parlament. Requereix openpyxl; build_db.py, en canvi, només fa servir la
  biblioteca estàndard.
"""
from __future__ import annotations

import argparse
import csv
import datetime as dt
import shutil
from pathlib import Path

ARREL = Path(__file__).resolve().parent.parent
DADES = ARREL / "dades"
FITXERS = ["README.md", "CHANGELOG.md", "CODEBOOK.pdf", "LICENSE", "CITATION.cff"]
CARPETES = ["INTERVENCIONS", "ANNEXOS", "DADES", "FONTS_I_REVISIO"]


def copia_release(release: Path) -> None:
    DADES.mkdir(exist_ok=True)
    for nom in FITXERS:
        shutil.copy2(release / nom, DADES / nom)
    for nom in CARPETES:
        desti = DADES / nom
        if desti.exists():
            shutil.rmtree(desti)
        shutil.copytree(release / nom, desti)
    print(f"Copiat {release} -> {DADES}")


def extreu_urls(excel: Path) -> None:
    import openpyxl

    full = openpyxl.load_workbook(excel, read_only=True, data_only=True).active
    files = full.iter_rows(values_only=True)
    capcalera = [str(c).strip() for c in next(files)]
    i_num, i_data, i_url = (capcalera.index(c) for c in ("Número", "Data", "URL"))
    sortida = []
    for fila in files:
        if fila[i_num] is None:
            continue
        data = fila[i_data]
        if isinstance(data, (dt.date, dt.datetime)):
            data = data.strftime("%Y-%m-%d")
        else:
            data = dt.datetime.strptime(str(data).strip(), "%d/%m/%Y").strftime("%Y-%m-%d")
        sortida.append({"numero": int(fila[i_num]), "data": data, "url_pdf": str(fila[i_url]).strip()})
    with open(DADES / "sessions_pdf.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=["numero", "data", "url_pdf"])
        w.writeheader()
        w.writerows(sorted(sortida, key=lambda r: r["numero"]))
    print(f"{len(sortida)} URL -> {DADES / 'sessions_pdf.csv'}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--release", type=Path, help="carpeta de la versió publicada")
    ap.add_argument("--excel", type=Path, help="Excel amb les URL dels PDF del Parlament")
    a = ap.parse_args()
    if not (a.release or a.excel):
        ap.error("cal --release, --excel o tots dos")
    if a.release:
        copia_release(a.release)
    if a.excel:
        extreu_urls(a.excel)
