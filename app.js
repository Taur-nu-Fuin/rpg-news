/* Sorties JdR francophones — script de la page.
   Compatible CSP stricte (script-src 'self', style-src 'self') :
   aucun script ni attribut style en ligne ; les hauteurs de la frise sont posées par CSSOM. */
{
/* statut : libellé, couleur, phase, icône, libellé court (filtres) */
const ST={D:['Dispo','sD','sorti','✅','Dispo'],L:['Livraison en cours','sL','avenir','🚚','Livraison'],P:['Précommande','sP','avenir','🛒','Précommande'],C:['Financement en cours','sC','avenir','💰','En financement'],F:['Financé','sF','avenir','🎉','Financé'],V:['Financement prévu','sV','avenir','🗓️','À financer'],R:['Retard','sR','avenir','⏳','Retard'],A:['Annoncé','sA','avenir','📣','Annoncé'],'?':['Rumeur','sQ','avenir','🔮','Rumeur'],X:['Annulé / arrêté','sX','abandon','❌','Annulé'],T:['Transféré','sT','abandon','🔀','Transféré']};
const PH=[['tout','Tout','📚'],['avenir','À venir','✨'],['sorti','Sortis','📖'],['abandon','Abandonnés','🪦']];
const BI={late:'⚠️',loin:'🔭',nd:'❓'};
const MO={janv:1,'fév':2,fev:2,mars:3,avril:4,avr:4,mai:5,juin:6,juil:7,'août':8,aout:8,sept:9,oct:10,nov:11,'déc':12,dec:12};
const SE={printemps:2,'été':3,ete:3,automne:4,'rentrée':3,halloween:4,'noël':4,noel:4,hiver:4,'début':1,fin:4,t1:1,t2:2,t3:3,t4:4};
const MN=['janv.','févr.','mars','avril','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const now=new Date(),cur=now.getFullYear()*100+now.getMonth()+1;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fold=s=>String(s).normalize('NFKD').replace(/[̀-ͯ]/g,'').toLowerCase();
const slug=s=>fold(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'x';
const $=id=>document.getElementById(id);
const ic=s=>`<span class="ic" aria-hidden="true">${s}</span>`;
const frDate=d=>/^\d{4}-\d\d-\d\d$/.test(d||'')?d.split('-').reverse().join('-'):(d||'?');
let D={items:[],eds:[],src:{},maj:''};
const S={ed:'tous',ph:'avenir',st:new Set(),per:'',q:'',src:new Set(),sort:'gamme',theme:''};
try{const m=JSON.parse(localStorage.getItem('sjdr')||'{}');if(m.ph)S.ph=m.ph;if(m.sort)S.sort=m.sort;if(m.theme)S.theme=m.theme}catch(e){}

/* thème : clair, sombre, ou celui du système si rien n'est choisi */
const root=document.documentElement,mqLight=matchMedia('(prefers-color-scheme: light)');
function applyTheme(){
  if(S.theme)root.dataset.theme=S.theme;else delete root.dataset.theme;
  const dark=S.theme?S.theme==='dark':!mqLight.matches,b=$('theme');
  if(b){b.textContent=dark?'☀️':'🌙';b.title=dark?'Passer en thème clair':'Passer en thème sombre';b.setAttribute('aria-label',b.title)}
}
mqLight.addEventListener('change',applyTheme);
applyTheme();

/* période : clé triable, libellé, dépassé ? */
function per(e){
  const t=fold(e||'').trim();
  if(!t)return{k:999999,l:'Non daté',o:false};
  if(/maintenant|imminent|proche|bientot|prochain/.test(t))return{k:cur,l:MN[now.getMonth()]+' '+now.getFullYear(),o:false};
  if(t.includes('lointain'))return{k:999998,l:'Lointain',o:false};
  const y=t.match(/20\d\d/);if(!y)return{k:999999,l:'Non daté',o:false};
  const Y=+y[0],a=t.split(y[0])[0];
  for(const[m,v]of Object.entries(MO))if(new RegExp('\\b'+fold(m)).test(a)){const k=Y*100+v;return{k,l:MN[v-1]+' '+Y,o:k<cur}}
  const s=a.match(/\bs([12])\b/);if(s){const q=+s[1]*2;return{k:Y*100+q*3-.5,l:'S'+s[1]+' '+Y,o:Y*100+q*3<cur}}
  for(const[m,q]of Object.entries(SE))if(new RegExp('\\b'+fold(m)+'\\b').test(a))return{k:Y*100+q*3-.4,l:'T'+q+' '+Y,o:Y*100+q*3<cur};
  return{k:Y*100+13,l:String(Y),o:Y<now.getFullYear()};
}
/* regroupement de la frise : dépassé, puis par trimestre */
function bucket(p){
  if(p.o)return['late','Échéance dépassée',0];
  if(p.k>=999998)return[p.l==='Lointain'?'loin':'nd',p.l,p.k];
  const Y=Math.floor(p.k/100),r=p.k-Y*100;
  if(r>12)return['y'+Y,Y+', mois non précisé',Y*100+12.9];
  const q=Math.ceil(Math.round(r)/3)||1;
  return['q'+Y+q,'T'+q+' '+Y,Y*100+q*3];
}
function parse(txt){
  const d={items:[],eds:[],src:{},maj:''};let ed=null,g=null;
  for(const raw of txt.split(/\r?\n/)){
    const l=raw.trim();if(!l||l.startsWith('//'))continue;
    if(l.startsWith('!src ')){const[k,n,u,...i]=l.slice(5).split('|');d.src[k]={n,u,i:i.join(' · ')};continue}
    if(l.startsWith('!maj '))d.maj=l.slice(5);
    if(l[0]==='!')continue;
    if(l[0]==='@'){ed=l.slice(1).trim();if(!d.eds.includes(ed))d.eds.push(ed);g=null;continue}
    if(l[0]==='#'){g=l.slice(1).trim();continue}
    const[s,e='',pr='',n='',src='f']=l.split('|');
    if(!ST[s]||!ed||!g)continue;
    const p=per(e);
    d.items.push({ed,g,s,e,pr,n,src:src||'f',p,b:bucket(p),ph:ST[s][2],txt:fold([g,pr,n,ed].join(' '))});
  }
  d.eds.sort((a,b)=>a==='Divers'?1:b==='Divers'?-1:fold(a).localeCompare(fold(b)));
  return d;
}
const edOk=i=>S.ed==='tous'||i.ed===S.ed;
function pass(i,skip){
  if(skip!=='ph'&&S.ph!=='tout'&&i.ph!==S.ph)return false;
  if(skip!=='st'&&S.st.size&&!S.st.has(i.s))return false;
  if(skip!=='per'&&S.per&&(i.ph!=='avenir'||i.b[0]!==S.per))return false;
  if(S.src.size&&!S.src.has(i.src))return false;
  if(S.q&&!S.q.split(/\s+/).every(w=>i.txt.includes(w)))return false;
  return true;
}
function save(){try{localStorage.setItem('sjdr',JSON.stringify({ph:S.ph,sort:S.sort,theme:S.theme}))}catch(e){}}

function renderStrip(){
  const m=new Map();
  for(const i of D.items)if(edOk(i)&&i.ph==='avenir'&&pass(i,'per')){const b=m.get(i.b[0])||{l:i.b[1],k:i.b[2],n:0};b.n++;m.set(i.b[0],b)}
  const bs=[...m.entries()].sort((a,b)=>a[1].k-b[1].k),mx=Math.max(1,...bs.map(b=>b[1].n));
  if(S.per&&!m.has(S.per))bs.push([S.per,{l:'Période choisie',n:0}]);
  const el=$('strip');
  el.innerHTML=bs.length?bs.map(([id,b])=>`<button class="bar${id==='late'?' late':''}" data-p="${esc(id)}" data-h="${Math.round(6+64*b.n/mx)}" aria-pressed="${S.per===id}"><b>${b.n}</b><i></i><span>${BI[id]?ic(BI[id])+' ':''}${esc(b.l)}</span></button>`).join(''):'<p class="meta pad">Aucune sortie à venir pour cette sélection.</p>';
  /* hauteur des barres via CSSOM (autorisé par la CSP, contrairement à l'attribut style) */
  el.querySelectorAll('.bar').forEach(b=>{b.querySelector('i').style.height=b.dataset.h+'px'});
}
function renderNav(){
  const c={};let tot=0;
  for(const i of D.items)if(pass(i)){c[i.ed]=(c[i.ed]||0)+1;tot++}
  const opt=[['tous','Tous les éditeurs',tot],...D.eds.map(e=>[e,e,c[e]||0])];
  $('nav').innerHTML=opt.map(([k,l,n])=>`<button data-ed="${esc(k)}" aria-current="${S.ed===k}" class="${n?'':'none'}"${n?'':' title="Aucune entrée avec les filtres actuels"'}><span>${k==='tous'?ic('📚')+' ':''}${esc(l)}</span><small>${n}</small></button>`).join('');
  $('edsel').innerHTML=opt.map(([k,l,n])=>`<option value="${esc(k)}"${S.ed===k?' selected':''}>${esc(l)} (${n})</option>`).join('');
  const cur=$('nav').querySelector('[aria-current=true]');if(cur&&renderNav.scroll){cur.scrollIntoView({block:'nearest'});renderNav.scroll=false}
}
function renderTool(){
  const base=D.items.filter(i=>edOk(i)&&pass(i,'st'));
  const cnt={};base.forEach(i=>cnt[i.s]=(cnt[i.s]||0)+1);
  const srcs=Object.keys(D.src).filter(k=>D.items.some(i=>i.src===k));
  const seg=PH.map(([k,l,s])=>`<button data-ph="${k}" aria-pressed="${S.ph===k}">${ic(s)}${l}</button>`).join('');
  const chips=Object.entries(ST).filter(([k])=>cnt[k]||S.st.has(k)).map(([k,[l,c,,s,sh]])=>`<button class="chip k-${c}" data-st="${esc(k)}" aria-pressed="${S.st.has(k)}" title="${esc(l)}">${ic(s)}${esc(sh)}<small>${cnt[k]||0}</small></button>`).join('');
  $('tool').innerHTML=`<div class="frow"><span class="lab">Afficher</span><div class="seg" role="group" aria-label="Afficher">${seg}</div><span class="grow"></span><label class="lab short" for="sort">Trier</label><select id="sort" class="tsel"><option value="gamme"${S.sort==='gamme'?' selected':''}>📜 Par gamme</option><option value="date"${S.sort==='date'?' selected':''}>📅 Par échéance</option></select></div>`
   +`<div class="frow"><span class="lab">Statut</span><div class="chips" role="group" aria-label="Statut">${chips||'<span class="none">Aucun</span>'}</div></div>`
   +(srcs.length>1?`<div class="frow"><span class="lab">Source</span><div class="chips">${srcs.map(k=>`<button class="chip" data-src="${esc(k)}" aria-pressed="${S.src.has(k)}">${esc(D.src[k].n)}</button>`).join('')}</div></div>`:'');
  const a=[];
  if(S.ph!=='tout')a.push(PH.find(p=>p[0]===S.ph)[1].toLowerCase()+' uniquement');
  if(S.per){const it=D.items.find(i=>i.b[0]===S.per);a.push('période '+(it?it.b[1]:S.per))}
  if(S.q)a.push('recherche « '+S.q+' »');
  if(S.st.size)a.push([...S.st].map(k=>ST[k][0]).join(', '));
  $('active').innerHTML=a.length?ic('🔎')+' Filtré : '+esc(a.join(' · '))+'<button id="clear">✖ tout effacer</button>':'';
}
function row(i){
  const[l,c,,s]=ST[i.s],late=i.ph==='avenir'&&i.p.o;
  const src=Object.keys(D.src).length>1&&D.items.some(x=>x.src!=='f')?`<span class="src" title="${esc(D.src[i.src]?.n||i.src)}">${esc(i.src)}</span>`:'';
  return `<li><span class="st k-${c}">${ic(s)}${l}</span><span class="ech${late?' late':''}"${late?' title="Échéance dépassée"':''}>${late?ic('⚠️')+' ':''}${esc(i.e||(i.s==='D'?'':'—'))}</span><span class="pr${i.ph==='abandon'?' x':''}">${esc(i.pr)}${src}${i.n?`<span class="note">${esc(i.n)}</span>`:''}</span></li>`;
}
const ord={avenir:0,sorti:1,abandon:2};
const cmp=(a,b)=>ord[a.ph]-ord[b.ph]||(a.ph==='avenir'?a.p.k-b.p.k:0)||fold(a.pr).localeCompare(fold(b.pr));
function gammes(list,showEd){
  const by=new Map();list.forEach(i=>{const k=i.ed+'\u0000'+i.g;(by.get(k)||by.set(k,[]).get(k)).push(i)});
  return [...by.values()].sort((a,b)=>fold(a[0].g).localeCompare(fold(b[0].g))).map(v=>`<section class="gam"><h3>${ic('📜')}${esc(v[0].g)}${showEd?`<small>${esc(v[0].ed)}</small>`:''}</h3><ul>${v.sort(cmp).map(row).join('')}</ul></section>`).join('');
}
function renderList(){
  const list=D.items.filter(i=>edOk(i)&&pass(i));
  const name=S.ed==='tous'?'Tous les éditeurs':S.ed;
  $('title').innerHTML=ic(S.ed==='tous'?'📚':'🏰')+esc(name);
  const all=D.items.filter(edOk),ng=new Set(all.map(i=>i.g)).size,av=all.filter(i=>i.ph==='avenir').length,late=all.filter(i=>i.ph==='avenir'&&i.p.o).length;
  $('sum').textContent=`${ng} gamme${ng>1?'s':''} · ${all.length} entrée${all.length>1?'s':''} · ${av} à venir`+(late?` dont ${late} à échéance dépassée`:'')+(list.length!==all.length?` · ${list.length} affichée${list.length>1?'s':''}`:'');
  const keys=['tous',...D.eds],ix=keys.indexOf(S.ed);
  const pv=keys[ix-1],nx=keys[ix+1];
  $('prev').disabled=!pv;$('next').disabled=!nx;
  $('prev').querySelector('span').textContent=pv?(pv==='tous'?'Tous':pv):'';
  $('next').querySelector('span').textContent=nx||'';
  let h='';
  if(!list.length)h='<p class="empty">🕸️ Rien ne correspond à ces filtres pour cet éditeur.</p>';
  else if(S.sort==='date')h=`<ul class="gam flat">${list.slice().sort(cmp).map(i=>row({...i,pr:i.g+' — '+i.pr,n:[S.ed==='tous'?i.ed:'',i.n].filter(Boolean).join(' · ')})).join('')}</ul>`;
  else if(S.ed==='tous')h=D.eds.map(e=>{const l=list.filter(i=>i.ed===e);return l.length?`<div class="ed"><h2><button data-ed="${esc(e)}">${ic('🏰')}${esc(e)}</button></h2>${gammes(l,false)}</div>`:''}).join('');
  else h=gammes(list,false);
  $('list').innerHTML=h;
}
function render(){renderStrip();renderNav();renderTool();renderList()}
function go(ed,push=true){
  if(!(ed==='tous'||D.eds.includes(ed)))ed='tous';
  S.ed=ed;renderNav.scroll=true;
  if(push){const h=ed==='tous'?'':'#ed-'+slug(ed);if(location.hash!==h)try{history.pushState(null,'',h||location.pathname)}catch(e){location.hash=h}}
  render();window.scrollTo({top:Math.min(window.scrollY,$('nav').offsetTop||0)});
}
function fromHash(){const h=location.hash.replace(/^#ed-/,'');const e=D.eds.find(x=>slug(x)===h);go(e||'tous',false)}
function load(txt,origin){
  D=parse(txt);
  $('meta').textContent=`${D.items.length} entrées, ${D.eds.length} éditeurs · données du ${frDate(D.maj)}`;
  $('foot').textContent='Fichier : '+origin+'. Format : @Éditeur, #Gamme, puis statut|échéance|ouvrage|note|source.';
  fromHash();
}

document.addEventListener('click',ev=>{
  const b=ev.target.closest('button');if(!b)return;
  if(b.id==='theme'){const dark=S.theme?S.theme==='dark':!mqLight.matches;S.theme=dark?'light':'dark';applyTheme();save()}
  else if(b.dataset.ed!==undefined)go(b.dataset.ed);
  else if(b.dataset.p!==undefined){S.per=S.per===b.dataset.p?'':b.dataset.p;if(S.per)S.ph='avenir';save();render()}
  else if(b.dataset.ph){S.ph=b.dataset.ph;if(S.ph!=='avenir'&&S.ph!=='tout')S.per='';save();render()}
  else if(b.dataset.st){S.st.has(b.dataset.st)?S.st.delete(b.dataset.st):S.st.add(b.dataset.st);render()}
  else if(b.dataset.src){S.src.has(b.dataset.src)?S.src.delete(b.dataset.src):S.src.add(b.dataset.src);render()}
  else if(b.id==='clear'){S.per='';S.q='';S.ph='tout';S.st.clear();S.src.clear();$('q').value='';save();render()}
  else if(b.id==='prev'||b.id==='next'){const k=['tous',...D.eds],i=k.indexOf(S.ed)+(b.id==='next'?1:-1);if(k[i])go(k[i])}
});
document.addEventListener('change',ev=>{
  if(ev.target.id==='sort'){S.sort=ev.target.value;save();renderList()}
  if(ev.target.id==='edsel')go(ev.target.value);
  if(ev.target.id==='file'&&ev.target.files[0]){const f=ev.target.files[0];f.text().then(t=>load(t,f.name))}
});
let qt;$('q').addEventListener('input',e=>{clearTimeout(qt);qt=setTimeout(()=>{S.q=fold(e.target.value.trim());render()},120)});
document.addEventListener('keydown',e=>{
  if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const k=['tous',...D.eds],i=k.indexOf(S.ed)+(e.key==='ArrowRight'?1:-1);if(k[i]){e.preventDefault();go(k[i])}}
  if(e.key==='/'){e.preventDefault();$('q').focus()}
});
window.addEventListener('hashchange',fromHash);
window.addEventListener('popstate',fromHash);
document.addEventListener('dragover',e=>{e.preventDefault();document.body.classList.add('drop')});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)document.body.classList.remove('drop')});
document.addEventListener('drop',e=>{e.preventDefault();document.body.classList.remove('drop');const f=e.dataTransfer.files[0];if(f)f.text().then(t=>load(t,f.name))});

fetch('sorties.txt',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.text()}).then(t=>load(t,'sorties.txt'))
 .catch(()=>{$('meta').textContent='Fichier sorties.txt introuvable à côté de la page : chargez-le avec le bouton en bas ou glissez-le ici.';$('title').textContent='Aucune donnée';});
}
