# Changelog

## 2026-11-26 – Format of the reference tables (`DADES/`)

These changes affect only the format of the tables. No values were corrected, and the main
dataset (`INTERVENCIONS/`) is unchanged. Row counts are unchanged, and every column not listed
below is identical to the previous version.

### Changed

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

### Added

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

### Removed

- **`governs.csv`: the column `consellers_per_partit`.** It was free text that could not be
  read by a program, and its content is now in `governs_consellers.csv`.

### Documentation

- `CODEBOOK.pdf` (regenerated) and `codebook_src/speeches_codebook.qmd`:
  - the table of `DADES/` now describes the new and changed columns;
  - a new CSV convention explains the `|` separator, with the R and pandas code to split a
    list column;
  - a typo has been fixed in the appendix.
- `FONTS_I_REVISIO/SOURCES_AND_REVIEW.md`: for the full composition of each government, it now
  points to `governs_consellers.csv`.
