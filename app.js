const $=id=>document.getElementById(id);
const eur=new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR',maximumFractionDigits:0});
const eur2=new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'});
const defaultState={salary:2000,payday:16,primary:[{name:'Affitto',amount:550},{name:'Bollette',amount:120},{name:'Alimentari',amount:250},{name:'Finanziamento',amount:103}],pctInvest:30,pctEmergency:20,accountInvest:'PAC',accountEmergency:'Fondo emergenza',accountFun:'Conto svaghi',goalName:'Emergenza',goalTarget:3070,goalSaved:438,transfers:[false,false,false],checkin:''};
let state={...defaultState,...JSON.parse(localStorage.getItem('reverse-budgeting-state')||'{}')};
function save(){localStorage.setItem('reverse-budgeting-state',JSON.stringify(state))}
function periodText(){
  const now=new Date();let start=new Date(now.getFullYear(),now.getMonth(),state.payday);
  if(now.getDate()<state.payday)start=new Date(now.getFullYear(),now.getMonth()-1,state.payday);
  const end=new Date(start.getFullYear(),start.getMonth()+1,start.getDate()-1);
  const days=Math.round((end-start)/86400000)+1;
  const fmt=d=>d.toLocaleDateString('it-IT',{day:'numeric',month:'short'});
  return {text:`Periodo: ${fmt(start)} – ${fmt(end)} · ${days} giorni`,days};
}
function renderPrimary(){
  $('primaryList').innerHTML='';
  state.primary.forEach((item,index)=>{
    const row=document.createElement('div');row.className='primaryRow';
    row.innerHTML=`<input aria-label="Nome spesa fissa" value="${item.name}"><input aria-label="Importo spesa fissa" type="number" value="${item.amount}"><button class="removePrimary" type="button" aria-label="Rimuovi">×</button>`;
    const [name,amount,remove]=row.children;
    name.oninput=()=>{state.primary[index].name=name.value;update(false)};
    amount.oninput=()=>{state.primary[index].amount=Number(amount.value)||0;update(false)};
    remove.onclick=()=>{state.primary.splice(index,1);renderPrimary();update()};
    $('primaryList').appendChild(row);
  });
  const suggestions=['Mutuo','Telefono','Assicurazione auto','Abbonamenti','Trasporti'].filter(name=>!state.primary.some(p=>p.name.toLowerCase()===name.toLowerCase()));
  $('primaryChips').innerHTML='';
  suggestions.forEach(name=>{const b=document.createElement('button');b.type='button';b.textContent='+ '+name;b.onclick=()=>{state.primary.push({name,amount:0});renderPrimary();update()};$('primaryChips').appendChild(b)});
}
function update(render=true){
  state.salary=Number($('salary').value)||0;state.payday=Math.min(28,Math.max(1,Number($('payday').value)||16));
  state.pctInvest=Number($('pctInvest').value);state.pctEmergency=Number($('pctEmergency').value);
  if(state.pctInvest+state.pctEmergency>100){state.pctEmergency=100-state.pctInvest;$('pctEmergency').value=state.pctEmergency}
  state.accountInvest=$('accountInvest').value;state.accountEmergency=$('accountEmergency').value;state.accountFun=$('accountFun').value;
  state.goalName=$('goalName').value;state.goalTarget=Number($('goalTarget').value)||0;state.goalSaved=Number($('goalSaved').value)||0;state.checkin=$('checkin').value;
  const primary=state.primary.reduce((sum,item)=>sum+(Number(item.amount)||0),0);
  const remaining=Math.max(0,state.salary-primary);
  const invest=remaining*state.pctInvest/100, emergency=remaining*state.pctEmergency/100, fun=remaining-invest-emergency, saved=invest+emergency;
  const pctFun=remaining?Math.round(fun/remaining*100):0;
  const period=periodText();
  $('periodText').textContent=period.text;
  $('heroSave').textContent=eur.format(saved);
  $('heroDetail').textContent=`Investimento ${eur.format(invest)} · Conto emergenza ${eur.format(emergency)} · ${state.salary?Math.round(saved/state.salary*100):0}% dello stipendio`;
  $('heroFun').textContent=eur.format(fun);
  $('heroWeekly').textContent=`≈ ${eur.format(fun/period.days*7)} a settimana, senza sensi di colpa.`;
  $('amountInvest').textContent=`${eur.format(invest)} · ${state.pctInvest}%`;
  $('amountEmergency').textContent=`${eur.format(emergency)} · ${state.pctEmergency}%`;
  $('amountFun').textContent=`${eur.format(fun)} · ${pctFun}%`;
  $('amountPrimary').textContent=eur.format(primary);
  const heaviest=[...state.primary].sort((a,b)=>b.amount-a.amount)[0];
  $('primaryAnalysis').textContent=primary?`Pesano il ${Math.round(primary/state.salary*100)}% dello stipendio · ${eur.format(primary*12)} all'anno · la più pesante: ${heaviest.name} (${eur.format(heaviest.amount*12)}/anno). Ogni 10 €/mese tagliati sono 120 €/anno in più da mettere da parte.`:'Nessuna spesa fissa inserita.';
  $('remainingText').textContent=`Restante dopo i beni primari: ${eur2.format(remaining)} · risparmio separato: ${eur2.format(saved)} · tasso di risparmio: ${state.salary?Math.round(saved/state.salary*100):0}%`;
  const transfers=[[`Sposta ${eur.format(invest)} su ${state.accountInvest}`],[`Sposta ${eur.format(emergency)} su ${state.accountEmergency}`],[`Lascia ${eur.format(fun)} su ${state.accountFun}`]];
  $('transferList').innerHTML='';
  transfers.forEach(([label],index)=>{
    const row=document.createElement('label');row.className='check';
    row.innerHTML=`<input type="checkbox" ${state.transfers[index]?'checked':''}><span>${label}</span>`;
    row.querySelector('input').onchange=e=>{state.transfers[index]=e.target.checked;update(false)};
    $('transferList').appendChild(row);
  });
  $('transferProgress').textContent=`${state.transfers.filter(Boolean).length}/3 fatti`;
  const goalPct=state.goalTarget?Math.min(100,state.goalSaved/state.goalTarget*100):0;
  $('goalBar').style.width=goalPct+'%';
  const months=emergency>0?Math.ceil(Math.max(0,state.goalTarget-state.goalSaved)/emergency):0;
  $('goalText').textContent=`${state.goalName}: ${eur.format(state.goalSaved)} su ${eur.format(state.goalTarget)} (${Math.round(goalPct)}%)${months?` · circa ${months} mesi al ritmo attuale`:''}.`;
  $('projectionText').textContent=`Proiezione 12 mesi: risparmio separato ${eur.format(saved*12)} se mantieni lo stesso ritmo.`;
  if(render)renderPrimary();
  save();
}
function init(){
  $('salary').value=state.salary;$('payday').value=state.payday;$('pctInvest').value=state.pctInvest;$('pctEmergency').value=state.pctEmergency;
  $('accountInvest').value=state.accountInvest;$('accountEmergency').value=state.accountEmergency;$('accountFun').value=state.accountFun;
  $('goalName').value=state.goalName;$('goalTarget').value=state.goalTarget;$('goalSaved').value=state.goalSaved;$('checkin').value=state.checkin||'';
  document.querySelectorAll('input').forEach(input=>input.addEventListener('input',()=>update(false)));
  $('addPrimary').onclick=()=>{state.primary.push({name:'Nuova spesa',amount:0});renderPrimary();update()};
  $('goTransfers').onclick=()=>$('transfers').scrollIntoView({behavior:'smooth'});
  const setTheme=theme=>{document.body.classList.toggle('dark',theme==='dark');$('themeToggle').textContent=theme==='dark'?'☀ Chiaro':'☾ Scuro';localStorage.setItem('tema',theme)};
  setTheme(localStorage.getItem('tema')||'light');
  $('themeToggle').onclick=()=>setTheme(document.body.classList.contains('dark')?'light':'dark');
  renderPrimary();update(false);
}
init();
