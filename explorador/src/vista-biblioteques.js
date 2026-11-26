// Vista «Biblioteques» i diàleg «Desa».
import * as B from "./biblioteques.js";
import { esc, textPla } from "./ressalta.js";
import { dataLlarga, num, t } from "./i18n.js";

const $ = (s) => document.querySelector(s);
const COLS = `i.id, i.data, i.ordre, i.pagina, i.sessio_id, s.sessio, s.url_pdf, p.nom_sencer, i.orador,
  i.carrec, i.party_data, i.resolucio, i.dubtosa, i.paraules, i.text`;

export function creaBiblioteques({ consulta, versio, capcalera, avisa, descarrega, onCanvi }) {
  let actual = localStorage.getItem("vr-biblioteca") ?? null;
  let llista = [];
  let desant = null; // {id, bibId}

  async function files(ids) {
    if (!ids.length) return new Map();
    const r = await consulta(
      `SELECT ${COLS} FROM intervencions i JOIN sessions s ON s.id = i.sessio_id
       LEFT JOIN persones p ON p.id = i.persona_id WHERE i.id IN (${ids.map(() => "?").join(",")})`, ids);
    return new Map(r.map((x) => [x.id, x]));
  }

  const bib = () => llista.find((b) => b.id === actual);

  async function refresca() {
    llista = await B.totes();
    if (!bib()) actual = llista[0]?.id ?? null;
    const n = new Set(llista.flatMap((b) => b.items.map((i) => i.id))).size;
    $("#n-desades").textContent = n ? `(${num(n)})` : "";
    onCanvi?.(new Set(llista.flatMap((b) => b.items.map((i) => i.id))));
  }

  async function pinta() {
    await refresca();
    const sel = $("#b-tria");
    sel.innerHTML = llista.map((b) => `<option value="${esc(b.id)}">${esc(b.nom)} (${b.items.length})</option>`).join("");
    if (actual) sel.value = actual;
    const b = bib();
    for (const id of ["#b-reanomena", "#b-esborra", "#b-exp-csv", "#b-exp-md", "#b-exp-json", "#b-exp-ris"]) $(id).disabled = !b;
    const filtreEl = $("#b-filtre-etiq");
    const previ = filtreEl.value;
    const etiqs = b ? B.etiquetesDe(b) : [];
    filtreEl.innerHTML = `<option value="">${t("b_totes")}</option>` + etiqs.map((e) => `<option>${esc(e)}</option>`).join("");
    filtreEl.value = etiqs.includes(previ) ? previ : "";
    if (!b) {
      $("#b-llista").innerHTML = "";
      $("#b-buit").textContent = t("b_sense");
      $("#b-buit").hidden = false;
      return;
    }
    const items = b.items.filter((it) => !filtreEl.value || it.etiquetes.includes(filtreEl.value));
    const dades = await files(items.map((it) => it.id));
    $("#b-buit").textContent = t("b_buit");
    $("#b-buit").hidden = items.length > 0;
    $("#b-llista").innerHTML = items
      .map((it) => {
        const r = dades.get(it.id);
        if (!r) return "";
        const pla = textPla(r.text);
        const text = pla.length > 420 ? `${esc(pla.slice(0, pla.lastIndexOf(" ", 420)))} …` : esc(pla);
        return `<li class="fitxa">
          ${capcalera(r)}
          <p class="fitxa-text">${text}</p>
          ${it.nota ? `<p class="nota-usuari">${esc(it.nota)}</p>` : ""}
          ${it.etiquetes.length ? `<p class="etiquetes-usuari">${it.etiquetes.map((e) => `<span class="etiq">#${esc(e)}</span>`).join(" ")}</p>` : ""}
          <div class="fitxa-peu">
            <span>${dataLlarga(r.data)}</span>
            <span>${t("sessio")} ${r.sessio_id} · ${t("pagina")} ${r.pagina}</span>
            <button type="button" class="boto-text" data-editar="${it.id}">${t("b_edita")}</button>
            <button type="button" class="boto-text perill" data-treure="${it.id}">${t("b_treu")}</button>
            <button type="button" class="boto-text" data-llegir="${it.id}">${t("llegir")}</button>
          </div>
        </li>`;
      })
      .join("");
  }

  // ---- diàleg Desa
  async function obreDesa(id, qui) {
    await refresca();
    const f = $("#f-desa");
    const sel = f.elements.biblioteca;
    sel.innerHTML = llista.map((b) => `<option value="${esc(b.id)}">${esc(b.nom)}</option>`).join("") +
      `<option value="__nova">${t("d_nova_opcio")}</option>`;
    // Per defecte, la biblioteca on ja és, o l'actual.
    const on = llista.find((b) => b.items.some((it) => it.id === Number(id)));
    sel.value = on?.id ?? actual ?? (llista[0]?.id || "__nova");
    desant = { id: Number(id) };
    $("#desa-qui").textContent = qui ?? "";
    ompleDesa();
    $("#desa").showModal();
  }
  function ompleDesa() {
    const f = $("#f-desa");
    const bibId = f.elements.biblioteca.value;
    const nova = bibId === "__nova";
    $("#desa-nova-l").hidden = !nova;
    if (nova && !f.elements.nova.value) f.elements.nova.value = llista.length ? "" : t("b_nom_defecte");
    const it = llista.find((b) => b.id === bibId)?.items.find((x) => x.id === desant.id);
    f.elements.nota.value = it?.nota ?? "";
    f.elements.etiquetes.value = it?.etiquetes.join(", ") ?? "";
    $("#d-treu").hidden = !it;
  }
  async function confirmaDesa() {
    const f = $("#f-desa");
    let bibId = f.elements.biblioteca.value;
    if (bibId === "__nova") bibId = (await B.crea(f.elements.nova.value || t("b_nom_defecte"))).id;
    await B.posaItem(bibId, {
      id: desant.id,
      nota: f.elements.nota.value,
      etiquetes: f.elements.etiquetes.value.split(","),
    });
    actual = bibId;
    localStorage.setItem("vr-biblioteca", actual);
    f.elements.nova.value = "";
    avisa(t("d_desat"));
    await pinta();
  }

  // ---- exportar
  async function itemsAmbDades() {
    const b = bib();
    const d = await files(b.items.map((it) => it.id));
    return { b, files: b.items.map((it) => ({ it, r: d.get(it.id) })).filter((x) => x.r) };
  }
  const nomFitxer = (b, ext) => `biblioteca_${b.nom.replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 40)}.${ext}`;
  const pdf = (r) => (r.url_pdf ? `${r.url_pdf}#page=${r.pagina}` : "");
  const qui = (r) => r.nom_sencer ?? r.orador ?? "";

  async function exportaCSV() {
    const { b, files: fs } = await itemsAmbDades();
    const cel = (v) => {
      const s = v == null ? "" : String(v);
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const cols = ["id", "data", "sessio", "pagina", "orador", "party_data", "nota", "etiquetes", "url_pdf", "text"];
    const linies = fs.map(({ it, r }) =>
      [r.id, r.data, r.sessio, r.pagina, qui(r), r.party_data, it.nota, it.etiquetes.join("; "), pdf(r), r.text].map(cel).join(","));
    descarrega(nomFitxer(b, "csv"), "﻿" + [cols.join(","), ...linies].join("\r\n"), "text/csv;charset=utf-8");
  }
  async function exportaMD() {
    const { b, files: fs } = await itemsAmbDades();
    const out = [`# ${b.nom}`, "", `Voices of the Republic v${versio()} (CC BY 4.0) · ${new Date().toISOString().slice(0, 10)}`, ""];
    for (const { it, r } of fs) {
      out.push(`## ${qui(r)}${r.party_data ? ` (${r.party_data})` : ""} · ${r.data}`, "",
        `${t("sessio")} ${r.sessio_id}, ${t("pagina")} ${r.pagina}${pdf(r) ? ` · [PDF](${pdf(r)})` : ""}`, "");
      if (it.nota) out.push(`> ${it.nota.replace(/\n/g, "\n> ")}`, "");
      if (it.etiquetes.length) out.push(it.etiquetes.map((e) => `#${e}`).join(" "), "");
      out.push(r.text, "");
    }
    descarrega(nomFitxer(b, "md"), out.join("\n"), "text/markdown;charset=utf-8");
  }
  function exportaJSON() {
    const b = bib();
    descarrega(nomFitxer(b, "json"), JSON.stringify(B.aJSON(b, versio()), null, 2), "application/json");
  }
  async function exportaRIS() {
    // Una referència per intervenció, com a part del Diari de Sessions.
    const { b, files: fs } = await itemsAmbDades();
    const out = [];
    for (const { it, r } of fs) {
      out.push("TY  - HEAR", `AU  - ${qui(r)}`, `TI  - ${qui(r)}${r.party_data ? ` (${r.party_data})` : ""}, ${r.data}`,
        `T2  - Diari de Sessions del Parlament de Catalunya, sessió ${r.sessio_id}`, `PY  - ${r.data.slice(0, 4)}`,
        `DA  - ${r.data.replace(/-/g, "/")}`, `SP  - ${r.pagina}`, `PB  - Parlament de Catalunya`);
      if (pdf(r)) out.push(`UR  - ${pdf(r)}`);
      if (it.nota) out.push(`N1  - ${it.nota.replace(/\n/g, " ")}`);
      for (const e of it.etiquetes) out.push(`KW  - ${e}`);
      out.push("ER  - ", "");
    }
    descarrega(nomFitxer(b, "ris"), out.join("\r\n"), "application/x-research-info-systems");
  }
  async function importa(fitxer) {
    try {
      const obj = JSON.parse(await fitxer.text());
      const [{ maxim }] = await consulta("SELECT max(id) AS maxim FROM intervencions");
      const b = await B.importa(obj, (id) => id >= 1 && id <= maxim);
      actual = b.id;
      localStorage.setItem("vr-biblioteca", actual);
      avisa(t("b_importada", b.nom, b.items.length));
      await pinta();
    } catch (e) {
      console.error(e);
      avisa(t("b_error_import"));
    }
  }

  // ---- esdeveniments
  $("#b-tria").addEventListener("change", (e) => {
    actual = e.target.value;
    localStorage.setItem("vr-biblioteca", actual);
    pinta();
  });
  $("#b-filtre-etiq").addEventListener("change", pinta);
  $("#b-nova").addEventListener("click", async () => {
    const nom = prompt(t("b_nom_prompt"), llista.length ? "" : t("b_nom_defecte"));
    if (!nom) return;
    actual = (await B.crea(nom)).id;
    localStorage.setItem("vr-biblioteca", actual);
    pinta();
  });
  $("#b-reanomena").addEventListener("click", async () => {
    const b = bib();
    const nom = b && prompt(t("b_nom_prompt"), b.nom);
    if (nom) await B.reanomena(b.id, nom), pinta();
  });
  $("#b-esborra").addEventListener("click", async () => {
    const b = bib();
    if (b && confirm(t("b_confirma_esborra", b.nom))) {
      await B.esborra(b.id);
      actual = null;
      pinta();
    }
  });
  $("#b-llista").addEventListener("click", async (e) => {
    const tr = e.target.closest("[data-treure]");
    if (tr) {
      await B.treuItem(actual, tr.dataset.treure);
      return pinta();
    }
    const ed = e.target.closest("[data-editar]");
    if (ed) {
      const prevActual = actual;
      await obreDesa(ed.dataset.editar);
      $("#f-desa").elements.biblioteca.value = prevActual;
      ompleDesa();
    }
  });
  $("#b-exp-csv").addEventListener("click", exportaCSV);
  $("#b-exp-md").addEventListener("click", exportaMD);
  $("#b-exp-json").addEventListener("click", exportaJSON);
  $("#b-exp-ris").addEventListener("click", exportaRIS);
  $("#b-importa").addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    if (f) importa(f);
    e.target.value = "";
  });
  $("#f-desa").elements.biblioteca.addEventListener("change", ompleDesa);
  $("#f-desa").addEventListener("submit", (e) => {
    if (e.submitter?.value === "desa") confirmaDesa();
  });
  $("#d-cancel").addEventListener("click", () => $("#desa").close());
  $("#d-treu").addEventListener("click", async () => {
    await B.treuItem($("#f-desa").elements.biblioteca.value, desant.id);
    $("#desa").close();
    pinta();
  });

  return { pinta, refresca, obreDesa };
}
