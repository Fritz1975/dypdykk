// GitHub Pages lar nettleseren bruke en lagret side i opptil 10 min. Finnes en nyere versjon, hentes den med én gang (høyst én gang per fane).
(function(){const mine=(document.currentScript?.src.match(/v=(\d+)/)||[])[1];if(!mine)return;
  fetch(location.pathname,{cache:'no-store'}).then(r=>r.text()).then(t=>{const live=(t.match(/app\.js\?v=(\d+)/)||[])[1];
    if(live&&live!==mine&&sessionStorage.getItem('ts-reload')!==live){sessionStorage.setItem('ts-reload',live);location.replace(location.pathname+'?v='+live+location.hash)}}).catch(()=>{})})();
/* Dypdykk – spillet. Lagring på enheten bruker fortsatt nøklene ts-* fra Tankespor, så eksisterende fremgang følger med. */

/* ---------- grunnlag ---------- */
const $=(s,r=document)=>r.querySelector(s),app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.round(n).toLocaleString('nb-NO');
const RM=matchMedia('(prefers-reduced-motion: reduce)');
const calm=()=>RM.matches||document.body.classList.contains('nofx');
const ld=(k,d)=>{try{const v=localStorage.getItem('ts-'+k);return v==null?d:JSON.parse(v)}catch{return d}};
const sv=(k,v)=>{try{localStorage.setItem('ts-'+k,JSON.stringify(v))}catch{}};
const pad=n=>String(n).padStart(2,'0');
const dstr=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
// Dagen følger norsk tid for alle, uansett hvor telefonen tror den er. Sommer- og vintertid håndteres av nettleseren
const OSLO=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Oslo',year:'numeric',month:'2-digit',day:'2-digit'});
const today=()=>OSLO.format(new Date());
const dnice=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('nb-NO',{weekday:'long',day:'numeric',month:'long'})};
const dshort=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('nb-NO',{day:'numeric',month:'long'})};
const addDays=(s,n)=>{const[y,m,d]=s.split('-').map(Number);return dstr(new Date(y,m-1,d+n))};
const LAUNCH='2026-12-19';
function rng(seed){let h=1779033703^seed.length;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),3432918353),h=h<<13|h>>>19;
  return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}}
function toast(t){document.querySelector('.toast')?.remove();const e=document.createElement('div');e.className='toast';e.setAttribute('role','status');e.textContent=t;document.body.append(e);setTimeout(()=>e.remove(),4200)}
const fxBox=$('#fx');fxBox.checked=ld('nofx',false);document.body.classList.toggle('nofx',fxBox.checked);
fxBox.onchange=()=>{sv('nofx',fxBox.checked);document.body.classList.toggle('nofx',fxBox.checked)};
function dialog(html,label){document.querySelectorAll('.panel,.scrim').forEach(e=>e.remove());
  const box=document.createElement('div');box.innerHTML=`<div class="scrim"></div><div class="panel" role="dialog" aria-modal="true" aria-label="${esc(label)}"><button class="btn ghost x" aria-label="Lukk">Lukk</button>${html}</div>`;document.body.append(...box.children);
  const close=()=>document.querySelectorAll('.panel,.scrim').forEach(e=>e.remove());$('.panel .x').onclick=close;$('.scrim').onclick=close;
  addEventListener('keydown',function k(e){if(e.key==='Escape'){close();removeEventListener('keydown',k)}});
  ($('.panel input')||$('.panel .x')).focus();return{el:$('.panel'),close}}

/* ---------- lyd: valgfri, av til spilleren slår den på ---------- */
const SND={on:ld('lyd',false),ctx:null};
function snd(kind){if(!SND.on)return;try{const c=SND.ctx||=new AudioContext(),t=c.currentTime;
  const tone=(f,f2,at,len,type='sine',vol=.12)=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t+at);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+at+len);
    g.gain.setValueAtTime(0,t+at);g.gain.linearRampToValueAtTime(vol,t+at+.015);g.gain.exponentialRampToValueAtTime(.001,t+at+len);o.connect(g).connect(c.destination);o.start(t+at);o.stop(t+at+len+.02)};
  ({boble:()=>tone(320,780,0,.16),ok:()=>{tone(523,0,0,.14);tone(784,0,.09,.2)},perle:()=>{tone(1318,0,0,.5,'triangle',.08);tone(1976,0,.08,.6,'sine',.05)},
    rekord:()=>[523,659,784,1046].forEach((f,i)=>tone(f,0,i*.1,.3,'triangle',.09)),duell:()=>tone(880,0,0,.12,'square',.04),tikk:()=>tone(660,0,0,.06,'sine',.035),slutt:()=>[392,523,659].forEach(f=>tone(f,0,0,.9,'sine',.06)),feil:()=>tone(220,180,0,.18,'sine',.06)})[kind]?.()}catch{}}
function sndToggle(b){b.setAttribute('aria-pressed',SND.on);b.textContent=SND.on?'Lyd: på':'Lyd: av';b.onclick=()=>{SND.on=!SND.on;sv('lyd',SND.on);b.setAttribute('aria-pressed',SND.on);b.textContent=SND.on?'Lyd: på':'Lyd: av';snd('boble')}}

/* ---------- kategorier ---------- */
const CATS={
 blanding:{n:'Blandet kunnskap',k:'blanding',d:'Litt av alt fra hele havet.'},dyr:{n:'Dyr og natur',k:'dyr',d:'Pattedyr, fugler, fisker, planter og sopp.'},geo:{n:'Geografi',k:'steder',d:'Land, hovedsteder, byer, elver og fjell.'},
 mat:{n:'Mat og drikke',k:'mat',d:'Retter, frukt, ost, krydder og drinker.'},film:{n:'Film og serier',k:'film',d:'Filmer, serier, skuespillere og regissører.'},musikk:{n:'Musikk',k:'musikk',d:'Band, artister, komponister og instrumenter.'},
 sport:{n:'Sport',k:'sport',d:'Idretter, fotball, sjakk og vinteridrett.'},vit:{n:'Vitenskap',k:'vitenskap',d:'Grunnstoffer, måner, stjernebilder og nobelpriser.'},tek:{n:'Teknologi',k:'teknologi',d:'Konsoller, programmeringsspråk, bilmerker og romsonder.'},
 bok:{n:'Bøker og språk',k:'bøker',d:'Forfattere, romaner, tegneserier og barnebøker.'},spill:{n:'Spill',k:'spill',d:'Dataspill, brettspill og Nintendo.'},kultur:{n:'Kunst og kultur',k:'kultur',d:'Museer, malere og kunstretninger.'},
 hverdag:{n:'Hverdagskunnskap',k:'hverdag',d:'Yrker, klær, verktøy og høytider.'},sprak:{n:'Språk og ord',k:'språk',d:'Språk fra hele verden.'},hist:{n:'Historie',k:'historie',d:'Herskere, oppdagere og slag.'}};
// Kategoriillustrasjonene: én tegnestil, og hver har sin egen lille bevegelse ved hover (klassen på kortet)
const MOVE={geo:'spin',musikk:'spin',bok:'open',sport:'bounce',dyr:'wiggle',vit:'spin'};
const IC={
 blanding:'<circle cx="28" cy="30" r="20" fill="#0C8DB6"/><path d="M28 10l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" fill="#FFD166"/><circle cx="44" cy="14" r="4" fill="#FF6B61"/>',
 dyr:'<path d="M10 34c4-12 18-18 30-12l8-6 2 10c2 6-2 12-10 14-12 4-26 2-30-6z" fill="#3AA655"/><path d="M14 34c6 4 20 6 30 0" stroke="#2A7A40" stroke-width="3" fill="none"/><circle cx="42" cy="24" r="2" fill="#102B42"/><path d="M18 40l-4 8M30 42l-2 8M40 38l4 8" stroke="#3AA655" stroke-width="4" stroke-linecap="round"/><path d="M20 26c4-4 10-4 14 0" stroke="#7BD18E" stroke-width="3" fill="none" stroke-linecap="round"/>',
 geo:'<circle cx="28" cy="28" r="20" fill="#087EAD"/><path d="M14 20c6-2 8 4 14 2s4-8 10-6c3 4 2 10-4 12s-6 10-12 8-4-10-8-16z" fill="#3AA655"/><path d="M28 8a20 20 0 0 1 0 40" fill="none" stroke="#08213B" stroke-opacity=".25" stroke-width="5"/><ellipse cx="28" cy="28" rx="20" ry="7" fill="none" stroke="#A4E9F5" stroke-width="1.5" opacity=".7"/>',
 mat:'<ellipse cx="28" cy="34" rx="22" ry="10" fill="#F2FAFF"/><ellipse cx="28" cy="32" rx="16" ry="6" fill="#FFD166"/><circle cx="21" cy="30" r="4" fill="#FF6B61"/><circle cx="31" cy="29" r="4.5" fill="#3AA655"/><circle cx="37" cy="32" r="3" fill="#FF8A5B"/><path d="M44 10v18M48 10v8c0 4-4 4-4 4" stroke="#8FA6BE" stroke-width="2.4" stroke-linecap="round" fill="none"/>',
 film:'<circle cx="18" cy="16" r="9" fill="#102B42"/><circle cx="36" cy="16" r="9" fill="#102B42"/><circle cx="18" cy="16" r="3" fill="#A4E9F5"/><circle cx="36" cy="16" r="3" fill="#A4E9F5"/><rect x="8" y="26" width="34" height="22" rx="4" fill="#102B42"/><path d="M42 31l10-5v22l-10-5z" fill="#FF6B61"/><rect x="13" y="31" width="10" height="6" rx="1.5" fill="#FFD166"/>',
 musikk:'<circle cx="28" cy="28" r="21" fill="#102B42"/><circle cx="28" cy="28" r="15" fill="none" stroke="#28507A" stroke-width="1.5"/><circle cx="28" cy="28" r="10" fill="none" stroke="#28507A" stroke-width="1.5"/><circle cx="28" cy="28" r="6" fill="#FF6B61"/><circle cx="28" cy="28" r="1.6" fill="#F2FAFF"/><path d="M14 16a18 18 0 0 1 10-6" stroke="#A4E9F5" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/>',
 sport:'<circle cx="28" cy="28" r="20" fill="#F2FAFF" stroke="#102B42" stroke-width="3"/><path d="M28 18l9 6-3 10H22l-3-10z" fill="#102B42"/><path d="M28 8v10M37 24l9-4M34 34l6 9M22 34l-6 9M19 24l-9-4" stroke="#102B42" stroke-width="2.4"/>',
 vit:'<ellipse cx="28" cy="28" rx="21" ry="8" fill="none" stroke="#18C9C2" stroke-width="3"/><ellipse cx="28" cy="28" rx="21" ry="8" fill="none" stroke="#9B7BFF" stroke-width="3" transform="rotate(60 28 28)"/><ellipse cx="28" cy="28" rx="21" ry="8" fill="none" stroke="#FF6B61" stroke-width="3" transform="rotate(-60 28 28)"/><circle cx="28" cy="28" r="5" fill="#FFD166"/>',
 tek:'<rect x="8" y="10" width="40" height="28" rx="4" fill="#102B42"/><rect x="12" y="14" width="32" height="20" rx="2" fill="#18C9C2"/><path d="M14 30l8-8 6 5 6-9 8 12z" fill="#A4E9F5" opacity=".8"/><path d="M20 46h16l-3-8H23z" fill="#8FA6BE"/>',
 bok:'<g class="pg"><path d="M28 16c-6-5-14-6-20-4v32c6-2 14-1 20 4z" fill="#FFD166" stroke="#102B42" stroke-width="2.5" stroke-linejoin="round"/></g><path d="M28 16c6-5 14-6 20-4v32c-6-2-14-1-20 4z" fill="#F2FAFF" stroke="#102B42" stroke-width="2.5" stroke-linejoin="round"/><path d="M33 22h9M33 28h9M33 34h6" stroke="#087EAD" stroke-width="2.4" stroke-linecap="round"/>',
 spill:'<path d="M14 18h28c6 0 9 6 9 14 0 7-2 12-6 12-5 0-6-6-11-6H22c-5 0-6 6-11 6-4 0-6-5-6-12 0-8 3-14 9-14z" fill="#9B7BFF"/><path d="M15 27h8M19 23v8" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="37" cy="25" r="2.6" fill="#FFD166"/><circle cx="42" cy="30" r="2.6" fill="#FF6B61"/>',
 kultur:'<rect x="9" y="10" width="38" height="36" rx="3" fill="#E2A93B"/><rect x="14" y="15" width="28" height="26" fill="#A4E9F5"/><circle cx="34" cy="23" r="4" fill="#FF6B61"/><path d="M14 41l10-12 8 8 4-4 6 8z" fill="#3AA655"/>',
 hverdag:'<path d="M10 28L28 12l18 16v18H10z" fill="#FF6B61"/><path d="M6 30L28 10l22 20" fill="none" stroke="#102B42" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="23" y="32" width="10" height="14" rx="2" fill="#102B42"/><rect x="36" y="30" width="6" height="6" rx="1" fill="#FFD166"/>',
 sprak:'<path d="M8 12h30a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6H22l-10 8v-8H8a6 6 0 0 1-6-6V18a6 6 0 0 1 6-6z" fill="#18C9C2"/><path d="M12 22h22M12 29h14" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="46" cy="40" r="7" fill="#9B7BFF"/><text x="46" y="44" font-size="10" text-anchor="middle" fill="#fff" font-weight="700">Å</text>',
 hist:'<path d="M10 46h36M12 42h32M14 20h28L28 10z" stroke="#102B42" stroke-width="3" fill="#F2E3C2" stroke-linejoin="round"/><path d="M17 22v18M25 22v18M31 22v18M39 22v18" stroke="#B89A66" stroke-width="4"/>'};
