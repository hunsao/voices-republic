// Vista «Comparar»: paraules distintives entre dos grups (log-odds amb prior informatiu).
import { clausules } from "./consulta.js";
import { esc } from "./ressalta.js";
import { num, t } from "./i18n.js";
import { colorPartit } from "./partits.js";

const $ = (s) => document.querySelector(s);

export function creaComparar({ base, consulta, estatFiltres, parelles, onParaula }) {
  let persones = [];
  let partits = [];
  let generacio = 0;

  async function carrega() {
    persones = await consulta("SELECT id, nom_sencer, party FROM persones ORDER BY nom_sencer");
    partits = (await consulta(
      "SELECT party_data AS s FROM intervencions WHERE party_data IS NOT NULL GROUP BY 1 ORDER BY count(*) DESC")).map((r) => r.s);
  }

  function opcions(tipus) {
    if (tipus === "persona")
      return persones.map((p) => `<option value="${p.id}">${esc(p.nom_sencer)}${p.party ? ` (${esc(p.party)})` : ""}</option>`).join("");
    if (tipus === "govern")
      return `<option value="govern">${t("govern_grup")}</option><option value="oposicio">${t("oposicio_grup")}</option>`;
    return partits.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join("");
  }

  function ompleValors(costat, valor) {
    const f = $("#f-comparar");
    const sel = f.elements[`valor_${costat}`];
    sel.innerHTML = opcions(f.elements[`tipus_${costat}`].value);
    if (valor != null && [...sel.options].some((o) => o.value === valor)) sel.value = valor;
  }

  /** Estat a la URL: a=partit:LR, b=partit:ERC */
  function posaGrups(a, b) {
    const f = $("#f-comparar");
    for (const [costat, g, defecte] of [["a", a, "partit:ERC"], ["b", b, "partit:LR"]]) {
      const [tipus, valor] = (g || defecte).split(":");
      f.elements[`tipus_${costat}`].value = ["partit", "persona", "govern"].includes(tipus) ? tipus : "partit";
      ompleValors(costat, valor);
    }
  }
  const grup = (costat) => {
    const f = $("#f-comparar");
    return `${f.elements[`tipus_${costat}`].value}:${f.elements[`valor_${costat}`].value}`;
  };

  function nomGrup(g) {
    const [tipus, valor] = g.split(":");
    if (tipus === "persona") return persones.find((p) => String(p.id) === valor)?.nom_sencer ?? valor;
    if (tipus === "govern") return t(valor === "govern" ? "govern_grup" : "oposicio_grup");
    return valor;
  }

  function sqlGrup(g) {
    // Els filtres de la barra lateral, menys els que defineixen els grups.
    // La presidència de la sessió s'exclou sempre: és vocabulari de procediment, no del grup.
    const e = { ...estatFiltres(), q: "", persona: "", partit: "", govern: "", pres: "0", annex: "0" };
    const [tipus, valor] = g.split(":");
    if (tipus === "persona") e.persona = valor;
    if (tipus === "partit") e.partit = valor;
    if (tipus === "govern") e.govern = valor;
    const { from, where, bind } = clausules(e, null, false);
    return { sql: `SELECT i.text FROM ${from} ${where}`, bind };
  }

  function taula(files, costat, g) {
    const max = Math.max(...files.map((r) => Math.abs(r.z)), 1);
    const tA = 10000 / resultat.a.total, tB = 10000 / resultat.b.total;
    const color = g.startsWith("partit:") ? colorPartit(g.split(":")[1]) : costat === "a" ? "var(--accent)" : "var(--segell)";
    return `<table class="taula-comp">
      <caption>${esc(t("c_mes_a", nomGrup(g)))}</caption>
      <thead><tr><th scope="col">${t("c_paraula")}</th><th scope="col">${t("c_z")}</th>
        <th scope="col">A ${t("c_freq")}</th><th scope="col">B ${t("c_freq")}</th></tr></thead>
      <tbody>${files.map((r) => `<tr>
        <th scope="row"><button type="button" class="boto-text" data-paraula="${esc(r.w)}" data-grup="${esc(g)}">${esc(r.w)}</button></th>
        <td><span class="barra-z" style="--w:${(100 * Math.abs(r.z)) / max}%;--c:${color}"></span>${num(Math.round(Math.abs(r.z) * 10) / 10)}</td>
        <td>${num(Math.round(r.ya * tA * 10) / 10)}</td><td>${num(Math.round(r.yb * tB * 10) / 10)}</td>
      </tr>`).join("")}</tbody></table>`;
  }

  let resultat = null;
  async function executa() {
    const gen = ++generacio;
    const a = grup("a"), b = grup("b");
    if (a === b) {
      $("#c-estat").textContent = t("c_igual");
      $("#c-resultat").innerHTML = "";
      return;
    }
    $("#c-estat").textContent = t("c_calculant");
    $("#c-resultat").innerHTML = "";
    const fons = clausules({ parla: "1", pres: "0" }, null, false);
    const r = await base.compara({
      a: sqlGrup(a), b: sqlGrup(b), parelles,
      fonsSql: `SELECT i.text FROM ${fons.from} ${fons.where}`,
    });
    if (gen !== generacio) return;
    resultat = r;
    const resum = (x) => t("c_grup", num(x.n), num(x.total));
    $("#c-estat").innerHTML = t("c_grups", `${esc(nomGrup(a))}: ${resum(r.a)}`, `${esc(nomGrup(b))}: ${resum(r.b)}`);
    if (!r.perA) {
      $("#c-resultat").innerHTML = `<p class="buit">${t("c_buit")}</p>`;
      return;
    }
    $("#c-resultat").innerHTML = `<div class="comp-dues">${taula(r.perA, "a", a)}${taula(r.perB, "b", b)}</div>
      <p class="nota">${t("c_clic")}</p>`;
  }

  $("#f-comparar").addEventListener("change", (e) => {
    const m = e.target.name?.match(/^tipus_(a|b)$/);
    if (m) ompleValors(m[1]);
  });
  $("#c-resultat").addEventListener("click", (e) => {
    const b = e.target.closest("[data-paraula]");
    if (b) onParaula(b.dataset.paraula, b.dataset.grup);
  });

  return { carrega, executa, posaGrups, grups: () => [grup("a"), grup("b")], reomple: () => posaGrups(grup("a"), grup("b")) };
}
