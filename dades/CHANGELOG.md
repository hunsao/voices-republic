# Changelog

## Unreleased – changes made before the first public release of v1.0

Version 1.0 has not yet been deposited and has no DOI. The changes below were made to the
draft of v1.0 and are part of that first release. From the deposit onwards, every change will
be released as a new version.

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