const icon=c=>`<svg viewBox="0 0 56 56" aria-hidden="true">${IC[c]||IC.blanding}</svg>`;

/* ---------- svarbanker ---------- */
let IDX=[];const BANK={};
// Spørsmål med færre enn 30 godkjente svar står på pause (under arbeid) og brukes ikke i runder
const MINN=30,live=()=>IDX.filter(b=>!['filmdansk','nettsted','skihopper','skoyter','serieanimert','brusmerke'].includes(b.id)&&!b.retired&&b.n>=MINN&&b.k!=='D');   // D: for smale, spilles bare i gamle runder i arkivet
const TIER={vanlig:{n:'Vanlig svar',p:100},mindre:{n:'Mindre vanlig',p:200},sjelden:{n:'Sjeldent svar',p:400},gull:{n:'Gullsvar',p:1000},ingen:{n:'Ingen poeng',p:0}};
// Redaksjonelt anslag, fast for hver bankversjon: banken er sortert etter hvor sannsynlig det er at nordmenn kommer på svaret
// (egen rekkefølge, visninger på norsk Wikipedia og antall språk). Grensene v og m og gullkandidatene g er regnet ut på forhånd.
const NYPOENG='2026-12-28';
function tierOf(j,d){const n=j.a.length;if(j.g&&d>=NYPOENG){
    // La færre av de mindre opplagte svarene havne sammen med de vanligste.
    const common=Math.min(j.v,Math.ceil(n*.15),40);
    const middle=Math.max(common,Math.min(j.m,Math.ceil(n*.45),300));
    return r=>r<common?'vanlig':r<middle?'mindre':'sjelden';
  }
  if(n>=500&&d>='2026-12-27')return r=>r<Math.max(60,n*.04)?'vanlig':r<Math.max(150,n*.2)?'mindre':'sjelden';
  return r=>r<Math.min(25,n*.25)?'vanlig':r<Math.min(100,n*.5)?'mindre':'sjelden'}
// Ett skjult gullsvar per spørsmål og dag, likt for alle. Trekkes blant kandidater folk kjenner, men sjelden tenker på først
function goldOf(id,j,day){const x=rng('gull:'+id+':'+day)(),n=j.a.length;if(j.g?.length&&day>=NYPOENG)return j.g[Math.floor(x*j.g.length)];
  const lo=Math.floor(n*.1),hi=Math.max(lo+1,Math.floor(n*.5));return lo+Math.floor(x*(hi-lo))}
// Ekte ord som aldri rettes til noe annet. Hentes i bakgrunnen; uten lista virker alt som før
const loadOrd=()=>fetch('banks/ord.txt?v=1').then(r=>r.ok?r.text():'').then(t=>settEkte(t.split('\n'))).catch(()=>{});
function presiser(b){
 const hint={
  restaurant:'Skriv navnet på kjeden. Bakerikjeder med kafé teller også.',
  lego:'Skriv serienavnet med eller uten LEGO foran.',
  norskfilm:'Skriv filmtittelen. Norske samproduksjoner teller også.',
  klubbnorge:'Skriv klubbnavnet eller en vanlig forkortelse.',
  program:'Skriv navnet på appen eller programmet.',
  byfrankrike:'Skriv navnet på byen eller kommunen.',
  nasjonalpark:'Skriv navnet på parken i Norge eller utlandet.',
  film00:'Skriv tittelen på en film fra 2000–2009.',
  film10:'Skriv tittelen på en film fra 2010–2019.',
  film90:'Skriv tittelen på en film fra 1990–1999.',
  romanbred:'Skriv tittelen på en roman utgitt fra og med 1900.',
  solord:'Skriv ett ord som starter med «sol».',
  toord:'Skriv ett sammensatt ord som starter med «snø».',
  vannord:'Skriv ett sammensatt ord som starter med «vann».'
 }[b.id];
 if(hint)b.hint=hint;
 if(b.id==='restaurant')b.q='Nevn en restaurantkjede, kafékjede eller bakerikjede med kafé';
 if(b.id==='romanbred')b.q='Nevn en roman utgitt i 1900 eller senere';
 if(b.id==='byeuropa'||b.id==='italia'||/høyst 1500|minst \d+ Wikipedia/.test(b.def))b.def=b.hint.replace(/[.]?$/,'.');
 return b;
}
async function loadIdx(){if(IDX.length)return IDX;const r=await fetch('banks/index.json',{cache:'no-cache'});if(!r.ok)throw new Error('index');IDX=(await r.json()).map(presiser);return IDX}
const meta=id=>IDX.find(b=>b.id===id);
// Forslag administratoren har godkjent legges oppå banken fra og med from_day. Står navnet der fra før, blir forslaget en ny skrivemåte.
// Lagt til sist og etter at nivåene er regnet ut, så poeng og gullsvar for de andre svarene ikke flytter seg
function leggTil(a,rows,d){for(const x of rows){if(x.from_day>d)continue;const n=norm(x.name),g=norm(x.guess);if(!n||!g)continue;
  let s=a.find(y=>norm(y.name)===n)||a.find(y=>y.keys.includes(n));
  if(!s)a.push(s={q:'forslag:'+n,name:x.name,keys:[n],why:'Foreslått av en spiller',s:0,rank:a.length,tier:'sjelden'});
  if(!s.keys.includes(g))s.keys.push(g)}return a}
async function loadBank(id){
  // Poeng og gullsvar gjelder én dag: står siden åpen over midnatt, lastes banken på nytt
  const d=today();if(BANK[id]?.dag===d)return BANK[id];
  const m=meta(id),fr=FRYS[d]?.includes(id),[r,gk]=await Promise.all([fetch(fr?`banks/frys/${id}.json?v=${d}`:`banks/${id}.json${m?'?v='+m.made+'-'+m.n:''}`),window.godkjente?.()||[]]);if(!r.ok)throw new Error(id);const j=await r.json();j.type||=m?.type;
  const g=goldOf(id,j,d),t=tierOf(j,d),a=j.a.map(([q,name,keys,why,s],i)=>({q,name,keys:keys.split(';'),why:why||'',s,rank:i,tier:i===g?'gull':t(i)}));leggTil(a,gk.filter(x=>x.bank===id),d);
  const b=BANK[id]=presiser({...j,dag:d,a,...byggOppslag(j,a)});
  // Oppslaget for skrivefeil bygges i en ledig stund, så den første feilstavingen ikke gir hakk
  (window.requestIdleCallback||setTimeout)(()=>skrivefeilIndeks(b),{timeout:2000});return b;
}

/* ---------- havet: scene med kamera, dykkere og dybde ---------- */
let SEAU=0;
// Én poeng er én meter. place(id, meter) setter en dykker, light(meter) tegner livlinen, move() svømmer dit.
function makeSea(stage,o={}){
  const max=o.max||5000,u=++SEAU;stage.insertAdjacentHTML('beforeend',seaSVG(max,u));const svg=stage.lastElementChild;
  const dv=svg.querySelector('.divers'),fx=svg.querySelector('.fx'),line=svg.querySelector('.rope .line');
  if(o.trail)svg.style.setProperty('--line-c',o.trail);if(o.rope===false)svg.querySelector('.rope').remove();if(o.sky)svg.querySelector('.sky0').remove();   // himmel over overflaten
  const figs=o.figs||[['me','gul']],n=figs.length,many=n>12;
  const lane=figs.map((f,i)=>n===1?(o.x??500):130+740*(i+.5)/n),sc=n<=2?1:n<=4?.75:n<=8?.55:n<=12?.45:.34;
  dv.innerHTML=figs.map((f,i)=>`<g class="slot" data-i="${i}">${diver(f[0],f[1],{name:many?String(i+1):f[2]?esc(f[2].slice(0,10)):''})}</g>`).join('');
  if(n>1)dv.querySelectorAll('.nm').forEach((t,i)=>t.setAttribute('transform',`translate(0 ${i%2?-26:0}) scale(${1/sc*.6+.4})`));
  const st={},V={y:0,w:1000,h:700,tgt:o.camAt!=null?yOf(o.camAt):YT};let zoneNow='';
  const tag=o.zoneTag?Object.assign(document.createElement('div'),{className:'zonetag',ariaHidden:'true'}):null;if(tag)stage.append(tag);
  function size(){const W=stage.clientWidth||1,H=stage.clientHeight||1,s=Math.min(1.6,Math.max(W<700?.6:.8,W/1000));V.w=W/s;V.h=H/s;camY(V.tgt)}
  function camY(y){V.tgt=y;V.y=Math.max(o.sky?-3000:0,Math.min(yOf(max)+260-V.h,y-V.h*(o.camK??.45)));svg.setAttribute('viewBox',`${500-V.w/2} ${V.y} ${V.w} ${V.h}`);
    if(tag){const z=zoneOf(Math.max(0,(V.y+V.h*.45-YT)/YK));if(z[0]!==zoneNow){zoneNow=z[0];tag.textContent=`${z[0]} · ${fmt(z[1])} m`;tag.classList.remove('show');void tag.offsetWidth;tag.classList.add('show')}}}
  const el=id=>dv.querySelector('#'+id),ix=id=>figs.findIndex(f=>f[0]===id);
  function place(id,m,ang){const f=el(id);if(!f)return;st[id]=m;f.setAttribute('transform',`translate(${lane[ix(id)]} ${yOf(m)})`);
    f.querySelector('.dvr').style.transform=`rotate(${ang??(o.hero?-8:-14)}deg) scale(${sc*(o.scale||1)})`;
    // Lykta tar over når sollyset forsvinner
    f.querySelector('.beam').style.opacity=Math.min(1,Math.max(.12,(m-150)/700))}
  function light(m){line&&line.setAttribute('d',`M500 ${YT}V${yOf(Math.max(0,m))}`)}
  const follow=id=>camY(yOf(st[id]||0));
  function pose(id,cls,ms){const f=el(id);if(!f)return;f.classList.remove('d-swim','d-stroke','d-cheer','d-puzzle','d-point');if(cls)f.classList.add(cls);
    if(ms)setTimeout(()=>f.classList.remove(cls),ms)}
  function move(id,to,{light:lt=o.rope!==false&&id==='me',dur,cam=true}={}){return new Promise(res=>{
    const from=st[id]??0,ang=to>=from?62:-40;
    if(calm()||Math.abs(to-from)<1||S.skip){place(id,to);if(lt)light(to);if(cam)follow(id);return res()}
    const d=dur||Math.min(2600,500+Math.abs(to-from)*2.2),t0=performance.now();pose(id,'d-swim');
    const step=t=>{if(S.skip){place(id,to);if(lt)light(to);if(cam)follow(id);pose(id,null);return res()}
      const k=Math.min(1,(t-t0)/d),e=k<.5?2*k*k:1-(-2*k+2)**2/2,m=from+(to-from)*e,a=Math.sin(Math.PI*k)*ang;place(id,m,(o.hero?-8:-14)+a);if(lt)light(m);if(cam)follow(id);
      if(k<1)requestAnimationFrame(step);else{pose(id,null);res()}};requestAnimationFrame(step)})}
  function at(id){return{x:lane[ix(id)],y:yOf(st[id]||0)}}
  function burst(id,col){const{x,y}=at(id);fx.insertAdjacentHTML('beforeend',`<circle class="burst" cx="${x}" cy="${y}" r="44" fill="none" stroke="${col}" stroke-width="6"/><circle class="burst" cx="${x}" cy="${y}" r="20" fill="${col}" opacity=".45"/>`+
    [0,1,2,3,4,5].map(i=>`<circle class="rise" style="--dl:${i*.07}s" cx="${x-30+i*12}" cy="${y-10}" r="${3+i%3*2}" fill="none" stroke="#DFF8FF" stroke-width="2"/>`).join(''));setTimeout(()=>fx.innerHTML='',1600)}
  function flag(id){const{x,y}=at(id);pose(id,'d-cheer',1600);fx.insertAdjacentHTML('beforeend',`<g class="treasure"><circle cx="${x+90}" cy="${y+10}" r="36" fill="url(#lampg)"/><circle cx="${x+90}" cy="${y+10}" r="11" fill="#FFF7E0"/><circle cx="${x+86}" cy="${y+6}" r="3.5" fill="#fff"/></g>`)}
  function label(id,t){const{x,y}=at(id);fx.insertAdjacentHTML('beforeend',`<text class="plus" x="${x+70}" y="${y-30}">${esc(t)}</text>`)}
  // Poengtall som henger ved dykkeren mens den svømmer, og tones ut
  function ptag(id,t,cls=''){const f=el(id);if(!f)return;f.querySelectorAll('.ptag').forEach(x=>x.classList.add('old'));f.insertAdjacentHTML('beforeend',`<g class="ptag ${cls}"><text x="64" y="-34">${esc(t)}</text></g>`);const g=f.lastElementChild;setTimeout(()=>g.remove(),1300)}
  async function pan(to,ms=1800){if(calm())return camY(yOf(to));const y0=V.tgt,y1=yOf(to),t0=performance.now();
    await new Promise(r=>{const step=t=>{const k=Math.min(1,(t-t0)/ms),e=1-(1-k)**3;camY(y0+(y1-y0)*e);if(k<1)requestAnimationFrame(step);else r()};requestAnimationFrame(step)})}
  const ro=new ResizeObserver(size);ro.observe(stage);size();
  for(const f of figs)place(f[0],0);light(0);
  return{place,light,move,burst,flag,pose,label,tag:ptag,pan,follow,camY,stop:()=>ro.disconnect(),svg,at}}

