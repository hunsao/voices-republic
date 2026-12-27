import "@fontsource/source-serif-4/400.css";
import "@fontsource/source-serif-4/600.css";
import "@fontsource/source-serif-4/900.css";
import "@fontsource/source-serif-4/400-italic.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./style.css";

import { creaBase } from "./db.js";
import { analitza, clausules, COLUMNES, configuraNormalitzacio, FILTRES_PER_DEFECTE, ordenacio } from "./consulta.js";
import { esc, fragment, ressalta, taules, textPla, textSenseEntitats } from "./ressalta.js";
import { dataLlarga, llenguaActual, num, posaLlengua, t } from "./i18n.js";
import { colorPartit, ORDRE } from "./partits.js";
import { dibuixaTendencia } from "./grafic.js";
import { creaComparar } from "./vista-comparar.js";
import { creaBiblioteques } from "./vista-biblioteques.js";
import { pintaGuia } from "./vista-guia.js";

const PER_PAGINA = 50;
const $ = (s) => document.querySelector(s);

let base;
let manifest;
let mesos = [];
let estat = { ...FILTRES_PER_DEFECTE };
let analisi = { fts: null, termes: [] };
let pagina = 0;
let generacio = 0;
let darrerTendencia = null;
const lector = { id: null, abans: 3, despres: 3 };
const VISTES = ["cerca", "comparar", "biblioteques", "guia"];
let vista = "cerca";
let comparar;
let biblioteques;
let desades = new Set();

// ------------------------------------------------------------------ estat ↔ URL

function llegeixURL() {
  const p = new URLSearchParams(location.search);
  estat = { ...FILTRES_PER_DEFECTE };
  for (const k of Object.keys(FILTRES_PER_DEFECTE)) if (p.has(k)) estat[k] = p.get(k);
  return { lang: p.get("lang"), llegir: p.get("llegir"), vista: p.get("vista"), a: p.get("a"), b: p.get("b") };
}

function escriuURL() {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(estat)) if (v !== FILTRES_PER_DEFECTE[k]) p.set(k, v);
  if (llenguaActual() !== "ca") p.set("lang", llenguaActual());
  if (lector.id) p.set("llegir", lector.id);
  if (vista !== "cerca") p.set("vista", vista);
  if (vista === "comparar" && comparar) {
    const [a, b] = comparar.grups();
    p.set("a", a);
    p.set("b", b);
  }
  const qs = p.toString();
  history.replaceState(null, "", qs ? `?${qs}` : location.pathname);
}

function estatAFormulari() {
  $("#q").value = estat.q;
  const f = $("#f-filtres");
  for (const k of ["des", "fins", "persona", "partit", "govern", "rol", "circ"]) f.elements[k].value = estat[k];
  for (const k of ["parla", "pres", "dub", "annex"]) f.elements[k].checked = estat[k] === "1";
  $("#ordre").value = estat.ordre;
}

function formulariAEstat() {
  estat.q = $("#q").value.trim();
  const f = $("#f-filtres");
  for (const k of ["des", "fins", "persona", "partit", "govern", "rol", "circ"]) estat[k] = f.elements[k].value;
  for (const k of ["parla", "pres", "dub", "annex"]) estat[k] = f.elements[k].checked ? "1" : "0";
  estat.ordre = $("#ordre").value;
}

// ------------------------------------------------------------------ utilitats

const consulta = (sql, bind) => base.consulta(sql, bind);

function avisa(text) {
  const el = $("#avis");
  el.textContent = text;
  el.hidden = false;
  clearTimeout(avisa.temps);
  avisa.temps = setTimeout(() => (el.hidden = true), 2500);
}

async function copia(text, missatge) {
  try {
    await navigator.clipboard.writeText(text);
    avisa(missatge);
  } catch {
    prompt("", text);
  }
}

