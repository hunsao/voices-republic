# Voices of the Republic: A Speech Corpus of the Parliament of Catalonia (1932–1938)

> **DRAFT – the licence and the citation below are proposals and are not final.**

The plenary debates of the Parliament of Catalonia during the Second Spanish Republic, from its
constitution in December 1932 to its last session in October 1938, split into individual
speeches. Each speech is linked to the person who delivers it, to that person's party on the
date of the speech, and to the office they hold at the time.

- **33,329 speeches** in 259 sessions, 3.92 million words.
- 864 documents read or printed during the sessions (0.33 million words) and 141 annexes, kept apart
  from the speeches.
- 97.7% of speeches attributed to an identified person (89 persons).
- Source: the *Diari de Sessions del Parlament de Catalunya*, published by the Parliament of
  Catalonia at <https://www.parlament.cat/web/documentacio/recursos-documentals/diari-republica/index.html>,
  transcribed with a vision-language OCR model (OvisOCR2) and corrected automatically (see
  *Text quality* below).

Part of the VEARLYDEM project (*Voting in Early Democracies: The Case of the Spanish Second
Republic*), Universitat Pompeu Fabra, funded by the Agencia Estatal de Investigación
(PID2023-152743NB-I00).

## Contents

```
VOICES_REPUBLIC_1932_1938_v1.0/
├── README.md
├── CODEBOOK.pdf             full documentation: construction, variables, reference tables
├── CHANGELOG.md             changes to the files, by date
├── LICENSE
├── CITATION.cff
├── INTERVENCIONS/
│   ├── intervencions_1932_1938.csv   one row per speech or document (main dataset)
│   └── _persones.csv                 one row per speaker
├── ANNEXOS/
│   └── annexos.csv                  laws, budgets, and other annexes of the Diari
├── DADES/                   reference tables used to identify speakers and parties
├── FONTS_I_REVISIO/
│   ├── SOURCES_AND_REVIEW.md   sources, doubtful cases, and decisions taken
│   ├── review_cases.csv        the same cases in tabular form
│   └── ocr_corrections.csv     every correction made to the OCR text
└── codebook_src/            Quarto source of the codebook
```

Variable names and the values of categorical variables are in Catalan; they are all defined in
`CODEBOOK.pdf`.

## Quick start

Files are UTF-8 with BOM, comma-separated, with dates as `YYYY-MM-DD`.

```python
import pandas as pd
df = pd.read_csv("INTERVENCIONS/intervencions_1932_1938.csv", encoding="utf-8-sig")
```

```r
df <- readr::read_csv("INTERVENCIONS/intervencions_1932_1938.csv")
```

- Use `party_data` (party on the date of the speech), not `party` (1932 ticket), for analyses
  by party.
- Filter on a non-empty `nom_sencer` when an identified speaker is needed, and exclude
  `resolucio == "presidencia_sessio"` to leave out the work of chairing the session.
- Exclude `resolucio == "document"` to work with speeches only: documents read or printed during the
  session are separate rows, with no person or party.
- `assignacio_dubtosa` flags the 328 speeches whose attribution has a known limitation (see
  `FONTS_I_REVISIO/SOURCES_AND_REVIEW.md`).

## Text quality

The OCR text has been corrected automatically, with 48,341 corrections. The text is
better than the raw OCR, but **it is not free of errors**.

- It is suitable for word counts, searches, and text-as-data methods.
- Before quoting a passage, check it against the PDF of the *Diari*.
- Figures and tables have not been checked. Do not use them without the PDF.
- `FONTS_I_REVISIO/ocr_corrections.csv` lists every change, so the raw OCR text of every row can be
  recovered.
- Speeches, documents, and annexes were separated with automatic rules and a partial review: some may
  remain together.

The method and its limits are described in `CODEBOOK.pdf`.

## Licence (proposal)

Data and documentation: [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/).
See `LICENSE`.

## How to cite (proposal)

> Rodon, Toni, and David Carbonell. 2026. *Voices of the Republic: A Speech Corpus of the
> Parliament of Catalonia (1932–1938)*. Version 1.0. VEARLYDEM Project, Universitat Pompeu
> Fabra. [Repository]. https://doi.org/[DOI pending].