/* ---------- spillerdata (på denne enheten, og på kontoen når man er logget inn) ---------- */
const P=()=>{const p=ld('prof',{});return{name:'',hist:[],done:{},coll:[],trail:'turkis',coat:'gul',reports:[],seen:false,cats:{},rew:{},recs:0,duels:[],groups:[],...p}};
const saveP=p=>{sv('prof',p);window.pushSoon?.()};
function streak(p){const d=p.done;let s=0,cur=d[today()]?today():addDays(today(),-1);while(d[cur]){s++;cur=addDays(cur,-1)}return s}
function longest(p){const ds=Object.keys(p.done).sort();let best=0,run=0,prev=null;for(const d of ds){run=prev&&addDays(prev,1)===d?run+1:1;best=Math.max(best,run);prev=d}return best}
const deepest=p=>Math.max(0,...p.hist.map(h=>h.pts));
const bestDaily=p=>Math.max(0,...Object.values(p.done).map(v=>v.pts));
const MILES=[3,7,14,30,60,100,365];
// Undervannssamlingen: hver gjenstand har navn, krav, materiale og dato for opplåsing
const REW=[
 {id:'skjell',n:'Første skjell',k:'skjell',m:'perlemor',d:'Fullfør ditt første dykk.',ok:p=>p.hist.length>0},
 {id:'korall',n:'Liten korall',k:'korall',m:'korall',d:'Dykk tre dager på rad.',ok:p=>longest(p)>=3},
 {id:'sjostjerne',n:'Gyllen sjøstjerne',k:'sjostjerne',m:'gull',d:'Dykk sju dager på rad.',ok:p=>longest(p)>=7},
 {id:'klokke',n:'Dykkerklokke',k:'klokke',m:'solv',d:'Slå din egen dybderekord i dagens dykk.',ok:p=>p.recs>0},
 {id:'perle',n:'Lysende perle',k:'perle',m:'glass',d:'Finn et sjeldent svar eller et gullsvar.',ok:p=>p.coll.length>0},
 {id:'kompass',n:'Sjeldent kompass',k:'kompass',m:'gull',d:'Svar i fem ulike kategorier.',ok:p=>Object.keys(p.cats).length>=5},
 {id:'anker',n:'Ankermerke',k:'anker',m:'solv',d:'Vinn en Dykkerduell over nett.',ok:p=>p.duels.some(d=>d.won)},
 {id:'lykt',n:'Dykkerlykt',k:'lykt',m:'glass',d:'Dykk 14 dager på rad.',ok:p=>longest(p)>=14},
 {id:'drakt',n:'Perlemordrakt',k:'drakt',m:'perlemor',d:'Dykk 30 dager på rad. Låser opp en egen drakt.',ok:p=>longest(p)>=30},
 {id:'dyp',n:'Dypdykker',k:'merke',m:'krystall',d:'Nå 1 000 meter i ett dykk.',ok:p=>deepest(p)>=1000},
 {id:'avgrunn',n:'Avgrunnsdykker',k:'merke',m:'gull',d:'Nå 2 000 meter i ett dykk.',ok:p=>deepest(p)>=2000},
 {id:'s60',n:'Krystallboble',k:'boble',m:'krystall',d:'Dykk 60 dager på rad.',ok:p=>longest(p)>=60},
 {id:'s100',n:'Sølvboble',k:'boble',m:'solv',d:'Dykk 100 dager på rad.',ok:p=>longest(p)>=100},
 {id:'s365',n:'Gullboble',k:'boble',m:'gull',d:'Dykk 365 dager på rad.',ok:p=>longest(p)>=365}];
function unlock(p){const nu=[];for(const r of REW)if(!p.rew[r.id]&&r.ok(p)){p.rew[r.id]=today();nu.push(r)}return nu}
// Drakter og livliner er kosmetiske og gir aldri poeng
const COS=[
 {id:'gul',t:'coat',n:'Gul drakt',need:'Fra start',ok:()=>1},{id:'korall',t:'coat',n:'Korallfarget drakt',need:'Første sjeldne svar',ok:p=>p.coll.length>0},
 {id:'turkis',t:'coat',n:'Turkis drakt',need:'10 fullførte dykk',ok:p=>p.hist.length>=10},{id:'lilla',t:'coat',n:'Lilla drakt',need:'7 dager på rad',ok:p=>longest(p)>=7},
 {id:'natt',t:'coat',n:'Nattblå drakt',need:'14 dager på rad',ok:p=>longest(p)>=14},{id:'perle',t:'coat',n:'Perlemordrakt',need:'30 dager på rad',ok:p=>longest(p)>=30},
 {id:'turkis',t:'trail',n:'Turkis livline',need:'Fra start',ok:()=>1,v:'#18C9C2'},{id:'koral',t:'trail',n:'Korallivline',need:'3 dager på rad',ok:p=>longest(p)>=3,v:'#FF6B61'},
 {id:'lilla',t:'trail',n:'Lilla livline',need:'7 dager på rad',ok:p=>longest(p)>=7,v:'#B07CFF'},{id:'gull',t:'trail',n:'Gyllen livline',need:'Første gullsvar',ok:p=>p.coll.some(c=>c.tier==='gull'),v:'#FFD166'}];
const coatOf=p=>SUITS[p.coat]?p.coat:'gul';
const trailOf=p=>(COS.find(c=>c.t==='trail'&&c.id===p.trail)||COS[6]).v;

/* ---------- runder ---------- */
// Dagens dykk følger en fast plan, lik for alle (js/plan.js, laget av tools/plan.mjs og prøvd av tools/plansjekk.mjs).
// Rundene før planen står som de ble spilt. Etter siste planlagte dag starter planen på nytt, så spillet aldri står uten runde.
function dailyIds(d){const n=Math.round((Date.parse(d)-Date.parse(PLAN.start))/864e5);return n<0?SPILT[d]||[]:PLAN.ids[n<PLAN.ids.length?n:2+(n-2)%(PLAN.ids.length-2)]}
function dailyName(ids){const c=[...new Set(ids.map(id=>CATS[meta(id).cat].k))];return 'Dagens dykk – '+c.slice(0,-1).join(', ')+' og '+c.at(-1)}
function themeIds(cat,lvl,seed=Math.random()+'',n=5){const r=rng(seed),pool=live().filter(b=>cat==='blanding'||b.cat===cat);
  const pick=[...pool].sort((a,b)=>(lvl?Math.abs(a.lvl-lvl)-Math.abs(b.lvl-lvl):0)||r()-.5);
  const out=pick.slice(0,n).map(b=>b.id);
  // Har kategorien for få spørsmål, fylles runden opp fra blandingen, og det sies tydelig i kategoripanelet
  for(const b of live().sort(()=>r()-.5))if(out.length<n&&!out.includes(b.id))out.push(b.id);return out}

const S={run:ld('run',null)};
const saveRun=()=>{sv('run',S.run);window.claude?.hot?.snapshot?.(()=>({run:S.run}))};
function dailyOverview(){
 const day=today();
 const {el}=dialog(`<h2>Dagens dykk</h2><p class="muted">${dnice(day)}</p>
 <div class="quick-dive">
  <div class="quick-score"><div class="flow-box"><span class="muted">Dypeste dykk</span><strong data-best>–</strong></div></div>
  <section class="quick-board"><h3>Toppliste</h3><div id="tb"></div></section>
  <section class="quick-answers"><h3>Dagens spørsmål</h3>${dailyIds(day).map((id,i)=>`<div class="daily-question"><small>${i+1}</small>${esc(meta(id).q)}</div>`).join('')}</section>
  <div class="quick-actions"><a href="#admin-spillere" class="btn teal sm">Administrer spillere</a></div>
 </div><div id="da"></div>`,'Dagens dykk');
 el.classList.add('sheet','daily-sheet');boardBox(el.querySelector('#tb'),day,10);dayAnswers(el.querySelector('#da'),day)
}
async function start(kind,key,ids,label,opt={}){
  if(kind==='daily'){
    await S.netReady;
    try{if(await window.identifyViewer?.())return dailyOverview()}catch{return toast('Kunne ikke sjekke kontoen. Prøv igjen.')}
  }
  const ov=diveIn(),t0=Date.now();
  try{
    await Promise.all(ids.map(loadBank));
  }catch(e){ov.remove();app.innerHTML='<div class="wrap sec"><h2>Svarbankene kunne ikke lastes</h2><p>Sjekk nettforbindelsen og prøv igjen.</p><a class="btn" href="#hjem">Til forsiden</a></div>';return}
  const replay=kind==='daily'&&P().done[key];
  await new Promise(r=>setTimeout(r,Math.max(0,(calm()?0:1100)-(Date.now()-t0))));
  S.run={kind,key,ids,label,i:0,pts:0,ans:[],phase:'q',practice:!!replay||kind!=='daily',notime:!!opt.notime};saveRun();location.hash='spill';render();
  ov.classList.add('out');setTimeout(()=>ov.remove(),calm()?0:600)}
// Gullsvar: en gullmynt med stråler og gnister slår ut midt på skjermen, ca. 1,4 s
function goldFx(){if(calm())return;document.querySelector('.goldfx')?.remove();const o=document.createElement('div');o.className='goldfx';o.setAttribute('aria-hidden','true');
  o.innerHTML=`<div class="rays"></div><div class="coin"><span>★</span></div>${Array.from({length:16},(_,i)=>`<i style="--a:${i*22.5}deg;--d:${110+(i%4)*40}px"></i>`).join('')}<b>Gullsvar!</b>`;
  document.body.append(o);setTimeout(()=>o.remove(),1500)}
// Overgangen inn i et dykk: vannet stiger over skjermen og bobler går opp, så kommer første spørsmål
function diveIn(){document.querySelector('.divein')?.remove();const o=document.createElement('div');o.className='divein';o.setAttribute('role','status');
  o.innerHTML=`<div class="dwater"></div>${Array.from({length:14},(_,i)=>`<i style="--x:${(i*37)%100}%;--d:${(i%5)*.12}s;--s:${8+(i*7)%18}px"></i>`).join('')}<p>Dykker ned …</p>`;document.body.append(o);return o}
