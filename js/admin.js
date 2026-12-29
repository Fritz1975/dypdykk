/* Dypdykk – adminpanel (#admin). Bare visningen: serveren avgjør tilgangen i hver funksjon (is_admin). */
(()=>{
const TABS={admin:'Oversikt','admin-vurderinger':'Vurderinger','admin-kart':'Kart','admin-spillere':'Spillere','admin-meldinger':'Meldinger','admin-innhold':'Spørsmål'},
  SITES={dypdykk:'Dypdykk',tidsdykk:'Tidsdykk',begge:'Begge'},VISIT0='2026-12-26',RES0='2026-12-19'; // første dag med besøksteller og med resultater
const A={site:'dypdykk',dager:30,sted:null,data:null,t:0,uid:null,map:null};
const pubRpc=async f=>{const r=await sb.schema('public').rpc(f);if(r.error)throw r.error;return r.data};
const T=d=>new Date(d+'T12:00:00'),oslo=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Oslo'}),
  back=n=>{const t=T(oslo());t.setDate(t.getDate()-n);return dstr(t)},siste=n=>[...Array(n).keys()].map(i=>back(n-1-i)),
  dag=d=>T(d).toLocaleDateString('nb-NO',{weekday:'short',day:'numeric',month:'short'}),
  pst=(a,b)=>{const p=b?100*a/b:0;return p&&p<1?'under 1 %':Math.round(p)+' %'},tall=v=>v==null?'–':fmt(+v);
const land=new Intl.DisplayNames(['nb'],{type:'region'}),
  navn=p=>p==='#NO'?'Norge, ukjent sted':p==='#?'?'Ukjent':p[0]==='#'?land.of(p.slice(1)):p;

const CSS=`.adm h1{margin:0}.adm h2{margin-top:30px}.adm .ah{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.adm .at{display:flex;gap:6px;overflow-x:auto;margin:16px 0 20px;padding:4px 4px 10px;border-bottom:1px solid var(--line)}
.adm .at{scrollbar-width:none}.adm .at a{flex:none;padding:10px 16px;border-radius:12px;text-decoration:none;color:var(--ink);font-weight:700}.adm .at a:hover{background:var(--card)}.adm .at a[aria-current]{background:var(--turkis);color:#04201d}
.adm .at i{font-style:normal;margin-left:7px;padding:1px 8px;border-radius:99px;background:#d72848;color:#fff;font-size:13px}.adm .at i:empty{display:none}
.adm .av{display:flex;gap:8px 18px;flex-wrap:wrap;margin-bottom:16px}.adm .seg{display:inline-flex;padding:4px;border-radius:14px;background:var(--card)}
.adm .seg button{min-height:40px;padding:0 14px;border:0;border-radius:10px;background:none;font-weight:700;font-size:15px}.adm .seg button[aria-pressed=true]{background:var(--lys);color:var(--mork)}
.adm .kpi small{display:block;color:var(--soft);font-size:14px}
.adm .a2{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr));margin-top:16px}.adm .a2 h2,.adm .card h2{margin:0;font-size:19px}
.adm .bars{display:flex;align-items:flex-end;gap:2px;height:150px;margin-top:10px;border-bottom:1px solid var(--line)}.adm .bars.lav{height:80px}
.adm .bars div{flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;gap:2px;cursor:pointer}.adm .bars i{display:block;border-radius:4px 4px 0 0;background:var(--turkis)}.adm .bars i+i{border-radius:0;background:var(--gul)}
.adm .bars div:hover i,.adm .bars .on i{filter:brightness(1.35)}.adm .bx{display:flex;justify-content:space-between;color:var(--soft);font-size:13px;margin-top:5px}.adm .br{min-height:24px;margin:8px 0 0}
.adm .key{display:flex;gap:16px;font-size:14px;color:var(--soft)}.adm .key span::before{content:'';display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:6px;background:var(--turkis)}.adm .key span+span::before{background:var(--gul)}
.adm .kg{display:grid;gap:16px;align-items:start}#akart{height:min(62vh,560px);border-radius:18px;border:1px solid var(--line);background:#c3d0da;color:#08213B;z-index:0;isolation:isolate}
@media(min-width:900px){.adm .kg{grid-template-columns:minmax(0,1.5fr) minmax(300px,1fr)}#akart{height:640px}.adm .stl{max-height:640px;overflow:auto}}
#akart .leaflet-tile-pane{filter:saturate(.7) brightness(.94)}#akart a{color:#08213B}
#akart .stn{background:rgba(6,24,43,.85);border:0;box-shadow:none;color:#fff;font:700 13px Figtree,sans-serif;padding:2px 7px;border-radius:7px}#akart .stn::before{display:none}#akart .stn.skjul{display:none}
.adm .stl button{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:14px;width:100%;min-height:44px;align-items:center;padding:8px 12px;border:0;border-bottom:1px solid var(--line);background:none;text-align:left;font-size:15px}
.adm .stl button::before{content:'';position:absolute;inset:4px auto 4px 0;width:var(--w);border-radius:8px;background:rgba(24,201,194,.16)}.adm .stl button>*{position:relative}.adm .stl button:hover{background:var(--card)}.adm .stl button[aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--turkis);border-radius:10px}
.adm .stl span:last-child{min-width:3.6em;text-align:right;color:var(--soft)}.adm .det{margin-bottom:14px}.adm .det .dh{display:flex;justify-content:space-between;gap:10px;align-items:start}.adm .det .kpi{margin-top:12px;grid-template-columns:repeat(3,minmax(0,1fr))}.adm .det .kpi div{padding:10px}.adm .det .kpi b{font-size:19px}`;

/* Søylediagram. rows: [{d,v:[…]}]. Trykk eller pek på en dag for tallet; samme tall finnes i tabellen under */
function bars(rows,txt,lav){const mx=Math.max(1,...rows.map(r=>r.v.reduce((a,b)=>a+b,0)));
  return `<figure class="bfig" style="margin:0"><p class="br small" aria-live="polite">${txt(rows.at(-1))}</p><div class="bars ${lav?'lav':''}" aria-hidden="true">${rows.map(r=>`<div data-t="${esc(txt(r))}">${r.v.map(v=>`<i style="height:${v?Math.max(3,96*v/mx):0}%"></i>`).reverse().join('')}</div>`).join('')}</div>
    <div class="bx" aria-hidden="true"><span>${dag(rows[0].d)}</span><span>${dag(rows.at(-1).d)}</span></div></figure>`}
function bindBars(el){el.querySelectorAll('.bars div').forEach(b=>b.onpointerenter=b.onclick=()=>{b.parentNode.querySelector('.on')?.classList.remove('on');b.classList.add('on');b.closest('.bfig').querySelector('.br').textContent=b.dataset.t})}
const tab=(h,rows)=>`<div class="scroll"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const seg=(k,o,l)=>`<div class="seg" role="group" aria-label="${l}">${Object.entries(o).map(([v,n])=>`<button data-seg="${k}" data-v="${v}" aria-pressed="${String(A[k])===v}">${n}</button>`).join('')}</div>`;

async function hent(){if(A.data&&A.uid===me?.id&&Date.now()-A.t<60000)return A.data;
  const uid=me?.id,dd=siste(30).filter(d=>d>=RES0),ok=p=>Promise.resolve(p).catch(e=>(console.warn(e),null));
  const[besok,sted,spill,ulest,sist,vurd,...done]=await Promise.all([ok(pubRpc('visit_stats')),ok(pubRpc('visit_map')),ok(rpc('player_summary')),ok(rpc('contact_unread',{})),ok(rpc('last_dives',{})),ok(rpc('feedback_admin',{})),...dd.map(d=>ok(rpc('day_count',{p_day:d})))]);
  A.uid=uid;A.t=Date.now();return A.data={besok,sted,spill,ulest,sist,vurd,done:Object.fromEntries(dd.map((d,i)=>[d,done[i]]))}}

async function vis(h){const her=()=>(location.hash.slice(1)||'hjem')===h;A.map?.remove();A.map=null;
  if(!$('#admcss'))document.head.insertAdjacentHTML('beforeend',`<style id="admcss">${CSS}</style>`);
  const ramme=x=>app.innerHTML=`<section class="sec"><div class="wrap adm">${x}</div></section>`;
  if(!A.data)ramme('<h1>Adminpanel</h1><p>Henter tallene …</p>');if(!NET.ok)return;
  let adm=false;try{adm=isAcct()&&await pubRpc('is_admin')}catch(e){console.warn(e)}
  if(!her())return;
  if(!adm){A.data=null;ramme(`<h1>Adminpanel</h1><p>Denne siden er bare for administratoren av Dypdykk.</p>${isAcct()?'':'<button class="btn cta" id="bi">Logg inn</button>'}`);$('#bi')&&($('#bi').onclick=()=>acct('inn'));return}
  const D=await hent();if(!her()||!isAcct())return;
  ramme(`<div class="ah"><h1>Adminpanel</h1><button class="btn ghost sm" id="opp">Oppdater</button></div>
    <nav class="at" aria-label="Adminpanel">${Object.entries(TABS).map(([k,n])=>`<a href="#${k}" ${k===h?'aria-current="page"':''}>${n}${k==='admin-meldinger'?`<i id="uls">${D.ulest||''}</i>`:''}</a>`).join('')}</nav><div id="ab"></div>`);
  const na=$('.adm .at'),ak=$('[aria-current]',na);na.scrollLeft=ak.offsetLeft-na.offsetLeft-60;
  $('#opp').onclick=()=>{A.t=0;vis(h)};
  const uls=$('#uls'),puls=async()=>{if(!uls.isConnected)return;try{uls.textContent=await rpc('contact_unread',{})||''}catch{}setTimeout(puls,30000)};setTimeout(puls,30000);
  ({admin:oversikt,'admin-vurderinger':vurderinger,'admin-kart':kart,'admin-spillere':spillere,'admin-meldinger':b=>adminInbox(b),'admin-innhold':innhold})[h]($('#ab'),D)}
function segs(b,D,f){b.querySelectorAll('[data-seg]').forEach(x=>x.onclick=()=>{const k=x.dataset.seg;A[k]=k==='dager'?+x.dataset.v:x.dataset.v;f(b,D);b.querySelector(`[data-seg="${k}"][data-v="${x.dataset.v}"]`).focus()});bindBars(b)}
const paa=s=>A.site==='begge'||s===A.site;

// Klokkeslettet er norsk tid uansett hvor administratoren er
const kl=(t,u='')=>{if(!t)return['–',u];const o=f=>new Date(t).toLocaleString('sv-SE',{timeZone:'Europe/Oslo',...f}),d=o({dateStyle:'short'});
  return[o({timeStyle:'short'}),(d===back(0)?'I dag':d===back(1)?'I går':dag(d))+(u&&' · '+u)]};
function oversikt(b,D){
  const R=(D.besok||[]).filter(x=>paa(x.site)),n=(p,d)=>D.besok&&R.filter(x=>x.period===p&&x.start===d).reduce((s,x)=>s+x.n,0),
    i=oslo(),mon=back((T(i).getDay()+6)%7),dager=siste(Math.min(30,Math.max(14,Math.round((T(i)-T(VISIT0))/864e5)+1))),dyp=A.site!=='tidsdykk',
    S=steder(D).slice(0,5),sum=steder(D).reduce((s,x)=>s+x.n,0),k=(t,v,u='')=>`<div><span class="small muted">${t}</span><b>${tall(v)}</b><small>${u}</small></div>`,
    kat=D.sist?.kat,sd=(t,v,u)=>{const[x,y]=kl(v,u);return `<div><span class="small muted">${t}</span><b>${x}</b><small>${y}</small></div>`},
    fl=(p,h,f)=>tab([h,'Besøkende'],[...new Set(R.filter(x=>x.period===p).map(x=>x.start))].map(d=>[f(d),fmt(n(p,d))]));
  b.innerHTML=`<div class="av">${seg('site',SITES,'Velg spill')}</div>
   <div class="kpi" style="margin-top:0">${k('Besøkende i dag',n('day',i),`I går: ${back(1)<VISIT0?'–':tall(n('day',back(1)))}`)}${k('Denne uken',n('week',mon))}${k('Denne måneden',n('month',i.slice(0,8)+'01'))}
    ${dyp?k('Fullført dagens dykk',D.done[i],`I går: ${tall(D.done[back(1)])}`)+sd('Siste dykk i Dagens',D.sist?.dag)+sd('Siste dykk i kategorier',kat?.t,kat?esc(CATS[kat.cat]?.n||kat.cat):'')+k('Unike spillere',D.spill?.players,D.spill?`${fmt(D.spill.players-D.spill.guests)} med konto`:''):''}${k('Uleste meldinger',D.ulest,'<a href="#admin-meldinger">Åpne innboksen</a>')}</div>
   <div class="a2"><div class="card"><h2>Besøkende per dag</h2>${bars(dager.map(d=>({d,v:[n('day',d)||0]})),r=>r.d<VISIT0?`${dag(r.d)}: ikke talt ennå`:`${dag(r.d)}: ${fmt(r.v[0])} besøkende`)}</div>
    ${dyp?`<div class="card"><h2>Fullførte dagens dykk</h2>${bars(dager.map(d=>({d,v:[+D.done[d]||0]})),r=>r.d<RES0?`${dag(r.d)}: ingen tall`:`${dag(r.d)}: ${fmt(r.v[0])} fullførte`)}</div>`:''}
    <div class="card"><div class="ah"><h2>Hvor de kommer fra</h2><a href="#admin-kart">Åpne kartet</a></div><div class="stl" style="margin-top:10px">${S.map(x=>rad(x,sum,S[0].n)).join('')||'<p class="muted">Ingen steder er telt ennå.</p>'}</div></div></div>
   <details style="margin-top:22px"><summary><b>Alle tall i tabell</b></summary>
    ${tab(['Dag','Besøkende',...dyp?['Fullførte dagens dykk']:[]],[...dager].reverse().map(d=>[dag(d),d<VISIT0?'–':tall(n('day',d)),...dyp?[tall(D.done[d])]:[]]))}
    ${fl('week','Uke fra',dag)}${fl('month','Måned',d=>T(d).toLocaleDateString('nb-NO',{month:'long',year:'numeric'}))}</details>
   <p class="small muted">Besøk telles fra 26. desember 2026. Hver nettleser telles én gang per dag, uke og måned, så samme person på mobil og Mac blir to. Tallene hentes på nytt når du trykker Oppdater.</p>`;
  segs(b,D,oversikt);b.querySelectorAll('[data-s]').forEach(x=>x.onclick=()=>{A.sted=x.dataset.s;location.hash='admin-kart'})}

/* Steder i valgt spill og periode, begge spill slått sammen per sted. d: {dag: antall} */
function steder(D){const fra=back(A.dager-1),M={};
  for(const r of(D.sted||[]).filter(r=>paa(r.site))){const s=M[r.place]||={place:r.place,lat:r.lat,lon:r.lon,n:0,d:{},site:{}};
    for(const[d,n]of Object.entries(r.d||{}))if(d>=fra){s.n+=n;s.d[d]=(s.d[d]||0)+n;s.site[r.site]=(s.site[r.site]||0)+n}}
  return Object.values(M).filter(s=>s.n).sort((a,b)=>(a.place==='#?')-(b.place==='#?')||b.n-a.n||navn(a.place).localeCompare(navn(b.place),'nb'))}
const rad=(x,sum,mx)=>`<button data-s="${esc(x.place)}" aria-pressed="${A.sted===x.place}" style="--w:${100*x.n/mx}%"><span>${esc(navn(x.place))}</span><b>${fmt(x.n)}</b><span>${pst(x.n,sum)}</span></button>`;

// Leaflet hentes bare når administratoren åpner kartet. integrity stopper filen hvis den er endret
const leaflet=()=>window.L?.map?Promise.resolve():new Promise((ok,nei)=>{const u='https://unpkg.com/leaflet@1.9.4/dist/leaflet.',
  c=Object.assign(document.createElement('link'),{rel:'stylesheet',href:u+'css',integrity:'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=',crossOrigin:''}),
  s=Object.assign(document.createElement('script'),{src:u+'js',integrity:'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=',crossOrigin:'',onload:ok,onerror:nei});document.head.append(c,s)});
const NORGE=[[57.8,4.4],[71.3,31.3]];
function kart(b,D){A.map?.remove();A.map=null;
  const S=steder(D),sum=S.reduce((s,x)=>s+x.n,0),punkt={};if(!S.some(x=>x.place===A.sted))A.sted=null;
  b.innerHTML=`<div class="av">${seg('site',SITES,'Velg spill')}${seg('dager',{1:'I dag',7:'7 dager',30:'30 dager'},'Velg periode')}</div>
   <div class="kg"><div><div id="akart" aria-label="Kart over Norge. De samme stedene står i listen."></div><p class="row" style="margin-top:10px"><button class="btn ghost sm" id="hele">Vis hele Norge</button></p></div>
    <div><div id="det"></div><p class="small muted" style="margin:0 0 6px">${fmt(sum)} besøk fra ${fmt(S.length)} steder. Trykk på et sted for detaljer.</p><div class="stl">${S.map(x=>rad(x,sum,S[0].n)).join('')||'<p class="muted">Ingen besøk i perioden.</p>'}</div></div></div>
   <p class="small muted">Stedet er et anslag ut fra nettadressen: land er ofte riktig, by bommer ofte, og sirkelen står midt i byen, ikke der spilleren bor. Mobilnett vises gjerne som Oslo, og Telenor-kunder uten kjent sted som «Norge, ukjent sted». Andre land står bare i listen. Stedsdata: <a href="https://db-ip.com">IP Geolocation by DB-IP</a>.</p>`;
  segs(b,D,kart);
  const stil=x=>({radius:9+15*Math.sqrt(x.n/Math.max(...S.filter(y=>y.lat!=null).map(y=>y.n))),color:A.sted===x.place?'#fff':'#FF6B61',weight:A.sted===x.place?3:1.5,fillColor:A.sted===x.place?'#FFD166':'#FF6B61',fillOpacity:.75});
  // Navnene vises så lenge de ikke havner oppå hverandre; zoom inn for å se flere
  const navnene=()=>{const satt=[];for(const x of[...S].sort((a,b)=>(b.place===A.sted)-(a.place===A.sted))){const m=punkt[x.place];if(!m)continue;const p=A.map.latLngToContainerPoint(m.getLatLng()),w=navn(x.place).length*8+16,x0=p.x+m.getRadius(),fri=satt.every(q=>Math.abs(q.y-p.y)>24||q.x>x0+w||q.x+q.w<x0);
    if(fri)satt.push({x:x0,y:p.y,w});m.getTooltip().getElement()?.classList.toggle('skjul',!fri)}};
  function velg(p,flytt){A.sted=p;const x=S.find(y=>y.place===p),det=b.querySelector('#det');
    b.querySelectorAll('[data-s]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.s===p));
    for(const y of S)punkt[y.place]?.setStyle(stil(y));if(A.map){punkt[p]?.bringToFront();if(flytt&&punkt[p])A.map.flyTo(punkt[p].getLatLng(),Math.max(9,A.map.getZoom()),{animate:!calm(),duration:.8});navnene()}
    if(!x){det.innerHTML='';return}
    const dd=siste(Math.max(7,A.dager)),sett=Object.keys(x.d).sort(),nr=S.indexOf(x)+1;
    det.innerHTML=`<div class="card det"><div class="dh"><div><h2>${esc(navn(p))}</h2><span class="small muted">${p[0]!=='#'?'Norge':p==='#?'?'Stedet kunne ikke slås opp':p==='#NO'?'Byen er ikke kjent':'Utenfor kartet'}</span></div><button class="btn ghost sm" aria-label="Lukk ${esc(navn(p))}">✕</button></div>
      <div class="kpi"><div><span class="small muted">Besøk</span><b>${fmt(x.n)}</b></div><div><span class="small muted">Andel</span><b>${pst(x.n,sum)}</b></div><div><span class="small muted">Plass</span><b>${nr}.</b></div></div>
      ${bars(dd.map(d=>({d,v:[x.d[d]||0]})),r=>`${dag(r.d)}: ${fmt(r.v[0])} besøk`,1)}
      <p class="small" style="margin:10px 0 0">${A.site==='begge'?Object.entries(x.site).map(([s,n])=>`${SITES[s]}: ${fmt(n)}`).join(' · ')+'<br>':''}Besøk på ${sett.length} ${sett.length===1?'dag':'dager'}, sist ${dag(sett.at(-1))}</p></div>`;
    det.querySelector('button').onclick=()=>velg(null);bindBars(det);
    if(matchMedia('(max-width:899px)').matches)(flytt&&punkt[p]?b.querySelector('#akart'):det).scrollIntoView({behavior:calm()?'instant':'smooth',block:flytt&&punkt[p]?'start':'nearest'})}
  b.querySelectorAll('.stl [data-s]').forEach(e=>e.onclick=()=>velg(e.dataset.s,true));
  if(A.sted)velg(A.sted);
  leaflet().then(()=>{const el=b.querySelector('#akart');if(!el?.isConnected||el._leaflet_id)return;
    // Største zoom er 11: stedet er bare kjent på bynivå
    const m=A.map=L.map(el,{minZoom:3,maxZoom:11,zoomSnap:.5,scrollWheelZoom:false,maxBounds:[[50,-15],[76,50]],zoomAnimation:!calm()});m.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
    m.zoomControl.setPosition('topright');m.zoomControl._zoomInButton.title='Zoom inn';m.zoomControl._zoomOutButton.title='Zoom ut';
    L.tileLayer('https://cache.kartverket.no/v1/wmts/1.0.0/topo/default/webmercator/{z}/{y}/{x}.png',{attribution:'© <a href="https://www.kartverket.no">Kartverket</a>'}).addTo(m);
    for(const x of S)if(x.lat!=null)punkt[x.place]=L.circleMarker([x.lat,x.lon],stil(x)).addTo(m).bindTooltip(esc(x.place),{permanent:true,direction:'right',offset:[stil(x).radius,0],className:'stn'}).on('click',()=>velg(x.place));
    // Rullehjulet zoomer først når kartet er i bruk, så siden kan rulles forbi
    m.on('mousedown focus',()=>m.scrollWheelZoom.enable());el.addEventListener('mouseleave',()=>m.scrollWheelZoom.disable());
    m.on('zoomend moveend',navnene);m.fitBounds(NORGE);b.querySelector('#hele').onclick=()=>m.flyToBounds(NORGE,{animate:!calm(),duration:.8});
    navnene();if(A.sted&&punkt[A.sted])velg(A.sted,true)
  }).catch(e=>{console.warn(e);const el=b.querySelector('#akart');if(el)el.outerHTML='<p class="card">Kartet kunne ikke lastes. Listen viser de samme tallene.</p>'})}

async function dagensListe(b){
 const box=document.createElement('section'),day=oslo();
 box.className='card';box.style.marginBottom='18px';b.prepend(box);
 const paint=({total,rows})=>{
  box.innerHTML=`<h2>Dagens dykk · ${fmt(total)} spillere</h2>`+rows.map(x=>`<div class="row" style="padding:10px 0"><strong>${esc(x.name)}</strong><span class="small">${fmt(x.pts)} m · ${new Date(x.time).toLocaleTimeString('nb-NO',{timeZone:'Europe/Oslo'})}</span><button class="btn ghost sm" style="margin-left:auto;color:#ff9898">Fjern</button></div>`).join('');
  box.querySelectorAll('button').forEach((btn,i)=>btn.onclick=async()=>{
   const x=rows[i];
   if(!confirm(`Slett dagens resultat for ${x.name} (${x.pts} m)? Spillertallet går ned med én. Konto og tidligere dager beholdes. Dette kan ikke angres.`))return;
   box.querySelectorAll('button').forEach(z=>z.disabled=true);
   try{const next=await rpc('daily_moderate',{p_day:day,p_uid:x.uid,p_time:x.time});A.t=0;A.data=null;paint(next);if(box.isConnected)vis('admin-spillere')}
   catch{box.textContent='Kunne ikke bekrefte sletting. Trykk Oppdater for å hente dagens liste.'}
  })
 };
 try{paint(await rpc('daily_moderate',{p_day:day}))}catch{box.textContent='Kunne ikke hente dagens spillere.'}
}
function spillere(b,D){const s=D.spill;if(!s){b.innerHTML='<p>Spillerstatistikken kunne ikke hentes akkurat nå.</p>';dagensListe(b);return}
  const dd=[...s.days].reverse(),i=s.days[0];
  b.innerHTML=`<div class="kpi" style="margin-top:0">${[['Unike spillere',s.players],['Med konto',s.players-s.guests],['Gjester',s.guests],['Aktive i dag',i.active],['Nye i dag',i.fresh]].map(([t,v])=>`<div><span class="small muted">${t}</span><b>${tall(v)}</b></div>`).join('')}</div>
   <div class="card" style="margin-top:16px"><h2>Spillere per dag</h2>${bars(dd.map(x=>({d:x.day,v:[+x.fresh,+x.returning_players]})),r=>`${dag(r.d)}: ${fmt(r.v[0]+r.v[1])} aktive, ${fmt(r.v[0])} nye og ${fmt(r.v[1])} tilbake`)}<p class="key"><span>Tilbake</span><span>Nye</span></p></div>
   ${tab(['Dag','Aktive','Nye','Tilbake','Andel tilbake'],s.days.map(x=>[dag(x.day),fmt(+x.active),fmt(+x.fresh),fmt(+x.returning_players),x.active?pst(x.returning_players,x.active):'–']))}
   <p class="small muted">Gjelder Dypdykk. Én spiller per bruker-ID med resultat i dagens dykk eller kategorier. Ny betyr første registrerte spilledag. Samme person kan ha flere ID-er.</p>`;bindBars(b);dagensListe(b)}
function vurderinger(b,D){const v=D.vurd,stj=n=>`<span style="color:var(--gul)" role="img" aria-label="${n} av 5 stjerner">${'★'.repeat(n)}${'☆'.repeat(5-n)}</span>`;
  if(!v){b.innerHTML='<p>Vurderingene kunne ikke hentes akkurat nå.</p>';return}
  if(!v.n){b.innerHTML='<p>Ingen har svart ennå. Spørsmålet vises etter dagens dykk 29. og 30. desember.</p>';return}
  b.innerHTML=`<div class="kpi" style="margin-top:0"><div><span class="small muted">Snitt</span><b>${(+v.snitt).toLocaleString('nb-NO',{maximumFractionDigits:1})} av 5</b></div><div><span class="small muted">Antall svar</span><b>${fmt(v.n)}</b></div></div>
   ${tab(['Stjerner','Antall','Andel'],v.fordeling.map((n,i)=>[stj(5-i),fmt(n),pst(n,v.n)]))}
   <h2>Svarene</h2>${v.svar.map(x=>{const[t,d]=kl(x.t);return `<div class="card" style="margin-top:12px">${stj(x.stars)} <span class="small muted">${d} kl. ${t}</span><p style="margin:6px 0 0;white-space:pre-wrap;overflow-wrap:anywhere">${x.comment?esc(x.comment):'<span class="muted">Ingen kommentar</span>'}</p></div>`}).join('')}
   ${v.n>v.svar.length?`<p class="small muted">Viser de ${fmt(v.svar.length)} nyeste.</p>`:''}`}
function innhold(b){b.innerHTML='<p><a class="btn ghost sm" href="#redaktor">Se hele svarbanken</a></p><div id="adm"><p>Henter forslag og tall …</p></div>';adminKvalitet($('#adm'))}

for(const h of Object.keys(TABS))V[h]=()=>vis(h);
V.besok=()=>location.replace('#admin');V.meldinger=()=>location.replace('#admin-meldinger'); // gamle adresser
})();
