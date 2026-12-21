const $ = id => document.getElementById(id);
const primaryDefaults = [
  {name:'Affitto', amount:600},
  {name:'Bollette', amount:100},
  {name:'Alimentari', amount:300},
  {name:'Finanziamento', amount:23.21}
];
function addPrimaryRow(name='', amount=''){
  const row = document.createElement('div');
  row.className = 'primaryRow';
  row.innerHTML = `<input class="primaryName" type="text" placeholder="Nome spesa" value="${name}">
    <input class="primaryInput" type="number" inputmode="decimal" placeholder="€" value="${amount}">
    <button type="button" class="removePrimary" aria-label="Rimuovi spesa">×</button>`;
  row.querySelectorAll('input').forEach(input=>input.addEventListener('input',render));
  row.querySelector('.removePrimary').addEventListener('click',()=>{ row.remove(); render(); });
  $('primaryList').appendChild(row);
}
primaryDefaults.forEach(item=>addPrimaryRow(item.name,item.amount));
$('addPrimary').addEventListener('click',()=>{ addPrimaryRow(); render(); });
const euro = n => new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'}).format(n || 0);
function value(id){ return parseFloat($(id).value) || 0; }
function render(){
  const salary = value('salary');
  const day = Math.min(28, Math.max(1, value('salaryDay') || 16));
  const primary = [...document.querySelectorAll('.primaryInput')].reduce((sum,input)=>sum+(parseFloat(input.value)||0),0);
  const remaining = Math.max(salary - primary, 0);
  let investPct = value('investPct');
  let emergencyPct = value('emergencyPct');
  if(investPct + emergencyPct > 95){
    emergencyPct = Math.max(0, 95 - investPct);
    $('emergencyPct').value = emergencyPct;
  }
  const funPct = Math.max(0, 100 - investPct - emergencyPct);
  const invest = remaining * investPct / 100;
  const emergency = remaining * emergencyPct / 100;
  const fun = remaining * funPct / 100;
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), day);
  const end = new Date(today.getFullYear(), today.getMonth()+1, day-1);
  $('period').textContent = `Periodo: dal ${start.toLocaleDateString('it-IT')} al ${end.toLocaleDateString('it-IT')} · stipendio il giorno ${day}`;
  $('primaryTotal').textContent = euro(primary);
  $('investAmount').textContent = `${euro(invest)} · ${investPct}%`;
  $('emergencyAmount').textContent = `${euro(emergency)} · ${emergencyPct}%`;
  $('funAmount').textContent = euro(fun);
  $('funPct').textContent = `${funPct}% del restante`;
  $('remaining').textContent = `Restante dopo i beni primari: ${euro(remaining)} · risparmio separato: ${euro(invest+emergency)} · tasso di risparmio: ${salary ? Math.round((invest+emergency)/salary*100) : 0}%`;
  $('funBig').textContent = euro(fun);
  $('funSplit').textContent = `Circa ${euro(fun/4)} a settimana · ${euro(fun/31)} al giorno, senza toccare investimento ed emergenza.`;
  $('moveInvest').textContent = euro(invest);
  $('moveEmergency').textContent = euro(emergency);
  $('moveFun').textContent = euro(fun);
  $('movePrimary').textContent = euro(primary);
  const goalTarget = primary * 3;
  const saved = value('goalSaved');
  const pct = goalTarget ? Math.min(100, saved/goalTarget*100) : 0;
  $('safeSpendHero').textContent = money(saved);
  $('fixedControlHero').textContent = money(primary) + ' · ' + Math.round(primary / salary * 100) + '% stipendio';
  $('remainingHero').textContent = money(primary * 12) + '/anno';
  $('savingRateHero').textContent = Math.round(savingRate) + '%';
  $('saveFirstMessage').textContent = 'Metti da parte subito investimento ed emergenza. Poi spendi tranquillo: ' + money(fun) + ' di svaghi. Ogni 10 €/mese tagliati dalle fisse sono 120 €/anno in più da mettere da parte.';
  $('goalBar').style.width = pct + '%';
  $('goalText').textContent = `${$('goalName').value}: ${euro(saved)} su ${euro(goalTarget)} (${Math.round(pct)}%). Con ${euro(emergency)} al mese arrivi in circa ${emergency ? Math.ceil(Math.max(goalTarget-saved,0)/emergency) : '—'} stipendi.`;
  localStorage.setItem('reverse-budgeting', JSON.stringify({salary,day,investPct,emergencyPct,saved,goal:$('goalName').value}));
}
document.querySelectorAll('input').forEach(input=>input.addEventListener('input',render));
render();

const themeToggle = $('themeToggle');
function setTheme(theme){
  document.body.classList.toggle('dark', theme === 'dark');
  themeToggle.textContent = theme === 'dark' ? '☀️ Chiaro' : '🌙 Scuro';
  localStorage.setItem('reverse-budgeting-theme', theme);
}
setTheme(localStorage.getItem('reverse-budgeting-theme') || 'light');
themeToggle.addEventListener('click',()=>setTheme(document.body.classList.contains('dark') ? 'light' : 'dark'));
