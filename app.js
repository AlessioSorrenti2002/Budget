const $=s=>document.querySelector(s);
const eur=n=>new Intl.NumberFormat('it-IT',{maximumFractionDigits:0}).format(Math.round(n||0))+' €';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const todayISO=()=>new Date().toISOString().slice(0,10);
const def={onboarded:false,profile:'single',salary:2000,payDate:todayISO(),expenses:[{name:'Affitto',amount:550},{name:'Bollette',amount:120},{name:'Alimentari',amount:250},{name:'Finanziamento',amount:103}],pctSave:24,pctEmergency:36,pctFun:40,accountSave:'PAC',accountEmergency:'Fondo emergenza',accountFun:'Conto svaghi',goals:[],mainGoalId:null,lang:'it',theme:localStorage.getItem('tema')||'light',bonificoDone:false,streak:0,unexpected:0,reduced:null,skipped:false,history:[]};
let S={...def,...JSON.parse(localStorage.getItem('easybudget-state')||'{}')};
let view='dashboard',step=0,openGoal=null,donutHover=null;
const T={
it:{dashboard:'Dashboard',salary:'Stipendio',goals:'Obiettivi',settings:'Impostazioni',dark:'☾ Scuro',light:'☀ Chiaro',setAside:'Metti da parte',beforeSpend:'Prima di spendere',canSpend:'Puoi spendere',ofFun:'di cui svaghi',transferDone:'Bonifico fatto',life:'Nella vita succede',unexpected:'Imprevisto',primary:'Beni primari',fun:'Svaghi',saving:'Risparmio',emergency:'Conto emergenza',four:'Le quattro sezioni',who:'Chi sei',language:'Lingua',main:'Principale',completed:'Completato',missing:'mancano',perWeek:'a settimana'},
de:{dashboard:'Dashboard',salary:'Gehalt',goals:'Ziele',settings:'Einstellungen',dark:'☾ Dunkel',light:'☀ Hell',setAside:'Leg beiseite',beforeSpend:'Vor dem Ausgeben',canSpend:'Du kannst ausgeben',ofFun:'davon Freizeit',transferDone:'Überweisung erledigt',life:'Das Leben passiert',unexpected:'Unerwartet',primary:'Grundausgaben',fun:'Freizeit',saving:'Sparen',emergency:'Notfallkonto',four:'Die vier Bereiche',who:'Wer bist du',language:'Sprache',main:'Hauptziel',completed:'Erreicht',missing:'fehlen',perWeek:'pro Woche'},
en:{dashboard:'Dashboard',salary:'Salary',goals:'Goals',settings:'Settings',dark:'☾ Dark',light:'☀ Light',setAside:'Set aside',beforeSpend:'Before spending',canSpend:'You can spend',ofFun:'of which fun',transferDone:'Transfer done',life:'Life happens',unexpected:'Unexpected',primary:'Essentials',fun:'Fun',saving:'Savings',emergency:'Emergency account',four:'The four sections',who:'Who are you',language:'Language',main:'Main',completed:'Completed',missing:'missing',perWeek:'per week'}};
const t=()=>T[S.lang]||T.it;
function save(){localStorage.setItem('easybudget-state',JSON.stringify(S));localStorage.setItem('tema',S.theme)}
function primaryTotal(){return S.expenses.reduce((a,e)=>a+(+e.amount||0),0)}
function calc(){
 const pri=primaryTotal(),rest=Math.max(0,S.salary-pri);
 let saveAmt=Math.round(rest*S.pctSave/100),emg=Math.round(rest*S.pctEmergency/100),fun=Math.max(0,rest-saveAmt-emg);
 let setAside=saveAmt+emg;
 if(S.reduced!=null){setAside=Math.min(setAside,S.reduced);const ratio=(saveAmt+emg)?setAside/(saveAmt+emg):0;saveAmt=Math.round(saveAmt*ratio);emg=setAside-saveAmt;fun=Math.max(0,rest-setAside)}
 if(S.skipped){setAside=0;saveAmt=0;emg=0;fun=rest}
 if(S.unexpected>0){let u=S.unexpected;const fromSave=Math.min(setAside,u);setAside-=fromSave;u-=fromSave;fun=Math.max(0,fun-u);const r=(saveAmt+emg)?setAside/(saveAmt+emg):0;saveAmt=Math.round(saveAmt*r);emg=setAside-saveAmt}
 const canSpend=pri+fun;
 return{pri,rest,saveAmt,emg,fun,setAside,canSpend,weekly:fun*12/52,rate:S.salary?setAside/S.salary*100:0};
}
function mainGoal(){return S.goals.find(g=>g.id===S.mainGoalId)||S.goals[0]}
function goalPct(g){return g.target>0?Math.min(100,Math.round(g.saved/g.target*100)):0}
function overlay(){return `<div class="completedOverlay" aria-hidden="true"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="38" fill="none" stroke="#2f7d12" stroke-width="9" stroke-linecap="round" stroke-dasharray="205 34" transform="rotate(-38 50 50)"/><path d="M33 51 L46 64 L70 36" fill="none" stroke="#2f7d12" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`}
function header(){return `<header><div class="brand">EasyBudget<small>il budget facile</small></div><button id="themeToggle" type="button">${S.theme==='dark'?t().light:t().dark}</button></header>`}
function nav(){const items=[['dashboard',t().dashboard],['salary',t().salary],['goals',t().goals],['settings',t().settings]];return `<nav class="tabs">${items.map(([v,l])=>`<button data-view="${v}" class="${view===v?'active':''}">${l}</button>`).join('')}</nav>`}
function numInput(id,val,label){return `<label>${label}<input id="${id}" type="text" inputmode="numeric" pattern="[0-9.]*" value="${val??''}"></label>`}
function bindNum(id,fn){const el=document.getElementById(id);if(!el)return;el.addEventListener('input',()=>{el.value=el.value.replace(/[^0-9.]/g,'');fn(parseFloat(el.value.replace(/\./g,''))||0)})}
function render(){document.body.classList.toggle('dark',S.theme==='dark');document.documentElement.lang=S.lang;$('#app').innerHTML=S.onboarded?header()+nav()+views[view]()+`<p class="marker">EasyBudget · versione VS Code 22 dicembre</p>`:header()+onboarding();bind()}
const views={dashboard,salary: salaryView,goals:goalsView,settings:settingsView};
function dashboard(){const c=calc(),g=mainGoal();
 return `<h1 class="viewTitle fade">${t().dashboard}</h1>
 <div class="heroGrid fade"><section class="card"><p class="eyebrow">${t().setAside}</p><div class="big">${eur(c.setAside)}</div><p class="note">${t().beforeSpend} · <b>${t().saving} ${eur(c.saveAmt)}</b> · <b>${t().emergency} ${eur(c.emg)}</b></p></section>
 <section class="card"><p class="eyebrow">${t().canSpend}</p><div class="big">${eur(c.canSpend)}</div><p class="note">${t().ofFun} <b>${eur(c.fun)}</b> · ≈<b>${eur(c.weekly)}</b> ${t().perWeek}</p></section></div>
 <button class="primaryBtn fade" id="bonifico" ${S.bonificoDone?'disabled':''}>${t().transferDone}${S.bonificoDone?' ✓':''} · ${eur(c.setAside)}${S.streak?` · ${S.streak} ${S.streak===1?'mese':'mesi'} di fila`:''}</button>
 ${g?`<section class="card fade">${goalPct(g)>=100?overlay():''}<p class="eyebrow">${esc(g.name)}</p><div class="big" style="font-size:44px">${goalPct(g)}%</div><div class="bar"><div style="width:${goalPct(g)}%"></div></div><p class="note"><b>${eur(g.saved)}</b> / ${eur(g.target)} · ${t().missing} <b>${eur(Math.max(0,g.target-g.saved))}</b>${c.setAside>0&&g.target>g.saved?` · circa <b>${Math.ceil((g.target-g.saved)/c.setAside)}</b> stipendi`:''}</p><button class="ghostBtn" data-go="goals">${t().goals} →</button></section>`:''}
 <div class="grid4 fade">
 <button class="card dashCard" data-go="salary"><span>${t().primary}</span><strong>${eur(c.pri)}</strong><small>${S.salary?Math.round(c.pri/S.salary*100):0}%</small></button>
 <button class="card dashCard" data-go="salary"><span>${t().fun}</span><strong>${eur(c.fun)}</strong><small>≈${eur(c.weekly)} ${t().perWeek}</small></button>
 <button class="card dashCard" data-go="salary"><span>${t().saving}</span><strong>${eur(c.saveAmt)}</strong><small>${S.pctSave}%</small></button>
 <button class="card dashCard" data-go="salary"><span>${t().emergency}</span><strong>${eur(c.emg)}</strong><small>${S.pctEmergency}%</small></button></div>
 <section class="card fade"><h2 class="sec">${t().life}</h2><p class="note">Spesa imprevista? Il piano si adatta, senza registrare le spese</p>
 ${S.unexpected?`<p class="note">${t().unexpected}: <b>${eur(S.unexpected)}</b> <button class="ghostBtn" id="undoUnexpected" style="width:auto;padding:8px 16px">Annulla</button></p>`:''}
 <div id="unexpectedBox"></div><button class="ghostBtn" id="unexpectedBtn">${t().unexpected}</button>
 <button class="ghostBtn" id="reducedBtn">Questo mese meno</button><button class="ghostBtn" id="skipBtn">${S.skipped?'Riprendi questo mese':'Salta questo mese'}</button></section>
 <section class="card fade"><h2 class="sec">Fine mese</h2><p class="note">${S.streak?`<b>${S.streak}</b> ${S.streak===1?'mese':'mesi'} di fila`:'Premi Bonifico fatto il giorno di paga'}</p>${S.history.map(h=>`<p class="note">${esc(h.label)} · <b>${eur(h.amount)}</b> ✓</p>`).join('')}</section>`}
