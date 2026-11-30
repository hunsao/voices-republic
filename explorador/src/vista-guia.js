// "Guide" view: party acronyms, result labels, filters and governments.
import { esc } from "./ressalta.js";
import { dataLlarga, llenguaActual, num } from "./i18n.js";
import { colorPartit } from "./partits.js";

const T = {
  ca: {
    titol: "Guia",
    intro: "Què volen dir les sigles, les etiquetes dels resultats i els filtres. El detall complet és al codebook del dataset.",
    h_partits: "Partits",
    partits_nota: "El partit que es mostra és el de l'orador el dia de la intervenció (<code>party_data</code>). Hi ha dos canvis documentats: ERC → PNRE el 10-10-1933, amb retorn a ERC el maig de 1936, i USC → PSUC el 31-7-1936. Les capçaleres anònimes que nomenen una minoria porten el partit de la minoria.",
    c_sigla: "Sigla",
    c_nom: "Nom",
    c_n: "Intervencions",
    h_etiquetes: "Etiquetes dels resultats",
    etiquetes: [
      ["partit", "Partit de l'orador en aquella data."],
      ["carrec", "Càrrec amb què parla (conseller, president de la Generalitat…). Sense aquesta etiqueta, parla com a diputat."],
      ["presidencia", "L'orador presideix la sessió: dona la paraula, sotmet a votació, etc."],
      ["dubtosa", "Assignació amb un límit conegut que les fonts no permeten resoldre: lectures del secretari (no se sap quin dels quatre llegia), capçaleres de «la Majoria» (una coalició, assignada a ERC) i una capçalera sense resoldre."],
      ["sense", "No hi ha cap persona assignada: capçalera anònima («Un Sr. DIPUTAT»), lectura del secretari o cas no resolt. Es mostra la capçalera tal com surt al Diari."],
    ],
    ex_carrec: "conseller de cultura",
    ex_presidencia: "presidència",
    ex_dubtosa: "assignació dubtosa",
    ex_sense: "SECRETARI",
    h_filtres: "Filtres",
    filtres: [
      ["Partit (a la data)", "El partit de l'orador el dia de la intervenció, no el de la candidatura de 1932."],
      ["Govern / oposició", "Si el partit de l'orador formava part del govern aquell dia, segons la taula de governs (a sota). No en tenen ni les intervencions sense partit o d'independents, ni les sessions anteriors al primer govern de la taula (6–14 de desembre de 1932), ni la del 29-2-1936."],
      ["Parla com a", "«Diputat» quan la capçalera és un cognom; «Càrrec» quan és un càrrec de govern. La presidència de la sessió no compta com a càrrec."],
      ["Només el que es parla", "Exclou les lectures del secretari (el text és dels signants del document llegit) i les capçaleres sense orador."],
      ["Incloure la presidència", "Les intervencions de qui presideix la sessió. Són moltes i molt curtes: desactiveu-ho per estudiar qui parla."],
      ["Incloure les assignacions dubtoses", "Les intervencions amb l'etiqueta «assignació dubtosa»."],
    ],
    h_governs: "Governs",
    governs_nota: "Els partits de cada govern defineixen el filtre Govern / oposició. Cada govern porta el nom de qui l'encapçalava: des del juliol de 1936, el president Companys en va delegar la direcció en un conseller primer, Joan Casanovas i, des del setembre, Josep Tarradellas. Font: governs.csv del dataset.",
    c_govern: "Govern",
    c_dates: "Dates",
    c_president: "President de la Generalitat",
    c_partits: "Partits",
    sense_sessions: "Parlament suspès: no hi ha sessions.",
  },
  en: {
    titol: "Guide",
    intro: "What the acronyms, the result labels and the filters mean. Full detail is in the dataset's codebook.",
    h_partits: "Parties",
    partits_nota: "The party shown is the speaker's party on the day of the speech (<code>party_data</code>). There are two documented changes: ERC → PNRE on 10-10-1933, back to ERC in May 1936, and USC → PSUC on 31-7-1936. Anonymous headings that name a parliamentary group carry the group's party.",
    c_sigla: "Acronym",
    c_nom: "Name",
    c_n: "Speeches",
    h_etiquetes: "Result labels",
    etiquetes: [
      ["partit", "The speaker's party on that date."],
      ["carrec", "The office in which the person speaks (minister, President of the Generalitat…). Without this label, they speak as a member."],
      ["presidencia", "The speaker is chairing the session: giving the floor, calling votes, etc."],
      ["dubtosa", "Attribution with a known limitation the sources cannot resolve: readings by the secretary (it is not known which of the four was reading), headings for \"la Majoria\" (a coalition, assigned to ERC), and one unresolved heading."],
      ["sense", "No person is assigned: anonymous heading (\"Un Sr. DIPUTAT\"), reading by the secretary, or unresolved case. The heading is shown as printed in the Diari."],
    ],
    ex_carrec: "conseller de cultura",
    ex_presidencia: "chair",
    ex_dubtosa: "doubtful attribution",
    ex_sense: "SECRETARI",
    h_filtres: "Filters",
    filtres: [
      ["Party (on the date)", "The speaker's party on the day of the speech, not the 1932 ticket."],
      ["Government / opposition", "Whether the speaker's party was in government that day, according to the table of governments (below). Speeches without a party or by independents have no value, nor do sessions before the first government in the table (6–14 December 1932) or the session of 29-2-1936."],
      ["Speaking as", "\"Member\" when the heading is a surname; \"Office holder\" when it is a government office. Chairing the session does not count as an office."],
      ["Speech only", "Leaves out readings by the secretary (the text belongs to the signatories of the document read) and headings without a speaker."],
      ["Include chairing the session", "Speeches by whoever chairs the session. They are many and very short: switch this off to study who speaks."],
      ["Include doubtful attributions", "Speeches with the \"doubtful attribution\" label."],
    ],
    h_governs: "Governments",
    governs_nota: "The parties in each government define the Government / opposition filter. Each government is named after the person who led it: from July 1936, President Companys delegated its leadership to a first minister (conseller primer), Joan Casanovas and, from September, Josep Tarradellas. Source: the dataset's governs.csv.",
    c_govern: "Government",
    c_dates: "Dates",
    c_president: "President of the Generalitat",
    c_partits: "Parties",
    sense_sessions: "Parliament suspended: no sessions.",
  },
};

