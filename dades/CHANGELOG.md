# Changelog

## Unreleased – changes made before the first public release of v1.0

Version 1.0 has not yet been deposited and has no DOI. The changes below were made to the
draft of v1.0 and are part of that first release. From the deposit onwards, every change will
be released as a new version.

### Working versions at a glance

The corpus was corrected in numbered working versions. All of them are part of the draft of v1.0.

| Version | Date | What changed | Rows affected | Rows after | Words after |
|---|---|---|---:|---:|---:|
| First draft | – | Raw OCR text, first segmentation | – | 32,666 | 4,568,105 |
| v1 to v5.1 | 2026-12-16 | Automatic correction of the OCR text | 9,662 | 32,666 | 4,564,126 |
| v5.2 | 2026-12-26 | 523 hidden turns separated; annexes taken out | 442 with hidden turns | 33,189 | 4,249,782 |
| v5.3 | 2026-12-26 | 19 more hidden turns; 3 remains of headings removed | 22 | 33,208 | 4,249,680 |
| v5.4 | 2026-12-26 | 864 documents separated from the speeches | 786 | 34,193 | 4,249,680 |

Words are counted by splitting on white space. In v5.4 they are 3,919,226 in speeches and 330,454
in documents.

### 2026-12-27 – Package brought up to v5.4

#### Changed

- `_persones.csv`, `presidencia_sessions.csv`, `review_cases.csv`: counts and `ordre_des_de` updated.
- `ocr_corrections.csv`: `ordre`, `pagina`, and positions follow the rows of v5.4. The new column
  `ubicacio` says whether the correction falls in a speech, in a document, or outside the main file
  (4,480 corrections, in annexes, imprints, and headings).

#### Documentation

- `CODEBOOK.pdf`, `README.md`, and `SOURCES_AND_REVIEW.md`: new section on speeches, documents, and
  annexes, and updated figures.
- `SOURCES_AND_REVIEW.md` said that all readings by the secretary date from December 1932 to June
  1933. Five of the 201 are from February and March 1936.

#### R package and website

- **`parlcat2Rep`** uses v5.4. `parl_speeches()` drops the documents by default, and
  `parl_sessions()` and `parl_metadata()` count them separately. The text is a new download.
- **Website:** uses v5.4, with a new design, new pages on the Parliament and the debates, and a
  section with AI-generated voices, which is not part of the corpus. In the explorer, documents and
  annexes can be read in their place and searched on request.

### 2026-12-26 – v5.4: documents separated from the speeches

- **What:** decrees, committee reports, amendments, articles, roll calls, and letters read or
  printed in the middle of a speech are rows of their own, with `resolucio = "document"` and no
  person or party.
- **Why:** they were counted as the words of whoever was speaking, mostly the person in the chair.
- **How many:** 864 documents, from 786 rows. In 137 cases the speech continues after the document
  and is now two rows of the same person.
- **Effect:** the words spoken while chairing are 173,957 (744,350 in v5.1; the annexes taken out in
  v5.2 also count here).
- **Speaker corrected:** a speech by the minister of Finance, Martí Esteve, was inside the turn of
  the chair (session 209).

### 2026-12-26 – v5.3: more hidden turns

- **What:** 19 more turns separated, and the remains of 3 headings removed from the text.
- **Why:** all the headings in the OCR pages were compared with the beginning of the rows, and these
  had been missed in v5.2.

### 2026-12-26 – v5.2: hidden turns separated and annexes taken out

- **What:** turns that were inside the speech of another person are now rows of their own, with
  their speaker and page. The laws, budgets, and imprints printed at the end of the *Diari* are no
  longer in `text`.
- **Why:** the first segmentation did not recognise some headings ("Diverses VEUS", headings without
  a space or with OCR errors), and the last speech of many sessions included the annexes.
- **How many:** 523 turns, from 442 speeches. The annexes are in the new file `ANNEXOS/annexos.csv`
  (141 texts, with session, title, and page).
- **`ordre` changes** in the sessions with separated turns.

**Limits of v5.2 to v5.4.** The separation was made with automatic rules and a partial review, and
was not checked against the PDF files.

### 2026-12-16 – Automatic correction of the OCR text

#### Changed

- **`intervencions_1932_1938.csv`: the column `text` has been corrected, and `n_car` recomputed.**
  There are 48,341 corrections in 9,662 speeches. They cover systematic misreadings
  (*passetes* → *pessetes*, *Junes* → *Juntes*), missing accents (*esser* → *ésser*), words
  joined or split by mistake, and ordinals. The rows, their order, and all the other columns are
  identical to the earlier draft: no speech is reassigned.
- The correction was made in steps. A later step may change the same word again, so the steps add up
  to more than 48,341:

  | Step | What was corrected | Changes |
  |---|---|---:|
  | v1 | Systematic errors, hyphens, ordinals, and joined words | 16,822 |
  | v2 | Rare words, checked against the PDF text layer | 2,043 |
  | v3 | Whole text compared with the PDF text layer; lost accents | 18,712 |
  | v4 | Repeated errors that the previous step had held back | 4,102 |
  | v5 | 429 forms that are always wrong, in the whole corpus | 6,790 |
  | v5.1 | Lost *ç* (*forcós* → *forçós*) and two wrong corrections | 52 |

- The corpus now has 4,564,126 words (before: 4,568,105), mainly because words split at the end
  of a line have been joined.

#### Added

- **`FONTS_I_REVISIO/ocr_corrections.csv`**: one row per correction, with the OCR reading, the
  corrected reading, and the position of both. The raw OCR text can be recovered from it.