function donut(c){const parts=[['save',t().saving,c.saveAmt,'var(--inv)'],['emg',t().emergency,c.emg,'var(--emg)'],['fun',t().fun,c.fun,'var(--fun)'],['pri',t().primary,c.pri,'var(--pri)']];const total=Math.max(1,S.salary);let acc=0;const R=80,C=2*Math.PI*R;
 const segs=parts.map(([k,l,v,col])=>{const frac=v/total;const dash=Math.max(0,frac*C-4);const s=`<circle data-donut="${k}" cx="100" cy="100" r="${R}" fill="none" stroke="${col}" stroke-width="26" stroke-linecap="round" stroke-dasharray="${dash} ${C-dash}" stroke-dashoffset="${-acc*C}" transform="rotate(-90 100 100)" opacity="${donutHover&&donutHover!==k?0.35:1}" style="cursor:pointer;transition:opacity .25s"/>`;acc+=frac;return s}).join('');
 const cur=parts.find(p=>p[0]===donutHover);
 const center=cur?`<span>${cur[1]}</span><strong>${eur(cur[2])}</strong><span>${Math.round(cur[2]/total*100)}%</span>`:`<span>${t().salary}</span><strong>${eur(S.salary)}</strong><span>${S.payDate?new Date(S.payDate+'T00:00').toLocaleDateString('it-IT'):''}</span>`;
 return `<div class="donutWrap"><svg viewBox="0 0 200 200" width="210" height="210">${segs}</svg><div class="donutCenter">${center}</div></div>`}