const ROUNDT=25000;

/* ---------- visninger og navigasjon ---------- */
const V={},ALIAS={temaer:'kategorier',profil:'journal',lagspill:'gruppedykk'};
let curMap=null;
function render(){curMap?.stop();curMap=null;clearInterval(S.tick);clearTimeout(S.vent);S.off?.();S.off=null;S.skip=false;document.querySelectorAll('.panel,.scrim').forEach(e=>e.remove());
  let h=location.hash.slice(1)||'hjem';h=ALIAS[h]||h;
  if(h.startsWith('utfordring-')){const d=readDare(h);history.replaceState(null,'',location.pathname+location.search+'#hjem');h='hjem';
    if(d?.day===today())sv('dare',d);else toast('Den utfordringen er over. Her er dagens dykk.')}
  const room=h.match(/^(gd|duell|gruppe)-([A-Z0-9]{5,6})$/i);
  document.querySelectorAll('[data-nav]').forEach(a=>{const on=a.dataset.nav===(room?{gd:'gruppedykk',duell:'duell',gruppe:'journal'}[room[1]]:V[h]?h:'hjem');on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  document.body.dataset.view=room?'rom':h;
  app.classList.remove('enter');void app.offsetWidth;app.classList.add('enter');
  if(h==='spill'&&S.run?.kind==='daily'&&window.dailyViewer?.()){
    history.replaceState(null,'','#hjem');V.hjem();dailyOverview();return
  }
  if(room){({gd:gdRoom,duell:duelRoom,gruppe:joinGroupLink})[room[1]](room[2].toUpperCase());scrollTo(0,0);return}
  const v=V[h]?h:'hjem';V[v]();if(v!=='spill')scrollTo(0,0)}
addEventListener('hashchange',render);
// Etter fullført dagsdykk: vis resultatet, svarene og topplisten, og la spilleren dykke på nytt som øving
function showToday(){const p=P(),dn=p.done[today()],h=p.hist.find(x=>x.kind==='daily'&&x.key===today()&&!x.practice);
  const{close}=dialog(`<h2 style="margin:0">Dagens dykk</h2><p class="muted">${esc(dailyName(dailyIds(today())))} · ${dnice(today())}</p>
   <p class="saved-depth" style="font:800 44px/1 Unbounded,sans-serif;margin:14px 0 4px;color:var(--turkis)">${fmt(dn.pts)} m</p><p class="small muted">${zoneOf(dn.pts)[0]}</p>
   ${h?`<div class="qlist">${h.ans.map((a,i)=>`<div class="qrow"><span class="num">${i+1}</span><div><b>${esc(meta(a.id)?.q||'')}</b><br>${a.name?`<b>${esc(a.name)}</b> <span class="badge t-${a.tier}">${TIER[a.tier].n}</span>`:'<span class="muted">Ingen svar</span>'}</div><span class="p">+${a.pts} m</span></div>`).join('')}</div>`:''}
   <div id="tb" style="margin-top:18px"></div><div id="da"></div>
   <button class="btn cta" id="again" style="width:100%;margin-top:18px">Spill på nytt (øving)</button><p class="small muted" style="text-align:center">Et nytt forsøk teller ikke – resultatet ditt over står.</p>`,'Dagens dykk');
  $('.panel').classList.add('sheet','daily-sheet');window.boardBox?.($('#tb'),today(),10);window.dayAnswers?.($('#da'),today());
  $('#again').onclick=()=>{close();start('daily',today(),dailyIds(today()),dailyName(dailyIds(today())))}}
function playNow(){const r=S.run;if(r&&r.phase!=='end'&&(r.kind!=='daily'||r.key===today())){location.hash='spill';return}start('daily',today(),dailyIds(today()),dailyName(dailyIds(today())))}

// Talt opp 27.12.2026: 375 296 ulike svar i aktive spørsmål (tools/coverage.cjs), 2 167 693 svar og skrivemåter når arkivspørsmålene er med. Tell på nytt før tallene økes
V.hjem=()=>{
  const p=P(),ids=IDX.length?dailyIds(today()):[],done=window.dailyViewer?.()||p.done[today()],st=streak(p),rec=bestDaily(p),ny=isNew(p),dare=window.dailyViewer?.()?'<p class="lead">Fem nye spørsmål venter ved midnatt.</p>':dareBox();
  app.innerHTML=`<section class="hero"><div class="hstage" id="st"></div><div class="hshade"></div><div class="hcopy wrap"><div class="hin">
    <span class="tag">Dagens dykk · ${esc(dnice(today()))}</span>
    <h1 class="wordmark">Dypdykk</h1><p class="slogan">Fem spørsmål. Hvor dypt kommer du?</p>
    ${dare||(done?`<div class="igjen"><b>Bra dykket! Vi ses i morgen?</b><span>Fem nye spørsmål venter ved midnatt. ${st?`Dykk da også, så har du ${st+1} dager på rad.`:'Hvor dypt kommer du da?'}</span></div>`
      :`<p class="lead">${ny?'Skriv ett svar på hvert spørsmål. Jo færre som kommer på det samme, desto dypere dykker du.':'Over 1,5 millioner ulike svar. Finn de sjeldneste, og dykk dypere enn resten.'}</p>`)}
    <div class="row">${done?'<button class="btn glass" id="go">Se dagens dykk</button><button class="btn cta" id="inv">Inviter en venn</button>':`<button class="btn cta" id="go">${dare?'Ta utfordringen':'Start dagens dykk'}</button>${ny?'':'<a class="btn glass" href="#kategorier">Velg kategori</a>'}`}</div>
    <p class="sub"${ny?' hidden':''}><a href="#gruppedykk">Dykk med venner</a> · <a href="#duell">Dykkerduell</a></p>
    <div class="status"><span class="pill" id="cnt" hidden></span>${st?`<span class="pill">${bubbles(st)} ${st} ${st===1?'dag':'dager'} på rad</span>`:''}${rec?`<span class="pill">Dykkerrekord ${fmt(rec)} m</span>`:''}${done?`<span class="pill">I dag: ${fmt(done.pts)} m</span>`:''}</div>
  </div></div></section>
  <section class="sec"><div class="wrap"><ul class="tall" aria-label="Dypdykk i tall">${[['3 mill.+','mulige svar og skrivemåter'],['1,5 mill.+','ulike svarnavn'],[fmt(live().length),'ulike spørsmål']].map(([a,b])=>`<li><b>${a}</b>${b}</li>`).join('')}</ul><h2>Slik dykker du</h2><div class="steps">
    <div class="card step"><span class="n">1</span><b>Skriv ett svar</b>Fem spørsmål med hundrevis av riktige svar hver. Du har 25 sekunder. Står svaret ikke i svarbanken, prøver du bare igjen så mange ganger du vil.</div>
    <div class="card step"><span class="n">2</span><b>Sjeldent gir dybde</b>Vanlig svar gir 100 meter, mindre vanlig 200 og sjeldent 400. Hvert spørsmål har ett skjult gullsvar som gir 1 000. Et vanlig svar er like riktig – det er bare flere som kommer på det.</div>
    <div class="card step"><span class="n">3</span><b>Se hvor dypt du kom</b>Etter hvert svar ser du hvor sjeldent det var, og dykkeren går ned. 5 000 meter er havets dypeste punkt.</div></div></div></section>
  ${ny?'':`<section class="sec deep"><div class="wrap"><h2>Havets soner</h2><p class="muted">Poengene dine blir meter. Hver sone har sitt eget liv.</p><div class="zones scroll" id="zs">${ZONES.map(([n,m,d],i)=>`<div class="zone z${i}"><b>${n}</b><span>${fmt(m)}–${fmt(ZONES[i+1]?.[1]??5000)} m</span><p>${d}</p></div>`).join('')}</div></div></section>`}
  <section class="sec"><div class="wrap"><div class="hrow"><h2>Velg kategori</h2><a href="#kategorier">Alle kategorier</a></div><div class="grid cats" id="cats"></div></div></section>
  <section class="sec alt"><div class="wrap"><div class="steps">
    <div class="card mode"><h3>Gruppedykk</h3><p>Én vert, en kode og alle på hver sin mobil. Alle dykker samtidig, og dybden avsløres etter hvert spørsmål.</p><a class="btn teal" href="#gruppedykk">Start et gruppedykk</a></div>
    <div class="card mode"><h3>Dykkerduell</h3><p>Tre runder, 15 sekunder per svar. Den som har dykket dypest til slutt, vinner.</p><a class="btn teal" href="#duell">Utfordre noen</a></div>
    <div class="card mode"><h3>Dykkerjournal</h3><p>${p.hist.length?`${p.hist.length} dykk, dypeste ${fmt(deepest(p))} m og ${Object.keys(p.rew).length} gjenstander i samlingen.`:'Ingen dykk ennå. Det første dykket starter journalen din.'}</p><a class="btn ghost" href="#journal">Åpne journalen</a></div>
    <div class="card mode"><h3>Tidligere dykk</h3><p>Spill dagsrunder du har gått glipp av, som øving.</p><a class="btn ghost" href="#arkiv">Åpne arkivet</a></div>
    <div class="card mode sister"><h3>Prøv også Tidsdykk</h3><p>Søsterspillet om historie: grav deg ned gjennom jordlagene og finn de sjeldneste svarene fra fortiden.</p><a class="btn ghost" href="https://tidsdykk.no/">Gå til Tidsdykk ↗</a></div></div></div></section>`;
  const stg=$('#st'),wide=()=>innerWidth>=860;
  curMap=makeSea(stg,{hero:true,figs:[['me',coatOf(p)]],x:wide()?720:540,camAt:wide()?72:62,camK:.5,rope:false,trail:trailOf(p)});curMap.place('me',58,-10);if(today()==='2026-12-30')ropBoble();
  $('#go').onclick=window.dailyViewer?.()?dailyOverview:done?showToday:playNow;if(done)$('#inv').onclick=invite;$('#cats').innerHTML=catCards(8);bindCats();
  window.dayCount?.($('#cnt'))};
// Midlertidig 30. desember: fast snakkeboble i samme gruppe som kroppen, så den følger svevingen. Dreies tilbake 10 grader fordi dykkeren ligger på skrå
function ropBoble(){$('#st .dvb').insertAdjacentHTML('beforeend',`<g transform="rotate(10)"><g class="rop"><path d="M40-60l-4 30 28-30z"/><rect x="-86" y="-192" width="252" height="136" rx="30"/><text x="40" y="-157">Vurder Dypdykk</text><text x="40" y="-131">etter du har fullført</text><text x="40" y="-105">dagens dykk!</text><text class="rs" x="40" y="-74">★★★★★</text></g></g>`)}
// Første besøk: én knapp, og reglene kommer underveis i de to første spørsmålene
const isNew=p=>!p.seen&&!p.hist.length&&!Object.keys(p.done).length;
const bubbles=n=>`<span class="bubs3" aria-hidden="true">${'<i></i>'.repeat(Math.min(3,n))}</span>`;
function catCards(max=99){return Object.entries(CATS).map(([c,o])=>{const bs=c==='blanding'?live():live().filter(b=>b.cat===c);if(!bs.length)return'';
  const lv=[1,2,3].filter(l=>bs.some(b=>b.lvl===l)).map(l=>['Lett','Middels','Vanskelig'][l-1]);
  return `<button class="cat ${MOVE[c]||'float'}" data-cat="${c}"><span class="vit">${icon(c)}</span><b>${o.n}</b><span class="small">${esc(o.d)}</span><span class="small muted">${bs.length} ${bs.length===1?'tema':'temaer'} · ${lv.join(', ')}</span></button>`}).filter(Boolean).slice(0,max).join('')}
function bindCats(){document.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>catPanel(b.dataset.cat))}
function catPanel(c){
  const bs=c==='blanding'?live():live().filter(b=>b.cat===c),lvls=[1,2,3].filter(l=>bs.some(b=>b.lvl===l));let lvl=0;
  // Spørsmålene vises ikke på forhånd: spilleren velger bare kategori og nivå
  const{close}=dialog(`<div class="phead">${icon(c)}<h2 style="margin:0">${CATS[c].n}</h2></div><p class="muted">${esc(CATS[c].d)}</p>
  <p class="small" style="margin:14px 0 0;font-weight:700">Velg nivå</p>
  <div class="lvls" style="grid-template-columns:repeat(${lvls.length+1},minmax(0,1fr))"><button data-l="0" aria-pressed="true">Blandet</button>${lvls.map(l=>`<button data-l="${l}" aria-pressed="false">${['Lett','Middels','Vanskelig'][l-1]}</button>`).join('')}</div>
  <label class="chk"><input type="checkbox" id="nt"> Uten tidspress (øving – teller ikke på topplisten)</label><button class="btn cta" id="sb" style="width:100%">Dykk ned</button>
  <div id="cb" style="margin-top:22px"></div>`,CATS[c].n);
  $('.panel').classList.add('sheet');const board=()=>window.catBoardBox?.($('#cb'),c,lvl);
  document.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{lvl=+b.dataset.l;document.querySelectorAll('[data-l]').forEach(x=>x.setAttribute('aria-pressed',x===b));board()});board();
  $('#sb').onclick=()=>{const nt=$('#nt').checked;close();start('tema',c+'-'+lvl,themeIds(c,lvl),CATS[c].n+' · '+(['Blandet','Lett','Middels','Vanskelig'][lvl]),{notime:nt})};$('#sb').focus()}
