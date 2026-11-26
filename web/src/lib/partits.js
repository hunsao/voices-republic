// CÒPIA de explorador/src/partits.js: si canvies un color, canvia-ho als dos llocs.
// Colors fixos per partit: els mateixos a la web i a l'explorador.
// Es fan servir per a marques i barres, sempre acompanyats de la sigla (mai només color).
export const COLORS = {
  ERC: "#d9861c",
  PNRE: "#b5a033",
  LR: "#2b63a6",
  USC: "#c2385a",
  PSUC: "#8f1f3a",
  PRA: "#5f8f3e",
  PRDF: "#a95c9a",
  UDC: "#2a8c85",
  ACR: "#7a5bb0",
  UR: "#8c6a3f",
  UC: "#5a7fa8",
  IND: "#8a8780",
};
export const colorPartit = (sigla) => COLORS[sigla] ?? "#8a8780";
// Ordre aproximat esquerra → dreta per a les llegendes.
export const ORDRE = ["PSUC", "USC", "ERC", "PNRE", "PRA", "PRDF", "UR", "ACR", "UDC", "UC", "LR", "IND"];