function sectionCard(cls,dotColor,title,amount,pct,sliderId,accountId,accountVal){return `<article class="section ${cls} fade"><h3><span class="dot" style="background:${dotColor}"></span>${title}</h3><div class="amount">${eur(amount)}</div><span class="pct">${pct}%</span><div class="sliderRow"><button data-step="${sliderId}:-1">−</button><input id="slider-${sliderId}" type="range" min="0" max="100" step="1" value="${pct}"><button data-step="${sliderId}:1">+</button></div><div class="dest"><label>Conto di destinazione<input id="${accountId}" value="${esc(accountVal)}"></label></div></article>`}
function salaryView(){const c=calc();const next=new Date(S.payDate+'T00:00');next.setMonth(next.getMonth()+1);
 return `<h1 class="viewTitle fade">${t().salary}</h1>
 <section class="card fade"><h2 class="sec"><span class="numBadge">1</span>Lo stipendio</h2><div class="salaryLayout"><div>${numInput('salaryInput',S.salary,'Quanto ricevi (€)')}<label>Quando l’hai ricevuto<input id="payDateInput" type="date" value="${S.payDate}"></label><p class="note">Ciclo fino al <b>${next.toLocaleDateString('it-IT')}</b></p></div>${donut(c)}</div></section>
 <h2 class="sec fade" style="margin-top:22px"><span class="numBadge">2</span>${t().four}</h2>
 <div class="sections">
 ${sectionCard('inv','var(--inv)',t().saving,c.saveAmt,S.pctSave,'save','accountSave',S.accountSave)}
 ${sectionCard('emg','var(--emg)',t().emergency,c.emg,S.pctEmergency,'emergency','accountEmergency',S.accountEmergency)}
 ${sectionCard('fun','var(--fun)',t().fun,c.fun,S.pctFun,'fun','accountFun',S.accountFun)}
 <article class="section pri wide fade"><h3><span class="dot" style="background:var(--pri)"></span>${t().primary}</h3><div class="amount">${eur(c.pri)}</div><p class="note"><b>${S.salary?Math.round(c.pri/S.salary*100):0}%</b> dello stipendio · <b>${eur(c.pri*12)}</b> all’anno</p><div id="expenseList">${S.expenses.map((e,i)=>expenseRow(e,i)).join('')}</div><button class="ghostBtn" id="addExpense">+ Aggiungi una spesa</button></article>
 </div><p class="note fade">Restano <b>${eur(c.rest)}</b> dopo i beni primari</p>`}
