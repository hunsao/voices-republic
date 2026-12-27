# Voices of the Republic: web i explorador

Lloc web i explorador del corpus *Voices of the Republic: A Speech Corpus of the Parliament
of Catalonia (1932–1938)*. És el projecte VEARLYDEM de la Universitat Pompeu Fabra.

Tot és estàtic: no hi ha servidor, galetes ni analítica. L'explorador carrega una base SQLite
amb un índex de text complet (FTS5) i fa les cerques al navegador.

## Estructura

```
voices-republic/
├── dades/      còpia de la versió publicada del corpus (CC BY 4.0) + sessions_pdf.csv
├── build/      scripts Python: dades/ → generated/
│   ├── importa.py     copia la versió publicada i extreu les URL dels PDF del Parlament
│   ├── build_db.py    construeix la base de l'explorador, el manifest i els JSON de la web
│   ├── importa_veus.py  passa els clips de TTS_IIREP a la pàgina «Veus (IA)»
│   └── termes.json    termes suggerits de «Quan es va parlar de…?»
├── generated/  productes del build (no es pugen al repositori)
├── web/        lloc del projecte, Astro, CA + EN
└── explorador/ aplicació de cerca, Vite + SQLite-WASM + FTS5
```

## Build de les dades

Requereix Python 3.10 o posterior i només fa servir la biblioteca estàndard.

```sh
python build/build_db.py
```

Escriu a `generated/`:

| Fitxer | Contingut |
|---|---|
| `corpus.sqlite.gz` | Base de l'explorador: `sessions`, `persones`, `partits`, `governs`, `canvis_partit`, `intervencions` i l'índex `fts` |
| `manifest.json` | Versió, mides, SHA-256 i xifres clau. Totes les xifres de la web surten d'aquí |
| `ginys/*.json` | Dades de la pàgina d'inici: termes, hemicicle, cronologia, oradors |
| `informe_cerca.json` | Recomptes de proves de cerca, per vigilar-ne la qualitat |

El build falla si alguna xifra publicada no quadra amb les dades: intervencions, sessions,
persones, assignacions dubtoses, percentatge d'identificades, integritat referencial, URL de
cada PDF, etc.

### Cerca

- Ignora els accents (`unicode61 remove_diacritics 2`): «Macià» i «Macia» donen el mateix.
- **Ela geminada.** L'OCR l'escriu de tres maneres: `col·lectiu`, `col-lectiu` i `collectiu`.
  L'índex les unifica com a `ll` a través de la vista `intervencions_cerca`. **L'explorador ha
  d'aplicar la mateixa substitució a la consulta** (és a `meta.normalitzacio` i al manifest).
- El text que es mostra és sempre l'original, de la taula `intervencions`.

### Actualitzar les dades

Quan canviï la versió publicada del corpus:

```sh
python build/importa.py --release <carpeta VOICES_REPUBLIC_...> --excel <Diaris_sessions_Parlament_1932-1938.xlsx>
python build/build_db.py
```

`importa.py` necessita `openpyxl` per llegir l'Excel.

## Explorador

Requereix Node 20 o posterior i el build de dades fet (`generated/`).

```sh
cd explorador
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/, estàtic, amb rutes relatives
```

`npm run dev` i `npm run build` copien `generated/corpus.sqlite.gz` i `manifest.json` a
`explorador/public/dades/`. El navegador descarrega la base, en comprova el SHA-256 amb el
manifest, la descomprimeix i l'obre en memòria dins un Web Worker. Les cerques no surten mai
del navegador.

- `src/consulta.js`: de la consulta de l'usuari a FTS5 (paraules, frases, prefix, AND/OR/NOT,
  parèntesis) i els filtres SQL.
- `src/ressalta.js`: ressaltat i fragments sobre el text original. No fa servir `snippet()`,
  perquè l'índex treballa amb el text normalitzat.
- `src/grafic.js`: tendència mensual en SVG, per 1.000 intervencions o en nombres absoluts,
  total o per partit.
- `src/vista-comparar.js` + `worker.js`: paraules distintives entre dos grups (partit, orador o
  govern/oposició) amb log-odds i prior de Dirichlet informatiu (Monroe, Colaresi i Quinn 2008).
  El prior és tot el corpus (només el que es parla, sense presidència). El recompte es fa al worker.
