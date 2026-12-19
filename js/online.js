/* Dypdykk – spillserveren (Supabase): konto, toppliste, antall dykkere i dag, vennegrupper, Gruppedykk og Dykkerduell over nett.
   Funksjoner som app.js bruker, er vanlige funksjonsdeklarasjoner, så de finnes på window. */
const SB_URL='https://chbfoaagrysvxvtggzjg.supabase.co',SB_KEY='sb_publishable_epLryqz69y3fZBzL-8qQLg_E-wrKAb3';
// I Claude-forhåndsvisningen blokkeres eksterne servere. Da blir NET.ok false, og spillet sier ærlig at nettfunksjonene ikke virker der.
var NET={ok:false,off:0};let sb=null,me=null;
async function netInit(){
  if(!window.supabase)return;
  try{sb=supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,detectSessionInUrl:true}});
    const t0=Date.now(),{data,error}=await sb.rpc('server_now');if(error)throw error;NET.off=new Date(data)-(t0+Date.now())/2;NET.ok=true}
  catch(e){console.warn('Spillserveren svarer ikke',e);NET.ok=false;drawAcct();return}
  me=(await sb.auth.getSession()).data.session?.user||null;
  sb.auth.onAuthStateChange((ev,s)=>{const was=me?.id;me=s?.user||null;
    if(ev==='PASSWORD_RECOVERY')setTimeout(()=>acct('nytt'),0);
    if(me&&me.id!==was&&!me.is_anonymous)setTimeout(()=>syncProg().catch(console.warn),0);drawAcct()});
  if(isAcct())syncProg().catch(console.warn);drawAcct()}
const snow=()=>Date.now()+NET.off;
function isAcct(){return!!me&&!me.is_anonymous}
async function ensureUser(){if(me)return me;const{data,error}=await sb.auth.signInAnonymously();if(error)throw error;me=data.user;return me}
async function rpc(f,a){const{data,error}=await sb.rpc(f,a);if(error)throw new Error(error.message);return data}
const OFF=`<div class="card"><h3>Ikke tilgjengelig i denne visningen</h3><p>Her får ikke Dypdykk kontakt med spillserveren, for eksempel i forhåndsvisningen i Claude, som blokkerer eksterne servere. Alt annet virker, og dykkene dine lagres på denne enheten.</p></div>`;
const SUITK=Object.keys(SUITS);
const uniq=(a,k)=>{const s=new Set;return a.filter(x=>{const v=k(x);return s.has(v)?0:s.add(v)})};

// Fremgang følger kontoen: lokal og lagret fremgang slås sammen, ingenting overskrives
async function syncProg(){
  if(!isAcct())return;const p=P(),{data}=await sb.from('profiles').select('name,progress').eq('id',me.id).maybeSingle(),s=data?.progress||{};
  const cats={...(s.cats||{})};for(const[k,v]of Object.entries(p.cats))cats[k]=Math.max(cats[k]||0,v);
  const m={...s,...p,name:p.name||data?.name||'',cats,done:{...(s.done||{}),...p.done},rew:{...(s.rew||{}),...p.rew},recs:Math.max(s.recs||0,p.recs||0),
    hist:uniq([...p.hist,...(s.hist||[])],h=>[h.d,h.kind,h.key,h.label,h.pts].join('|')).sort((a,b)=>b.d.localeCompare(a.d)).slice(0,300),
    coll:uniq([...p.coll,...(s.coll||[])],c=>c.q),duels:uniq([...(p.duels||[]),...(s.duels||[])],d=>JSON.stringify(d)).slice(0,50),groups:uniq([...(p.groups||[]),...(s.groups||[])],g=>JSON.stringify(g)).slice(0,50)};
  sv('prof',m);await pushProg();
  // Dagens dykk spilt før innlogging kommer med på topplisten
  if(m.done[today()])await rpc('submit_daily',{p_day:today(),p_pts:m.done[today()].pts,p_answers:[]}).catch(()=>{});
  if(['hjem','journal','profil','toppliste','venner'].includes(location.hash.slice(1)||'hjem'))render()}
let pushT=null;
async function pushProg(){if(!isAcct())return;const p=P();const{error}=await sb.from('profiles').upsert({id:me.id,name:(p.name||'Dykker').slice(0,24),progress:p,updated_at:new Date().toISOString()});if(error)console.warn(error)}
function pushSoon(){if(!isAcct())return;clearTimeout(pushT);pushT=setTimeout(()=>pushProg().catch(console.warn),800)}
function sendReport(rep){if(!NET.ok)return;ensureUser().then(()=>sb.from('reports').insert({bank:rep.id,question:rep.q,answer:rep.t.slice(0,80)})).catch(console.warn)}

/* konto: knapper i menyen og panelet */
function drawAcct(){const box=$('#acct');if(!box)return;box.hidden=!NET.ok;const p=P();
  box.innerHTML=isAcct()?`<button class="me" id="am">${avatar(coatOf(p),32)}<span>${esc(p.name||'Min konto')}</span></button>`:`<button class="btn ghost sm" id="ai">Logg inn</button><button class="btn cta sm" id="an">Opprett konto</button>`;
  $('#am')&&($('#am').onclick=()=>acct('meg'));$('#ai')&&($('#ai').onclick=()=>acct('inn'));$('#an')&&($('#an').onclick=()=>acct('ny'))}
