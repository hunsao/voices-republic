// Client del worker: promeses per a cada consulta.
export function creaBase(onProgres) {
  const worker = new Worker(new URL("./worker.js", import.meta.url), { type: "module" });
  const pendents = new Map();
  let seguent = 1;

  worker.onmessage = ({ data }) => {
    if (data.tipus === "progres" || data.tipus === "fase") return onProgres?.(data);
    const p = pendents.get(data.id);
    if (!p) return;
    pendents.delete(data.id);
    data.error ? p.rebutja(new Error(data.error)) : p.resol(data.resultat);
  };

  const envia = (missatge) =>
    new Promise((resol, rebutja) => {
      const id = seguent++;
      pendents.set(id, { resol, rebutja });
      worker.postMessage({ ...missatge, id });
    });

  return {
    obre: (opcions) => envia({ tipus: "obre", ...opcions }),
    consulta: (sql, bind = []) => envia({ tipus: "consulta", sql, bind }),
    compara: (opcions) => envia({ tipus: "compara", ...opcions }),
  };
}
