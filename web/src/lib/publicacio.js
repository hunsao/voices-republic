// On es publiquen les dades. Quan hi hagi el dipòsit a CORA, n'hi ha prou d'omplir `url` i `doi`.
export const CORA = {
  nom: "CORA. Repositori de Dades de Recerca",
  portal: "https://dataverse.csuc.cat/",
  url: null, // p. ex. "https://dataverse.csuc.cat/dataset.xhtml?persistentId=doi:10.34810/dataXXX"
  doi: null, // p. ex. "10.34810/dataXXX"
};

export const PAQUET_R = {
  nom: "parlcat2Rep",
  repo: "https://github.com/hunsao/parlcat2Rep",
  installa: `# install.packages("pak")
pak::pak("hunsao/parlcat2Rep")`,
};

/** URL del dataset: el DOI si n'hi ha, si no la fitxa de CORA, si no res. */
export const urlDataset = () => (CORA.doi ? `https://doi.org/${CORA.doi}` : CORA.url);