function expenseRow(e,i){return `<div class="expenseRow"><input data-exp-name="${i}" value="${esc(e.name)}" aria-label="Nome spesa"><input data-exp-amount="${i}" type="text" inputmode="numeric" pattern="[0-9.]*" value="${e.amount||''}" placeholder="0 €" aria-label="Importo"><button class="del" data-exp-del="${i}" aria-label="Rimuovi">✕</button></div>`}
function goalsView(){const sorted=[...S.goals].sort((a,b)=>(a.date||'9999')<(b.date||'9999')?-1:1);const tot=S.goals.reduce((a,g)=>a+g.target,0),saved=S.goals.reduce((a,g)=>a+g.saved,0);
 return `<h1 class="viewTitle fade">${t().goals}</h1><section class="card fade"><div class="big" style="font-size:44px">${tot?Math.round(saved/tot*100):0}%</div><p class="note"><b>${eur(saved)}</b> / ${eur(tot)} · <b>${S.goals.filter(g=>goalPct(g)>=100).length}</b> completati</p></section>
 ${sorted.map(g=>`<button class="goalRow fade" data-goal="${g.id}"><span class="goalRowTop"><strong>${esc(g.name)}${g.id===S.mainGoalId?`<span class="badge">${t().main}</span>`:''}${goalPct(g)>=100?`<span class="badge">✓ ${t().completed}</span>`:''}</strong><span class="nums"><b>${goalPct(g)}%</b> · ${eur(g.saved)} / ${eur(g.target)}</span></span><span class="bar" style="display:block"><span style="display:block;height:100%;width:${goalPct(g)}%;background:var(--accent);border-radius:99px"></span></span></button>${openGoal===g.id?goalDetail(g):''}`).join('')}
 <section class="card fade"><h2 class="sec">Nuovo obiettivo</h2><div class="presetRow">${['Vacanza','Fondo emergenza','Auto','Casa','Libertà'].map(n=>`<button data-preset="${n}">${n}</button>`).join('')}</div><label>Nome<input id="newGoalName"></label>${numInput('newGoalTarget','','Quanto ti serve (€)')}<label>Entro quando<input id="newGoalDate" type="date"></label><button class="primaryBtn" id="addGoal">Aggiungi obiettivo</button></section>`}
function goalDetail(g){const advice=g.name.toLowerCase().includes('emergenza')?primaryTotal()*3:0;
 return `<section class="card fade">${goalPct(g)>=100?overlay():''}<label>Nome<input id="gName" value="${esc(g.name)}"></label>${numInput('gTarget',g.target,'Quanto ti serve (€)')}${advice?`<p class="note">Consigliato almeno <b>3 mesi di spese primarie</b>: <b>${eur(advice)}</b></p><button class="ghostBtn" id="useAdvice">Usa ${eur(advice)}</button>`:''}${numInput('gSaved',g.saved,'Già messo da parte (€)')}<label>Entro quando<input id="gDate" type="date" value="${g.date||''}"></label><p class="note">${t().missing} <b>${eur(Math.max(0,g.target-g.saved))}</b></p>${g.id!==S.mainGoalId?`<button class="ghostBtn" id="makeMain">Rendi principale</button>`:'<p class="note"><b>Principale · riceve il bonifico</b></p>'}<button class="ghostBtn" id="deleteGoal">Rimuovi obiettivo</button></section>`}