- `src/biblioteques.js` + `src/vista-biblioteques.js`: biblioteques desades a IndexedDB, amb notes
  i etiquetes. S'exporten a CSV, Markdown, JSON (que es pot tornar a importar) i RIS.
- L'estat de la cerca és a la URL (`?q=…&partit=…&llegir=<id>`, `?vista=comparar&a=partit:ERC&b=partit:LR`): qualsevol vista es pot
  compartir.

## Web

```sh
cd web
npm install
npm run dev        # només la web, http://localhost:4321
npm run build:tot  # web + explorador a web/dist/ (l'explorador queda a /explorador/)
npm run preview    # serveix web/dist/
```

- Pàgines: Inici (portada, etapes, cercador i entrades), El Parlament (hemicicle amb lliscador de
  data i cronologia), Els debats («Quan es va parlar de…?» i qui parla), Mètode, Dades (remet al dipòsit de CORA i al paquet d'R `parlcat2Rep`; el lloc no
  serveix els CSV), Cita i Veus (IA). Totes en
  `/ca/` i `/en/`; l'arrel redirigeix segons la llengua del navegador.
- Les xifres i els gràfics surten de `generated/manifest.json` i `generated/ginys/`, llegits en
  el build: no hi ha cap xifra escrita a mà.
- `web/src/lib/partits.js` és una còpia de `explorador/src/partits.js`: els colors han de coincidir.
- Quan el dipòsit de CORA sigui públic, n'hi ha prou d'omplir `url` i `doi` a `web/src/lib/publicacio.js`.

- Estètica: inspirada en l'Electoral Atlas of the Second Republic. Els colors i les lletres són a
  l'inici de `web/src/styles/global.css` i es repeteixen a `explorador/src/style.css`: si en canvies
  un, canvia'l als dos llocs. Logos: `web/src/components/Logos.astro` i `web/public/logos/`.

### Veus (IA)

`/ca/veus/` i `/en/veus/` són un divertimento: fragments d'intervencions llegits per veus
sintètiques. No formen part del corpus. Els clips venen del projecte TTS_IIREP:

```sh
python build/importa_veus.py --tts <carpeta TTS_IIREP>   # necessita ffmpeg i generated/corpus.sqlite
```

L'script escriu els MP3 a `web/public/veus/audio/` i `web/src/data/veus.json`. S'atura si un clip no
correspon a la persona o al text del corpus. Cal tornar-lo a executar si canvia la base. Els títols
dels clips són a `web/src/pages/[lang]/veus.astro`; les fotos, a `web/public/veus/fotos/`, amb la font
i la llicència a `web/src/data/veus_fotos.json`.

**Abans de publicar:** la font de cinc de les fotos (Parlament de Catalunya) no n'indica la llicència.

## Publicació

`.github/workflows/pages.yml` construeix les dades, l'explorador i la web a cada push a `main` i
ho publica a GitHub Pages, sota `/voices-republic/` (`BASE_PATH`). Encara que el repositori sigui
privat, **el lloc publicat és públic**, i l'explorador serveix la base `corpus.sqlite.gz` amb el text
complet de les intervencions.

En local, a Git Bash, cal `MSYS_NO_PATHCONV=1` perquè no converteixi `BASE_PATH` en una ruta de Windows.

## Llicències

- Codi: MIT (`LICENSE`).
- Dades i documentació del corpus: CC BY 4.0 (`dades/LICENSE`).

## Versió de les dades

El web fa servir el corpus v5.4. Els canvis de cada versió són a `dades/CHANGELOG.md`.

- `dades/` és una còpia del paquet publicable (sense `codebook_src/`), més `sessions_pdf.csv`.
- **Documents** (`resolucio = 'document'`, 864) i **annexos** (`resolucio = 'annex'`, 141, de `dades/ANNEXOS/annexos.csv`):
  no compten a cap xifra. Els documents surten al seu lloc i els annexos, al final de la sessió. A l'explorador es
  cerquen marcant «Incloure els documents i els annexos».
- Els identificadors de les intervencions canvien a cada versió del corpus. Quan canviïn, cal tornar a executar
  `importa_veus.py`, perquè els enllaços de `web/src/data/veus.json` hi apunten.