function descarrega(nom, contingut, tipus) {
  const url = URL.createObjectURL(new Blob([contingut], { type: tipus }));
  const a = Object.assign(document.createElement("a"), { href: url, download: nom });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const etiquetaPartit = (s) =>
  s ? `<span class="partit" style="--c:${colorPartit(s)}">${esc(s)}</span>` : "";

function nomOrador(r) {
  if (r.nom_sencer) return esc(r.nom_sencer);
  if (r.resolucio === "annex") return esc(r.orador);
  if (r.resolucio === "document") return esc(t("document"));
  return `<span class="sense">${esc(r.orador ?? t("sense_orador"))}</span>`;
}

function etiquetes(r) {
  let h = etiquetaPartit(r.party_data);
  if (r.carrec && r.resolucio !== "presidencia_sessio") h += `<span class="etiq">${esc(r.carrec.toLowerCase())}</span>`;
  if (r.resolucio === "presidencia_sessio") h += `<span class="etiq">${t("presidencia")}</span>`;
  if (r.resolucio === "annex") h += `<span class="etiq">${t("annex")}</span>`;
  if (r.dubtosa) h += `<span class="etiq etiq-avis">${t("dubtosa")}</span>`;
  return h;
}

const botoDesa = (r) =>
  `<button type="button" class="boto-text desa${desades.has(r.id) ? " desada" : ""}" data-desa="${r.id}"
    data-qui="${esc(`${r.nom_sencer ?? (r.resolucio === "document" ? t("document") : r.orador) ?? ""} · ${r.data}`)}">${desades.has(r.id) ? t("desada") : t("desa")}</button>`;

function marcaDesades(ids) {
  desades = ids;
  document.querySelectorAll("[data-desa]").forEach((b) => {
    const s = desades.has(Number(b.dataset.desa));
    b.classList.toggle("desada", s);
    b.textContent = s ? t("desada") : t("desa");
  });
  if (lector.fila) $("#b-desa-lector").textContent = desades.has(lector.fila.id) ? t("desada") : t("desa");
}

// ------------------------------------------------------------------ vistes

function canviaVista(v, { executar = true } = {}) {
  vista = VISTES.includes(v) ? v : "cerca";
  for (const nom of VISTES) {
    const b = $(`#p-${nom}`);
    b.setAttribute("aria-selected", String(nom === vista));
    b.tabIndex = nom === vista ? 0 : -1;
  }
  $("#f-cerca").hidden = vista !== "cerca";
  $("#resultats").hidden = vista !== "cerca";
  $("#vista-comparar").hidden = vista !== "comparar";
  $("#vista-biblioteques").hidden = vista !== "biblioteques";
  $("#vista-guia").hidden = vista !== "guia";
  $(".filtres").hidden = vista === "biblioteques" || vista === "guia";
  if (executar && vista === "biblioteques") biblioteques.pinta();
  if (vista === "guia") pintaGuia($("#vista-guia"), consulta);
  escriuURL();
}

// ------------------------------------------------------------------ cerca

async function executa({ reinicia = true } = {}) {
  const gen = ++generacio;
  analisi = analitza(estat.q);
  if (reinicia) pagina = 0;
  escriuURL();
  $("#resultats").setAttribute("aria-busy", "true");
  const { from, where, bind } = clausules(estat, analisi.fts);
  try {
    const [tot] = await consulta(`SELECT count(*) AS n, coalesce(sum(i.paraules), 0) AS p FROM ${from} ${where}`, bind);
    const files = await consulta(
      `SELECT ${COLUMNES}, i.text FROM ${from} ${where} ${ordenacio(estat, analisi.fts)} LIMIT ? OFFSET ?`,
      [...bind, PER_PAGINA, pagina * PER_PAGINA],
    );
    if (gen !== generacio) return;
    $("#resum").innerHTML = t(estat.annex === "1" ? "resultats_annexos" : "resultats", num(tot.n), num(tot.p));
    pintaFiles(files, reinicia);
    $("#cap").hidden = tot.n > 0;
    $("#b-mes").hidden = (pagina + 1) * PER_PAGINA >= tot.n;
    if (reinicia) await tendencia(gen);
  } catch (e) {
    if (gen !== generacio) return;
    console.error(e);
    $("#resum").textContent = t("error_consulta");
    $("#llista").innerHTML = "";
    $("#grafic").innerHTML = "";
    $("#b-mes").hidden = true;
  } finally {
    if (gen === generacio) $("#resultats").setAttribute("aria-busy", "false");
  }
}

function pintaFiles(files, reinicia) {
  const html = files
    .map(
      (r) => `<li class="fitxa">
      <div class="fitxa-cap">
        <span class="fitxa-qui">${nomOrador(r)}</span>
        ${etiquetes(r)}
      </div>
      <p class="fitxa-text">${fragment(textPla(r.text), analisi.termes)}</p>
      <div class="fitxa-peu">
        <span>${dataLlarga(r.data)}</span>
        <span>${t("sessio")} ${r.sessio_id} · ${t("pagina")} ${r.pagina}</span>
        <span>${num(r.paraules)} ${t("paraules")}</span>
        ${botoDesa(r)}
        <button type="button" class="boto-text" data-llegir="${r.id}">${t("llegir")}</button>
      </div>
    </li>`,
    )
    .join("");
  if (reinicia) $("#llista").innerHTML = html;
  else $("#llista").insertAdjacentHTML("beforeend", html);
}

async function tendencia(gen) {
  const mode = analisi.fts ? document.querySelector("input[name=mode]:checked").value : "nombre";
  const perPartit = $("#per-partit").checked;
  // La gràfica compta intervencions: els documents i els annexos no hi entren mai.
  const senseAnnexos = { ...estat, annex: "0" };
  const { from, where, bind } = clausules(senseAnnexos, analisi.fts);
  const files = await consulta(
    `SELECT i.mes AS mes, ${perPartit ? "coalesce(i.party_data, '')" : "'total'"} AS k, count(*) AS n
     FROM ${from} ${where} GROUP BY 1, 2`,
    bind,
  );
  let denominador = mesos.map(() => 0);
  if (mode === "taxa") {
    const d = clausules(senseAnnexos, null, false);
    const den = await consulta(`SELECT i.mes AS mes, count(*) AS n FROM ${d.from} ${d.where} GROUP BY 1`, d.bind);
    const idx = new Map(den.map((r) => [r.mes, r.n]));
    denominador = mesos.map((m) => idx.get(m) ?? 0);
  }
  if (gen !== generacio) return;
  const series = {};
  const posicio = new Map(mesos.map((m, i) => [m, i]));
  for (const r of files) {
    (series[r.k] ??= mesos.map(() => 0))[posicio.get(r.mes)] = r.n;
  }
  darrerTendencia = { series, denominador, mode };
  pintaTendencia();
}

function pintaTendencia() {
  if (!darrerTendencia) return;
  const { series, denominador, mode } = darrerTendencia;
  document.querySelectorAll("input[name=mode]").forEach((el) => (el.disabled = !analisi.fts));
  dibuixaTendencia($("#grafic"), {
    mesos,
    series,
    denominador,
    mode,
    num,
    textos: { suspensio: t("t_suspensio"), titol: t("tendencia") },
    onMes: (m) => {
      const [a, mm] = m.split("-").map(Number);
      const darrer = new Date(Date.UTC(a, mm, 0)).getUTCDate();
      estat.des = `${m}-01`;
      estat.fins = `${m}-${String(darrer).padStart(2, "0")}`;
      estatAFormulari();
      executa();
    },
  });
  const claus = Object.keys(series).filter((k) => k !== "total");
  claus.sort((a, b) => (ORDRE.indexOf(a) + 100) % 100 - (ORDRE.indexOf(b) + 100) % 100);
  $("#llegenda").innerHTML = claus.map((k) => (k ? etiquetaPartit(k) : `<span class="partit" style="--c:#8a8780">—</span>`)).join(" ");
}

// ------------------------------------------------------------------ lector

async function obreLector(id, { mantenContext = false } = {}) {
  if (!mantenContext) Object.assign(lector, { abans: 3, despres: 3 });
  lector.id = Number(id);
  const [focus] = await consulta(
    `SELECT ${COLUMNES}, i.text FROM intervencions i JOIN sessions s ON s.id = i.sessio_id
     LEFT JOIN persones p ON p.id = i.persona_id WHERE i.id = ?`,
    [lector.id],
  );
  if (!focus) return;
  const context = await consulta(
    `SELECT ${COLUMNES}, i.text FROM intervencions i JOIN sessions s ON s.id = i.sessio_id
     LEFT JOIN persones p ON p.id = i.persona_id
     WHERE i.sessio_id = ? AND i.ordre BETWEEN ? AND ? ORDER BY i.ordre`,
    [focus.sessio_id, focus.ordre - lector.abans, focus.ordre + lector.despres],
  );
  const [{ maxim }] = await consulta("SELECT max(ordre) AS maxim FROM intervencions WHERE sessio_id = ?", [focus.sessio_id]);
  const annexos = await consulta(
    "SELECT id FROM intervencions WHERE sessio_id = ? AND resolucio = 'annex' ORDER BY ordre", [focus.sessio_id]);
  const bAnnexos = $("#b-annexos");
  bAnnexos.hidden = !annexos.length || focus.resolucio === "annex";
  if (annexos.length) {
    bAnnexos.textContent = t("annexos", annexos.length);
    bAnnexos.dataset.llegir = annexos[0].id;
  }
  $("#lector-titol").textContent = `${t("sessio")} ${focus.sessio_id} · ${dataLlarga(focus.data)}`;
  $("#lector-meta").textContent = focus.sessio;
  const pdf = $("#lector-pdf");
  pdf.hidden = !focus.url_pdf;
  if (focus.url_pdf) pdf.href = `${focus.url_pdf}#page=${focus.pagina}`;
  $("#b-abans").hidden = focus.ordre - lector.abans <= 0;
  $("#b-despres").hidden = focus.ordre + lector.despres >= maxim;
  $("#lector-cos").innerHTML = context
    .map((r) => {
      const actual = r.id === lector.id;
      const original = textSenseEntitats(r.text);
      // Un annex o un document pot fer desenes de pàgines: si no és el text obert, només se'n veu el començament.
      const resum = !actual && (r.resolucio === "annex" || (r.resolucio === "document" && r.text.length > 1500));
      const text = resum ? fragment(textPla(r.text), []) : taules(actual ? ressalta(original, analisi.termes) : esc(original));
      return `<article class="torn${actual ? " actual" : ""}" ${actual ? 'id="torn-actual"' : ""}>
        <header><strong>${nomOrador(r)}</strong> ${etiquetes(r)} <span class="torn-pag">${t("pagina")} ${r.pagina}</span></header>
        <div class="torn-text">${text.replace(/\n+/g, "</p><p>").replace(/^/, "<p>")}</p></div>
        ${actual ? "" : `<button type="button" class="boto-text petit" data-llegir="${r.id}">${t("llegir")}</button>`}
      </article>`;
    })
    .join("");
  lector.fila = focus;
  $("#b-desa-lector").textContent = desades.has(focus.id) ? t("desada") : t("desa");
  const dlg = $("#lector");
  if (!dlg.open) dlg.showModal();
  if (!mantenContext) $("#torn-actual")?.scrollIntoView({ block: "start" });
  escriuURL();
}

function tancaLector() {
  lector.id = null;
  escriuURL();
}

// ------------------------------------------------------------------ exportar

async function totesLesFiles() {
  const { from, where, bind } = clausules(estat, analisi.fts);
  return consulta(`SELECT ${COLUMNES}, i.text FROM ${from} ${where} ${ordenacio(estat, analisi.fts)}`, bind);
}

const nomFitxer = (ext) => `voices-republic_${(estat.q || "cerca").replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 40)}.${ext}`;

async function exportaCSV() {
  const files = await totesLesFiles();
  const cols = ["id", "data", "sessio", "ordre", "pagina", "nom_sencer", "orador", "party_data", "carrec",
    "resolucio", "dubtosa", "es_govern", "paraules", "url_pdf", "text"];
  const cel = (v) => {
    const s = v == null ? "" : String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [cols.join(","), ...files.map((r) => cols.map((c) => cel(c === "url_pdf" && r.url_pdf ? `${r.url_pdf}#page=${r.pagina}` : r[c])).join(","))].join("\r\n");
  descarrega(nomFitxer("csv"), "﻿" + csv, "text/csv;charset=utf-8");
}

function descriuFiltres() {
  return Object.entries(estat)
    .filter(([k, v]) => k !== "q" && v !== FILTRES_PER_DEFECTE[k])
    .map(([k, v]) => `${k}=${v}`)
    .join(", ") || "—";
}

async function exportaMD() {
  const files = await totesLesFiles();
  const linies = [
    `# ${t("md_titol")}`,
    "",
    `- ${t("md_cerca")}: ${estat.q ? "`" + estat.q + "`" : "—"}`,
    `- ${t("md_filtres")}: ${descriuFiltres()}`,
    `- ${t("md_data")}: ${new Date().toISOString().slice(0, 10)} · ${location.href}`,
    `- Voices of the Republic v${manifest.dataset.versio} (CC BY 4.0)`,
    "",
  ];
  for (const r of files) {
    const qui = r.nom_sencer ?? (r.resolucio === "document" ? t("document") : r.orador) ?? t("sense_orador");
    const pdf = r.url_pdf ? ` · [PDF](${r.url_pdf}#page=${r.pagina})` : "";
    linies.push(`## ${qui}${r.party_data ? ` (${r.party_data})` : ""} · ${r.data}`, "",
      `${t("sessio")} ${r.sessio_id}, ${t("pagina")} ${r.pagina}${pdf}${r.dubtosa ? ` · ${t("dubtosa")}` : ""}`, "",
      r.text, "");
  }
  descarrega(nomFitxer("md"), linies.join("\n"), "text/markdown;charset=utf-8");
}

// ------------------------------------------------------------------ inici

async function ompleDesplegables() {
  const persones = await consulta("SELECT id, nom_sencer, party FROM persones ORDER BY nom_sencer");
  const partits = await consulta(
    "SELECT party_data AS s, count(*) AS n FROM intervencions WHERE party_data IS NOT NULL GROUP BY 1 ORDER BY 2 DESC");
  const circs = await consulta(
    "SELECT DISTINCT circumscripcio AS c FROM persones WHERE circumscripcio IS NOT NULL ORDER BY 1");
  const f = $("#f-filtres");
  f.elements.persona.insertAdjacentHTML("beforeend",
    persones.map((p) => `<option value="${p.id}">${esc(p.nom_sencer)}${p.party ? ` (${esc(p.party)})` : ""}</option>`).join(""));
  f.elements.partit.insertAdjacentHTML("beforeend",
    partits.map((p) => `<option value="${esc(p.s)}">${esc(p.s)}</option>`).join(""));
  f.elements.circ.insertAdjacentHTML("beforeend",
    circs.map((c) => `<option value="${esc(c.c)}">${esc(c.c)}</option>`).join(""));
}

function posaTema(tema) {
  document.documentElement.dataset.tema = tema;
  localStorage.setItem("vr-tema", tema);
}

function canviaLlengua(l) {
  posaLlengua(l);
  localStorage.setItem("vr-llengua", l);
  document.title = `${t("titol")} · ${t("tornar_web")}`;
  $("#peu").innerHTML = t("peu").replace("{versio}", esc(manifest?.dataset.versio ?? ""));
  escriuURL();
}

function connecta() {
  $("#f-cerca").addEventListener("submit", (e) => {
    e.preventDefault();
    formulariAEstat();
    executa();
  });
  $("#f-filtres").addEventListener("change", () => {
    formulariAEstat();
    executa();
    if (vista === "comparar" && $("#c-resultat").innerHTML) comparar.executa();
  });
  $("#f-comparar").addEventListener("submit", (e) => {
    e.preventDefault();
    comparar.executa().then(escriuURL);
  });
  document.querySelectorAll("[role=tab]").forEach((b) => {
    b.addEventListener("click", () => canviaVista(b.dataset.vista));
    b.addEventListener("keydown", (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      const i = (VISTES.indexOf(vista) + d + VISTES.length) % VISTES.length;
      canviaVista(VISTES[i]);
      $(`#p-${VISTES[i]}`).focus();
    });
  });
  $("#b-desa-lector").addEventListener("click", () =>
    biblioteques.obreDesa(lector.fila.id, `${lector.fila.nom_sencer ?? lector.fila.orador ?? ""} · ${lector.fila.data}`));
  $("#ordre").addEventListener("change", () => {
    formulariAEstat();
    executa();
  });
  $("#b-netejar").addEventListener("click", () => {
    estat = { ...FILTRES_PER_DEFECTE, q: estat.q };
    estatAFormulari();
    executa();
  });
  $("#b-mes").addEventListener("click", () => {
    pagina++;
    executa({ reinicia: false });
  });
  document.querySelectorAll("input[name=mode]").forEach((el) => el.addEventListener("change", () => tendencia(generacio)));
  $("#per-partit").addEventListener("change", () => tendencia(generacio));
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-llegir]");
    if (b) obreLector(b.dataset.llegir);
    const d = e.target.closest("[data-desa]");
    if (d) biblioteques.obreDesa(d.dataset.desa, d.dataset.qui);
  });
  $("#b-tancar").addEventListener("click", () => $("#lector").close());
  $("#lector").addEventListener("close", tancaLector);
  $("#lector").addEventListener("click", (e) => {
    if (e.target === e.currentTarget) e.currentTarget.close(); // clic fora del contingut
  });
  $("#b-abans").addEventListener("click", () => {
    lector.abans += 5;
    obreLector(lector.id, { mantenContext: true });
  });
  $("#b-despres").addEventListener("click", () => {
    lector.despres += 5;
    obreLector(lector.id, { mantenContext: true });
  });
  $("#b-citar").addEventListener("click", () => {
    const r = lector.fila;
    copia(t({ annex: "cita_annex", document: "cita_document" }[r.resolucio] ?? "cita", { ...r, nom: r.nom_sencer }) + (r.url_pdf ? ` ${r.url_pdf}#page=${r.pagina}` : ""), t("cita_copiada"));
  });
  $("#b-csv").addEventListener("click", exportaCSV);
  $("#b-md").addEventListener("click", exportaMD);
  $("#b-enllac").addEventListener("click", () => copia(location.href, t("enllac_copiat")));
  $("#b-tema").addEventListener("click", () =>
    posaTema(document.documentElement.dataset.tema === "fosc" ? "clar" : "fosc"));
  $("#b-llengua").addEventListener("click", () => {
    canviaLlengua(t("llengua_codi"));
    executa({ reinicia: true });
    comparar?.reomple();
    if (vista === "comparar" && $("#c-resultat").innerHTML) comparar.executa();
    if (vista === "biblioteques") biblioteques.pinta();
    if (vista === "guia") pintaGuia($("#vista-guia"), consulta);
  });
}