V.kategorier=()=>{
  app.innerHTML=`<section class="sec"><div class="wrap"><h1>Kategorier</h1><p class="muted">Velg en kategori og et nivå for et øvingsdykk. Spørsmålene får du se når du er under vann. Øvingsdykk teller ikke i streak eller på topplisten.</p>
  <div class="grid cats" id="cats" style="margin-top:18px"></div></div></section>`;
  $('#cats').innerHTML=catCards();bindCats()};

/* ---------- spill ---------- */
function marks(r,cur){return `<div class="marks" aria-label="Spørsmål ${Math.min(cur+1,r.ids.length)} av ${r.ids.length}">${r.ids.map((_,i)=>`<i class="${i<cur?'done':i===cur?'on':''}"><svg viewBox="0 0 20 20" aria-hidden="true">${i<cur?'<path d="M5 10.5l3.2 3L15 6.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>':'<circle cx="10" cy="10" r="4" fill="currentColor"/>'}</svg></i>`).join('')}</div>`}
V.spill=()=>{
  const r=S.run;if(!r){location.hash='hjem';return}
  if(r.phase==='end'){location.hash='resultat';return}
  if(!r.ids.every(id=>BANK[id]?.extended)){app.innerHTML='<p class="wrap sec">Henter svarbankene …</p>';Promise.all(r.ids.map(loadBank)).then(render,()=>{app.innerHTML='<div class="wrap sec"><p>Svarbankene kunne ikke lastes.</p><a class="btn" href="#hjem">Til forsiden</a></div>'});return}
  const p=P(),id=r.ids[r.i],b=BANK[id],m=meta(id),A=r.ans[r.i];
  app.innerHTML=`<div class="play"><div class="pfold"><div class="wrap"><div class="pbar"><a class="leave-dive" href="#hjem" aria-label="Til forsiden">‹</a><b>Spørsmål ${r.i+1} av ${r.ids.length}</b>${marks(r,r.i)}<span class="ptot" id="ptot">${fmt(r.pts-(A?A.pts:0))} m</span></div>
    <div class="qcard"><div class="qtop"><div class="qmeta"><span class="pill soft">${icon(m.cat).replace('<svg','<svg width="20" height="20"')}${CATS[m.cat].n}</span></div>${r.notime?'<span class="pill soft">Uten tidspress</span>':`<div class="timer" id="tm"><svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="23" fill="none" stroke="var(--line)" stroke-width="6"/><circle id="tr" cx="27" cy="27" r="23" fill="none" stroke="var(--turkis)" stroke-width="6" stroke-linecap="round" stroke-dasharray="144.5"/></svg><b id="tn">25</b></div>`}</div>
    <h2 class="qtext">${esc(b.q)}</h2><p class="small muted" style="margin:0">Svar med: ${esc(b.hint)}</p>
    <div id="body"></div><p class="sr" id="tlive" aria-live="polite"></p></div></div>
    <section class="stage" id="st"></section><div class="wrap pstat" aria-hidden="true"><div><span>Dybde</span><b id="pdep">${fmt(r.pts-(A?A.pts:0))} m</b></div><div><span>Sone</span><b id="pzone">${zoneOf(r.pts-(A?A.pts:0))[0]}</b></div><div><span>Spørsmål</span><b>${r.i+1}/${r.ids.length}</b></div></div></div>
    <div class="wrap"><aside class="side"><div class="card small"><b>Kriterier</b><br>${esc(b.def)}</div><div class="card small"><b>${esc(r.label)}</b><br>${r.practice?'Øvingsdykk: teller ikke i streak, rekord eller toppliste.':'Teller i streak, rekord og på topplisten.'} Sjeldne svar tar deg dypere: 100, 200, 400 eller 1 000 meter.</div></aside></div></div>`;
  const stg=$('#st'),mob=matchMedia('(max-width:760px)').matches;curMap=makeSea(stg,{figs:[['me',coatOf(p)]],rope:false,camK:.76,sky:true,scale:mob?.9:.77});
  // Dykkeren står på dybden før dette spørsmålet; et godkjent svar tar den ned med en gang
  curMap.place('me',r.pts-(A?A.pts:0));curMap.follow('me');
  markDive(curMap,r.ans.slice(0,r.i));
  A?feedback(false):ask()};
const pstat=m=>{$('#pdep')&&($('#pdep').textContent=fmt(m)+' m',$('#pzone').textContent=zoneOf(m)[0])};
function ask(){
  const r=S.run,b=BANK[r.ids[r.i]];
  if(!r.dl){r.dl=Date.now()+ROUNDT;r.miss=[];saveRun()}
  $('#body').innerHTML=`<form class="ansrow" id="f" autocomplete="off"><label class="sr" for="in">Ditt svar</label><input id="in" enterkeyhint="send" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Skriv svaret ditt"><button class="btn cta" id="send">Send</button></form><div class="msg" id="msg" aria-live="polite"></div><div id="sg"></div>`;
  let vent=0,fest=()=>{};
  const inp=$('#in');inp.focus({preventScroll:true});setTimeout(()=>inp.scrollIntoView({block:'nearest'}),300);
  $('#f').onsubmit=e=>{e.preventDefault();
    if(vent)return fest();const v=inp.value.trim();if(!v)return;const j=judge(b,v);
    // En sikker retting vises først uten poeng og kan angres i 2,5 sekunder. Klokka går hele tiden, så angring gir verken mer tid eller innsyn
    if(j?.a&&j.kind==='fuzzy'){$('#sg').innerHTML='';$('#msg').innerHTML=`Vi rettet «${esc(v)}» til <b>«${esc(j.a.name)}»</b>. <button type="button" class="btn ghost sm" id="undo">Angre</button>`;
      fest=()=>{fest=()=>{};lock(j.a,v,true)};S.vent=vent=setTimeout(()=>fest(),2500);inp.readOnly=true;
      $('#undo').onclick=()=>{clearTimeout(vent);vent=0;fest=()=>{};inp.readOnly=false;$('#msg').textContent='Rettingen er angret. Klokka går.';r.undo=(r.undo||0)+1;inp.focus();inp.select()};return}
    if(j?.a)return lock(j.a,v,false);
    if(j?.amb){const ch=ambChoices(b,j.amb,j.mente);
      $('#sg').innerHTML=ch.length?`<div class="sug"><span>${j.mente?'Mente du':`«${esc(v)}» kan bety flere svar. Hvilket mener du?`}</span>${ch.map((a,i)=>`<button type="button" class="btn teal" data-ch="${i}">${esc(a.name)}</button>`).join('')}</div>`:'';
      $('#msg').innerHTML=ch.length?'':`«${esc(v)}» kan bety flere. Skriv ${b.type==='person'?'hele navnet':'mer presist'}.`;
      document.querySelectorAll('[data-ch]').forEach(x=>x.onclick=()=>lock(ch[+x.dataset.ch],v,false));inp.select();return}
    miss(v)};
  const tick=()=>{if(r.notime)return;const left=Math.max(0,r.dl-Date.now()),s=Math.ceil(left/1000);$('#tn')&&($('#tn').textContent=s);
    $('#tr')?.setAttribute('stroke-dashoffset',144.5*(1-left/ROUNDT));$('#tr')?.setAttribute('stroke',s<=5?'var(--korall)':'var(--turkis)');
    if((s===10||s===5)&&$('#tlive')&&$('#tlive').dataset.s!=s){$('#tlive').dataset.s=s;$('#tlive').textContent=`${s} sekunder igjen`}
    if(left<=0){clearInterval(S.tick);if(vent)fest();else lock(null,inp.value,false)}};
  tick();S.tick=setInterval(tick,100);
  function miss(v){const n=norm(v),first=!r.miss.includes(n);if(first){r.miss.push(n);saveRun()}
    curMap?.pose('me','d-puzzle',1200);snd('feil');
    $('#msg').innerHTML=`<span class="warn">«${esc(v)}» står ikke i svarbanken${first?'':' (allerede prøvd)'}.</span> Prøv igjen.`;inp.select()}}
function markDive(map,answers){
 const layer=map.svg.querySelector('.divers');
 if(!layer)return;
 let depth=0;
 for(const [i,answer] of answers.entries()){
  depth+=answer.pts;
  if(!answer.a||!answer.pts)continue;
  const chars=Array.from(answer.a.name),name=chars.slice(0,17).join('')+(chars.length>17?'…':'');
  const x=i%2?655:345;
  layer.insertAdjacentHTML('beforebegin',`<g aria-hidden="true" class="dive-sign" transform="translate(${x} ${yOf(depth)+44})">
    <path d="M0 0v27m-15 0h30" stroke="#83d3d3" stroke-width="4"/>
    <rect x="-85" y="-23" width="170" height="41" rx="9" fill="#092941" stroke="#74eee0"/>
    <text y="-6">${esc(name)}</text><text y="10" fill="#83f6dd" font-size="11">${fmt(depth)} m</text></g>`);
 }
}
function sayAnswer(map,name){
 const diver=map.svg.querySelector('.divers #me');if(!diver)return;
 diver.querySelector('.dive-note')?.remove();
 const chars=Array.from(name),short=chars.slice(0,23).join('')+(chars.length>23?'…':'');
 diver.insertAdjacentHTML('beforeend',`<g aria-hidden="true" class="dive-note" transform="translate(28 -78)">
  <rect x="-133" y="-22" width="266" height="42" rx="21"/>
  <path d="M14 18l12 13 4-13" fill="#edfffc"/>
  <text y="5">${esc(short)}</text></g>`);
}
function lock(a,input,corrected){
  const r=S.run;clearInterval(S.tick);clearTimeout(S.vent);
  const left=r.notime?0:Math.max(0,r.dl-Date.now()),tier=a?a.tier:'ingen',pts=TIER[tier].p;
  r.ans[r.i]={input,corrected,left,misses:r.miss||[],undo:r.undo||0,a:a&&{q:a.q,name:a.name,why:a.why,tier,rank:a.rank},pts,tier};r.pts+=pts;r.dl=null;r.undo=0;saveRun();feedback(true)}
async function feedback(fresh){
  const r=S.run,A=r.ans[r.i],last=r.i===r.ids.length-1;$('#ptot')&&($('#ptot').textContent=fmt(r.pts)+' m');pstat(r.pts);
  if($('#tn'))$('#tn').textContent='';$('#tr')?.setAttribute('stroke-dashoffset',144.5);
  $('#body').innerHTML=`<div class="fb" aria-live="polite">${A.a?`
    <p class="okline"><span class="okmark" aria-hidden="true">✓</span> Godkjent: <b>${esc(A.a.name)}</b> <span class="badge t-${A.tier}">${TIER[A.tier].n}</span> <span class="gain">+${A.pts} m</span></p>
    ${A.corrected?`<p class="small" style="margin:0">Rettet fra «${esc(A.input)}».</p>`:''}`
   :`<p class="okline"><span class="okmark no" aria-hidden="true">–</span> Tiden er ute <span class="gain zero">+0 m</span></p><p class="small muted" style="margin:0">Etter dykket kan du foreslå svar du mener burde vært godkjent.</p>`}
    <p class="depthnow">Dybde nå: <b>${fmt(r.pts)} m</b> · ${zoneOf(r.pts)[0]}</p>
    <div><button class="btn cta" id="next">${last?'Se hvor dypt du kom':'Neste spørsmål'}</button></div></div>`;
  $('#next').onclick=()=>{if(last){r.phase='end';saveRun();finish();location.hash='resultat'}else{r.i++;saveRun();render()}};
  const sea=curMap;
  if(A.a)sayAnswer(sea,A.a.name);
  if(fresh){$('#next').focus({preventScroll:true});if(A.a){snd(A.tier==='gull'?'perle':'boble');if(A.tier==='gull')goldFx();await sea.move('me',r.pts);if(sea!==curMap)return;
    if(A.tier==='gull'||A.tier==='sjelden')curMap.burst('me',A.tier==='gull'?'#FFD166':'#18C9C2')}}
  else curMap.place('me',r.pts),curMap.follow('me')}
