# Sources and Human Review

This document lists the sources used to identify speakers, offices, and parties, and records
every doubtful case together with the decision taken. It complements the codebook
(`CODEBOOK.pdf`), which describes the variables and the construction of the dataset.

The same cases are available in tabular form in `review_cases.csv` (36 cases: 29 reviewed,
7 dismissed, none pending). The reference tables in `DADES/` also carry, row by row, the
columns `tipus_revisio`, `alternativa`, and `decisio` for the rows that were disputed.

---

## 1. Sources

### 1.1 Order of priority

When sources disagree, they are given the following order of priority:

1. **The *Diari de Sessions* itself** (the text of the corpus): who opens each session ("sota la
   presidència de l'honorable senyor…"), changes of chair within a session ("Ocupa la presidència
   el Vice-president segon…"), and the parenthetical annotations of the speaker headings.
2. ***Resum de deliberacions 1932–1934***, the official volume of the Parliament, which is part of
   the corpus (session `DSPC_1934-10-05_Sessio_000`). PDF pages 9–10: presidents and governments
   with exact dates; p. 11: president, vice-presidents, and secretaries of the chamber; p. 29
   onwards: index of all speeches by person, with session, date, and page.
3. ***Relació de diputats 1932–1938*** (the "Fullet"), a leaflet of the Parliament of Catalonia
   listing the 83 MPs with their party acronym and electoral district (p. 2). Official source for
   `DADES/diputats.csv`. Available at <https://www.parlament.cat/document/intrade/203240>.
4. **Wikipedia (in Catalan)**, used mainly for 1936–1938, which the *Resum* does not cover.
   Wherever it contradicts the *Resum*, the *Resum* has been followed.

Page numbers always refer to the page of the PDF file, not to the page number printed on the
sheet.

### 1.2 Wikipedia pages

The following pages were read on 6 October 2026:

- [Eleccions al Parlament de Catalunya de 1932](https://ca.wikipedia.org/wiki/Eleccions_al_Parlament_de_Catalunya_de_1932)
- [Govern de Catalunya 1932-1933](https://ca.wikipedia.org/wiki/Govern_de_Catalunya_1932-1933)
- [Govern de Catalunya 1934-1939](https://ca.wikipedia.org/wiki/Govern_de_Catalunya_1934-1939)
- [Partit Nacionalista Republicà d'Esquerra](https://ca.wikipedia.org/wiki/Partit_Nacionalista_Republic%C3%A0_d%27Esquerra)

These pages are the source of `DADES/partits.csv` (seats), `DADES/governs.csv`, and the
1936–1938 rows of `DADES/carrecs.csv`.

### 1.3 Official bulletins (BOGC / DOGC)

The *Butlletí Oficial* and the *Diari Oficial de la Generalitat de Catalunya* of 1933–1939, in
the digitised collection of the Generalitat (documents.dadesobertes.gencat.cat), were used to
date who headed each government (`cap_govern` and `titol_cap` in `DADES/governs.csv`), from the
title with which decrees are signed. The issue used for each government is given in `font_cap`.

The President of the Generalitat and the head of government are not always the same person.
Until January 1934 and again from July 1936 to May 1937, the President delegated the leadership
of the government to a Cap del Consell Executiu, a conseller delegat, or a conseller primer. In
the other periods Companys headed the government himself. The government keys in `governs.csv`
are named after the head of government, not after the President.

### 1.4 AI-assisted cross-check

Some rows of `DADES/` and `review_cases.csv` mention a *comprovació creuada assistida per IA*
(AI-assisted cross-check). This was a cross-check of the governments and party changes carried
out with an AI assistant. **It is not a primary source and is not distributed.** No decision
rests on it alone: every decision is also supported by the *Diari*, the *Resum*, the Fullet, or
Wikipedia. Where the cross-check disagreed with the *Resum*, the *Resum* was followed (see 3.5).

---

## 2. Differences between the Fullet and Wikipedia

These differences concern party labels and seat counts; none changes the identity of a speaker.

| Case | Fullet | Wikipedia | Decision |
|---|---|---|---|
| Francesc Riera i Claramunt, Jaume Sellés i Figueres | UR | ERC | **UR** (Fullet, official source). UR ran within Esquerra Catalana. |
| Pere Lloret i Ordeix | ACR | PCR | **ACR**. Same party: PCR merged with Acció Republicana to form ACR in 1933. |
| ERC seats | 53 persons | 56 seats | No discrepancy: 56 − 2 UR − Macià (elected twice) = 53. |
| Lliga seats | 15 persons | 16 seats | No discrepancy: Tallada was elected in two districts. |
| Joan Mora i Adserà | PRDF | UC | **PRDF** (Fullet). |
| Lliga Regionalista / Lliga Catalana | — | renamed in 1933 | The acronym `LR` is kept for the whole period. |

Spelling differences (the Fullet is always kept): Sellés i Figueres / Sallés i Figueras;
Soler i Pla / Solé i Pla; Bonaventura / Ventura Gassol; Yvars / Ibars.

Wikipedia lists Comorera, Vidiella, and Miret as **UGT** in 1937. The UGT is a trade union; their
party was the PSUC, and they are coded **PSUC**. Corachan, Quero i Molares, and Díaz Sandino,
listed without a party, are coded **IND**.

---

## 3. Review decisions

`n` is the number of speeches affected.

### 3.1 Readings by the secretary

| Heading | n | Decision |
|---|---:|---|
| `SECRETARI` | 200 | No person (`resolucio = secretari_lectura`), flagged in `assignacio_dubtosa`. |
| `SECRETARI AL PARLAMENT` | 1 | OCR variant of the above; same decision. |

Of the 201, 196 date from December 1932 to June 1933 and five from February and March 1936. None is a speech of its own: they are
readings of amendments, minority reports, decrees, and voting results. The Bureau had **four
secretaries at the same time** (*Resum*, p. 11: Martí Rouret i Callol and Antoni Dot i Arxer, ERC;
Carles Gerhard i Ottenwaelder, USC; Josep Maria Casabó i Torres, LR), and in this period the
*Diari* never says which of them is reading. The names that appear near these readings are
always signatories of the document or names in voting lists. **They should be excluded from
discourse analysis**: the text belongs to the signatories, not to the secretary.

### 3.2 Anonymous headings

The 520 anonymous headings ("Un Sr. DIPUTAT:", "Diversos Srs. DIPUTATS de la Minoria…:") have no
person. When the heading names a parliamentary group, `party_data` carries that group's party:
LR 180, ERC 127, USC 11, PNRE 1; the other 201 have no party. Of the ERC rows, **126 refer to "la
Majoria"**, a coalition led by ERC, and are flagged in `assignacio_dubtosa`; the remaining one
says "de l'Esquerra".

### 3.3 Party changes (`DADES/canvis_partit.csv`)

| Person(s) | Change | Date | Basis |
|---|---|---|---|
| Lluhí, Selves | ERC → PNRE | 1933-10-10 | *Diari* (`DSPC_1933-10-11_Sessio_104`): the "nova Minoria Nacionalista esquerrana" greets the chamber the previous day; Lluhí speaks "en nom de la Minoria Nacionalista d'Esquerra". |
| Casanelles, Tarradellas | ERC → PNRE | 1933-10-10 | *Diari*: both speak "en nom de la Minoria Nacionalista Republicana d'Esquerra"; Wikipedia lists them in the founding group. |
| Xirau | ERC → PNRE | 1933-10-10 | Secondary sources only (Wikipedia, founding group). The *Diari* never links him to the minority. Kept, with a note (43 speeches). |
| Lluhí, Casanelles, Tarradellas, Xirau | PNRE → ERC | 1936-05-01 | Month only; the day is approximate. Wikipedia contradicts itself (February in the introduction, May in the body). The last mention of the minority in the *Diari* is from 1934-02-09. |
| Comorera, Ruiz i Ponsetí | USC → PSUC | 1936-07-31 | First government in which Wikipedia lists them as PSUC (the PSUC was founded on 1936-07-23). The exact day changes nothing: the previous session is from 1936-07-17 and the next one from 1937. |
| Serra i Moret, Fronjosà, Gerhard | USC → PSUC | 1936-07-31 | General rule of the merger: in the *Diari* of 1937-08-18 there is only a "Minoria Socialista", which speaks for the PSUC. None of the three speaks after July 1936; only the counts of `partits_per_any.csv` are affected. |

Carles Martí i Feced was also in the founding group of the PNRE but was not an MP.

### 3.4 Ambiguous speakers (`DADES/alias_oradors.csv`)

| Heading | n | Problem | Decision |
|---|---:|---|---|
| `COMPANYS` | 42 | Lluís and Josep Companys i Jover were both MPs. | 41 Lluís, 1 Josep. Resolved by the heading annotation ("(Ll.)", "(Josep)"; 36) or by the index of the *Resum* (6). The one for Josep (1933-03-07, p. 19) was checked in the PDF. |
| `ROVIRA` | 18 | Rovira i Roure (LR) or Rovira i Virgili (ERC). | **Joan Rovira i Roure** for all 18. Rule of the *Diari*, checked in the PDF: "Sr. ROVIRA" alone is Rovira i Roure; Rovira i Virgili always appears with both surnames. |
| `DURAN I GUARDIOLA` | 2 | Misprint: no such MP. Duran i Ventosa or Vidal i Guardiola (both LR). | **Miquel Vidal i Guardiola** (1933-03-30 p. 15; 1933-04-04 p. 15): from the context he is the one speaking throughout that debate. |
| `ROMEVA SENYORS DIPUTATS` | 1 | OCR merged the salutation into the heading. | **Pau Romeva i Ferrer** (1934-03-20 p. 16). |
| `CONSELLER DE TREBALL SENYORS DIPUTATS` | 1 | Missing colon in the *Diari*. | **Francesc Xavier Casals i Vidal**, minister of Labour on that date (1933-05-03 p. 6). |
| `FABREGUES` | 2 | No MP with that name; the closest is Fàbrega i Pou. | **Not assigned**: the PDF gives no further clue (1933-02-28 p. 4). |
| `SOL I CASABO`, `RUIZ I PONSETI I TRIES DE BES`, `FARRERES I DURAN I DIVERSOS…` | 3 | Several speakers at once. | **No person** (`multiples_oradors`). The same rule was applied to the 29 headings of this kind found when the segmentation was revised. |
| `PRESIDENT DE LA COMISSIO` | 1 | Chair of the Budget Committee, not identified. | **Not assigned** (`no_resolt`; 1932-12-29 p. 29). |
| `OFICIAL MAJOR` | 1 | Civil servant, not an MP (Carles Soldevila i Zubiburu according to the Fullet). | **Not assigned** (`no_diputat`; 1932-12-06 p. 2). |

The alias table also contains period spellings and OCR errors that pose no doubt (MIES → Mias,
COMES → Comas, RAURET → Rouret, etc.).

### 3.5 Offices: discrepancies between sources (`DADES/carrecs.csv`)

| Office | Dates | Applied | Other source | n | Decision |
|---|---|---|---|---:|---|
| Conseller Delegat / Primer | 1933-01-24 to 1933-10-03 | Carles Pi i Sunyer | *Resum*: Conseller Primer from 1933-02-07; the *Diari* keeps "Conseller Delegat" until 1933-05-26. | 412 | The person is certain; only the title differs. `carrec` keeps the title as written in the *Diari*. |
| Governació | 1933-01-24 to 1933-02-06 | Joan Selves i Carner | *Resum*: the nominal holder was Josep Irla i Bosch, who did not take office. | 7 | **Selves**, acting holder: he is the one who speaks in Parliament. |
| Agricultura i Economia | 1933-01-24 to 1933-02-06 | Joan Selves i Carner | Wikipedia and the AI-assisted cross-check: Pere Mias i Codina. | 0 | **Selves**: the *Resum* (p. 9) is explicit, and the cross-check contradicts itself. |
| Governació | 1933-08-29 to 1933-10-03 | Francesc Xavier Casals i Vidal | Wikipedia: Selves until 1933-10-04. | 0 | **Casals**, acting (decree of 1933-08-29, *Resum*). |
| Governació | 1934-06-29 to 1934-10-13 | Josep Dencàs i Puigdollers | *Resum*: Selves until 1934-09-18. | 2 | **Dencàs** from the death of Selves (1934-06-28), as confirmed by the *Diari* of 1934-10-01. |
| Sanitat | 1936-03-01 to 1936-05-25 | Pere Mestres i Albet | Single source (Wikipedia). | 0 | **Mestres** ("Obres Públiques i Sanitat"). |
| Treball i Obres Públiques | from 1937-06-29 | Rafael Vidiella i Franch, PSUC | Wikipedia: UGT. | 5 | **PSUC**: the UGT is the trade union. |
| Conseller Primer | 1936-09-26 to 1937-05-04, except 1937-04-03 to 1937-04-15 | Josep Tarradellas i Joan | Wikipedia: Conseller Primer until 1939. | 0 | **Until 1937-05-04**: the office was abolished on 1937-05-05. In the *DOGC* of 10 and 12 April 1937 he signs only as minister of Finance and of Culture, so the government of 3–15 April 1937 is treated as headed by Companys (disputed in the literature). In the *DOGC* of 1-1-1939 and in the *Diari* of 1938 he is only minister of Finance. |

`DADES/carrecs.csv` contains only the offices that speak in the *Diari*. For the full
composition of each government, use `DADES/governs_consellers.csv`.

### 3.6 Check against the text (7 cases, dismissed)

As an independent check of `carrecs.csv`, all sentences of the type "Conseller de X, senyor Y"
were extracted from the *Diari* and Y was compared with the holder in the table on the date of
the session. Of 20 such sentences, 11 match and 9 do not (7 distinct cases). **None of the 7 is
an error of the table**, and they are recorded as `descartat`:

| Session | Text | Why it is not an error |
|---|---|---|
| 1936-06-03 (×3) | "Conseller de Justícia i Dret, senyor Lluhí" | Refers to decrees Lluhí issued while in office (until 1936-05-26). |
| 1933-10-27, 1934-02-22 | "Conseller d'Agricultura i Economia, senyor Ventosa i Roig" | The automatic comparison confused Ventosa i Roig with the MP Ventosa i Calvell; in 1934 the text says "el que aleshores era Conseller". |
| 1933-12-15 | "Conseller de Finances, senyor Pi i Sunyer" | Refers to the budget "de l'any passat". |
| 1934-01-05 | "Conseller de Governació, senyor Mestres" | Refers to the outgoing minister (until 1934-01-03). |
| 1934-10-01 (×2) | "el que fou Conseller de Governació, senyor Selves" / "en aquells moments el Conseller de Sanitat… senyor Dencàs" | References to June 1934; they confirm the Dencàs entry in 3.5. |

---

## 4. Known limitations

- The return of the PNRE to ERC is dated **1936-05-01**; only the month is supported by the
  sources.
- **Xirau** in the PNRE rests on secondary sources only.
- **FABREGUES**, **PRESIDENT DE LA COMISSIO**, and **OFICIAL MAJOR** are left without a person.
- Speeches by "la Majoria" are assigned to ERC, although the majority was a coalition.
- `DADES/partits_per_any.csv` discounts only the deaths of Macià (1933-12-25) and Selves
  (1934-06-28). Other departures, resignations, and substitutions have not been checked.
- **Speeches, documents, and annexes** were separated with automatic rules and a partial review, not
  checked against the PDF files. Some turns or documents may remain inside another speech. In three
  places a heading may have been lost in the OCR (sessions 18, 21, and 28).
- The **OCR text** has been corrected automatically (`ocr_corrections.csv`), but errors remain.
  Figures and tables have not been checked. The method is described in the codebook.

---

## 5. Columns of `review_cases.csv`

| Column | Meaning |
|---|---|
| `id` | Identifier of the case: source table and key. |
| `tipus` | Type of problem: `data_incerta` (uncertain date), `font_unica` (single source), `fonts_discrepants` (sources disagree), `titol_diari_vs_font` (title differs), `orador_ambigu`, `multiples_oradors`, `no_diputat`, `no_resolt`, `secretari_lectura`, `discrepancia_diari` (check against the text). |
| `clau` | Speaker heading, office, or person concerned. |
| `sessio_o_data` | Session or date range concerned, if any. |
| `valor_aplicat` | Value applied in the dataset. |
| `alternativa` | Value given by the other source, or the other possible person. |
| `fonts` | Sources consulted. |
| `n_intervencions` | Speeches affected. For `COMPANYS` and `ROVIRA` it is the total number of speeches with that heading. |
| `estat` | `revisat` (decided) or `descartat` (not an error). |
| `comentari` | The problem: why the case was doubtful. |
| `decisio` | The decision taken and its reason. |

The text of `comentari` and `decisio` is in Catalan, like the rest of the tables.
