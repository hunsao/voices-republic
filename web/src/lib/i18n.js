// Textos curts de la web. Els textos llargs (mètode, dades) són a cada pàgina.
export const LLENGUES = ["ca", "en"];

const T = {
  ca: {
    lloc: "Veus de la República",
    lloc_sub: "El Parlament de Catalunya, 1932–1938",
    nav_inici: "Inici",
    nav_parlament: "El Parlament",
    nav_debats: "Els debats",
    nav_metode: "Mètode",
    menu: "Menú",
    nav_dades: "Dades",
    nav_cita: "Cita",
    nav_veus: "Veus (IA)",
    nav_explorador: "Explorador",
    salta: "Ves al contingut",
    tema: "Canviar el tema clar/fosc",
    altra_llengua: "English",
    esborrany: "Esborrany: la llicència i la cita són propostes i encara no són definitives.",
    peu_equip: "Equip",
    peu_projecte: "Projecte",
    peu_lloc: "Dades i lloc",
    peu_projecte_text: "VEARLYDEM — <em>Voting in Early Democracies: The Case of the Spanish Second Republic</em>. Universitat Pompeu Fabra. Finançat per l'Agencia Estatal de Investigación (PID2023-152743NB-I00).",
    peu_llicencia: "Dades i documentació: CC BY 4.0. Codi del lloc: MIT.",
    peu_errades: "Hi heu trobat una errada? Obriu una incidència a GitHub.",
    peu_privacitat: "Aquest lloc no fa servir galetes ni analítica.",
  },
  en: {
    lloc: "Voices of the Republic",
    lloc_sub: "The Parliament of Catalonia, 1932–1938",
    nav_inici: "Home",
    nav_parlament: "The Parliament",
    nav_debats: "The debates",
    nav_metode: "Method",
    menu: "Menu",
    nav_dades: "Data",
    nav_cita: "Cite",
    nav_veus: "Voices (AI)",
    nav_explorador: "Explorer",
    salta: "Skip to content",
    tema: "Toggle light/dark theme",
    altra_llengua: "Català",
    esborrany: "Draft: the licence and the citation are proposals and are not final yet.",
    peu_equip: "Team",
    peu_projecte: "Project",
    peu_lloc: "Data and site",
    peu_projecte_text: "VEARLYDEM — <em>Voting in Early Democracies: The Case of the Spanish Second Republic</em>. Universitat Pompeu Fabra. Funded by the Agencia Estatal de Investigación (PID2023-152743NB-I00).",
    peu_llicencia: "Data and documentation: CC BY 4.0. Site code: MIT.",
    peu_errades: "Found an error? Open an issue on GitHub.",
    peu_privacitat: "This site uses no cookies and no analytics.",
  },
};

export const t = (llengua, clau) => T[llengua]?.[clau] ?? T.ca[clau] ?? clau;

const BASE = import.meta.env.BASE_URL.endsWith("/") ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
/** Ruta interna: ruta(llengua, "dades") → /base/ca/dades/ */
export const ruta = (llengua, pagina = "") => `${BASE}${llengua}/${pagina ? `${pagina}/` : ""}`;
/** Fitxer servit des de l'arrel del lloc (descàrregues, explorador). */
export const arrel = (cami) => `${BASE}${cami}`;
export const explorador = (llengua, params = {}) => {
  const p = new URLSearchParams(params);
  if (llengua !== "ca") p.set("lang", llengua);
  const qs = p.toString();
  return `${BASE}explorador/${qs ? `?${qs}` : ""}`;
};

export const REPO = "https://github.com/hunsao/voices-republic";
