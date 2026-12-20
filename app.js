// Budget Stipendio — versione eseguita dal browser (stessa logica di app.ts)
const GIORNI_PERIODO = 31;

function leggiNumero(id) {
  return Number(document.getElementById(id).value) || 0;
}

function euro(valore) {
  return valore.toLocaleString("it-IT", {
    style: "currency",
    currency: "EUR",
  });
}

function calcola() {
  const stipendio = leggiNumero("stipendio");
  const obbligatorie = leggiNumero("obbligatorie");
  const pac = leggiNumero("pac");
  const emergenza = leggiNumero("emergenza");

  const restante = stipendio - obbligatorie - pac - emergenza;
  const alGiorno = restante / GIORNI_PERIODO;
  const tasso = stipendio > 0 ? ((pac + emergenza) / stipendio) * 100 : 0;

  document.getElementById("restante").textContent = euro(restante);
  document.getElementById("alGiorno").textContent = euro(alGiorno);
  document.getElementById("tasso").textContent = tasso.toFixed(1) + "%";
  document.getElementById("avviso").textContent =
    restante < 0 ? "Attenzione: stai sforando lo stipendio." : "";
}

for (const id of ["stipendio", "obbligatorie", "pac", "emergenza"]) {
  document.getElementById(id).addEventListener("input", calcola);
}

calcola();