function settingsView(){return `<h1 class="viewTitle fade">${t().settings}</h1>
 <section class="card fade"><h2 class="sec">${t().who}</h2><div class="choiceGrid">${[['single','Single','Vivo da solo'],['coppia','Coppia','In due'],['famiglia','Famiglia','Con figli']].map(([v,l,s])=>`<button class="choice ${S.profile===v?'selected':''}" data-profile="${v}"><strong>${l}</strong><span>${s}</span></button>`).join('')}</div></section>
 <section class="card fade"><h2 class="sec">${t().language}</h2><div class="presetRow">${[['it','Italiano'],['de','Deutsch'],['en','English']].map(([v,l])=>`<button data-lang="${v}" class="${S.lang===v?'selected':''}">${l}</button>`).join('')}</div></section>
 <section class="card fade"><h2 class="sec">Primo accesso e dati</h2><p class="note">I dati restano su questo dispositivo</p><button class="ghostBtn" id="exportData">Esporta i tuoi dati (JSON)</button><button class="ghostBtn" id="redoOnboarding">Rifai il primo accesso</button><button class="ghostBtn" id="wipeData">Cancella tutto e riparti da zero</button></section>`}
function onboarding(){const c=calc();const dots=`<div class="stepDots">${[0,1,2,3].map(i=>`<span class="${i<=step?'on':''}"></span>`).join('')}</div>`;
 if(step===0)return `<h1 class="viewTitle fade">EasyBudget</h1><p class="note fade"><b>il budget facile</b></p>${dots}<section class="card fade"><h2 class="sec">Chi sei</h2><div class="choiceGrid">${[['single','Single','Vivo da solo'],['coppia','Coppia','In due'],['famiglia','Famiglia','Con figli']].map(([v,l,s])=>`<button class="choice ${S.profile===v?'selected':''}" data-profile="${v}"><strong>${l}</strong><span>${s}</span></button>`).join('')}</div><button class="primaryBtn" data-next>Continua</button></section>`;
 if(step===1)return `<h1 class="viewTitle fade">Quanto entra</h1>${dots}<section class="card fade"><p class="note">Niente registrazione. I dati restano su questo dispositivo</p>${numInput('salaryInput',S.salary,'Quanto hai preso (€)')}<label>Quando l’hai ricevuto<input id="payDateInput" type="date" value="${S.payDate}"></label><button class="primaryBtn" data-next>Continua</button><button class="ghostBtn" data-back>Indietro</button></section>`;
 if(step===2)return `<h1 class="viewTitle fade">Spese fisse</h1>${dots}<section class="card fade">${S.expenses.map((e,i)=>expenseRow(e,i)).join('')}<button class="ghostBtn" id="addExpense">+ Aggiungi una spesa</button><p class="note">Totale <b>${eur(c.pri)}</b> · restano <b>${eur(c.rest)}</b></p><button class="primaryBtn" data-next>Continua</button><button class="ghostBtn" data-back>Indietro</button></section>`;
 const g=mainGoal();const advice=primaryTotal()*3;
 return `<h1 class="viewTitle fade">Quanto risparmiare</h1>${dots}<section class="card fade">
 <div class="presetRow">${['Vacanza','Fondo emergenza','Auto','Casa','Libertà'].map(n=>`<button data-goal-preset="${n}" class="${g&&g.name===n?'selected':''}">${n}</button>`).join('')}</div>
 <label>Obiettivo<input id="obGoalName" value="${esc(g?g.name:'')}"></label>${numInput('obGoalTarget',g?g.target:'','Quanto ti serve (€)')}
 <p class="note">Per il fondo emergenza consigliato almeno <b>3 mesi di spese primarie</b>: <b>${eur(advice)}</b></p><button class="ghostBtn" id="useAdviceOb">Usa ${eur(advice)}</button>
 <label>Entro quando<input id="obGoalDate" type="date" value="${g?g.date||'':''}"></label>
 <label>Metti da parte ogni stipendio: <b>${eur(c.setAside)}</b><input id="obSlider" type="range" min="0" max="90" step="1" value="${c.rest?Math.round(c.setAside/c.rest*100):0}"></label>
 <div class="heroGrid"><section class="card"><p class="eyebrow">Metti da parte</p><div class="big" style="font-size:44px">${eur(c.setAside)}</div><p class="note">Prima di spendere</p></section><section class="card"><p class="eyebrow">Puoi spendere</p><div class="big" style="font-size:44px">${eur(c.canSpend)}</div><p class="note">di cui <b>${eur(c.fun)}</b> svaghi</p></section></div>
 <button class="primaryBtn" id="finishOnboarding">Inizia</button><button class="ghostBtn" id="skipGoal">Salta obiettivo</button><button class="ghostBtn" data-back>Indietro</button></section>`}