function mesosEntre(a, b) {
  const out = [];
  let [y, m] = a.split("-").map(Number);
  const [fy, fm] = b.split("-").map(Number);
  while (y < fy || (y === fy && m <= fm)) {
    out.push(`${y}-${String(m).padStart(2, "0")}`);
    [y, m] = m === 12 ? [y + 1, 1] : [y, m + 1];
  }
  return out;
}

async function inici() {
  const { lang, llegir, vista: v, a, b } = llegeixURL();
  const llengua = lang ?? localStorage.getItem("vr-llengua") ?? (navigator.language?.startsWith("ca") ? "ca" : "ca");
  posaLlengua(llengua);
  connecta();
  estatAFormulari();

  try {
    manifest = await (await fetch(new URL("./dades/manifest.json", document.baseURI))).json();
    document.title = `${t("titol")} · ${t("tornar_web")}`;
    $("#peu").innerHTML = t("peu").replace("{versio}", esc(manifest.dataset.versio));
    configuraNormalitzacio(manifest.db.normalitzacio);
    mesos = mesosEntre(manifest.xifres.primera_sessio.slice(0, 7), manifest.xifres.darrera_sessio.slice(0, 7));
    base = creaBase((m) => {
      if (m.tipus === "progres") $("#carrega-barra").value = m.total ? m.rebut / m.total : 0;
      if (m.tipus === "fase") {
        $("#carrega-text").textContent = t(m.fase);
        $("#carrega-barra").removeAttribute("value");
      }
    });
    const url = new URL(`./dades/${manifest.db.fitxer}?v=${manifest.db.sha256_gz.slice(0, 12)}`, document.baseURI);
    await base.obre({ url: url.href, sha256: manifest.db.sha256_gz, bytesGz: manifest.db.bytes_gz });
    await ompleDesplegables();
    estatAFormulari();
    comparar = creaComparar({
      base,
      consulta,
      estatFiltres: () => estat,
      parelles: manifest.db.normalitzacio,
      onParaula: (w, g) => {
        const [tipus, valor] = g.split(":");
        estat = { ...estat, q: w, persona: "", partit: "", govern: "" };
        if (tipus === "persona") estat.persona = valor;
        if (tipus === "partit") estat.partit = valor;
        if (tipus === "govern") estat.govern = valor;
        estatAFormulari();
        canviaVista("cerca");
        executa();
      },
    });
    await comparar.carrega();
    comparar.posaGrups(a, b);
    biblioteques = creaBiblioteques({
      consulta,
      versio: () => manifest.dataset.versio,
      capcalera: (r) => `<div class="fitxa-cap"><span class="fitxa-qui">${nomOrador(r)}</span>${etiquetes(r)}</div>`,
      avisa,
      descarrega,
      onCanvi: marcaDesades,
    });
    await biblioteques.refresca();
  } catch (e) {
    console.error(e);
    $("#carrega-text").textContent = `${t("error_carrega")} ${e.message}`;
    $("#carrega-barra").hidden = true;
    return;
  }
  $("#estat-carrega").hidden = true;
  $("#zona").hidden = false;
  canviaVista(v ?? "cerca");
  await executa();
  if (vista === "comparar" && a && b) comparar.executa();
  if (llegir) obreLector(llegir);
}

inici();