function finish(){
  const r=S.run,p=P();if(r.saved)return;r.saved=1;
  const prevBest=bestDaily(p),rec={d:today(),kind:r.kind,key:r.key,label:r.label,pts:r.pts,practice:r.practice,ans:r.ans.map((a,i)=>({id:r.ids[i],input:a.input,name:a.a?.name||null,tier:a.tier,pts:a.pts,misses:a.misses}))};
  p.hist.unshift(rec);p.hist=p.hist.slice(0,300);
  if(r.kind==='daily'&&!r.practice){p.done[r.key]={pts:r.pts};if(Object.keys(p.done).length>1&&r.pts>prevBest){p.recs=(p.recs||0)+1;r.record=1}}
  r.first=!Object.keys(p.done).length||p.hist.length===1;
  for(const[i,a]of r.ans.entries()){const m=meta(r.ids[i]);p.cats[m.cat]=(p.cats[m.cat]||0)+1;
    if(a.a&&(a.tier==='sjelden'||a.tier==='gull')&&!p.coll.some(c=>c.q===a.a.q))p.coll.unshift({q:a.a.q,name:a.a.name,why:a.a.why,tier:a.tier,cat:m.cat,ques:m.q,d:today()})}
  r.newRew=unlock(p).map(x=>x.id);saveP(p);saveRun();
  S.sub=r.kind==='tema'?window.submitCat?.(r):window.submitDaily?.(r)}

/* ---------- resultat: dykkesekvensen og resultatkortet ---------- */
V.resultat=()=>{
  const r=S.run;if(!r||r.phase!=='end'){location.hash='hjem';return}
  if(!r.ids.every(id=>BANK[id]?.extended)){app.innerHTML='<p class="wrap sec">Henter svarbankene …</p>';Promise.all(r.ids.map(loadBank)).then(render,()=>{app.innerHTML='<div class="wrap sec"><p>Svarbankene kunne ikke lastes.</p><a class="btn" href="#hjem">Til forsiden</a></div>'});return}
  const p=P(),z=zoneOf(r.pts);
  app.innerHTML=`<div class="res${!r.practice&&r.kind==='daily'?' day':''}"><section class="stage" id="st"><div class="seq" id="seq">${marks(r,0)}<div class="depth" aria-live="polite"><b id="dn">0</b> m<span id="dz">Solsonen</span></div><button class="btn glass sm" id="skip">Hopp over</button></div></section>
   <div class="wrap"><div class="rcard" id="rc"></div></div></div>`;
  const stg=$('#st');curMap=makeSea(stg,{figs:[['me',coatOf(p)]],trail:trailOf(p),zoneTag:true,camK:.4});
  markDive(curMap,r.ans);
  const seen=r.shown||calm();r.shown=1;saveRun();
  const dn=$('#dn'),dz=$('#dz');
  const show=()=>{dn.textContent=fmt(r.pts);dz.textContent=z[0];$('#seq .marks').outerHTML=marks(r,r.ids.length);$('#skip').remove();curMap.place('me',r.pts);curMap.light(r.pts);curMap.follow('me');
    $('#seq').classList.add('end');if(r.record)curMap.flag('me');drawCard(r)};
  if(seen){show();return}
  $('#skip').onclick=()=>{S.skip=true};
  (async()=>{let cum=0;const sum=r.ans.reduce((s,a)=>s+a.pts,0);
    for(const[i,a]of r.ans.entries()){if(S.skip||!$('#seq'))break;
      $('#seq .marks').outerHTML=marks(r,i);
      const d=sum?Math.max(380,3000*a.pts/sum):320;
      if(a.pts)curMap.label('me',`+${a.pts} m`);
      const t0=performance.now(),from=cum,cnt=()=>{const k=Math.min(1,(performance.now()-t0)/d);dn.textContent=fmt(from+a.pts*k);dz.textContent=zoneOf(from+a.pts*k)[0];if(k<1&&!S.skip)requestAnimationFrame(cnt)};requestAnimationFrame(cnt);
      await curMap.move('me',cum+a.pts,{dur:d});cum+=a.pts;
      if(a.tier==='gull'||a.tier==='sjelden'){curMap.burst('me',a.tier==='gull'?'#FFD166':'#18C9C2');snd(a.tier==='gull'?'perle':'boble')}else if(a.pts)snd('boble')}
    if(!$('#seq'))return;S.skip=false;show();snd(r.record?'rekord':'slutt')})()};
function drawCard(r){
  const p=P(),z=zoneOf(r.pts),st=streak(p),next=MILES.find(n=>n>st),rare=r.ans.filter(a=>a.a).sort((a,b)=>b.pts-a.pts)[0],rec=bestDaily(p);
  const fact=rare&&/^Q\d/.test(rare.a.q)&&rare.a.why;   // håndskrevne svar har ingen beskrivelse
  $('#rc').innerHTML=`<div class="rtop"><div><p class="muted" style="margin:0">${esc(r.label)}${r.practice?' · øvingsdykk':''}</p>
    <div class="bigd"><b>${fmt(r.pts)}</b> m</div><p class="zone-n">${z[0]} · ${fmt(r.pts)} poeng</p></div>
    <div class="gauge-mini" aria-hidden="true"><i style="height:${r.pts/50}%"></i></div>${!r.practice&&r.kind==='daily'?'<button class="btn cta inv" id="inv">Inviter en venn</button>':''}</div>
   ${!r.practice&&r.kind==='daily'&&r.key===today()?dareBox():''}
   ${r.record?'<p class="banner gold">Ny dybderekord! Dykkeren fant en lysende perle.</p>':''}
   ${r.pts===5000?'<p class="banner">Maksimal poengsum. Etter spillregelen vises et dykk på nøyaktig 5 000 meter ikke på den offentlige topplisten, men det er lagret i journalen din.</p>':''}
   <div class="kpi"><div><span class="small muted">Streak</span><b>${st} ${bubbles(st)}</b></div><div><span class="small muted">Dykkerrekord</span><b>${fmt(rec)} m</b></div><div><span class="small muted">Sjeldneste svar</span><b class="kt">${rare?esc(rare.a.name):'—'}</b></div><div><span class="small muted">Neste milepæl</span><b>${next?next+' dager':'—'}</b></div></div>
   ${(r.newRew||[]).length?`<h2>Nytt i samlingen</h2><div class="cab">${r.newRew.map(id=>{const w=REW.find(x=>x.id===id);return `<div class="trophy new">${item(w.k,w.m)}<b>${w.n}</b><span class="small muted">${w.d}</span></div>`}).join('')}</div>`:''}
   ${!r.practice&&r.kind==='daily'?'<h2>Dagens dypeste dykk</h2><div id="bd"><p class="muted">Henter plasseringen …</p></div>':''}
   ${r.kind==='tema'&&!r.notime?`<h2>Toppliste: ${esc(r.label)}</h2><div id="cbr"><p class="muted">Henter plasseringen …</p></div>`:''}
   ${!r.practice&&r.kind==='daily'?'<div id="vur"></div>':''}
   <h2>Dine svar</h2><div class="qlist" id="ql"></div>
   ${!r.practice&&r.kind==='daily'?'<div id="da"></div>':''}
   ${fact?`<div class="card fact"><h3>Et funn fra dybden</h3><p><b>${esc(rare.a.name)}</b> – ${esc(fact)}.</p><p class="small muted">Beskrivelse fra Wikidata. <a href="https://www.wikidata.org/wiki/${esc(rare.a.q)}">Les mer</a></p></div>`:''}
   <div class="row" style="margin-top:22px"><button class="btn cta" id="share">Del resultat</button><button class="btn ghost" id="copy">Kopier resultat</button><a class="btn ghost" href="#kategorier">Velg kategori</a><a class="btn ghost" href="#gruppedykk">Dykk med venner</a></div>
   ${window.isAcct?.()||!window.NET?.ok?'':`<div class="card nudge"><p>Opprett konto for å lagre dykkerjournalen og streaken din.</p><button class="btn teal" id="mk">Opprett konto</button></div>`}
   <h2 style="margin-top:34px">Svararkiv</h2><p class="muted">Søk i svarbankene for spørsmålene du nettopp spilte.</p>
   <label class="sr" for="aq">Søk i svarene</label><input type="search" id="aq" placeholder="Søk etter et svar"><select id="as" class="f" style="margin-top:8px">${r.ids.map((id,i)=>`<option value="${id}">${i+1}. ${esc(BANK[id].q)}</option>`).join('')}</select><ul class="qs" id="al"></ul>`;
  requestAnimationFrame(()=>$('#rc').classList.add('show'));
  $('#ql').innerHTML=r.ans.map((a,i)=>{const b=BANK[r.ids[i]],ex=b.a.find(x=>x.tier==='gull');
    return `<div class="qrow"><span class="num">${i+1}</span><div><b>${esc(b.q)}</b><br>${a.a?`Ditt svar: <b>${esc(a.a.name)}</b> <span class="badge t-${a.tier}">${TIER[a.tier].n}</span>${a.corrected?` <span class="small muted">(rettet fra «${esc(a.input)}»)</span>`:''}<br><span class="small muted">${esc(a.a.why)}${/^Q\d+$/.test(a.a.q)?`${a.a.why?' · ':''}<a href="https://www.wikidata.org/wiki/${esc(a.a.q)}">Kilde</a>`:''}</span>`:'<span class="muted">Ingen svar godkjent</span>'}
      ${ex?`<br><span class="small">Dagens gullsvar: <b>${esc(ex.name)}</b></span>`:''}
      ${(a.misses||[]).length?`<div class="small miss">Ikke godkjent fordi svaret ikke står i svarbanken for dette spørsmålet: ${a.misses.map(m=>`<button class="btn ghost sm" data-rep="${i}" data-t="${esc(m)}">Foreslå «${esc(m)}»</button>`).join(' ')}</div>`:''}</div><span class="p">+${a.pts} m</span></div>`}).join('');
  document.querySelectorAll('[data-rep]').forEach(x=>x.onclick=()=>{const p=P(),id=r.ids[+x.dataset.rep],rep={id,q:BANK[id].q,t:x.dataset.t,d:today()};p.reports.push(rep);saveP(p);window.sendReport?.(rep);x.disabled=true;x.textContent='Foreslått';
    toast('Forslaget er registrert. Det gir ikke poeng i dette dykket. Godkjente forslag gjelder i svarbanken fra neste dag.')});
  window.vurderBox?.($('#vur'),r.key);
  $('#inv')&&($('#inv').onclick=invite);
  $('#share').onclick=()=>shareCard(r);
  $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(shareText(r));toast('Resultatet er kopiert, uten svar og spørsmål.')}catch{toast('Kopiering ble ikke tillatt her.')}};
  $('#mk')&&($('#mk').onclick=()=>acct('ny'));
  const al=()=>{const b=BANK[$('#as').value],t=norm($('#aq').value),hits=(t?b.a.filter(x=>x.keys.some(k=>k.includes(t))):b.a.slice(0,30)).slice(0,60);
    if(t&&b.catalogue){
      const exact=b.catalogue.get(t);
      const item=([q,name,i])=>({name,tier:['vanlig','mindre','sjelden'][i],why:typeof q==='number'?'Wikidata':String(q).startsWith('ssb:')?'SSB':'U.S. Census Bureau'});
      if(exact){hits.unshift(item(exact));if(hits.length>60)hits.pop()}
      if(hits.length<60)for(const [key,row] of b.catalogue){
        if(key!==t&&key.includes(t))hits.push(item(row));
        if(hits.length>=60)break;
      }
    }
    $('#al').innerHTML=hits.map(x=>`<li><b>${esc(x.name)}</b> <span class="badge t-${x.tier}">${TIER[x.tier].p} m</span><br><span class="small muted">${esc(x.why)}</span></li>`).join('')+`<li class="small muted">${fmt(b.a.length+(b.catalogue?.size||0))} svar i banken${t?'':' – viser de 30 mest kjente'}.</li>`};
  $('#aq').oninput=al;$('#as').onchange=al;al();
  if($('#bd'))Promise.resolve(S.sub).then(()=>{window.boardBox?.($('#bd'),r.key,10);window.dayAnswers?.($('#da'),r.key)});
  if($('#cbr')){const[c,l]=r.key.split('-');Promise.resolve(S.sub).then(()=>window.catBoardBox?.($('#cbr'),c,+l))}}
