// Budget Stipendio — reverse budgeting, senza CSS per lezione HTML/JS
const GIORNI = 31;
let giornoScelto = 0;
let spese = JSON.parse(localStorage.getItem("budget-spese") || "[]");
let fette = [];

function n(id) { return Number(document.getElementById(id).value) || 0; }
function euro(v) { return v.toLocaleString("it-IT", { style: "currency", currency: "EUR" }); }
function dataInizio() {
  const v = document.getElementById("dataInizio").value;
  return v ? new Date(v + "T12:00:00") : new Date();
}
function dataGiorno(i) {
  const d = dataInizio(); d.setDate(d.getDate() + i); return d;
}
function fmtData(d) { return d.toLocaleDateString("it-IT", { day: "2-digit", month: "2-digit", year: "numeric" }); }

function calcola() {
  const stipendio = n("stipendio");
  const necessita = n("alimenti") + n("affitto") + n("assicurazioni") + n("bollette") + n("altreNecessita");
  const svaghi = stipendio - necessita - n("pac") - n("emergenza");
  const speseTot = spese.reduce((s, x) => s + x.importo, 0);
  const rimanente = stipendio - necessita - n("pac") - n("emergenza") - speseTot;

  document.getElementById("periodo").textContent =
    "Periodo: " + fmtData(dataGiorno(0)) + " → " + fmtData(dataGiorno(30)) +
    " (prossimo stipendio giorno " + n("giornoStipendio") + ")";
  document.getElementById("dashStipendio").textContent = euro(stipendio);
  document.getElementById("dashNecessita").textContent = euro(necessita);
  document.getElementById("dashSvaghi").textContent = euro(svaghi);
  document.getElementById("dashRimanente").textContent = euro(rimanente);
  document.getElementById("avviso").textContent = svaghi < 0 ? "Attenzione: necessità e accantonamenti superano lo stipendio." : "";

  fette = [
    ["Alimenti", n("alimenti"), "#2e8b57"], ["Affitto", n("affitto"), "#14663f"],
    ["Assicurazioni", n("assicurazioni"), "#7fcfa3"], ["Bollette", n("bollette"), "#bfe3cf"],
    ["Altre necessità", n("altreNecessita"), "#4a6b58"], ["Svaghi", Math.max(svaghi, 0), "#f2c94c"],
    ["Risparmi", n("pac"), "#2f80ed"], ["Conto emergenza", n("emergenza"), "#9b51e0"],
  ].filter(f => f[1] > 0);
  disegnaTorta(-1);
  document.getElementById("legenda").innerHTML =
    fette.map(f => "<li>" + f[0] + ": " + euro(f[1]) + "</li>").join("");
  disegnaTabella();
  localStorage.setItem("budget-spese", JSON.stringify(spese));
}

function disegnaTorta(evidenzia) {
  const c = document.getElementById("torta"), ctx = c.getContext("2d");
  const totale = fette.reduce((s, f) => s + f[1], 0) || 1;
  ctx.clearRect(0, 0, 420, 420);
  let angolo = -Math.PI / 2;
  fette.forEach((f, i) => {
    const arco = (f[1] / totale) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(210, 210);
    ctx.arc(210, 210, i === evidenzia ? 200 : 185, angolo, angolo + arco);
    ctx.closePath(); ctx.fillStyle = f[2]; ctx.fill();
    f[3] = angolo; f[4] = angolo + arco; angolo += arco;
  });
  ctx.fillStyle = "#111"; ctx.font = "bold 20px sans-serif"; ctx.textAlign = "center";
  ctx.fillText(evididenzia >= 0 ? fette[evidenzia][0] : "Totale", 210, 205);
  ctx.fillText(evididenzia >= 0 ? euro(fette[evidenzia][1]) : euro(totale), 210, 235);
  document.getElementById("tortaTesto").textContent = evidenzia >= 0
    ? fette[evidenzia][0] + ": " + euro(fette[evidenzia][1])
    : "Totale stipendio: " + euro(totale);
}

document.getElementById("torta").addEventListener("mousemove", (e) => {
  const r = e.target.getBoundingClientRect();
  const x = e.clientX - r.left - 210, y = e.clientY - r.top - 210;
  if (Math.hypot(x, y) > 200) { disegnaTorta(-1); return; }
  let a = Math.atan2(y, x); if (a < -Math.PI / 2) a += Math.PI * 2;
  const i = fette.findIndex(f => a >= f[3] && a < f[4]);
  disegnaTorta(i);
});
document.getElementById("torta").addEventListener("mouseleave", () => disegnaTorta(-1));

function disegnaTabella() {
  const tb = document.getElementById("tabella");
  tb.innerHTML = "";
  for (let i = 0; i < GIORNI; i++) {
    const delGiorno = spese.filter(s => s.giorno === i);
    const tot = delGiorno.reduce((s, x) => s + x.importo, 0);
    const tr = document.createElement("tr");
    tr.innerHTML = "<td>" + (i + 1) + "</td><td>" + fmtData(dataGiorno(i)) + "</td><td>" +
      delGiorno.map(s => s.categoria + " " + euro(s.importo)).join(", ") + "</td><td>" + euro(tot) + "</td>";
    tr.style.cursor = "pointer";
    if (i === giornoScelto) tr.style.background = "#e8f5ee";
    tr.addEventListener("click", () => {
      giornoScelto = i;
      document.getElementById("giornoScelto").textContent =
        "Giorno scelto: " + (i + 1) + " — " + fmtData(dataGiorno(i));
      disegnaTabella();
    });
    tb.appendChild(tr);
  }
}

document.getElementById("aggiungi").addEventListener("click", () => {
  const importo = n("importo");
  if (importo <= 0) return;
  spese.push({ giorno: giornoScelto, categoria: document.getElementById("categoria").value, importo });
  document.getElementById("importo").value = "";
  calcola();
});

for (const id of ["giornoStipendio","dataInizio","stipendio","alimenti","affitto","assicurazioni","bollette","altreNecessita","pac","emergenza"]) {
  document.getElementById(id).addEventListener("input", calcola);
}
if (!document.getElementById("dataInizio").value) {
  document.getElementById("dataInizio").value = new Date().toISOString().slice(0, 10);
}
calcola();
