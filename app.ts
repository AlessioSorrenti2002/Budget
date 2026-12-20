// Budget Stipendio — versione TypeScript (da leggere e modificare)
// Il browser esegue app.js, che contiene la stessa logica.
// TypeScript aggiunge i tipi: ": number" dice che il valore è un numero.

const GIORNI_PERIODO: number = 31;

function leggiNumero(id: string): number {
  const campo = document.getElementById(id) as HTMLInputElement;
  return Number(campo.value) || 0;
}

function euro(valore: number): string {
  return valore.toLocaleString("it-IT", {
    style: "currency",
    currency: "EUR",
  });
}

function calcola(): void {
  const stipendio: number = leggiNumero("stipendio");
  const obbligatorie: number = leggiNumero("obbligatorie");
  const pac: number = leggiNumero("pac");
  const emergenza: number = leggiNumero("emergenza");

  const restante: number = stipendio - obbligatorie - pac - emergenza;
  const alGiorno: number = restante / GIORNI_PERIODO;
  const tasso: number = stipendio > 0 ? ((pac + emergenza) / stipendio) * 100 : 0;

  document.getElementById("restante")!.textContent = euro(restante);
  document.getElementById("alGiorno")!.textContent = euro(alGiorno);
  document.getElementById("tasso")!.textContent = tasso.toFixed(1) + "%";
  document.getElementById("avviso")!.textContent =
    restante < 0 ? "Attenzione: stai sforando lo stipendio." : "";
}

for (const id of ["stipendio", "obbligatorie", "pac", "emergenza"]) {
  document.getElementById(id)!.addEventListener("input", calcola);
}

calcola();