const AERR={'Invalid login credentials':'Feil e-post eller passord.','User already registered':'Det finnes allerede en konto med denne e-posten. Logg inn i stedet.','Password should be at least 6 characters.':'Passordet må ha minst 6 tegn.','Email rate limit exceeded':'For mange e-poster sendt. Vent litt og prøv igjen.','Unable to validate email address: invalid format':'E-postadressen ser ikke riktig ut.'};
const aerr=e=>AERR[e?.message]||e?.message||'Noe gikk galt. Prøv igjen.';
function acct(mode=isAcct()?'meg':'inn'){
  if(!NET.ok){toast('Kontoer virker ikke i denne visningen.');return}
  const p=P(),em=`<label for="ae" class="small">E-post</label><input id="ae" class="f" type="email" autocomplete="email" required>`,
    pw=nw=>`<label for="ap" class="small">Passord${nw?' (minst 6 tegn)':''}</label><div class="pwrow"><input id="ap" class="f" type="password" autocomplete="${nw?'new-password':'current-password'}" minlength="6" required><button type="button" class="btn ghost sm" id="eye" aria-pressed="false">Vis</button></div>`;
  const body={
    inn:`<h2>Logg inn</h2><form id="af" class="aform">${em}${pw(0)}<button class="btn cta">Logg inn</button></form><p class="small"><button class="lnk" data-m="glemt">Glemt passord?</button></p><p>Ny her? <button class="lnk" data-m="ny">Opprett konto</button></p>`,
    ny:`<h2>Opprett konto</h2><p class="small muted">Med konto følger dykkerjournalen, streaken og samlingen deg mellom enheter, du får ditt eget navn på topplisten, og du kan bli med i vennegrupper.</p><form id="af" class="aform"><label for="an2" class="small">Brukernavn</label><input id="an2" class="f" type="text" maxlength="24" required value="${esc(p.name)}" autocomplete="nickname">${em}${pw(1)}<button class="btn cta">Opprett konto</button></form><p>Har du konto? <button class="lnk" data-m="inn">Logg inn</button></p>`,
    glemt:`<h2>Glemt passord</h2><p class="small muted">Du får en e-post med en lenke for å velge nytt passord.</p><form id="af" class="aform">${em}<button class="btn cta">Send lenke</button></form><p><button class="lnk" data-m="inn">Tilbake</button></p>`,
    nytt:`<h2>Velg nytt passord</h2><form id="af" class="aform">${pw(1)}<button class="btn cta">Lagre passord</button></form>`,
    meg:`<div class="who">${avatar(coatOf(p),56)}<div><h2 style="margin:0">${esc(p.name||'Min konto')}</h2><p class="small muted" style="margin:0">Innlogget som ${esc(me?.email||'')}</p></div></div>
      <p class="row"><a class="btn ghost sm" href="#journal">Dykkerjournal</a><a class="btn ghost sm" href="#venner">Vennegrupper</a><a class="btn ghost sm" href="#toppliste">Toppliste</a></p>
      <form id="af" class="aform"><label for="an2" class="small">Brukernavn</label><input id="an2" class="f" type="text" maxlength="24" required value="${esc(p.name)}"><label class="chk"><input type="checkbox" id="apub"> Vis meg på den offentlige topplisten</label><button class="btn">Lagre</button></form><p><button class="btn ghost" id="out">Logg ut</button></p>`}[mode];
  const{el,close}=dialog(body+'<p class="msg" id="amsg" aria-live="polite"></p>',{inn:'Logg inn',ny:'Opprett konto',glemt:'Glemt passord',nytt:'Nytt passord',meg:'Min konto'}[mode]);
  el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>acct(b.dataset.m));el.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
  $('#eye')&&($('#eye').onclick=e=>{const i=$('#ap'),show=i.type==='password';i.type=show?'text':'password';e.target.textContent=show?'Skjul':'Vis';e.target.setAttribute('aria-pressed',show)});
  const msg=t=>$('#amsg').textContent=t;
  if(mode==='meg'){sb.from('profiles').select('public').eq('id',me.id).maybeSingle().then(({data})=>{$('#apub')&&($('#apub').checked=data?.public!==false)});
    $('#out').onclick=async()=>{await sb.auth.signOut();close();toast('Du er logget ut. Journalen ligger fortsatt på denne enheten.');render()}}
  $('#af').onsubmit=async e=>{e.preventDefault();const btn=e.target.querySelector('button.cta,button.btn:last-child');btn.disabled=true;msg('');
    const v=i=>$(i)?.value.trim();
    try{if(mode==='inn'){const{error}=await sb.auth.signInWithPassword({email:v('#ae'),password:$('#ap').value});if(error)throw error;close();toast('Du er logget inn.')}
      else if(mode==='ny'){const q=P();q.name=v('#an2').slice(0,24);sv('prof',q);
        // En gjest som har fullført dagens dykk, telles bare én gang i dag: gjesteresultatet flyttes til kontoen
        if(me?.is_anonymous)await rpc('drop_guest_day',{p_day:today()}).catch(()=>{});
        const{data,error}=await sb.auth.signUp({email:v('#ae'),password:$('#ap').value,options:{data:{name:q.name}}});if(error)throw error;
        if(!data.session){msg('Kontoen er opprettet. Sjekk e-posten din for å bekrefte den, og logg så inn.');btn.disabled=false;return}
        me=data.user;await syncProg();close();toast('Kontoen er opprettet. Dykkerjournalen din er lagret på den.')}
      else if(mode==='glemt'){const{error}=await sb.auth.resetPasswordForEmail(v('#ae'),{redirectTo:location.href.split('#')[0]});if(error)throw error;msg('Hvis det finnes en konto med den adressen, er lenken sendt nå.')}
      else if(mode==='nytt'){const{error}=await sb.auth.updateUser({password:$('#ap').value});if(error)throw error;close();toast('Passordet er endret.')}
      else{const q=P();q.name=v('#an2').slice(0,24);sv('prof',q);await sb.from('profiles').upsert({id:me.id,name:q.name||'Dykker',public:$('#apub').checked,progress:q,updated_at:new Date().toISOString()});drawAcct();close();toast('Lagret.')}}
    catch(err){msg(aerr(err))}btn.disabled=false}}

/* dagsresultat, antall dykkere og toppliste */
function submitDaily(r){if(!NET.ok||r.kind!=='daily'||r.practice)return Promise.resolve();
  return ensureUser().then(()=>rpc('submit_daily',{p_day:r.key,p_pts:r.pts,p_answers:r.ans.map((a,i)=>({id:r.ids[i],name:a.a?.name||null,tier:a.tier,pts:a.pts}))})).catch(e=>console.warn('Resultatet ble ikke lagret på serveren',e))}