#### Documentation

- `README.md`: new section on text quality.
- `SOURCES_AND_REVIEW.md`: new limitation on the OCR text.
- `CODEBOOK.pdf` regenerated: new section on the correction of the text, and updated word counts.

### 2026-12-01 – Governments named after their head; head-of-government columns

The main dataset (`INTERVENCIONS/`) is unchanged, and so is the party composition of every
government: the government/opposition classification gives the same result. No speech is
reassigned, because no speech in the corpus is headed "Conseller Primer" after 1933.

#### Changed

- **`governs.csv`: the keys in `govern` are now named after the head of government, without
  Roman numerals.** The President of the Generalitat did not always head the government, so the
  old names were wrong in several cases. Some examples:
  - "Macià I/II/III" became "Lluhí", "Pi i Sunyer" and "Santaló";
  - "Tarradellas III" became "1937-04 Companys";
  - "Tarradellas V" became "1937-06 Companys".

  The full mapping is:

  | Before | After |
  |---|---|
  | 1932-12 Macià I | 1932-12 Lluhí |
  | 1933-01 Macià II | 1933-01 Pi i Sunyer |
  | 1933-10 Macià III | 1933-10 Santaló |
  | 1934-01 Companys I | 1934-01 Companys |
  | 1936-09 Tarradellas I | 1936-09 Tarradellas |
  | 1936-12 Tarradellas II | 1936-12 Tarradellas |
  | 1937-04 Tarradellas III | 1937-04 Companys |
  | 1937-04 Tarradellas IV | 1937-04 Tarradellas |
  | 1937-05 provisional | 1937-05 Companys (provisional) |
  | 1937-06 Tarradellas V | 1937-06 Companys |

  The other keys are unchanged. The new keys are also used in `governs_consellers.csv`
  (`govern`) and in `partits_per_any.csv` (`governs`).
- **`carrecs.csv`: Tarradellas as conseller primer.** The row ran from 1936-09-26 to 1939-02-28.
  It is now split into two rows: 1936-09-26 to 1937-04-02, and 1937-04-16 to 1937-05-04. Both
  are marked `fonts_discrepants`, and `decisio` gives the reason. The table now has 57 rows.

#### Added

- **`governs.csv`: three new columns, placed after `president`:**
  - `cap_govern`: the person who headed the government;
  - `titol_cap`: the title of that person;
  - `font_cap`: the source for the head of government, from the *Diari*, the BOGC/DOGC or
    Wikipedia.
- **`FONTS_I_REVISIO/review_cases.csv`: case 36**, on the end of Tarradellas as conseller primer.
  There are now 36 cases: 29 reviewed and 7 dismissed.

#### Documentation

- `SOURCES_AND_REVIEW.md`:
  - new section 1.3 on the official bulletins (BOGC/DOGC), explaining the difference between
    the President of the Generalitat and the head of government;
  - the old section 1.3 is now 1.4;
  - new row in table 3.5.
- `CODEBOOK.pdf` regenerated: the description of `governs.csv` is updated, and the counts of
  `carrecs.csv` rows and review cases are corrected.

### 2026-11-26 – Format of the reference tables (`DADES/`)

These changes affect only the format of the tables. No values were corrected, and the main
dataset (`INTERVENCIONS/`) is unchanged. Row counts are unchanged, and every column not listed
below is identical to the earlier draft.

#### Changed

- **One separator for every list column.** Columns that hold several values now always
  separate them with `|`, without spaces:
  - `partits.csv`: `anys_amb_diputats` and `anys_al_govern` (previously separated by spaces);
  - `partits_per_any.csv`: `governs` (previously separated by `; `);
  - `diputats.csv`: `claus_orador`, and `governs.csv`: `partits` (already used `|`; unchanged).
- **`carrecs.csv`: the office column has been split in two.**
  - `carrec` now holds a single harmonised label for grouping, e.g. "Conseller de Governació"
    or "President del Parlament". It is not necessarily the official title on that date.
  - The new column `variants_capcalera`, placed right after `carrec`, holds the forms used in
    the headings of the *Diari*, separated by `|`. These are the values formerly in `carrec`,
    unchanged, including OCR variants. Use this column to match against
    `intervencions_1932_1938.csv$carrec`.

#### Added

- **`governs_consellers.csv`** (124 rows): one row per minister and government. Columns:
  - `govern`: key to `governs.csv`;
  - `ordre`: order in which the minister appears in the source;
  - `party`: the minister's party, as an acronym from `partits.csv`;
  - `nom_font`: the surname as given in the source;
  - `nom_sencer`: the full name, filled in for the 84 rows whose surname matches exactly one
    person in the corpus, and empty for the 40 rows of ministers who never speak in the
    *Diari*;
  - `nota`: the remarks given in parentheses in the source, e.g. "primer" or "fins al 28-6".

  Ministers that the source labels "PSUC/UGT" are recorded as `PSUC`, with the original label
  in `nota`.

#### Removed

- **`governs.csv`: the column `consellers_per_partit`.** It was free text that could not be
  read by a program, and its content is now in `governs_consellers.csv`.

#### Documentation

- `CODEBOOK.pdf` (regenerated) and `codebook_src/speeches_codebook.qmd`:
  - the table of `DADES/` now describes the new and changed columns;
  - a new CSV convention explains the `|` separator, with the R and pandas code to split a
    list column;
  - a typo has been fixed in the appendix.
- `FONTS_I_REVISIO/SOURCES_AND_REVIEW.md`: for the full composition of each government, it now
  points to `governs_consellers.csv`.
