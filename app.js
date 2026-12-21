const $=id=>document.getElementById(id);
const eur=new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR',maximumFractionDigits:0});
const eur2=new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'});
const defaultState={salary:2000,payday:16,primary:[{name:'Affitto',amount:550},{name:'Bollette',amount:120},{name:'Alimentari',amount:250},{name:'Finanziamento',amount:103}],pctInvest:30,pctEmergency:20,pctFun:50,accountInvest:'Conto risparmio',accountEmergency:'Fondo emergenza',accountFun:'Conto svaghi',goalName:'Emergenza',goalTarget:3070,goalSaved:438,transfers:[false,false,false],checkin:''};
let state={...defaultState,...JSON.parse(localStorage.getItem('reverse-budgeting-state')||'{}')};
function save(){localStorage.setItem('reverse-budgeting-state',JSON.stringify(state))}
function showView(view){
  document.querySelectorAll('.view').forEach(el=>el.classList.add('hidden'));
  $('view-'+view).classList.remove('hidden');
  document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
}
function periodInfo(){
  const now=new Date();let start=new Date(now.getFullYear(),now.getMonth(),state.payday);
  if(now.getDate()<state.payday)start=new Date(now.getFullYear(),now.getMonth()-1,state.payday);
  const end=new Date(start.getFullYear(),start.getMonth()+1,start.getDate()-1);
  const next=new Date(start.getFullYear(),start.getMonth()+1,start.getDate());
  const days=Math.round((end-start)/86400000)+1;
  const daysToNext=Math.ceil((next-now)/86400000);
  const fmt=d=>d.toLocaleDateString('it-IT',{day:'numeric',month:'short'});
  return {text:`Periodo ${fmt(start)} – ${fmt(end)} (${days} giorni) · prossimo stipendio tra ${daysToNext} giorni`,days,daysToNext};
}
function normalize(changed){
  let total=state.pctInvest+state.pctEmergency+state.pctFun;
  if(total!==100){
    const diff=100-total;
    if(changed==='invest')state.pctFun=Math.max(0,Math.min(100,state.pctFun+diff));
    else if(changed==='emergency')state.pctFun=Math.max(0,Math.min(100,state.pctFun+diff));
    else state.pctInvest=Math.max(0,Math.min(100,state.pctInvest+diff));
    total=state.pctInvest+state.pctEmergency+state.pctFun;
    if(total!==100)state.pctEmergency=Math.max(0,100-state.pctInvest-state.pctFun);
  }
}
function renderPrimary(){
  $('primaryList').innerHTML='';
  state.primary.forEach((item,index)=>{
    const row=document.createElement('div');row.className='primaryRow';
    row.innerHTML=`<input aria-label="Nome spesa fissa" value="${item.name}"><input aria-label="Importo spesa fissa" type="number" value="${item.amount}"><button class="removePrimary" type="button">×</button>`;
    const [name,amount,remove]=row.children;
    name.oninput=()=>{state.primary[index].name=name.value;update(false)};
    amount.oninput=()=>{state.primary[index].amount=Number(amount.value)||0;update(false)};
    remove.onclick=()=>{state.primary.splice(index,1);renderPrimary();update(false)};
    $('primaryList').appendChild(row);
  });
  const suggestions=['Mutuo','Telefono','Assicurazione auto','Abbonamenti','Trasporti'].filter(name=>!state.primary.some(p=>p.name.toLowerCase()===name.toLowerCase()));
  $('primaryChips').innerHTML='';
  suggestions.forEach(name=>{const b=document.createElement('button');b.type='button';b.textContent='+ '+name;b.onclick=()=>{state.primary.push({name,amount:0});renderPrimary();update(false)};$('primaryChips').appendChild(b)});
}
function update(render=true){
  state.salary=Number($('salary').value)||0;state.payday=Math.min(28,Math.max(1,Number($('payday').value)||16));
  state.pctInvest=Number($('pctInvest').value);state.pctEmergency=Number($('pctEmergency').value);state.pctFun=Number($('pctFun').value);
  state.accountInvest=$('accountInvest').value;state.accountEmergency=$('accountEmergency').value;state.accountFun=$('accountFun').value;
  state.goalName=$('goalName').value;state.goalTarget=Number($('goalTarget').value)||0;state.goalSaved=Number($('goalSaved').value)||0;state.checkin=$('checkin').value;
  const primary=state.primary.reduce((s,i)=>s+(Number(i.amount)||0),0);
  const remaining=Math.max(0,state.salary-primary);
  const invest=remaining*state.pctInvest/100,emergency=remaining*state.pctEmergency/100,fun=remaining*state.pctFun/100,saved=invest+emergency;
  const period=periodInfo();
  $('periodText').textContent=period.text;
  $('heroSave').textContent=eur.format(saved);
  $('heroDetail').textContent=`Investimento ${eur.format(invest)} · Emergenza ${eur.format(emergency)} · ${state.salary?Math.round(saved/state.salary*100):0}%`;
  $('heroFun').textContent=eur.format(fun);$('heroWeekly').textContent=`≈${eur.format(fun/period.days*7)}/settimana`;
  $('dashPrimary').textContent=eur.format(primary);$('dashPrimarySub').textContent=`${state.salary?Math.round(primary/state.salary*100):0}% dello stipendio`;
  $('dashFun').textContent=eur.format(fun);$('dashFunSub').textContent=`≈${eur.format(fun/period.days*7)}/settimana`;
  $('dashInvest').textContent=eur.format(invest);$('dashInvestSub').textContent=`${state.pctInvest}% del restante`;
  $('dashEmergency').textContent=eur.format(emergency);$('dashEmergencySub').textContent=`${eur.format(state.goalSaved)} / ${eur.format(state.goalTarget)}`;
  $('dashRate').textContent=(state.salary?Math.round(saved/state.salary*100):0)+'%';
  $('dashSalary').textContent=eur.format(state.salary);$('dashSalarySub').textContent=`giorno ${state.payday} · tra ${period.daysToNext} giorni`;
  $('pctInvest').style.setProperty('--fill',state.pctInvest+'%');$('pctEmergency').style.setProperty('--fill',state.pctEmergency+'%');$('pctFun').style.setProperty('--fill',state.pctFun+'%');
  $('amountInvest').textContent=eur.format(invest);$('pctInvestLabel').textContent=state.pctInvest+'%';
  $('amountEmergency').textContent=eur.format(emergency);$('pctEmergencyLabel').textContent=state.pctEmergency+'%';
  $('amountFun').textContent=eur.format(fun);$('pctFunLabel').textContent=state.pctFun+'%';
  $('amountPrimary').textContent=eur.format(primary);
  const heaviest=[...state.primary].sort((a,b)=>b.amount-a.amount)[0];
  $('primaryAnalysis').textContent=primary?`${Math.round(primary/state.salary*100)}% dello stipendio · ${eur.format(primary*12)}/anno · ${heaviest.name} ${eur.format(heaviest.amount*12)}/anno · −10 €/mese = +120 €/anno`:'';
  $('remainingText').textContent=`Restante ${eur2.format(remaining)} · Risparmio ${eur2.format(saved)}`;
  const parts=[['Investimento',invest,'#0b8a5f'],['Conto emergenza',emergency,'#0a7ea4'],['Svaghi',fun,'#7fb800'],['Beni primari',primary,'#93a48f']];
  const donut=$('donut'),center=$('donutCenter');
  const setCenter=(name,amount,sub)=>{center.innerHTML=`<small>${name}</small><strong>${eur.format(amount)}</strong><span>${sub}</span>`};
  const resetCenter=()=>setCenter('Stipendio',state.salary,`accredito il ${state.payday}`);
  donut.innerHTML='';donut.classList.remove('hasHover');
  const circumference=2*Math.PI*78;let offset=0;
  parts.forEach(([name,amount,color])=>{
    const frac=state.salary?amount/state.salary:0;
    const len=Math.max(0,frac*circumference-7);
    const circle=document.createElementNS('http://www.w3.org/2000/svg','circle');
    circle.setAttribute('cx','100');circle.setAttribute('cy','100');circle.setAttribute('r','78');
    circle.setAttribute('stroke',color);
    circle.setAttribute('stroke-dasharray',`${len} ${circumference-len}`);
    circle.setAttribute('stroke-dashoffset',String(-offset));
    const activate=()=>{donut.classList.add('hasHover');donut.querySelectorAll('circle').forEach(c=>c.classList.remove('active'));circle.classList.add('active');setCenter(name,amount,`${Math.round(frac*100)}% dello stipendio`)};
    circle.addEventListener('mouseenter',activate);
    circle.addEventListener('click',activate);
    circle.addEventListener('touchstart',activate,{passive:true});
    donut.appendChild(circle);
    offset+=frac*circumference;
  });
  $('donutWrap').onmouseleave=()=>{donut.classList.remove('hasHover');donut.querySelectorAll('circle').forEach(c=>c.classList.remove('active'));resetCenter()};
  resetCenter();
  const transfers=[`Sposta ${eur.format(invest)} su ${state.accountInvest}`,`Sposta ${eur.format(emergency)} su ${state.accountEmergency}`,`Lascia ${eur.format(fun)} su ${state.accountFun}`];
  $('transferList').innerHTML='';
  transfers.forEach((label,index)=>{
    const row=document.createElement('label');row.className='check';
    row.innerHTML=`<input type="checkbox" ${state.transfers[index]?'checked':''}><span>${label}</span>`;
    row.querySelector('input').onchange=e=>{state.transfers[index]=e.target.checked;update(false)};
    $('transferList').appendChild(row);
  });
  $('transferProgress').textContent=`${state.transfers.filter(Boolean).length}/3 fatti`;
  const goalPct=state.goalTarget?Math.min(100,state.goalSaved/state.goalTarget*100):0;
  $('goalBar').style.width=goalPct+'%';
  const months=emergency>0?Math.ceil(Math.max(0,state.goalTarget-state.goalSaved)/emergency):0;
  $('goalText').textContent=`${state.goalName}: ${eur.format(state.goalSaved)} / ${eur.format(state.goalTarget)} · ${Math.round(goalPct)}%${months?` · ${months} mesi`:''}`;
  $('projectionText').textContent=`12 mesi: ${eur.format(saved*12)}`;
  if(render)renderPrimary();
  save();
}
function setPct(key,value){
  if(key==='invest')state.pctInvest=value;
  if(key==='emergency')state.pctEmergency=value;
  if(key==='fun')state.pctFun=value;
  normalize(key);
  $('pctInvest').value=state.pctInvest;$('pctEmergency').value=state.pctEmergency;$('pctFun').value=state.pctFun;
  update(false);
}
function init(){
  $('salary').value=state.salary;$('payday').value=state.payday;
  $('pctInvest').value=state.pctInvest;$('pctEmergency').value=state.pctEmergency;$('pctFun').value=state.pctFun;
  $('accountInvest').value=state.accountInvest;$('accountEmergency').value=state.accountEmergency;$('accountFun').value=state.accountFun;
  $('goalName').value=state.goalName;$('goalTarget').value=state.goalTarget;$('goalSaved').value=state.goalSaved;$('checkin').value=state.checkin||'';
  document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>showView(b.dataset.view));
  document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>showView(b.dataset.go));
  document.querySelectorAll('input').forEach(input=>input.addEventListener('input',()=>update(false)));
  $('pctInvest').addEventListener('input',e=>setPct('invest',Number(e.target.value)));
  $('pctEmergency').addEventListener('input',e=>setPct('emergency',Number(e.target.value)));
  $('pctFun').addEventListener('input',e=>setPct('fun',Number(e.target.value)));
  document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{const [key,delta]=b.dataset.step.split(':');const current=key==='invest'?state.pctInvest:key==='emergency'?state.pctEmergency:state.pctFun;setPct(key,Math.max(0,Math.min(100,current+Number(delta))))});
  $('addPrimary').onclick=()=>{state.primary.push({name:'Nuova spesa',amount:0});renderPrimary();update(false)};
  const setTheme=theme=>{document.body.classList.toggle('dark',theme==='dark');$('themeToggle').textContent=theme==='dark'?'☀ Chiaro':'☾ Scuro';localStorage.setItem('tema',theme)};
  setTheme(localStorage.getItem('tema')||'light');
  $('themeToggle').onclick=()=>setTheme(document.body.classList.contains('dark')?'light':'dark');
  renderPrimary();update(false);
}
init();