// "1937-06 Tarradellas V" -> "Govern Tarradellas": the dates column tells the governments apart.
function nomGovern(govern, llengua) {
  const b = govern.replace(/^\d{4}-\d{2}\s+/, "").replace(/\s+\(restitució\)$/, "").replace(/\s+[IVX]+$/, "");
  if (b === "provisional") return llengua === "en" ? "Provisional government" : "Govern provisional";
  if (b === "Suspensió") return llengua === "en" ? "Suspension" : "Suspensió";
  return llengua === "en" ? `${b} government` : `Govern ${b}`;
}

const etiqueta = (s) => `<span class="partit" style="--c:${colorPartit(s)}">${esc(s)}</span>`;

export async function pintaGuia(contenidor, consulta) {
  const t = T[llenguaActual()] ?? T.ca;
  const partits = await consulta(
    `SELECT p.sigla, p.nom, count(i.id) AS n FROM partits p JOIN intervencions i ON i.party_data = p.sigla
     GROUP BY p.sigla ORDER BY n DESC`);
  const governs = await consulta("SELECT govern, data_inici, data_fi, president, partits FROM governs ORDER BY data_inici");
  const exemple = {
    partit: etiqueta("ERC"),
    carrec: `<span class="etiq">${t.ex_carrec}</span>`,
    presidencia: `<span class="etiq">${t.ex_presidencia}</span>`,
    dubtosa: `<span class="etiq etiq-avis">${t.ex_dubtosa}</span>`,
    sense: `<span class="sense">${t.ex_sense}</span>`,
  };
  contenidor.innerHTML = `
    <h2>${t.titol}</h2>
    <p class="nota-llarga">${t.intro}</p>

    <h3>${t.h_partits}</h3>
    <table class="taula-guia">
      <thead><tr><th scope="col">${t.c_sigla}</th><th scope="col">${t.c_nom}</th><th scope="col" class="num">${t.c_n}</th></tr></thead>
      <tbody>${partits.map((p) => `<tr><td>${etiqueta(p.sigla)}</td><td>${esc(p.nom)}</td><td class="num">${num(p.n)}</td></tr>`).join("")}</tbody>
    </table>
    <p class="nota-llarga">${t.partits_nota}</p>

    <h3>${t.h_etiquetes}</h3>
    <dl class="llista-guia">${t.etiquetes.map(([k, d]) => `<dt>${exemple[k]}</dt><dd>${d}</dd>`).join("")}</dl>

    <h3>${t.h_filtres}</h3>
    <dl class="llista-guia">${t.filtres.map(([k, d]) => `<dt><strong>${k}</strong></dt><dd>${d}</dd>`).join("")}</dl>

    <h3>${t.h_governs}</h3>
    <table class="taula-guia">
      <thead><tr><th scope="col">${t.c_govern}</th><th scope="col">${t.c_dates}</th><th scope="col">${t.c_president}</th><th scope="col">${t.c_partits}</th></tr></thead>
      <tbody>${governs.map((g) => `<tr>
        <td>${esc(nomGovern(g.govern, llenguaActual()))}</td>
        <td>${dataLlarga(g.data_inici)} – ${dataLlarga(g.data_fi)}</td>
        <td>${esc(g.president ?? "")}</td>
        <td>${g.partits ? g.partits.split("|").map(etiqueta).join(" ") : `<em>${t.sense_sessions}</em>`}</td>
      </tr>`).join("")}</tbody>
    </table>
    <p class="nota-llarga">${t.governs_nota}</p>`;
}