function setPct(key,val){val=Math.max(0,Math.min(100,Math.round(val)));const keys={save:'pctSave',emergency:'pctEmergency',fun:'pctFun'};const others=Object.keys(keys).filter(k=>k!==key);const remaining=100-val;const oldSum=others.reduce((a,k)=>a+S[keys[k]],0)||1;others.forEach(k=>{S[keys[k]]=Math.round(S[keys[k]]/oldSum*remaining)});S[keys[key]]=val;const drift=100-(S.pctSave+S.pctEmergency+S.pctFun);S[keys[others[0]]]+=drift;save();render()}
function bind(){
 const th=$('#themeToggle');if(th)th.onclick=()=>{S.theme=S.theme==='dark'?'light':'dark';save();render()};
 document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{view=b.dataset.view;render()});
 document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{view=b.dataset.go;render()});
 document.querySelectorAll('[data-profile]').forEach(b=>b.onclick=()=>{S.profile=b.dataset.profile;save();render()});
 document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{S.lang=b.dataset.lang;save();render()});
 document.querySelectorAll('[data-next]').forEach(b=>b.onclick=()=>{step++;render()});
 document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{step--;render()});
 bindNum('salaryInput',v=>{S.salary=Math.min(100000,v);save()});
 const pd=$('#payDateInput');if(pd)pd.onchange=()=>{if(pd.value>todayISO()){alert('La data non può essere nel futuro');pd.value=S.payDate;return}S.payDate=pd.value;save();render()};
 document.querySelectorAll('[data-exp-name]').forEach(el=>el.oninput=()=>{S.expenses[+el.dataset.expName].name=el.value;save()});
 document.querySelectorAll('[data-exp-amount]').forEach(el=>el.addEventListener('input',()=>{el.value=el.value.replace(/[^0-9.]/g,'');S.expenses[+el.dataset.expAmount].amount=parseFloat(el.value.replace(/\./g,''))||0;save()}));
 document.querySelectorAll('[data-exp-amount]').forEach(el=>el.addEventListener('change',render));
 document.querySelectorAll('[data-exp-del]').forEach(b=>b.onclick=()=>{S.expenses.splice(+b.dataset.expDel,1);save();render()});
 const ae=$('#addExpense');if(ae)ae.onclick=()=>{S.expenses.push({name:'',amount:0});save();render()};
 ['save','emergency','fun'].forEach(k=>{const sl=document.getElementById('slider-'+k);if(sl)sl.addEventListener('input',()=>setPct(k,+sl.value))});
 document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{const[k,d]=b.dataset.step.split(':');const cur={save:S.pctSave,emergency:S.pctEmergency,fun:S.pctFun}[k];setPct(k,cur+ +d)});
 [['accountSave','accountSave'],['accountEmergency','accountEmergency'],['accountFun','accountFun']].forEach(([id,key])=>{const el=document.getElementById(id);if(el)el.oninput=()=>{S[key]=el.value;save()}});
 document.querySelectorAll('[data-donut]').forEach(el=>{el.addEventListener('mouseenter',()=>{donutHover=el.dataset.donut;render()});el.addEventListener('mouseleave',()=>{donutHover=null;render()});el.addEventListener('click',()=>{donutHover=el.dataset.donut;render()})});
 const bo=$('#bonifico');if(bo)bo.onclick=()=>{const c=calc(),g=mainGoal();if(g)g.saved+=c.setAside;S.bonificoDone=true;S.streak++;S.history.unshift({label:new Date().toLocaleDateString('it-IT',{month:'long',year:'numeric'}),amount:c.setAside});save();render()};
 const ub=$('#unexpectedBtn');if(ub)ub.onclick=()=>{$('#unexpectedBox').innerHTML=`${numInput('unexpectedAmount','','Quanto è costato (€)')}<button class="primaryBtn" id="applyUnexpected">Adatta il piano</button>`;bindNum('unexpectedAmount',()=>{});$('#applyUnexpected').onclick=()=>{const v=parseFloat(($('#unexpectedAmount').value||'').replace(/\./g,''))||0;const c=calc();if(v>c.setAside+c.fun){alert('Questo imprevisto è più grande di quanto il mese può coprire');return}S.unexpected=v;save();render()}};
 const uu=$('#undoUnexpected');if(uu)uu.onclick=()=>{S.unexpected=0;save();render()};
 const rb=$('#reducedBtn');if(rb)rb.onclick=()=>{const v=prompt('Quanto metti da parte questo mese? (€)','50');if(v==null)return;S.reduced=Math.max(0,parseFloat(v.replace(/[^0-9.]/g,''))||0);S.skipped=false;save();render()};
 const sb=$('#skipBtn');if(sb)sb.onclick=()=>{S.skipped=!S.skipped;if(S.skipped)S.reduced=null;save();render()};
 document.querySelectorAll('[data-goal]').forEach(b=>b.onclick=()=>{openGoal=openGoal===+b.dataset.goal?null:+b.dataset.goal;render()});
 document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{$('#newGoalName').value=b.dataset.preset;if(b.dataset.preset==='Fondo emergenza')$('#newGoalTarget').value=primaryTotal()*3});
 const ag=$('#addGoal');if(ag)ag.onclick=()=>{const name=$('#newGoalName').value.trim();if(!name)return;const g={id:Date.now(),name,target:parseFloat(($('#newGoalTarget').value||'').replace(/\./g,''))||0,saved:0,date:$('#newGoalDate').value,created:Date.now()};S.goals.push(g);save();render()};
 const g=S.goals.find(x=>x.id===openGoal);
 if(g){const gn=$('#gName');if(gn)gn.oninput=()=>{g.name=gn.value;save()};bindNum('gTarget',v=>{g.target=v;save()});bindNum('gSaved',v=>{g.saved=v;save()});const gd=$('#gDate');if(gd)gd.onchange=()=>{g.date=gd.value;save();render()};const ua=$('#useAdvice');if(ua)ua.onclick=()=>{g.target=primaryTotal()*3;save();render()};const mm=$('#makeMain');if(mm)mm.onclick=()=>{S.mainGoalId=g.id;save();render()};const dg=$('#deleteGoal');if(dg)dg.onclick=()=>{if(confirm('Rimuovere questo obiettivo?')){S.goals=S.goals.filter(x=>x.id!==g.id);openGoal=null;save();render()}}}
 document.querySelectorAll('[data-goal-preset]').forEach(b=>b.onclick=()=>{let mg=mainGoal();if(!mg){mg={id:Date.now(),name:b.dataset.goalPreset,target:0,saved:0,date:'',created:Date.now()};S.goals=[mg];S.mainGoalId=mg.id}mg.name=b.dataset.goalPreset;if(mg.name==='Fondo emergenza')mg.target=primaryTotal()*3;save();render()});
 const ogn=$('#obGoalName');if(ogn)ogn.oninput=()=>{let mg=mainGoal();if(!mg){mg={id:Date.now(),name:'',target:0,saved:0,date:'',created:Date.now()};S.goals=[mg];S.mainGoalId=mg.id}mg.name=ogn.value;save()};
 bindNum('obGoalTarget',v=>{const mg=mainGoal();if(mg){mg.target=v;save()}});
 const ogd=$('#obGoalDate');if(ogd)ogd.onchange=()=>{const mg=mainGoal();if(mg){mg.date=ogd.value;save()}};
 const uao=$('#useAdviceOb');if(uao)uao.onclick=()=>{const mg=mainGoal();if(mg){mg.target=primaryTotal()*3;save();render()}};
 const obs=$('#obSlider');if(obs)obs.addEventListener('input',()=>{const pct=+obs.value;const savePct=Math.round(pct/2);S.pctSave=savePct;S.pctEmergency=pct-savePct;S.pctFun=100-pct;save();render()});
 const fo=$('#finishOnboarding');if(fo)fo.onclick=()=>{S.onboarded=true;save();view='dashboard';render()};
 const sg=$('#skipGoal');if(sg)sg.onclick=()=>{S.goals=[];S.mainGoalId=null;S.onboarded=true;save();view='dashboard';render()};
 const ex=$('#exportData');if(ex)ex.onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,2)],{type:'application/json'}));a.download='easybudget-dati.json';a.click()};
 const ro=$('#redoOnboarding');if(ro)ro.onclick=()=>{S.onboarded=false;step=0;save();render()};
 const wi=$('#wipeData');if(wi)wi.onclick=()=>{if(confirm('Cancella tutto e riparti da zero?')){localStorage.removeItem('easybudget-state');S={...def};step=0;save();render()}};
}
render();