// Utfordring: lenken bærer dag, dybde og navn (#utfordring-20261229-2300-Navn). Tallet er avsenderens eget, så det brukes bare til sammenligning, aldri til poeng
const SITE='https://dypdykk.no/';
const dareUrl=(day,pts,name)=>`${SITE}#utfordring-${day.replace(/-/g,'')}-${pts}${name?'-'+encodeURIComponent(name):''}`;
function readDare(h){const m=h.match(/^utfordring-(\d{4})(\d\d)(\d\d)-(\d{1,4})(?:-(.*))?$/);if(!m||+m[4]>5000||m[4]%100)return null;
  let name='';try{name=decodeURIComponent(m[5]||'').replace(/\s+/g,' ').trim().slice(0,24)}catch{}
  return{day:m.slice(1,4).join('-'),pts:+m[4],name}}
const dareNow=()=>{const d=ld('dare',null);const p=P();return d?.day===today()&&!(d.name===p.name&&d.pts===p.done[today()]?.pts)?d:null};
function dareBox(){const d=dareNow(),mine=P().done[today()]?.pts,who=esc(d?.name||'Vennen din');if(!d)return'';
  if(mine==null)return `<div class="igjen"><b>${who} kom til ${fmt(d.pts)} meter. Slår du?</b><span>Dere får de samme fem spørsmålene. Du har 25 sekunder på hvert.</span></div>`;
  return `<div class="igjen"><b>${mine>d.pts?`Du slo ${d.name?who:'vennen din'}!`:mine<d.pts?`${who} vant denne gangen`:'Dere kom like dypt!'}</b><span>Du: ${fmt(mine)} m · ${who}: ${fmt(d.pts)} m</span></div>`}
const TS={vanlig:'●',mindre:'◆',sjelden:'★',gull:'✦',ingen:'○'};
function shareText(r){const p=P(),st=streak(p);return `Dypdykk ${r.kind==='daily'?dshort(r.key):r.label}\n${fmt(r.pts)} meter · ${zoneOf(r.pts)[0]}\n${r.ans.map(a=>TS[a.tier]).join(' ')}${st&&!r.practice?`\n${st} ${st===1?'dag':'dager'} på rad`:''}\n${r.kind==='daily'&&!r.practice?`Slår du meg? ${dareUrl(r.key,r.pts,p.name)}`:SITE}`}
async function invite(e){
  const b=e.currentTarget,p=P(),dn=p.done[today()];
  try{await navigator.clipboard.writeText(dn?`Jeg kom til ${fmt(dn.pts)} meter i dagens dykk. Slår du meg? ${dareUrl(today(),dn.pts,p.name)}`:SITE)}catch{toast('Kopiering ble ikke tillatt her. Adressen er dypdykk.no');return}
  b.style.minWidth=b.offsetWidth+'px';b.textContent='Lenke kopiert';b.setAttribute('aria-live','polite');
  clearTimeout(b.t);b.t=setTimeout(()=>{b.textContent='Inviter en venn'},3000)}
async function shareCard(r){
  const p=P(),st=streak(p),z=zoneOf(r.pts),c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d');
  await document.fonts?.ready;
  const k=Math.min(1,r.pts/5000),grd=g.createLinearGradient(0,0,0,1350);grd.addColorStop(0,'#2FC6C9');grd.addColorStop(.35,'#0A5F92');grd.addColorStop(.75,k>.5?'#051A36':'#083D6B');grd.addColorStop(1,'#020817');g.fillStyle=grd;g.fillRect(0,0,1080,1350);
  for(let i=0;i<5;i++){g.fillStyle='rgba(242,250,255,.07)';g.beginPath();g.moveTo(120+i*190,0);g.lineTo(200+i*190,0);g.lineTo(320+i*200,700);g.lineTo(140+i*200,700);g.fill()}
  const img=new Image();img.src=FAVICON;await img.decode().catch(()=>{});g.drawImage(img,90,90,120,120);
  g.fillStyle='#F2FAFF';g.font='800 72px Unbounded, Figtree, sans-serif';g.fillText('Dypdykk',236,178);
  g.font='600 40px Figtree, sans-serif';g.fillStyle='#A4E9F5';g.fillText(r.kind==='daily'?dshort(r.key):r.label.slice(0,40),90,320);
  g.fillStyle='#F2FAFF';g.font='800 210px Unbounded, Figtree, sans-serif';g.fillText(fmt(r.pts),80,560);g.font='700 70px Unbounded, Figtree, sans-serif';g.fillText('meter',90,660);
  g.fillStyle='#FFD166';g.font='700 56px Figtree, sans-serif';g.fillText(z[0],90,760);
  r.ans.forEach((a,i)=>{const x=150+i*190,y=930;g.beginPath();g.arc(x,y,60,0,7);g.fillStyle={vanlig:'#2D6E8C',mindre:'#18C9C2',sjelden:'#9B7BFF',gull:'#FFD166',ingen:'#3A4A5E'}[a.tier];g.fill();
    g.fillStyle='#08213B';g.font='800 44px Figtree, sans-serif';g.textAlign='center';g.fillText(a.pts?'+'+a.pts:'0',x,y+16);g.textAlign='left'});
  g.fillStyle='#F2FAFF';g.font='600 44px Figtree, sans-serif';g.fillText(`${r.ans.length} spørsmål fullført${st&&!r.practice?` · ${st} ${st===1?'dag':'dager'} på rad`:''}`,90,1110);
  g.fillStyle='#A4E9F5';g.font='500 36px Figtree, sans-serif';g.fillText(r.kind==='daily'&&!r.practice?'Slår du meg?':'Fem spørsmål. Hvor dypt kommer du?',90,1190);
  g.fillStyle='#FFD166';g.font='800 56px Unbounded, Figtree, sans-serif';g.fillText('dypdykk.no',88,1265);
  const blob=await new Promise(res=>c.toBlob(res,'image/png')),file=new File([blob],'dypdykk.png',{type:'image/png'});
  try{if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],text:shareText(r)});return}}catch(e){if(e.name==='AbortError')return}
  const url=URL.createObjectURL(blob);const{el}=dialog(`<h2>Del resultat</h2><img src="${url}" alt="Resultatkort: ${fmt(r.pts)} meter, ${esc(z[0])}" style="width:100%;border-radius:18px"><p class="small muted">Deling direkte fra spillet er ikke tilgjengelig her. Hold inne eller høyreklikk på bildet for å lagre det, eller kopier teksten.</p><button class="btn ghost" id="cp2">Kopier resultat</button>`,'Del resultat');
  $('#cp2',el).onclick=async()=>{try{await navigator.clipboard.writeText(shareText(r));toast('Kopiert.')}catch{toast('Kopiering ble ikke tillatt her.')}}}

/* ---------- Dykkerjournal ---------- */
V.journal=()=>{
  const p=P(),st=streak(p),deep=deepest(p),z=zoneOf(deep),n=p.hist.length,avg=n?p.hist.reduce((s,h)=>s+h.pts,0)/n:0;
  const favs=Object.entries(p.cats).sort((a,b)=>b[1]-a[1]).slice(0,3),days=Array.from({length:14},(_,i)=>addDays(today(),i-13)),last=Object.keys(p.done).sort().at(-1),next=MILES.find(m=>m>st);
  const latest=REW.filter(w=>p.rew[w.id]).sort((a,b)=>p.rew[b.id].localeCompare(p.rew[a.id]))[0];
  app.innerHTML=`<section class="jhead"><div class="wrap"><div class="who">${avatar(coatOf(p),84)}<div><h1 style="margin:0">${esc(p.name||'Dykkerjournal')}</h1><p class="muted" style="margin:.2em 0 0">${p.name?'Dykkerjournal':'Gi dykkeren din et navn nedenfor.'}${latest?` · siste merke: ${esc(latest.n)}`:''}</p></div></div></div></section>
  <section class="sec"><div class="wrap"><div class="jgrid"><div class="card gaugecard"><h2>Dypeste dykk</h2>
    <div class="gauge" aria-hidden="true">${ZONES.map(([nm,m],i)=>`<div class="gz z${i}" style="height:${((ZONES[i+1]?.[1]??5000)-m)/50}%"><span>${nm}</span></div>`).join('')}<i class="mark" style="top:${deep/50}%"><b>${fmt(deep)} m</b></i></div>
    <p>${deep?`Din dypeste rekord er ${fmt(deep)} meter, i ${z[0].toLowerCase()==='dypeste punkt'?'havets dypeste punkt':z[0]}.`:'Ingen dykk ennå.'}</p></div>
   <div><div class="kpi"><div><span class="small muted">Dagens dykk</span><b>${p.done[today()]?fmt(p.done[today()].pts)+' m':'—'}</b></div><div><span class="small muted">Totalt antall dykk</span><b>${n}</b></div>
    <div><span class="small muted">Streak</span><b>${st} ${bubbles(st)}</b></div><div><span class="small muted">Lengste streak</span><b>${longest(p)}</b></div><div><span class="small muted">Beste dagsdykk</span><b>${fmt(bestDaily(p))} m</b></div><div><span class="small muted">Snittdybde</span><b>${fmt(avg)} m</b></div>
    <div><span class="small muted">Sjeldne funn</span><b>${p.coll.length}</b></div><div><span class="small muted">Favorittkategorier</span><b class="kt">${favs.map(f=>CATS[f[0]].n).join(', ')||'—'}</b></div></div>
    <h3 style="margin-top:20px">Siste 14 dager</h3><div class="streak" aria-label="Dagsdykk de siste 14 dagene">${days.map(d=>`<i class="${p.done[d]?'on':''}" title="${dnice(d)}${p.done[d]?': '+p.done[d].pts+' m':''}"></i>`).join('')}</div>
    <p class="small muted">${last?`Sist fullførte dagsdykk: ${dnice(last)}.`:''} ${next?`Neste milepæl: ${next} dager på rad.`:''}</p>
    <div class="miles">${MILES.map(m=>`<span class="${longest(p)>=m?'got':''}">${m}</span>`).join('')}</div></div></div>
  <h2 style="margin-top:34px">Undervannssamlingen</h2><p class="muted">${Object.keys(p.rew).length} av ${REW.length} gjenstander. Belønningene er kosmetiske og gir aldri ekstra poeng.</p>
  <div class="cab">${REW.map(w=>{const got=p.rew[w.id];return `<div class="trophy ${got?'':'off'}">${item(w.k,w.m,!got)}<b>${w.n}</b><span class="small">${esc(w.d)}</span><span class="small muted">${got?'Låst opp '+esc(dshort(got)):'Låst'}</span></div>`}).join('')}</div>
  <h2 style="margin-top:34px">Drakt og livline</h2><div class="cos">${COS.map(c=>{const ok=c.ok(p),on=(c.t==='trail'?p.trail:p.coat)===c.id;
    return `<button data-c="${c.t}:${c.id}" aria-pressed="${on}" ${ok?'':'disabled'}>${c.t==='coat'?avatar(c.id,36):`<span class="dot" style="background:${c.v}"></span>`}<span><b>${c.n}</b><br><span class="small muted">${ok?'Låst opp':c.need}</span></span></button>`}).join('')}</div>
  <h2 style="margin-top:34px">Innstillinger</h2><div class="card"><label for="nm" class="small">Dykkernavn</label><input id="nm" class="f" type="text" maxlength="24" value="${esc(p.name)}" placeholder="Velg et navn" style="max-width:360px">
    <p style="margin-top:14px"><button class="btn ghost" id="snd"></button> <a class="btn ghost" href="#venner">Vennegrupper</a> ${window.NET?.ok?`<button class="btn ghost" id="ac">${window.isAcct?.()?'Kontoinnstillinger':'Logg inn eller opprett konto'}</button>`:''}</p>
    <p class="small muted">${window.isAcct?.()?'Journalen lagres på kontoen din.':'Journalen lagres i denne nettleseren. Med konto følger den deg mellom enheter.'}</p></div>
  <h2 style="margin-top:34px">Tidligere dykk</h2><div class="scroll"><table class="stack"><thead><tr><th>Dato</th><th>Dykk</th><th>Dybde</th></tr></thead><tbody>${p.hist.slice(0,40).map(h=>`<tr><td>${esc(h.d)}</td><td>${esc(h.label)}${h.practice?' (øving)':''}</td><td>${fmt(h.pts)} m${h.pts===5000&&!h.practice?' · maks, utelatt fra topplisten':''}</td></tr>`).join('')||'<tr><td colspan="3" class="muted">Ingen dykk ennå.</td></tr>'}</tbody></table></div>
  <div class="jgrid two" style="margin-top:28px"><div><h2>Dykkerdueller</h2>${p.duels.length?`<ul class="qs">${p.duels.slice(0,10).map(d=>`<li>${esc(d.d)} · ${esc(d.vs)} · ${d.won==null?'spilt på samme enhet':d.won?'vunnet':'tapt'} · ${fmt(d.pts[0])}–${fmt(d.pts[1])}</li>`).join('')}</ul>`:'<p class="muted">Ingen dueller ennå.</p>'}</div>
   <div><h2>Gruppedykk</h2>${p.groups.length?`<ul class="qs">${p.groups.slice(0,10).map(g=>`<li>${esc(g.d)} · ${esc(g.label)} · ${g.place?g.place+'. plass av '+g.n:'vert'}${g.pts!=null?' · '+fmt(g.pts)+' m':''}</li>`).join('')}</ul>`:'<p class="muted">Ingen gruppedykk ennå.</p>'}</div></div>
  </div></section>`;
  $('#nm').onchange=e=>{const q=P();q.name=e.target.value.trim().slice(0,24);saveP(q);window.drawAcct?.();toast('Navnet er lagret.')};
  sndToggle($('#snd'));$('#ac')&&($('#ac').onclick=()=>acct());
  document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const q=P(),[t,id]=b.dataset.c.split(':');if(t==='trail')q.trail=id;else q.coat=id;saveP(q);render()})};

