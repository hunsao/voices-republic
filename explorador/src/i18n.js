// Textos de la interfície. Les claus són les mateixes en les dues llengües.
const TEXTOS = {
  ca: {
    titol: "Explorador",
    salta: "Ves als resultats",
    subtitol: "Les intervencions del Parlament de Catalunya, 1932–1938",
    tornar_web: "Voices of the Republic",
    cerca_etiqueta: "Cerca al Diari de Sessions",
    cerca_placeholder: "p. ex. estatut*, \"ordre públic\", rabassaires OR conreu",
    cerca_boto: "Cerca",
    ajuda_resum: "Com cercar",
    ajuda: `<ul>
      <li><code>estatut</code>: la paraula, amb accents o sense.</li>
      <li><code>estatut*</code>: totes les paraules que comencen així (estatut, estatutari…).</li>
      <li><code>"ordre públic"</code>: la frase exacta.</li>
      <li><code>escola mestres</code> o <code>escola AND mestres</code>: totes dues.</li>
      <li><code>rabassaires OR conreu</code> (o <code>|</code>): qualsevol de les dues.</li>
      <li><code>guerra NOT civil</code>: la primera sense la segona. Es poden fer servir parèntesis.</li>
      <li>La ela geminada es troba escrigui com s'escrigui: <code>col·lectiu</code> = <code>col-lectiu</code> = <code>collectiu</code>.</li>
      <li>L'OCR i les grafies de l'època no són uniformes: proveu variants (<code>Tarradell*</code>).</li>
    </ul>`,
    filtres: "Filtres",
    des_de: "Des de",
    fins_a: "Fins a",
    persona: "Orador",
    partit: "Partit (a la data)",
    govern: "Govern / oposició",
    rol: "Parla com a",
    circ: "Circumscripció",
    tots: "Tots",
    totes: "Totes",
    al_govern: "Partit al govern",
    a_oposicio: "Partit a l'oposició",
    diputat: "Diputat",
    carrec: "Càrrec (conseller…)",
    nomes_parla: "Només el que es parla",
    nomes_parla_ajuda: "Exclou les lectures del secretari i les capçaleres sense orador.",
    amb_presidencia: "Incloure la presidència de la sessió",
    amb_dubtoses: "Incloure les assignacions dubtoses",
    netejar: "Restablir els filtres",
    ordre: "Ordre",
    o_rellevancia: "Rellevància",
    o_data: "Data (més antigues primer)",
    o_data_desc: "Data (més recents primer)",
    o_llargada: "Llargada",
    carregant: "Carregant la base de dades…",
    descomprimint: "Descomprimint…",
    obrint: "Obrint la base…",
    error_carrega: "No s'ha pogut carregar la base de dades.",
    error_consulta: "No s'ha pogut fer la cerca. Reviseu la sintaxi (cometes, parèntesis, operadors).",
    resultats: (n, p) => `<strong>${n}</strong> intervencions · ${p} paraules`,
    cap_resultat: "Cap intervenció no coincideix amb la cerca i els filtres.",
    mes_resultats: "Més resultats",
    tendencia: "Tendència mensual",
    t_taxa: "Per 1.000 intervencions",
    t_nombre: "Nombre d'intervencions",
    t_per_partit: "Per partit",
    t_suspensio: "Parlament suspès",
    t_clic: "Feu clic en un mes per filtrar-lo.",
    exportar: "Exportar",
    exp_csv: "CSV",
    exp_md: "Markdown",
    enllac: "Copiar l'enllaç",
    enllac_copiat: "Enllaç copiat",
    llegir: "Llegir",
    sessio: "Sessió",
    pagina: "p.",
    pdf: "PDF original",
    dubtosa: "assignació dubtosa",
    presidencia: "presidència",
    sense_orador: "Sense orador identificat",
    lector: "Lector",
    anterior: "Anteriors",
    posterior: "Següents",
    tancar: "Tancar",
    citar: "Copiar la cita",
    cita_copiada: "Cita copiada",
    cita: (r) => `${r.nom ?? r.orador ?? "—"}. Intervenció al Parlament de Catalunya, ${r.data}. Diari de Sessions, sessió ${r.sessio_id}, p. ${r.pagina}.`,
    paraules: "paraules",
    tema: "Canviar el tema clar/fosc",
    llengua: "English",
    llengua_codi: "en",
    peu: "Dades: <em>Voices of the Republic</em> v{versio}, CC BY 4.0. Tot es processa al vostre navegador: no s'envia cap cerca enlloc.",
    md_titol: "Intervencions del Parlament de Catalunya (1932–1938)",
    md_cerca: "Cerca",
    md_filtres: "Filtres",
    md_data: "Exportat",
  },
  en: {
    titol: "Explorer",
    salta: "Skip to results",
    subtitol: "Speeches in the Parliament of Catalonia, 1932–1938",
    tornar_web: "Voices of the Republic",
    cerca_etiqueta: "Search the Diari de Sessions",
    cerca_placeholder: "e.g. estatut*, \"ordre públic\", rabassaires OR conreu",
    cerca_boto: "Search",
    ajuda_resum: "How to search",
    ajuda: `<ul>
      <li><code>estatut</code>: the word, with or without accents.</li>
      <li><code>estatut*</code>: every word starting this way (estatut, estatutari…).</li>
      <li><code>"ordre públic"</code>: the exact phrase.</li>
      <li><code>escola mestres</code> or <code>escola AND mestres</code>: both.</li>
      <li><code>rabassaires OR conreu</code> (or <code>|</code>): either.</li>
      <li><code>guerra NOT civil</code>: the first without the second. Brackets can be used.</li>
      <li>The Catalan <em>ela geminada</em> is found however it is written: <code>col·lectiu</code> = <code>col-lectiu</code> = <code>collectiu</code>.</li>
      <li>OCR and the spelling of the period are not uniform: try variants (<code>Tarradell*</code>).</li>
      <li>The speeches are in Catalan: search in Catalan.</li>
    </ul>`,
    filtres: "Filters",
    des_de: "From",
    fins_a: "To",
    persona: "Speaker",
    partit: "Party (on the date)",
    govern: "Government / opposition",
    rol: "Speaking as",
    circ: "Constituency",
    tots: "All",
    totes: "All",
    al_govern: "Party in government",
    a_oposicio: "Party in opposition",
    diputat: "Member",
    carrec: "Office holder (minister…)",
    nomes_parla: "Speech only",
    nomes_parla_ajuda: "Leaves out the secretary's readings and headers without a speaker.",
    amb_presidencia: "Include chairing the session",
    amb_dubtoses: "Include doubtful attributions",
    netejar: "Reset filters",
    ordre: "Sort",
    o_rellevancia: "Relevance",
    o_data: "Date (oldest first)",
    o_data_desc: "Date (newest first)",
    o_llargada: "Length",
    carregant: "Loading the database…",
    descomprimint: "Decompressing…",
    obrint: "Opening the database…",
    error_carrega: "The database could not be loaded.",
    error_consulta: "The search failed. Check the syntax (quotes, brackets, operators).",
    resultats: (n, p) => `<strong>${n}</strong> speeches · ${p} words`,
    cap_resultat: "No speech matches the search and filters.",
    mes_resultats: "More results",
    tendencia: "Monthly trend",
    t_taxa: "Per 1,000 speeches",
    t_nombre: "Number of speeches",
    t_per_partit: "By party",
    t_suspensio: "Parliament suspended",
    t_clic: "Click on a month to filter by it.",
    exportar: "Export",
    exp_csv: "CSV",
    exp_md: "Markdown",
    enllac: "Copy link",
    enllac_copiat: "Link copied",
    llegir: "Read",
    sessio: "Session",
    pagina: "p.",
    pdf: "Original PDF",
    dubtosa: "doubtful attribution",
    presidencia: "chair",
    sense_orador: "No identified speaker",
    lector: "Reader",
    anterior: "Previous",
    posterior: "Next",
    tancar: "Close",
    citar: "Copy citation",
    cita_copiada: "Citation copied",
    cita: (r) => `${r.nom ?? r.orador ?? "—"}. Speech in the Parliament of Catalonia, ${r.data}. Diari de Sessions, session ${r.sessio_id}, p. ${r.pagina}.`,
    paraules: "words",
    tema: "Toggle light/dark theme",
    llengua: "Català",
    llengua_codi: "ca",
    peu: "Data: <em>Voices of the Republic</em> v{versio}, CC BY 4.0. Everything runs in your browser: no search is sent anywhere.",
    md_titol: "Speeches in the Parliament of Catalonia (1932–1938)",
    md_cerca: "Search",
    md_filtres: "Filters",
    md_data: "Exported",
  },
};

let llengua = "ca";
export const llenguaActual = () => llengua;
export function posaLlengua(l) {
  llengua = TEXTOS[l] ? l : "ca";
  document.documentElement.lang = llengua;
  for (const el of document.querySelectorAll("[data-i18n]")) el.innerHTML = t(el.dataset.i18n);
  for (const el of document.querySelectorAll("[data-i18n-placeholder]")) el.placeholder = t(el.dataset.i18nPlaceholder);
  for (const el of document.querySelectorAll("[data-i18n-title]")) {
    el.title = t(el.dataset.i18nTitle);
    el.setAttribute("aria-label", el.title);
  }
}
export function t(clau, ...args) {
  const v = TEXTOS[llengua][clau] ?? TEXTOS.ca[clau] ?? clau;
  return typeof v === "function" ? v(...args) : v;
}
export const num = (n) => new Intl.NumberFormat(llengua === "ca" ? "ca-ES" : "en-GB").format(n ?? 0);
export const dataLlarga = (iso) =>
  new Intl.DateTimeFormat(llengua === "ca" ? "ca-ES" : "en-GB", { day: "numeric", month: "long", year: "numeric" })
    .format(new Date(`${iso}T12:00:00`));