function countUp(el,n,ms=1200){const t0=performance.now();const f=t=>{const k=calm()?1:Math.min(1,(t-t0)/ms);el.textContent=fmt(n*(1-(1-k)**3));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
async function dayCount(el){if(!NET.ok||!el)return;try{const[n,top]=await Promise.all([rpc('day_count',{p_day:today()}),rpc('day_board',{p_day:today()})]);if(!el.isConnected)return;
  el.innerHTML=n?`<span class="avs">${top.slice(0,4).map(x=>avatar(x.suit||'gul',22)).join('')}</span><b id="cn">0</b> har fullført dagens dykk`:'Ingen har fullført dagens dykk ennå. Bli den første.';el.hidden=false;n&&countUp($('#cn',el),n)}catch{}}
const MED=['gull','solv','korall'];
function boardRows(rows,max=100){return rows.slice(0,max).map((x,i)=>`<li class="${x.me?'me':''} ${x.rank<=3?'top':''}" style="--d:${i*40}ms"><span class="rk">${x.rank<=3?item('merke',MED[x.rank-1]):x.rank}</span>${avatar(x.suit||'gul',34)}<b>${esc(x.name)}${x.me?' (deg)':''}</b><span class="p">${fmt(x.pts)} m<span class="small muted"> · ${fmt(x.pts)} p</span></span></li>`).join('')}
async function boardBox(el,day,max){if(!el)return;if(!NET.ok){el.innerHTML=OFF;return}
  try{const[rows,n]=await Promise.all([rpc('day_board',{p_day:day}),rpc('day_count',{p_day:day})]);if(!el.isConnected)return;
    const mine=rows.find(x=>x.me);
    el.innerHTML=`<p class="small muted">${dnice(day)} · ${fmt(n)} ${n===1?'dykker':'dykkere'} har fullført dykket. Alle som har spilt er med – gjester vises som «Gjest #nummer» til de lager konto. Lik dybde gir delt plass. Dykk på nøyaktig 2 500 meter vises ikke, etter spillregelen.</p>
      ${rows.length?`<ol class="board">${boardRows(rows,max)}</ol>${mine&&rows.indexOf(mine)>=max?`<ol class="board">${boardRows([mine])}</ol>`:''}`:'<p class="muted">Ingen på topplisten ennå.</p>'}
      ${isAcct()?'':'<p><button class="btn teal" data-acct>Opprett konto for å få navnet ditt på listen</button></p>'}`;
    el.querySelectorAll('[data-acct]').forEach(b=>b.onclick=()=>acct('ny'))}
  catch(e){el.innerHTML=`<p class="warn">Topplisten kunne ikke hentes nå.</p>`}}

// Kategoritopplister: beste øvingsdykk med tidspress per spiller, i dag og denne uka (mandag–søndag)
function submitCat(r){if(!NET.ok||r.kind!=='tema'||r.notime)return Promise.resolve();const[c,l]=r.key.split('-');
  return ensureUser().then(()=>rpc('submit_cat',{p_cat:c,p_lvl:+l,p_day:today(),p_pts:r.pts})).catch(e=>console.warn('Kategoriresultatet ble ikke lagret',e))}
const weekStart=()=>addDays(today(),-((new Date().getDay()+6)%7));
async function catBoardBox(el,cat,lvl,per){if(!el)return;if(!NET.ok){el.innerHTML='<p class="small muted">Topplister vises når spillet har kontakt med spillserveren.</p>';return}
  per=per||el.dataset.per||'dag';el.dataset.per=per;const nv=['Blandet','Lett','Middels','Vanskelig'][lvl];
  el.innerHTML=`<div class="hrow"><h3 style="margin:0">Toppliste · ${esc(CATS[cat]?.n||cat)} · ${nv}</h3></div>
    <div class="lvls" style="grid-template-columns:repeat(2,minmax(0,1fr));margin:10px 0"><button data-per="dag" aria-pressed="${per==='dag'}">I dag</button><button data-per="uke" aria-pressed="${per==='uke'}">Denne uka</button></div><div class="cbl"><p class="small muted">Henter …</p></div>`;
  el.querySelectorAll('[data-per]').forEach(b=>b.onclick=()=>catBoardBox(el,cat,lvl,b.dataset.per));
  try{const rows=await rpc('cat_board',{p_cat:cat,p_lvl:lvl,p_from:per==='dag'?today():weekStart(),p_to:today()});const box=el.querySelector('.cbl');if(!box)return;
    box.innerHTML=rows.length?`<p class="small muted">${fmt(rows[0].n)} ${rows[0].n===1?'dykker':'dykkere'} ${per==='dag'?'i dag':'denne uka'}. Hver dykkers beste dykk teller.</p><ol class="board">${boardRows(rows,10)}</ol>${rows.find(x=>x.me)&&rows.findIndex(x=>x.me)>=10?`<ol class="board">${boardRows([rows.find(x=>x.me)])}</ol>`:''}`
      :`<p class="small muted">Ingen på listen ${per==='dag'?'i dag':'denne uka'} ennå. Bli den første!</p>`}
  catch{const box=el.querySelector('.cbl');box&&(box.innerHTML='<p class="warn small">Topplisten kunne ikke hentes nå.</p>')}}

V.toppliste=()=>{const p=P();let day=today();
  app.innerHTML=`<section class="sec"><div class="wrap" style="max-width:820px"><h1>Dagens dypeste dykk</h1>
  <div class="lvls" style="grid-template-columns:repeat(2,minmax(0,1fr))"><button data-day="${today()}" aria-pressed="true">I dag</button><button data-day="${addDays(today(),-1)}" aria-pressed="false">I går</button></div>
  <div id="bd"><p class="muted">Henter topplisten …</p></div>
  <h2 style="margin-top:24px">Dine dagsdykk</h2><div class="scroll"><table><thead><tr><th>Dato</th><th>Dybde</th></tr></thead><tbody>${Object.entries(p.done).sort((a,b)=>b[0].localeCompare(a[0])).map(([d,v])=>`<tr><td>${dnice(d)}</td><td>${fmt(v.pts)} m${v.pts===2500?' · maksimal poengsum, utelatt fra topplisten etter spillregelen':''}</td></tr>`).join('')||'<tr><td colspan="2" class="muted">Ingen dagsdykk ennå.</td></tr>'}</tbody></table></div></div></section>`;
  document.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{day=b.dataset.day;document.querySelectorAll('[data-day]').forEach(x=>x.setAttribute('aria-pressed',x===b));boardBox($('#bd'),day,100)});
  boardBox($('#bd'),day,100)};

/* vennegrupper */
V.venner=async()=>{
  app.innerHTML=`<section class="sec"><div class="wrap" style="max-width:860px"><h1>Vennegrupper</h1><p class="muted">Lag en gruppe og del koden. Medlemmene ser hverandres dybde i dagens dykk, ikke svarene.</p><div id="vg"></div></div></section>`;
  const el=$('#vg');if(!NET.ok){el.innerHTML=OFF;return}
  if(!isAcct()){el.innerHTML=`<div class="card"><p>Vennegrupper krever en konto, så gruppen finner deg igjen på alle enheter.</p><button class="btn cta" id="la">Opprett konto eller logg inn</button></div>`;$('#la').onclick=()=>acct('ny');return}
  el.innerHTML=`<div class="steps"><form class="card aform" id="gc"><h3>Ny gruppe</h3><label for="gn" class="small">Navn på gruppen</label><input id="gn" class="f" type="text" maxlength="40" required placeholder="For eksempel Klassen eller Familien"><button class="btn teal">Lag gruppe</button></form>
    <form class="card aform" id="gj"><h3>Bli med</h3><label for="gk" class="small">Gruppekode</label><input id="gk" class="f code" type="text" maxlength="6" required autocapitalize="characters" placeholder="ABC123"><button class="btn">Bli med</button></form></div><div id="gl" style="margin-top:20px"><p class="muted">Henter gruppene dine …</p></div>`;
  $('#gc').onsubmit=async e=>{e.preventDefault();try{const c=await rpc('create_group',{p_name:$('#gn').value.trim()});toast('Gruppen er laget. Koden er '+c+'.');render()}catch(err){toast(err.message)}};
  $('#gj').onsubmit=async e=>{e.preventDefault();try{const n=await rpc('join_group',{p_code:$('#gk').value});toast('Du er med i '+n+'.');render()}catch(err){toast(err.message)}};
  try{const gs=await rpc('my_groups');if(!$('#gl'))return;
    $('#gl').innerHTML=gs.length?gs.map(g=>`<div class="card" style="margin-bottom:14px"><div class="row"><h3 style="margin:0">${esc(g.name)}</h3><span class="pill soft">${g.members} ${g.members===1?'medlem':'medlemmer'}</span><span class="pill soft code">${esc(g.code)}</span>
      <button class="btn ghost sm" data-cp="${esc(g.code)}">Kopier invitasjon</button><button class="btn ghost sm" data-lv="${esc(g.code)}">Forlat</button></div><ol class="board" data-gb="${esc(g.code)}"><li class="muted">Henter …</li></ol></div>`).join(''):'<p class="muted">Du er ikke med i noen grupper ennå.</p>';
    document.querySelectorAll('[data-cp]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(`Bli med i vennegruppen min på Dypdykk med koden ${b.dataset.cp}: ${location.href.split('#')[0]}#gruppe-${b.dataset.cp}`);toast('Invitasjonen er kopiert.')}catch{toast('Koden er '+b.dataset.cp)}});
    document.querySelectorAll('[data-lv]').forEach(b=>b.onclick=async()=>{await rpc('leave_group',{p_code:b.dataset.lv});render()});
    for(const ol of document.querySelectorAll('[data-gb]')){const rows=await rpc('group_board',{p_code:ol.dataset.gb,p_day:today()});
      ol.innerHTML=rows.map((x,i)=>`<li class="${x.me?'me':''}" style="--d:${i*40}ms"><span class="rk">${x.pts==null?'–':i+1}</span>${avatar(x.suit||'gul',30)}<b>${esc(x.name)}${x.me?' (deg)':''}</b><span class="p">${x.pts==null?'<span class="small muted">ikke dykket i dag</span>':fmt(x.pts)+' m'}</span></li>`).join('')}}
  catch(e){$('#gl')&&($('#gl').innerHTML='<p class="warn">Gruppene kunne ikke hentes nå.</p>')}};
async function joinGroupLink(code){if(!NET.ok||!isAcct()){location.hash='venner';return}try{toast('Du er med i '+await rpc('join_group',{p_code:code})+'.')}catch(e){toast(e.message)}location.hash='venner'}

/* rom: felles for Gruppedykk og Dykkerduell */
function roomLink(kind,code){return location.href.split('#')[0]+'#'+kind+'-'+code}
function watchRoom(code,cb){
  const ch=sb.channel('rom-'+code).on('postgres_changes',{event:'*',schema:'public',table:'rooms',filter:'code=eq.'+code},cb)
    .on('postgres_changes',{event:'*',schema:'public',table:'room_players',filter:'code=eq.'+code},cb).subscribe();
  const iv=setInterval(cb,2500);S.off=()=>{clearInterval(iv);sb.removeChannel(ch)}}
async function roomState(code){const[{data:r},{data:pl}]=await Promise.all([sb.from('rooms').select('*').eq('code',code).maybeSingle(),sb.from('room_players').select('user_id,name,seat,suit').eq('code',code).order('seat')]);return{r,pl:pl||[]}}
function joinForm(code,kind,after){const p=P();let suit=coatOf(p);
  app.innerHTML=`<section class="sec"><div class="wrap" style="max-width:560px"><h1>${kind==='gd'?'Bli med i gruppedykket':'Bli med i duellen'}</h1><form class="card aform" id="jf"><p class="bigcode sm">${esc(code)}</p><label for="jn" class="small">Navnet ditt</label><input id="jn" class="f" type="text" maxlength="24" required value="${esc(p.name)}" autocomplete="nickname">
   <span class="small">Velg dykker</span><div class="suits">${SUITK.map(k=>`<button type="button" data-s="${k}" aria-pressed="${k===suit}" aria-label="${k}">${avatar(k,44)}</button>`).join('')}</div><button class="btn cta">Bli med</button><p class="msg" id="jm" aria-live="polite"></p></form></div></section>`;
  document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{suit=b.dataset.s;document.querySelectorAll('[data-s]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
  $('#jn').focus();$('#jf').onsubmit=async e=>{e.preventDefault();const n=$('#jn').value.trim();if(!n)return;const q=P();if(!q.name){q.name=n;sv('prof',q)}
    try{await ensureUser();await rpc('join_room',{p_code:code,p_name:n,p_suit:suit});after()}catch(err){$('#jm').textContent=err.message}}}
const clockSVG=(big)=>`<div class="timer ${big?'big':''}"><svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="23" fill="none" stroke="var(--line)" stroke-width="6"/><circle id="tr" cx="27" cy="27" r="23" fill="none" stroke="var(--turkis)" stroke-width="6" stroke-linecap="round" stroke-dasharray="144.5"/></svg><b id="tn"></b></div>`;
function setClock(left,total){$('#tn')&&($('#tn').textContent=Math.ceil(Math.max(0,left)/1000));$('#tr')?.setAttribute('stroke-dashoffset',144.5*(1-Math.max(0,left)/total));$('#tr')?.setAttribute('stroke',left<=3000?'var(--korall)':left<=6000?'var(--gul)':'var(--turkis)')}

/* Gruppedykk: verten styrer storskjermen, alle andre svarer på egen enhet med felles serverklokke */
V.gruppedykk=()=>{
  app.innerHTML=`<section class="sec"><div class="wrap" style="max-width:940px"><h1>Gruppedykk</h1><p>For venner, lærere og klasserom. Verten viser spørsmålene på en stor skjerm, og alle andre svarer på egen mobil med samme klokke. Svar og dybde vises først når tiden er ute eller alle har svart. Verten svarer ikke selv.</p><div id="gdx"></div></div></section>`;
  if(!NET.ok){$('#gdx').innerHTML=OFF;return}
  const cats=Object.entries(CATS).filter(([c])=>c==='blanding'||live().some(b=>b.cat===c));
  $('#gdx').innerHTML=`<div class="steps"><form class="card aform" id="lj"><h3>Bli med</h3><label for="lk" class="small">Romkode</label><input id="lk" class="f code" inputmode="numeric" maxlength="6" required placeholder="482716"><button class="btn cta">Bli med</button></form>
   <form class="card aform" id="lh"><h3>Start som vert</h3><label for="lc" class="small">Kategori</label><select id="lc" class="f"><option value="dag">Dagens fem spørsmål</option>${cats.map(([c,o])=>`<option value="${c}">${o.n}</option>`).join('')}</select>
   <label for="lt" class="small">Tema</label><select id="lt" class="f"></select>
   <div class="steps"><div><label for="ll" class="small">Nivå</label><select id="ll" class="f"><option value="0">Blandet</option><option value="1">Lett</option><option value="2">Middels</option><option value="3">Vanskelig</option></select></div>
   <div><label for="ln" class="small">Antall spørsmål</label><select id="ln" class="f">${[3,5,8,10].map(n=>`<option ${n===5?'selected':''}>${n}</option>`).join('')}</select></div><div><label for="ls" class="small">Tid per spørsmål</label><select id="ls" class="f">${[20,30,45,60].map(n=>`<option value="${n}" ${n===30?'selected':''}>${n} sekunder</option>`).join('')}</select></div></div>
   <button class="btn teal">Lag rom</button><p class="msg" id="lm" aria-live="polite"></p></form></div>`;
  const themes=()=>{const c=$('#lc').value;$('#lt').disabled=c==='dag';$('#lt').innerHTML=c==='dag'?'<option>Dagens dykk</option>':`<option value="">Blandede temaer</option>${live().filter(b=>c==='blanding'||b.cat===c).map(b=>`<option value="${b.id}">${esc(b.q)}</option>`).join('')}`};$('#lc').onchange=themes;themes();
  $('#lj').onsubmit=e=>{e.preventDefault();location.hash='gd-'+$('#lk').value.trim()};
  $('#lh').onsubmit=async e=>{e.preventDefault();const c=$('#lc').value,l=+$('#ll').value,n=+$('#ln').value,t=$('#lt').value;
    let ids=c==='dag'?dailyIds(today()):themeIds(c,l,undefined,n);if(t&&c!=='dag')ids=[t,...ids.filter(i=>i!==t)].slice(0,n);
    const label=c==='dag'?dailyName(ids):CATS[c].n+(t?' · '+meta(t).q:'');
    try{await ensureUser();location.hash='gd-'+await rpc('create_room',{p_mode:'lag',p_ids:ids,p_label:label,p_name:P().name||'Vert',p_secs:+$('#ls').value,p_suit:coatOf(P())})}catch(err){$('#lm').textContent=err.message}}};

async function gdRoom(code){
  if(!NET.ok){location.hash='gruppedykk';return}
  app.innerHTML='<p class="wrap sec">Kobler til rommet …</p>';
  let st;try{await ensureUser();st=await roomState(code)}catch{st={}}
  if(!st.r){app.innerHTML=`<div class="wrap sec"><h2>Fant ikke rom ${esc(code)}</h2><a class="btn" href="#gruppedykk">Tilbake</a></div>`;return}
  const host=st.r.host===me.id;
  if(!host&&!st.pl.some(x=>x.user_id===me.id)){if(st.r.phase==='end'){app.innerHTML=`<div class="wrap sec"><h2>Gruppedykket er ferdig</h2><a class="btn" href="#gruppedykk">Tilbake</a></div>`;return}return joinForm(code,'gd',()=>gdRoom(code))}
  await Promise.all(st.r.ids.map(loadBank)).catch(()=>{});
  const L={r:null,pl:[],key:'',mine:null,prev:{},order:[],seaN:-1,busy:false};
  app.innerHTML=`<div class="gd ${host?'host':'guest'}"><section class="stage" id="st"></section><div class="wrap sec" id="lb"></div></div>`;
  const sea=()=>{const pl=host?L.pl:L.pl.filter(x=>x.user_id===me.id);if(L.seaN===pl.length&&curMap)return;L.seaN=pl.length;curMap?.stop();$('#st').innerHTML='';
    curMap=makeSea($('#st'),{figs:pl.map(x=>['f'+x.seat,x.suit||SUITK[x.seat%SUITK.length],x.name]),rope:false,max:Math.max(2500,L.r.ids.length*500),camK:.35});
    for(const x of pl)if(L.prev[x.user_id])curMap.place('f'+x.seat,L.prev[x.user_id]);curMap.camY(yOf(Math.max(0,...Object.values(L.prev))))};
  const upd=async()=>{if(L.busy)return;L.busy=true;try{const s=await roomState(code);if(s.r)draw(s)}finally{L.busy=false}};
  watchRoom(code,upd);S.tick=setInterval(tick,200);draw(st);
  function tick(){const r=L.r;if(!r||r.phase!=='q')return;const left=new Date(r.q_start)-snow()+r.q_secs*1000;setClock(left,r.q_secs*1000);
    if(!host&&L.mine==null&&left<=0)send(null,'');
    if(left<-600&&!L.rv){L.rv=1;rpc('room_reveal',{p_code:code}).catch(()=>{})}
    if(host&&Date.now()-(L.ct||0)>1000){L.ct=Date.now();rpc('room_count',{p_code:code}).then(n=>{$('#cnt')&&($('#cnt').textContent=`${n} av ${L.pl.length} har svart`);if(n>=L.pl.length&&L.pl.length&&!L.rv){L.rv=1;rpc('room_reveal',{p_code:code}).catch(()=>{})}}).catch(()=>{})}}
  async function send(a,input){if(L.mine!=null)return;L.mine={a,input};const t=a?a.tier:'ingen';
    try{await rpc('room_answer',{p_code:code,p_qid:a?.q||null,p_name:a?.name||null,p_tier:t,p_pts:TIER[t].p})}catch(e){toast(e.message)}if(a){snd('boble');curMap?.pose('f'+L.pl.find(x=>x.user_id===me.id)?.seat,'d-stroke',900)}drawQ()}
  function draw(s){const k=s.r.phase+s.r.i+'|'+s.pl.length;L.pl=s.pl;L.r=s.r;if(k===L.key)return;
    if(s.r.phase==='q'&&!L.key.startsWith('q'+s.r.i)){L.mine=null;L.rv=0}L.key=k;sea();
    ({lobby:drawLobby,q:drawQ,reveal:drawReveal,end:drawEnd})[s.r.phase]()}
  function drawLobby(){const r=L.r;
    $('#lb').innerHTML=host?`<p class="muted" style="margin:0">${esc(r.label)} · ${r.ids.length} spørsmål · ${r.q_secs} sekunder</p><h1 style="margin:.2em 0">Gå til Gruppedykk og skriv koden</h1><div class="bigcode">${esc(code)}</div>
      <p class="small muted">Eller del lenken: <span class="code">${esc(roomLink('gd',code))}</span> <button class="btn ghost sm" id="cp">Kopier lenke</button></p>
      <h2>${L.pl.length} ${L.pl.length===1?'dykker':'dykkere'} i vannet</h2><div class="used">${L.pl.map(x=>`<span class="pill join">${avatar(x.suit||'gul',22)} ${esc(x.name)}</span>`).join('')||'<span class="muted">Venter på dykkere …</span>'}</div>
      <div class="row" style="margin-top:18px"><button class="btn cta" id="go" ${L.pl.length?'':'disabled'}>Start gruppedykket</button><button class="btn ghost" id="end">Avslutt</button></div>`
     :`<h1>Du er i vannet!</h1><p>Venter på at verten starter. ${L.pl.length} ${L.pl.length===1?'dykker':'dykkere'} i rommet.</p><div class="used">${L.pl.map(x=>`<span class="pill join">${avatar(x.suit||'gul',22)} ${esc(x.name)}</span>`).join('')}</div>`;
    $('#cp')&&($('#cp').onclick=async()=>{try{await navigator.clipboard.writeText(roomLink('gd',code));toast('Lenken er kopiert.')}catch{toast('Kopiering ble ikke tillatt her.')}});
    $('#go')&&($('#go').onclick=e=>{e.target.disabled=true;rpc('room_next',{p_code:code}).catch(err=>toast(err.message))});
    $('#end')&&($('#end').onclick=()=>rpc('room_end',{p_code:code}))}
  function drawQ(){const r=L.r,b=BANK[r.ids[r.i]];if(!b){$('#lb').innerHTML='<p>Svarbanken kunne ikke lastes.</p>';return}
    const head=`<div class="qtop">${marks({ids:r.ids},r.i)}${host?'<span class="pill soft" id="cnt" aria-live="polite"></span>':''}${clockSVG(host)}</div><h2 class="qtext">${esc(b.q)}</h2><p class="small muted" style="margin:0">${esc(b.def)}</p>`;
    if(host){$('#lb').innerHTML=`<div class="qcard">${head}<div class="row" style="margin-top:14px"><button class="btn ghost" id="stop">Avslutt spørsmålet nå</button><button class="btn ghost" id="end">Avslutt gruppedykket</button></div></div>`;
      $('#stop').onclick=()=>{L.rv=1;rpc('room_reveal',{p_code:code})};$('#end').onclick=()=>rpc('room_end',{p_code:code});tick();return}
    if(L.mine){const a=L.mine.a;$('#lb').innerHTML=`<div class="qcard">${head}<div class="fb"><p class="okline">${a?`<span class="okmark" aria-hidden="true">✓</span> Godkjent: <b>${esc(a.name)}</b>`:'<span class="okmark no" aria-hidden="true">–</span> Ingen svar'}</p><p class="muted">Svaret er sendt. Dybden avsløres når tiden er ute.</p></div></div>`;tick();return}
    $('#lb').innerHTML=`<div class="qcard">${head}<div id="body"></div></div>`;ansBox($('#body'),b,send);tick()}
  async function drawReveal(){const r=L.r,b=BANK[r.ids[r.i]];
    const[{data:ans},sc]=await Promise.all([sb.from('room_answers').select('user_id,name,tier,pts').eq('code',code).eq('i',r.i),rpc('room_scores',{p_code:code})]);
    if(L.r.phase!=='reveal')return;const by=Object.fromEntries((ans||[]).map(a=>[a.user_id,a])),old=L.order;L.order=sc.map(x=>x.user_id);
    const move=x=>{const o=old.indexOf(x.user_id),n=L.order.indexOf(x.user_id);return o<0||o===n?'':o>n?`<span class="up">▲${o-n}</span>`:`<span class="down">▼${n-o}</span>`};
    const mine=sc.findIndex(x=>x.user_id===me.id);
    $('#lb').innerHTML=`<h2 style="margin-top:0">${esc(b.q)}</h2>${!host&&mine>=0?`<p class="banner">Du er på ${mine+1}. plass, ${fmt(sc[mine].pts)} meter.</p>`:''}
      <ol class="board reveal">${sc.map((x,i)=>{const a=by[x.user_id];return `<li class="${x.user_id===me.id?'me':''}" style="--d:${i*70}ms"><span class="rk">${i+1}</span>${avatar(L.pl.find(p=>p.user_id===x.user_id)?.suit||'gul',30)}<b>${esc(x.name)} ${move(x)}</b><span class="ans">${a?.name?`${esc(a.name)} <span class="badge t-${a.tier}">+${a.pts}</span>`:'<span class="muted">Ingen svar</span>'}</span><span class="p">${fmt(x.pts)} m</span></li>`}).join('')}</ol>
      ${host?`<div class="row" style="margin-top:18px"><button class="btn cta" id="nx">${r.i+1>=r.ids.length?'Vis sluttresultat':'Neste spørsmål'}</button><button class="btn ghost" id="end">Avslutt</button></div>`:'<p class="muted">Verten går videre når alle er klare.</p>'}`;
    if(host){$('#nx').onclick=e=>{e.target.disabled=true;rpc('room_next',{p_code:code}).catch(err=>toast(err.message))};$('#end').onclick=()=>rpc('room_end',{p_code:code})}
    // Alle dykker samtidig til sin nye dybde; kameraet glir rolig til lederen
    const pl=host?L.pl:L.pl.filter(x=>x.user_id===me.id);const lead=Math.max(0,...sc.map(x=>x.pts));
    await Promise.all(sc.filter(x=>pl.some(p=>p.user_id===x.user_id)).map(x=>{const seat=L.pl.find(p=>p.user_id===x.user_id).seat;L.prev[x.user_id]=x.pts;return curMap?.move('f'+seat,x.pts,{cam:false,dur:2200})}));
    if(host)curMap?.pan(lead,900);else if(mine>=0)curMap?.pan(sc[mine].pts,900);
    if(!host&&by[me.id]&&(by[me.id].tier==='gull'||by[me.id].tier==='sjelden')){const s=L.pl.find(p=>p.user_id===me.id).seat;curMap?.burst('f'+s,by[me.id].tier==='gull'?'#FFD166':'#18C9C2');snd('perle')}}
  async function drawEnd(){const sc=await rpc('room_scores',{p_code:code});const myi=sc.findIndex(x=>x.user_id===me.id);
    if(!L.logged){L.logged=1;const q=P();q.groups.unshift({d:today(),label:L.r.label,n:sc.length,place:host?null:myi+1,pts:host?null:sc[myi]?.pts});q.groups=q.groups.slice(0,50);saveP(q)}
    $('#lb').innerHTML=`<h1>Dykket er fullført</h1><div class="podium">${sc.slice(0,3).map((x,i)=>`<div class="pod p${i+1}" style="--d:${(2-i)*300}ms">${item('merke',MED[i])}<b>${esc(x.name)}</b><span>${fmt(x.pts)} m</span></div>`).join('')}</div>
      <ol class="board">${sc.map((x,i)=>`<li class="${x.user_id===me.id?'me':''}" style="--d:${i*40}ms"><span class="rk">${i+1}</span>${avatar(L.pl.find(p=>p.user_id===x.user_id)?.suit||'gul',30)}<b>${esc(x.name)}</b><span class="p">${fmt(x.pts)} m</span></li>`).join('')}</ol>
      ${!host&&myi>=0?`<p>Du kom på ${myi+1}. plass med ${fmt(sc[myi].pts)} meter.</p>`:''}<a class="btn cta" href="#gruppedykk">${host?'Nytt gruppedykk':'Ferdig'}</a>`;
    snd('slutt');const w=sc[0]&&L.pl.find(p=>p.user_id===sc[0].user_id);if(w&&curMap&&(host||w.user_id===me.id)){curMap.pan(sc[0].pts,800);curMap.flag('f'+w.seat)}}}

/* svarfelt for Gruppedykk: samme autoretting og valg mellom uklare navn som i dagens dykk */
function ansBox(el,b,send){
  el.innerHTML=`<form class="ansrow" id="f" autocomplete="off"><label class="sr" for="in">Ditt svar</label><input id="in" enterkeyhint="send" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Skriv svaret ditt"><button class="btn cta">Send</button></form><div class="msg" id="msg" aria-live="polite"></div><div id="sg"></div>`;
  const inp=$('#in',el);inp.focus({preventScroll:true});
  $('#f',el).onsubmit=e=>{e.preventDefault();const v=inp.value.trim();if(!v)return;const j=judge(b,v);
    if(j?.a)return send(j.a,v);
    if(j?.amb){const ch=ambChoices(b,j.amb);$('#sg',el).innerHTML=ch.length?`<div class="sug"><span>«${esc(v)}» kan bety flere svar. Hvilket mener du?</span>${ch.map((a,i)=>`<button type="button" class="btn teal" data-ch="${i}">${esc(a.name)}</button>`).join('')}</div>`:'';
      if(!ch.length)$('#msg',el).textContent=`«${v}» kan bety flere svar. Skriv mer presist.`;el.querySelectorAll('[data-ch]').forEach(x=>x.onclick=()=>send(ch[+x.dataset.ch],v));return}
    snd('feil');$('#msg',el).innerHTML=`<span class="warn">«${esc(v)}» står ikke i svarbanken.</span> Prøv igjen.`;inp.select()}}

/* Dykkerduell over nett: serveren holder tur, tiprosekundersfrist og brukte svar */
async function newDuel(id,msg){
  if(!NET.ok){msg.textContent='Duell over nett er ikke tilgjengelig i denne visningen.';return}
  try{await ensureUser();location.hash='duell-'+await rpc('create_room',{p_mode:'duell',p_ids:[id],p_label:meta(id).q,p_name:P().name||'Dykker 1',p_secs:10,p_suit:coatOf(P())})}catch(e){msg.textContent=e.message}}
async function duelRoom(code){
  if(!NET.ok){location.hash='duell';return}
  app.innerHTML='<p class="wrap sec">Kobler til duellen …</p>';
  let st;try{await ensureUser();st=await roomState(code)}catch{st={}}
  if(!st.r){app.innerHTML=`<div class="wrap sec"><h2>Fant ikke duell ${esc(code)}</h2><a class="btn" href="#duell">Tilbake</a></div>`;return}
  if(!st.pl.some(x=>x.user_id===me.id)){if(st.pl.length>=2){app.innerHTML=`<div class="wrap sec"><h2>Duellen er full</h2><a class="btn" href="#duell">Lag en egen</a></div>`;return}return joinForm(code,'duell',()=>duelRoom(code))}
  const id=st.r.ids[0];try{await loadBank(id)}catch{app.innerHTML='<p class="wrap sec">Svarbanken kunne ikke lastes.</p>';return}
  const b=BANK[id],D={r:null,pl:[],seat:st.pl.find(x=>x.user_id===me.id).seat,key:'',to:0,n:-1};
  app.innerHTML=`<div class="duel"><section class="stage" id="st"></section><div class="wrap"><div class="qcard" id="dq"></div></div></div>`;
  const sea=()=>{if(D.n===D.pl.length)return;D.n=D.pl.length;curMap?.stop();$('#st').innerHTML='';
    curMap=makeSea($('#st'),{figs:[0,1].map(s=>{const x=D.pl.find(p=>p.seat===s);return['p'+s,x?.suit||(s?'korall':'gul'),x?.name||'Venter …']}),rope:false,max:6000,camK:.4})};
  let busy=false;const upd=async()=>{if(busy)return;busy=true;try{const s=await roomState(code);if(s.r)draw(s)}finally{busy=false}};
  watchRoom(code,upd);draw(st);
  S.tick=setInterval(()=>{const r=D.r;if(!r||r.phase!=='q')return;const left=new Date(r.turn_start)-snow()+10000;setClock(left,10000);
    if(left<-500&&Date.now()-D.to>1500){D.to=Date.now();rpc('duel_timeout',{p_code:code}).catch(()=>{})}},100);
  const nm=s=>D.pl.find(x=>x.seat===s)?.name||'Dykker '+(s+1);
  function draw(s){D.pl=s.pl;const r=s.r,k=[r.phase,r.turn,r.used.length,r.loser,s.pl.length].join('|');D.r=r;if(k===D.key)return;const was=D.key;D.key=k;sea();
    if(r.phase==='lobby'){$('#dq').innerHTML=`<h1 style="margin-top:0">Dykkerduell</h1><p class="qtext" style="font-size:22px">${esc(b.q)}</p>
      ${s.pl.length<2?`<p>Send koden eller lenken til motstanderen din:</p><div class="bigcode">${esc(code)}</div><p class="small"><span class="code">${esc(roomLink('duell',code))}</span> <button class="btn ghost sm" id="cp">Kopier lenke</button></p><p class="muted">Venter på dykker 2 …</p>`
       :`<p>${esc(nm(0))} mot ${esc(nm(1))}. ${esc(nm(0))} begynner. Hver tur har 10 sekunder.</p><button class="btn cta" id="ds">Start duellen</button>`}`;
      $('#cp')&&($('#cp').onclick=async()=>{try{await navigator.clipboard.writeText(roomLink('duell',code));toast('Lenken er kopiert.')}catch{toast('Kopiering ble ikke tillatt her.')}});
      $('#ds')&&($('#ds').onclick=e=>{e.target.disabled=true;rpc('duel_start',{p_code:code}).catch(err=>toast(err.message))});return}
    const mine=r.turn===D.seat&&r.phase==='q';
    if(!$('#f')||was.split('|')[0]!=='q'){
      $('#dq').innerHTML=`<div class="qtop"><span class="turn" id="who"></span><span class="score" id="sc"></span>${clockSVG(true)}</div><h2 class="qtext">${esc(b.q)}</h2><p class="small muted">${esc(b.def)}</p>
       <form class="ansrow" id="f" autocomplete="off"><label class="sr" for="in">Svar</label><input id="in" enterkeyhint="send" autocapitalize="off" spellcheck="false"><button class="btn cta">Send</button></form><div class="msg" id="msg" aria-live="polite"></div><div class="used" id="used"></div>`;
      $('#f').onsubmit=async e=>{e.preventDefault();const inp=$('#in'),v=inp.value.trim();if(!v||D.r.turn!==D.seat||D.r.phase!=='q')return;const j=judge(b,v);
        if(!j?.a){$('#msg').innerHTML=`<span class="warn">${j?.amb?`«${esc(v)}» er uklart – skriv mer presist.`:`«${esc(v)}» er ikke godkjent.`}</span> Klokka går.`;inp.select();return}
        if(D.r.used.some(u=>u.q===j.a.q)){$('#msg').innerHTML=`<span class="warn">${esc(j.a.name)} er allerede brukt.</span> Klokka går.`;inp.select();return}
        const res=await rpc('duel_answer',{p_code:code,p_qid:j.a.q,p_name:j.a.name,p_tier:j.a.tier,p_pts:TIER[j.a.tier].p}).catch(err=>err.message);
        if(res==='ok'){inp.value='';$('#msg').textContent=`${j.a.name}${j.kind==='fuzzy'?' (rettet)':''} – ${TIER[j.a.tier].n}, ${TIER[j.a.tier].p} m.`;snd('ok');upd()}
        else{$('#msg').innerHTML=`<span class="warn">${res==='brukt'?esc(j.a.name)+' er allerede brukt.':esc(res)}</span>`;inp.select()}}}
    if(r.phase==='q'&&mine&&was&&was.split('|')[1]!==String(r.turn))snd('duell');
    $('#who').textContent=r.phase==='q'?(mine?'Din tur':nm(r.turn)+' sin tur'):'Ferdig';$('#who').className='turn s'+r.turn;
    $('#sc').textContent=`${nm(0)} ${fmt(r.scores[0])} m – ${fmt(r.scores[1])} m ${nm(1)}`;
    $('#used').innerHTML=r.used.map(l=>`<span class="pill s${l.seat}">${esc(l.name)} · ${l.pts}</span>`).join('');
    [0,1].forEach(s=>curMap.move('p'+s,r.scores[s],{cam:false}));curMap.follow('p'+r.turn);
    const inp=$('#in');if(inp){inp.disabled=!mine;inp.placeholder=mine?'Skriv et svar':'Vent på tur';if(mine)inp.focus({preventScroll:true})}
    if(r.phase==='end'){clearInterval(S.tick);const w=1-r.loser,rare=[...r.used].sort((a,b)=>b.pts-a.pts)[0];$('#f')?.remove();setClock(0,10000);
      if(D.logged!==r.used.length+':'+r.loser){D.logged=r.used.length+':'+r.loser;const q=P();q.duels.unshift({d:today(),vs:nm(1-D.seat),won:w===D.seat,pts:[r.scores[D.seat],r.scores[1-D.seat]]});q.duels=q.duels.slice(0,50);const nu=unlock(q);saveP(q);nu.forEach(x=>toast('Nytt i samlingen: '+x.n))}
      $('#msg').innerHTML=`<div class="win">${w===D.seat?'Du vinner!':esc(nm(w))+' vinner!'}</div><p>${esc(nm(r.loser))} gikk tom for tid. ${r.used.length} godkjente svar (${r.used.filter(u=>u.seat===0).length}–${r.used.filter(u=>u.seat===1).length}). Dybde: ${fmt(r.scores[0])} m – ${fmt(r.scores[1])} m.${rare?` Sjeldneste svar: <b>${esc(rare.name)}</b> (${esc(nm(rare.seat))}).`:''}</p><button class="btn cta" id="again">Omkamp</button> <a class="btn ghost" href="#duell">Ny duell</a>`;
      curMap.follow('p'+w);curMap.flag('p'+w);snd('slutt');$('#again').onclick=e=>{e.target.disabled=true;rpc('duel_start',{p_code:code}).then(()=>{D.key='';upd()}).catch(err=>toast(err.message))}}}}
