# Voices of the Republic: A Speech Corpus of the Parliament of Catalonia (1932–1938)

> **DRAFT – the licence and the citation below are proposals and are not final.**

The plenary debates of the Parliament of Catalonia during the Second Spanish Republic, from its
constitution in December 1932 to its last session in October 1938, split into individual
speeches. Each speech is linked to the person who delivers it, to that person's party on the
date of the speech, and to the office they hold at the time.

- **32,666 speeches** in 259 sessions, 4.57 million words.
- 98.1% of speeches attributed to an identified person (89 persons).
- Source: the *Diari de Sessions del Parlament de Catalunya*, published by the Parliament of
  Catalonia at <https://www.parlament.cat/web/documentacio/recursos-documentals/diari-republica/index.html>,
  transcribed with a vision-language OCR model (OvisOCR2).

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
│   ├── intervencions_1932_1938.csv   one row per speech (main dataset)
│   └── _persones.csv                 one row per speaker
├── DADES/                   reference tables used to identify speakers and parties
├── FONTS_I_REVISIO/
│   ├── SOURCES_AND_REVIEW.md   sources, doubtful cases, and decisions taken
│   └── review_cases.csv        the same cases in tabular form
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
- `assignacio_dubtosa` flags the 304 speeches whose attribution has a known limitation (see
  `FONTS_I_REVISIO/SOURCES_AND_REVIEW.md`).

## Licence (proposal)

Data and documentation: [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/).
See `LICENSE`.

## How to cite (proposal)

> Rodon, Toni, and David Carbonell. 2026. *Voices of the Republic: A Speech Corpus of the
> Parliament of Catalonia (1932–1938)*. Version 1.0. VEARLYDEM Project, Universitat Pompeu
> Fabra. [Repository]. https://doi.org/[DOI pending].