/* ---------- arkiv ---------- */
V.arkiv=()=>{
  const p=P(),days=[];for(let d=today();d>=LAUNCH;d=addDays(d,-1))days.push(d);
  app.innerHTML=`<section class="sec"><div class="wrap"><h1>Tidligere dykk</h1><p class="muted">Alle dagsdykk siden Dypdykk startet ${dnice(LAUNCH)}. Et gammelt dykk spilles som øving og endrer aldri et tellende resultat.</p>
  <div class="filters"><label>Dato<input type="date" id="fd" class="f" min="${LAUNCH}" max="${today()}"></label><label>Kategori<select id="fc" class="f"><option value="">Alle</option>${Object.entries(CATS).filter(([c])=>c!=='blanding').map(([c,o])=>`<option value="${c}">${o.n}</option>`).join('')}</select></label>
   <label>Nivå<select id="fl" class="f"><option value="">Alle</option><option value="1">Lett</option><option value="2">Middels</option><option value="3">Vanskelig</option></select></label><label>Status<select id="fs" class="f"><option value="">Alle</option><option value="1">Fullført</option><option value="0">Ikke fullført</option></select></label></div>
  <div class="qlist" id="al"></div></div></section>`;
  const draw=()=>{const fd=$('#fd').value,fc=$('#fc').value,fl=$('#fl').value,fs=$('#fs').value;
    const rows=days.filter(d=>{const ids=dailyIds(d);return(!fd||d===fd)&&(!fc||ids.some(i=>meta(i).cat===fc))&&(!fl||ids.some(i=>meta(i).lvl==fl))&&(!fs||!!p.done[d]===(fs==='1'))});
    $('#al').innerHTML=rows.map(d=>{const ids=dailyIds(d),dn=p.done[d];return `<div class="qrow"><span class="num">${d.slice(8)}.${d.slice(5,7)}</span><div><b>${esc(dailyName(ids))}</b><br><span class="small muted">${dnice(d)}${dn?` · fullført: ${fmt(dn.pts)} m`:' · ikke fullført'}</span></div><button class="btn ${d===today()&&!dn?'cta':'ghost'}" data-d="${d}">${d===today()&&!dn?'Dykk':'Øv'}</button></div>`}).join('')||'<p class="muted">Ingen dykk passer filteret.</p>';
    document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const d=b.dataset.d,ids=dailyIds(d);if(d===today())start('daily',d,ids,dailyName(ids));else start('arkiv',d,ids,'Øvingsdykk '+dshort(d))})};
  ['#fd','#fc','#fl','#fs'].forEach(s=>$(s).onchange=draw);draw()};

V.regler=()=>{app.innerHTML=`<section class="sec"><div class="wrap" style="max-width:760px"><h1>Regler</h1>
  <h3>Dagens dykk</h3><p>Fem spørsmål fra fem kategorier, de samme for alle samme dag. Du har 25 sekunder per spørsmål. Enter sender svaret. Etter hvert svar ser du sjeldenheten og hvor mange meter det ga.</p>
  <h3>Feil svar</h3><p>Står svaret ikke i svarbanken, kan du prøve igjen så mange ganger du vil, til tiden er ute. Feil svar gir ingen straff. Et navn som kan bety flere svar, får du velge mellom.</p>
  <h3>Autoretting</h3><p>En tydelig skrivefeil rettes til det eneste svaret den kan bety, og du ser «Rettet fra …» med knappen Angre til du går videre. Et gyldig svar rettes aldri om til et annet. Reglene er like for alle moduser.</p>
  <h3>Gyldighet og sjeldenhet</h3><p>Gyldig betyr at svaret oppfyller kriteriene i spørsmålet. Sjeldenhet sier hvor få som kommer på det. Vanlig svar 100 m, mindre vanlig 200 m, sjeldent 400 m. Hvert spørsmål har dessuten ett skjult gullsvar som gir 1 000 m. Gullsvaret byttes hver dag og er det samme for alle. Ett poeng er én meter, og 5 000 meter er maks. Inntil det finnes nok svar fra ekte spillere, er sjeldenheten et redaksjonelt anslag ut fra hvor kjent svaret er (antall språk med Wikipedia-artikkel). Verdiene er faste for hver versjon av en svarbank og endres aldri midt i en runde. Ingen prosentandeler vises før de bygger på ekte spillerdata.</p>
  <h3>Toppliste</h3><p>Et dykk på nøyaktig 5 000 meter (1 000 poeng på alle fem) vises ikke på den offentlige topplisten. Det lagres i journalen din og merkes som utelatt etter spillregelen. Poengsummen alene sier ikke at noen har jukset.</p>
  <h3>Foreslå svar</h3><p>Etter dykket kan du foreslå svar som mangler. Får du et avvist svar godkjent til dagens dykk, oppdateres poengene og topplisten. Du får beskjed neste gang du er innom. Godkjente forslag gjelder i svarbanken fra neste dag.</p>
  <h3>Svarbankene</h3><p>De fleste svarene er hentet fra Wikidata fordi de oppfyller kriteriene. Hverdagsspørsmål som «skolesekk» og «kiosk» har egne lister vi har skrevet selv. I Wikidata-bankene er svarene valgt automatisk, og navnevarianter på flere språk teller som samme svar. De er kontrollert automatisk, ikke lest gjennom av et menneske ett for ett, så feil i Wikidata kan slippe gjennom.</p></div></section>`};

/* Dykkerduell: se js/duell.js */
/* ---------- redaktør ---------- */
V.redaktor=()=>{
  const p=P();
  app.innerHTML=`<section class="sec"><div class="wrap"><h1>Redaktør</h1>
  <p class="muted">Faktiske tall fra svarbankene. Svar med Wikidata-ID oppfyller spørsmålets kriterier der. Vi bruker også offentlige registre og egne lister. Bankene er kontrollert automatisk, ikke lest gjennom svar for svar. Nivå S, A og B er redaksjonelle vurderinger, ikke tall fra spillere, og bare de brukes i dagens dykk.</p>
  <div class="kpi"><div><span class="small muted">Spørsmål</span><b>${IDX.length}</b></div><div><span class="small muted">Godkjente svar inkl. innlastede tillegg</span><b id="totalAnswers">${fmt(IDX.reduce((s,b)=>s+(BANK[b.id]?BANK[b.id].a.length+(BANK[b.id].catalogue?.size||0):b.n),0))}</b></div><div><span class="small muted">Kandidater</span><b>0</b></div><div><span class="small muted">Forslag fra deg</span><b>${p.reports.length}</b></div></div>
  <p><button class="btn teal" id="all">Last alle banker for varianter og uklare navn</button></p>
  <div class="scroll"><table><thead><tr><th>Spørsmål</th><th>Kategori</th><th>Nivå</th><th>Vurdering</th><th>Godkjente</th><th>Varianter</th><th>Uklare navn</th><th>Bygget</th></tr></thead><tbody id="tb"></tbody></table></div>
  <h2 style="margin-top:28px">Dine forslag</h2><p class="small muted">Et forslag gir aldri poeng eller legger svaret inn automatisk.</p>
  <div class="scroll"><table class="stack"><thead><tr><th>Dato</th><th>Spørsmål</th><th>Forslag</th></tr></thead><tbody>${p.reports.map(x=>`<tr><td>${esc(x.d)}</td><td>${esc(x.q)}</td><td>${esc(x.t)}</td></tr>`).join('')||'<tr><td colspan="3" class="muted">Ingen forslag.</td></tr>'}</tbody></table></div><div id="adm"></div></div></section>`;window.adminKvalitet?.($('#adm'));
  const rows=()=>{$('#tb').innerHTML=IDX.map(b=>{const B=BANK[b.id];return `<tr><td>${esc(b.q)}</td><td>${CATS[b.cat].n}</td><td>${['Lett','Middels','Vanskelig'][b.lvl-1]}</td><td>${b.k||'–'}</td><td>${fmt(B?B.a.length+(B.catalogue?.size||0):b.n)}</td><td>${B?fmt(B.map.size+(B.catalogue?.size||0)):'–'}</td><td>${B?fmt(B.amb.size):'–'}</td><td>${esc(b.made)}</td></tr>`}).join('')};rows();
  $('#all').onclick=async e=>{e.target.disabled=true;let k=0;for(const b of IDX){await loadBank(b.id).catch(()=>{});e.target.textContent=`Laster ${++k} av ${IDX.length} …`}rows();$('#totalAnswers').textContent=fmt(IDX.reduce((s,b)=>s+(BANK[b.id]?BANK[b.id].a.length+(BANK[b.id].catalogue?.size||0):b.n),0));e.target.textContent=IDX.every(b=>BANK[b.id]?.extended)?'Alle banker lastet':'Noen banker mangler'}};

/* ---------- oppstart ---------- */
async function boot(d){
  if(!S.run&&d?.run)S.run=d.run;
  // Bytt bare ubesvarte filmspørsmål i dagens påbegynte runde.
  if(S.run?.kind==='daily'&&S.run.key==='2026-12-30'&&S.run.phase!=='end'&&Array.isArray(S.run.ids)&&!S.run.ids.includes('norskfilm')){
    const r=S.run,j=r.ids.findIndex((id,i)=>i>=r.ans.length&&['filmscifi','filmdansk'].includes(id));
    if(j>=0){r.ids[j]='norskfilm';if(j===r.i){r.draft='';r.miss=[]}saveRun()}
  }
  sndToggle($('#sndf'));
  try{await loadIdx()}catch{app.innerHTML='<div class="wrap sec"><h2>Svarbankene kunne ikke lastes</h2><p>Last siden på nytt for å prøve igjen.</p></div>';return}
  if(S.run&&S.run.phase!=='end'&&S.run.kind==='daily'&&S.run.key!==today())S.run=null;
  loadOrd();$('#playnow').onclick=e=>{e.preventDefault();playNow()};
  // Rom og sider med serverdata venter på spillserveren; resten vises med en gang
  // Ved rask indekslasting kan nettmodulen fortsatt være på vei inn.
  if(document.readyState==='loading')await new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true}));
  const net=S.netReady=window.netInit?.()||Promise.resolve(),h=location.hash.slice(1);
  if(/^(gd|duell|gruppe)-/.test(h)||h==='spill'||h==='resultat')await net.catch(()=>{});
  render();await net;
  if(window.NET?.ok&&/^(hjem|toppliste|journal|venner|gruppedykk|lagspill|profil|besok|meldinger|admin.*)?$/.test(location.hash.slice(1)))render()}
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
