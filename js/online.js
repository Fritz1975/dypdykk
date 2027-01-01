/* Dypdykk – spillserveren (Supabase): konto, toppliste, antall dykkere i dag, vennegrupper, Gruppedykk og Dykkerduell over nett.
   Funksjoner som app.js bruker, er vanlige funksjonsdeklarasjoner, så de finnes på window. */
// Felles konto med Tidsdykk: samme Supabase-prosjekt. Dypdykks egne tabeller ligger i skjemaet dyp; navn og synlighet deles i public.profiles.
const SB_URL='https://kmenfavmejuyeconfhmm.supabase.co',SB_KEY='sb_publishable_JI6EmxGC6q4NwyXDgMhPUA_PUCMp-xE',SISTER='https://tidsdykk.no';
// I Claude-forhåndsvisningen blokkeres eksterne servere. Da blir NET.ok false, og spillet sier ærlig at nettfunksjonene ikke virker der.
var NET={ok:false,off:0};let sb=null,me=null;
let ownerId=null;
function dailyViewer(){return !!ownerId&&ownerId===me?.id}
async function identifyViewer(){
 const id=me?.id;
 if(!id||me.is_anonymous)return false;
 if(dailyViewer())return true;
 const {data,error}=await sb.schema('public').rpc('is_admin');
 if(error||id!==me?.id)throw Error('Kunne ikke bekrefte konto');
 ownerId=data===true?id:null;
 return dailyViewer()
}
async function netInit(){
  if(!window.supabase)return;
  try{sb=supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,detectSessionInUrl:true},db:{schema:'dyp'}});
    const t0=Date.now(),{data,error}=await sb.rpc('server_now');if(error)throw error;NET.off=new Date(data)-(t0+Date.now())/2}
  catch(e){console.warn('Spillserveren svarer ikke',e);NET.ok=false;drawAcct();return}
  // Søsterlenken fra Tidsdykk har med en engangsnøkkel (#sso=nøkkel.bruker-id) som logger inn samme konto her
  const sso=location.hash.match(/sso=(\w+)\.([\w-]+)/);if(sso)history.replaceState(null,'',location.pathname+location.search);
  // Google-kontoen er alt knyttet til en Dypdykk-konto: da er det innlogging, ikke ny konto, som trengs
  if(/error_code=identity_already_exists/.test(location.hash+location.search)){history.replaceState(null,'',location.pathname);setTimeout(()=>{if(isAcct())return toast(GOPPTATT);acct('inn');toast('Du har alt en konto med denne Google-brukeren. Logg inn med Google her.')},600)}
  const restored=await sb.auth.getSession();
  if(restored.error){console.warn('Økten kunne ikke hentes',restored.error);return}
  let s=restored.data.session;
  // Logget ut i ett av spillene = logget ut overalt: en økt som ikke finnes på serveren lenger, glemmes her også
  if(s){const e=(await sb.auth.getUser()).error;if(e&&['session_not_found','user_not_found','refresh_token_not_found'].includes(e.code)){await sb.auth.signOut({scope:'local'});s=null}}
  if(sso&&s?.user?.id!==sso[2]){const{data,error}=await sb.auth.verifyOtp({token_hash:sso[1],type:'magiclink'});if(error)console.warn('Engangsnøkkelen virket ikke',error);else s=data.session}
  me=s?.user||null;NET.ok=true;
  sb.auth.onAuthStateChange((ev,s)=>{const was=me?.id;me=s?.user||null;
    if(was!==me?.id&&$('.panel[data-score-notice]'))$('.panel .x')?.click();
    if(ev==='PASSWORD_RECOVERY')setTimeout(()=>acct('nytt'),0);
    if(me&&me.id!==was&&!me.is_anonymous)setTimeout(async()=>{try{await identifyViewer();await syncProg();if(dailyViewer()&&location.hash==="#spill"&&S.run?.kind==="daily")render()}catch(e){console.warn(e)}},0);drawAcct()});
  if(isAcct()){
    try{await identifyViewer()}catch(e){console.warn(e)}
    syncProg().catch(console.warn)
  }drawAcct();
  if(isAcct()&&ld('guest-upgrade','')===me.id)setTimeout(()=>acct('nytt'),0);
  countVisit();document.addEventListener('visibilitychange',countVisit)}
// Besøksteller: serveren får bare datoen for forrige besøk, aldri hvem det er. Ikke fra testkjøring på egen maskin.
let visiting=false;
async function countVisit(){if(visiting||document.hidden||navigator.webdriver||/^(localhost|127\.)/.test(location.hostname))return;
  const last=ld('visit',null);if(last===new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Oslo'}))return;
  visiting=true;try{const{data,error}=await sb.schema('public').rpc('visit',{p_site:'dypdykk',p_last:last});if(error)throw error;sv('visit',data)}catch(e){console.warn('Besøket ble ikke talt',e)}visiting=false}
const snow=()=>Date.now()+NET.off;
function isAcct(){return!!me&&!me.is_anonymous}
let pendingGuest;
async function restoreOrCreate(){
  const current=await sb.auth.getSession();
  if(current.error)throw current.error;
  if(current.data.session)return me=current.data.session.user;
  const {data,error}=await sb.auth.signInAnonymously();
  if(error)throw error;
  return me=data.user;
}
async function ensureUser(){
  if(me)return me;
  if(!pendingGuest){
    const task=navigator.locks?.request
      ? navigator.locks.request('dyp-guest-init',restoreOrCreate)
      : restoreOrCreate();
    pendingGuest=task.finally(()=>{pendingGuest=null});
  }
  return pendingGuest;
}
// Godkjente forslag hentes én gang per dag. Svarer ikke serveren innen 1,5 sekunder, brukes banken som den er
let GK=null,GKd='';
function godkjente(){if(!sb)return Promise.resolve([]);if(!GK||GKd!==today()){GKd=today();GK=rpc('approved_answers').catch(e=>{console.warn('Godkjente forslag kunne ikke hentes',e);GK=null;return[]})}
  return Promise.race([GK,new Promise(r=>setTimeout(r,1500,[]))])}
async function rpc(f,a){const{data,error}=await sb.rpc(f,a);if(error)throw new Error(error.message);return data}
const OFF='<p class="muted">Kunne ikke koble til spillserveren. Prøv igjen om litt.</p>';
const SUITK=Object.keys(SUITS);
const uniq=(a,k)=>{const s=new Set;return a.filter(x=>{const v=k(x);return s.has(v)?0:s.add(v)})};

// Fremgang følger kontoen: lokal og lagret fremgang slås sammen, ingenting overskrives
async function syncProg(){
  if(!isAcct())return;
  const[{data},{data:pp}]=await Promise.all([sb.from('profiles').select('name,progress').eq('id',me.id).maybeSingle(),pub().select('name').eq('id',me.id).maybeSingle()]);
  const m=mergeProg(P(),data?.progress||{});m.name=pp?.name||m.name||data?.name||'';
  sv('prof',m);await pushProg();
  // Kontoen er ny her (opprettet i Dypdykk): det delte navnet lagres så Tidsdykk ser det også
  if(!pp)await pub().upsert({id:me.id,name:shName(m.name)}).then(r=>r.error&&console.warn(r.error));
  // Dagens dykk spilt før innlogging kommer med på topplisten
  if(!dailyViewer()&&m.done[today()])await rpc('submit_daily',{p_day:today(),p_pts:m.done[today()].pts,p_answers:[]}).catch(()=>{});
  if(/^(hjem|journal|profil|toppliste|venner|admin.*)?$/.test(location.hash.slice(1)))render();
  legacyAsk();window.revisedScores?.();if(!m.name)acct('meg')}
const pub=()=>sb.schema('public').from('profiles'),shName=n=>((n||'').trim().length>=2?n.trim():'Dykker').slice(0,24);
function mergeProg(p,s){
  const cats={...(s.cats||{})};for(const[k,v]of Object.entries(p.cats))cats[k]=Math.max(cats[k]||0,v);
  const m={...s,...p,name:p.name||s.name||'',cats,done:{...(s.done||{}),...p.done},rew:{...(s.rew||{}),...p.rew},recs:Math.max(s.recs||0,p.recs||0),
    hist:uniq([...p.hist,...(s.hist||[])],h=>[h.d,h.kind,h.key,h.label,h.pts].join('|')).sort((a,b)=>b.d.localeCompare(a.d)).slice(0,300),
    coll:uniq([...p.coll,...(s.coll||[])],c=>c.q),duels:uniq([...(p.duels||[]),...(s.duels||[])],d=>JSON.stringify(d)).slice(0,50),groups:uniq([...(p.groups||[]),...(s.groups||[])],g=>JSON.stringify(g)).slice(0,50)};
  return m}
// En eldre Dypdykk-konto (fra før kontoene ble felles) med samme bekreftede e-post flyttes bare når brukeren selv sier ja
async function legacyAsk(){if(!isAcct()||sessionStorage.getItem('ts-legacy-nei'))return;const n=await rpc('legacy_check').catch(()=>0);if(!n)return;
  const{close}=dialog(`<h2>Eldre Dypdykk-konto funnet</h2><p>Det finnes en eldre Dypdykk-konto med samme e-postadresse som du er logget inn med. Den har ${n} lagrede resultater.</p><p>Vil du slå den sammen med denne kontoen? Resultatene, dykkerjournalen og streaken flyttes hit. Ingenting flyttes uten at du sier ja.</p><p class="row"><button class="btn cta" id="lg-ja">Ja, slå sammen</button><button class="btn ghost" id="lg-nei">Ikke nå</button></p><p class="msg" id="lg-msg" aria-live="polite"></p>`,'Slå sammen kontoer');
  $('#lg-nei').onclick=()=>{sessionStorage.setItem('ts-legacy-nei',1);close()};
  $('#lg-ja').onclick=async e=>{e.target.disabled=true;
    try{const r=await rpc('legacy_claim');sv('prof',mergeProg(P(),r?.progress||{}));await pushProg();close();toast(`Kontoene er slått sammen. ${r?.n||0} resultater er flyttet.`);render()}
    catch(err){$('#lg-msg').textContent=aerr(err);e.target.disabled=false}}}
let pushT=null;
async function pushProg(){if(!isAcct())return;const p=P();const{error}=await sb.from('profiles').upsert({id:me.id,name:(p.name||'Dykker').slice(0,24),progress:p,updated_at:new Date().toISOString()});if(error)console.warn(error)}
function pushSoon(){if(!isAcct())return;clearTimeout(pushT);pushT=setTimeout(()=>pushProg().catch(console.warn),800)}
async function sendReport(rep){
 if(!NET.ok)return false;
 try{
  await ensureUser();
  const {error}=await sb.from('reports').insert({bank:rep.id,question:rep.q,answer:rep.t.slice(0,80)});
  return !error;
 }catch{return false}
}

// Redaktørsiden for administrator: forslag fra spillere og hvordan spørsmålene faktisk går. Serveren avgjør tilgangen (kvalitet.sql)
async function adminKvalitet(el){if(!NET.ok||!isAcct()||!(await sb.schema('public').rpc('is_admin')).data||!el.isConnected)return;
  let R,Q,G;try{[R,Q,G]=await Promise.all([rpc('report_overview'),rpc('question_stats'),rpc('approved_answers')])}catch(e){console.warn(e);el.innerHTML='<p>Tallene kunne ikke hentes akkurat nå.</p>';return}
  await Promise.all([...new Set(R.map(x=>x.bank))].filter(id=>meta(id)).map(id=>loadBank(id).catch(()=>{})));if(!el.isConnected)return;
  const pct=(a,b)=>b?Math.round(100*a/b)+' %':'–',sum=k=>Q.reduce((s,x)=>s+ +x[k],0);
  for(const x of R){const b=BANK[x.bank],j=b&&judge(b,x.answer);x.ok=G.find(g=>g.bank===x.bank&&g.guess===x.answer);x.inne=!x.ok&&j?.a?.name;x.borte=!b;x.likt=j?.amb?.slice(0,3);
    x.navn=x.ok?.name||(b?.type==='person'?x.answer.replace(/(^|[\s-])\p{L}/gu,c=>c.toUpperCase()):x.answer[0].toUpperCase()+x.answer.slice(1))}
  const rad=(x,i)=>{const ny=x.status==='ny'&&!x.inne&&!x.borte;return `<div class="card fslag" data-i="${i}"><div><b>${esc(x.ok?x.navn:x.answer)}</b><br><span class="small muted">${esc(x.question)}${x.players>1?` · ${x.players} spillere`:''}</span>
    ${ny?x.likt?`<br><span class="small">Ligner på ${x.likt.map(n=>'«'+esc(n)+'»').join(', ')}</span>`:'':`<br><span class="small">${x.ok?`Godkjent. ${x.ok.from_day>today()?'Gjelder fra i morgen':'Gjelder nå'}`:x.status==='avvist'?'Avvist':x.inne?`Godtas allerede som «${esc(x.inne)}»`:x.borte?'Spørsmålet er tatt ut':'Behandlet'}</span>`}</div>
    ${ny?`<label class="small">Slik skal svaret stå<input class="f" maxlength="100" value="${esc(x.navn)}"></label><div class="row"><button class="btn teal sm" data-d="nytt">Godkjenn forslag</button><button class="btn ghost sm" data-d="avvist">Avvis forslag</button></div>`:x.status==='ny'?'':`<div class="row"><button class="btn ghost sm" data-d="ny">Angre</button></div>`}</div>`},
    nye=R.map((x,i)=>x.status==='ny'&&!x.inne&&!x.borte?rad(x,i):'').join(''),gamle=R.map((x,i)=>x.status==='ny'&&!x.inne&&!x.borte?'':rad(x,i)).join('');
  el.innerHTML=`<h2 style="margin-top:28px">Forslag fra spillere</h2><p class="small muted">Svar spillere mener burde vært godkjent. Godkjenner du, godtas svaret for alle fra i morgen og gir 400 meter. Skriver du navnet på et svar som finnes fra før, blir forslaget en ekstra skrivemåte for det.</p>
   ${nye||'<p>Ingen nye forslag.</p>'}
   ${gamle?`<details style="margin-top:14px"${el.dataset.apen?' open':''}><summary><b>Ferdig behandlet</b></summary>${gamle}</details>`:''}
   <h2 style="margin-top:28px">Slik går spørsmålene</h2><p class="small muted">Dagens dykk siste 90 dager, lavest svarprosent først. Rettet ${fmt(sum('fixed'))} ganger, angret ${fmt(sum('undone'))}.</p>
   <div class="scroll"><table><thead><tr><th>Spørsmål</th><th>Vist</th><th>Fikk svar</th><th>Ikke godkjente forsøk</th><th>Rettet</th><th>Angret</th><th>Vanligste svar</th></tr></thead><tbody>${Q.map(x=>`<tr><td>${esc(meta(x.bank)?.q||x.bank)}</td><td>${fmt(+x.shown)}</td><td>${pct(+x.correct,+x.shown)}</td><td>${fmt(+x.misses)}</td><td>${fmt(+x.fixed)}</td><td>${fmt(+x.undone)}</td><td>${x.top.slice(0,5).map(t=>`${esc(t.name)} (${t.n})`).join(', ')||'–'}</td></tr>`).join('')||'<tr><td colspan="7" class="muted">Ingen tall ennå.</td></tr>'}</tbody></table></div>`;
  el.querySelectorAll('.fslag [data-d]').forEach(k=>k.onclick=async()=>{const c=k.closest('.fslag'),x=R[+c.dataset.i],st=k.dataset.d,inn=c.querySelector('input'),navn=inn?.value.trim();
    if(st==='nytt'&&!norm(navn)){toast('Skriv hvordan svaret skal stå.');inn.focus();return}
    c.querySelectorAll('button').forEach(b=>b.disabled=true);
    try{await rpc('report_decide',{p_bank:x.bank,p_answer:x.answer,p_status:st,p_name:st==='nytt'?navn:null});toast({nytt:'Godkjent. Svaret gjelder fra i morgen.',avvist:'Forslaget er avvist.',ny:'Angret. Forslaget ligger blant de nye igjen.'}[st]);
      if(el.isConnected){el.dataset.apen=st==='ny'?'1':'';adminKvalitet(el)}}
    catch(e){console.warn(e);c.querySelectorAll('button').forEach(b=>b.disabled=false);toast('Kunne ikke lagre. Prøv igjen.')}})}

/* konto: knapper i menyen og panelet */
function drawAcct(){const box=$('#acct');if(!box)return;box.hidden=!NET.ok;const p=P();
  box.innerHTML=isAcct()?`<button class="me" id="am">${avatar(coatOf(p),32)}<span>${esc(p.name||'Min konto')}</span></button>`:`<button class="btn ghost sm" id="ai">Logg inn</button><button class="btn cta sm" id="an">Opprett konto</button>`;
  $('#am')&&($('#am').onclick=()=>acct('meg'));$('#ai')&&($('#ai').onclick=()=>acct('inn'));$('#an')&&($('#an').onclick=()=>acct('ny'))}
const AERR={'Invalid login credentials':'Feil e-post eller passord.','User already registered':'Det finnes allerede en konto med denne e-posten. Logg inn i stedet.','Password should be at least 6 characters.':'Passordet må ha minst 6 tegn.','Email rate limit exceeded':'For mange e-poster sendt. Vent litt og prøv igjen.','Unable to validate email address: invalid format':'E-postadressen ser ikke riktig ut.'};
const aerr=e=>AERR[e?.message]||e?.message||'Noe gikk galt. Prøv igjen.';
const googleOn=()=>googleOn.p||=fetch(SB_URL+'/auth/v1/settings',{headers:{apikey:SB_KEY}}).then(r=>r.json()).then(x=>!!x.external?.google).catch(()=>false);
const GLOGO='<svg class="glogo" viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
// Google-innlogging: kontoen har Google, og økten ble ikke startet med passord. Søsterlenken gir en engangsnøkkel, så metoden alene holder ikke
const viaGoogle=s=>{try{return s.user.app_metadata.providers.includes('google')&&!JSON.parse(atob(s.access_token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).amr?.some(a=>a.method==='password')}catch{return false}};
const whereIn=g=>`<span class="ginn">${g?GLOGO+'Logget inn med Google':'Logget inn'} på både Dypdykk og Tidsdykk</span>`;
// Googles egen knapp ligger på siden, så Google viser «dypdykk.no» i stedet for databaseadressen. Lastes den ikke, brukes knappen med videresending.
const GOOGLE_ID='524771761004-shoq6bm6visqd3t4nbffjkon75qv3ek0.apps.googleusercontent.com';
const gsi=()=>gsi.p||=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client?hl=no';s.onload=()=>window.google?.accounts?.id?ok(google.accounts.id):no(Error('Google mangler'));s.onerror=no;document.head.append(s)}).catch(e=>{gsi.p=null;throw e});
// supabase-js 2.49 kan ikke koble et Google-bevis til en gjest, så det kallet gjøres direkte
const GOPPTATT='Denne Google-kontoen har allerede en egen konto i spillene. Velg en annen Google-konto, eller kontakt oss for å få slettet den andre kontoen.';
async function googleToken(token,nonce,link){
  if(!link){const{error}=await sb.auth.signInWithIdToken({provider:'google',token,nonce});if(error)throw error;return}
  const{data}=await sb.auth.getSession();if(!data.session)throw Error('Økten har endret seg. Åpne skjemaet på nytt.');
  const r=await fetch(SB_URL+'/auth/v1/token?grant_type=id_token',{method:'POST',headers:{apikey:SB_KEY,authorization:'Bearer '+data.session.access_token,'content-type':'application/json'},body:JSON.stringify({provider:'google',id_token:token,nonce,link_identity:true})}),x=await r.json();
  if(!r.ok)throw Object.assign(Error(x.msg||x.error_description||''),{code:x.error_code});
  const{error}=await sb.auth.setSession(x);if(error)throw error}
function acct(mode=isAcct()?'meg':'inn'){
  if(!NET.ok){toast('Kontoer virker ikke i denne visningen.');return}
  const p=P(),em=`<label for="ae" class="small">E-post</label><input id="ae" class="f" type="email" autocomplete="email" required>`,
    pw=nw=>`<label for="ap" class="small">Passord${nw?' (minst 6 tegn)':''}</label><div class="pwrow"><input id="ap" class="f" type="password" autocomplete="${nw?'new-password':'current-password'}" minlength="6" required><button type="button" class="btn ghost sm" id="eye" aria-pressed="false">Vis</button></div>`;
  const body={
    inn:`<h2>Logg inn</h2><form id="af" class="aform">${em}${pw(0)}<button class="btn cta">Logg inn</button></form><p class="small"><button class="lnk" data-m="glemt">Glemt passord?</button></p><p>Ny her? <button class="lnk" data-m="ny">Opprett konto</button></p>`,
    ny:`<h2>Opprett konto</h2><p class="small muted">Med konto følger dykkerjournalen, streaken og samlingen deg mellom enheter, du får ditt eget navn på topplisten, og vennegruppene dine følger med.</p><form id="af" class="aform"><label for="an2" class="small">Brukernavn</label><input id="an2" class="f" type="text" minlength="2" maxlength="24" required value="${esc(p.name)}" autocomplete="nickname">${em}${me?.is_anonymous?'<p class="small">Du beholder resultatene dine. Velg passord etter at e-postadressen er bekreftet.</p>':pw(1)}<button class="btn cta">Opprett konto</button></form><p>Har du konto? <button class="lnk" data-m="inn">Logg inn</button></p>`,
    glemt:`<h2>Glemt passord</h2><p class="small muted">Du får en e-post med en lenke for å velge nytt passord.</p><form id="af" class="aform">${em}<button class="btn cta">Send lenke</button></form><p><button class="lnk" data-m="inn">Tilbake</button></p>`,
    nytt:`<h2>Velg nytt passord</h2><form id="af" class="aform">${pw(1)}<button class="btn cta">Lagre passord</button></form>`,
    meg:`<div class="who">${avatar(coatOf(p),56)}<div><h2 style="margin:0">${esc(p.name||'Min konto')}</h2><p class="small muted" style="margin:0">Innlogget som ${esc(me?.email||'')}</p><p class="small muted" id="ginn" style="margin:0"></p></div></div>
      <p class="row"><a class="btn ghost sm" href="#journal">Dykkerjournal</a><a class="btn ghost sm" href="#venner">Vennegrupper</a><a class="btn ghost sm" href="#toppliste">Toppliste</a><a class="btn ghost sm" id="avis" href="#admin" hidden>Adminpanel</a></p>
      <form id="af" class="aform"><label for="an2" class="small">Brukernavn</label><input id="an2" class="f" type="text" minlength="2" maxlength="24" required value="${esc(p.name)}"><label class="chk"><input type="checkbox" id="apub"> Vis meg på de offentlige topplistene</label><p class="small muted" style="margin:0">Navnet og synligheten gjelder både Dypdykk og Tidsdykk.</p><button class="btn">Lagre</button></form><p><button class="btn ghost" id="out">Logg ut</button></p>`}[mode];
  // Innlogget uten Google: samme knapp kobler Google til kontoen, så begge innloggingene virker
  const kobl=mode==='meg'&&isAcct()&&!me.app_metadata?.providers?.includes('google');
  const goo=kobl?'<div id="gokobl" hidden><h3>Koble til Google</h3><p class="small muted">Da kan du logge inn med både e-post og Google. Det er samme konto, og du beholder alt.</p><p id="goob"><button class="btn ghost" id="goo" style="width:100%">'+GLOGO+'Fortsett med Google</button></p></div>':/^(inn|ny)$/.test(mode)?'<p id="goob" hidden><button class="btn ghost" id="goo" style="width:100%">'+GLOGO+'Fortsett med Google</button></p>':'';
  const{el,close}=dialog(body+goo+'<p class="msg" id="amsg" aria-live="polite"></p>',{inn:'Logg inn',ny:'Opprett konto',glemt:'Glemt passord',nytt:'Nytt passord',meg:'Min konto'}[mode]);
  el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>acct(b.dataset.m));el.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
  $('#eye')&&($('#eye').onclick=e=>{const i=$('#ap'),show=i.type==='password';i.type=show?'text':'password';e.target.textContent=show?'Skjul':'Vis';e.target.setAttribute('aria-pressed',show)});
  const msg=t=>$('#amsg').textContent=t;
  // Vises av seg selv når Google er slått på i Supabase. En gjest får Google koblet til samme bruker og beholder resultatene
  if(goo){const link=kobl||mode==='ny'&&!!me?.is_anonymous,keep=()=>{if(kobl)return;const n=$('#an2')?.value.trim();if(n?.length>=2){const q=P();q.name=n.slice(0,24);sv('prof',q)}};
    googleOn().then(async on=>{const box=$('#goob');if(!box||!on)return;if(kobl)$('#gokobl').hidden=false;
      try{const g=await gsi(),nonce=crypto.randomUUID(),h=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(nonce)));if(!box.isConnected)return;
        g.initialize({client_id:GOOGLE_ID,nonce:[...h].map(b=>b.toString(16).padStart(2,'0')).join(''),callback:async r=>{if(!box.isConnected)return;keep();msg(kobl?'Kobler til …':'Logger inn …');
          // En gjest beholder ID-en, så fremgangen må lagres herfra. syncProg åpner kontopanelet selv når brukernavnet mangler
          try{await googleToken(r.credential,nonce,link);if(box.isConnected)close();if(link)await syncProg();if(kobl)acct('meg');toast(kobl?'Google er koblet til. Du kan logge inn med både e-post og Google.':'Du er logget inn.')}
          catch(e){if(e.code==='identity_already_exists'&&kobl)msg(GOPPTATT);else if(e.code==='identity_already_exists'){acct('inn');toast('Du har alt en konto med denne Google-brukeren. Logg inn med Google her.')}else msg(aerr(e))}}});
        box.textContent='';box.hidden=false;g.renderButton(box,{theme:'filled_blue',size:'large',shape:'pill',text:'continue_with',locale:'no',width:Math.min(400,$('#af').offsetWidth)})}
      catch(e){console.warn('Googles knapp ble ikke lastet',e);box.hidden=false}});
    $('#goo').onclick=async()=>{keep();const o={provider:'google',options:{redirectTo:location.origin+location.pathname}};
      const{error}=await(link?sb.auth.linkIdentity(o):sb.auth.signInWithOAuth(o));if(error)msg(aerr(error))}}
  if(mode==='meg'){sb.auth.getSession().then(({data})=>{$('#ginn')&&($('#ginn').innerHTML=whereIn(viaGoogle(data.session)))});sb.schema('public').rpc('is_admin').then(({data})=>{$('#avis')&&($('#avis').hidden=!data)});pub().select('hidden').eq('id',me.id).maybeSingle().then(({data})=>{$('#apub')&&($('#apub').checked=!data?.hidden)});
    // Som i Tidsdykk: utlogging gjelder begge spillene og alle enheter, og fremgangen ligger trygt på kontoen
    $('#out').onclick=async()=>{const saved=await pushProg().then(()=>1,()=>0);await sb.auth.signOut();if(saved)localStorage.removeItem('ts-prof');close();toast('Du er logget ut av Dypdykk og Tidsdykk. Fremgangen er lagret på kontoen.');setTimeout(()=>{location.hash='#hjem';location.reload()},900)}}
  $('#af').onsubmit=async e=>{e.preventDefault();const btn=e.target.querySelector('button.cta,button.btn:last-child');btn.disabled=true;msg('');
    const v=i=>$(i)?.value.trim();
    try{if(mode==='inn'){const{error}=await sb.auth.signInWithPassword({email:v('#ae'),password:$('#ap').value});if(error)throw error;close();toast('Du er logget inn.')}
      else if(mode==='ny'){const q=P();q.name=v('#an2').slice(0,24);sv('prof',q);
        // Behold samme ID og alle resultater. Passord velges etter bekreftet e-post.
        const current=await sb.auth.getSession();
        if(current.error)throw current.error;
        const guest=current.data.session?.user;
        if(guest?.is_anonymous){
          sv('guest-upgrade',guest.id);
          const linked=await sb.auth.updateUser({email:v('#ae'),data:{name:q.name}},
            {emailRedirectTo:location.origin+location.pathname});
          if(linked.error){localStorage.removeItem('ts-guest-upgrade');throw linked.error}
          me=linked.data.user;
          if(me.is_anonymous){
            msg('Bekreft e-postadressen i samme nettleser. Velg deretter passord. Du beholder gjesteresultatene.');
          }else{
            await syncProg();close();acct('nytt');
          }
          btn.disabled=false;return;
        }
        if(!$('#ap')){msg('Økten har endret seg. Åpne skjemaet på nytt.');btn.disabled=false;return}
        if(guest)throw Error('Du er allerede logget inn. Last siden på nytt.');
        const{data,error}=await sb.auth.signUp({email:v('#ae'),password:$('#ap').value,options:{data:{name:q.name}}});if(error)throw error;
        if(!data.session){msg('Kontoen er opprettet. Sjekk e-posten din for å bekrefte den, og logg så inn.');btn.disabled=false;return}
        me=data.user;await syncProg();close();toast('Kontoen er opprettet. Dykkerjournalen din er lagret på den.')}
      else if(mode==='glemt'){const{error}=await sb.auth.resetPasswordForEmail(v('#ae'),{redirectTo:location.href.split('#')[0]});if(error)throw error;msg('Hvis det finnes en konto med den adressen, er lenken sendt nå.')}
      else if(mode==='nytt'){const{error}=await sb.auth.updateUser({password:$('#ap').value});if(error)throw error;localStorage.removeItem('ts-guest-upgrade');close();toast('Passordet er lagret.')}
      else{const q=P();q.name=shName(v('#an2'));sv('prof',q);const pubOn=$('#apub').checked;
        const[a,b]=await Promise.all([sb.from('profiles').upsert({id:me.id,name:q.name,public:pubOn,progress:q,updated_at:new Date().toISOString()}),pub().upsert({id:me.id,name:q.name,hidden:!pubOn,updated_at:new Date().toISOString()})]);
        if(a.error||b.error)throw a.error||b.error;drawAcct();close();toast('Lagret. Navnet gjelder også i Tidsdykk.')}}
    catch(err){msg(aerr(err))}btn.disabled=false}}

/* dagsresultat, antall dykkere og toppliste */
function submitDaily(r){if(dailyViewer()||!NET.ok||r.kind!=='daily'||r.practice)return Promise.resolve();
  return ensureUser().then(()=>rpc('submit_daily',{p_day:r.key,p_pts:r.pts,p_answers:r.ans.map((a,i)=>({id:r.ids[i],name:a.a?.name||null,tier:a.tier,pts:a.pts,miss:a.misses?.length||0,fix:a.corrected?1:0,undo:a.undo||0}))})).catch(e=>console.warn('Resultatet ble ikke lagret på serveren',e))}
function countUp(el,n,ms=1200){const t0=performance.now();const f=t=>{const k=calm()?1:Math.min(1,(t-t0)/ms);el.textContent=fmt(n*(1-(1-k)**3));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
async function dayCount(el){if(!NET.ok||!el)return;try{const[n,top]=await Promise.all([rpc('day_count',{p_day:today()}),rpc('day_board',{p_day:today()})]);if(!el.isConnected)return;
  el.innerHTML=n?`<span class="avs">${top.slice(0,4).map(x=>avatar(x.suit||'gul',22)).join('')}</span><b id="cn">0</b> har fullført dagens dykk`:'Ingen har fullført dagens dykk ennå. Bli den første.';el.hidden=false;n&&countUp($('#cn',el),n)}catch{}}
const MED=['gull','solv','korall'];
function boardRows(rows,max=100){return rows.slice(0,max).map((x,i)=>`<li class="${x.me?'me':''} ${x.rank<=3?'top':''}" style="--d:${Math.min(i,12)*40}ms"><span class="rk">${x.rank<=3?item('merke',MED[x.rank-1]):x.rank}</span>${avatar(x.suit||'gul',34)}<b>${esc(x.name)}${x.me?' (deg)':''}</b><span class="p">${fmt(x.pts)} m<span class="small muted"> · ${fmt(x.pts)} p</span></span></li>`).join('')}
// Ti plasser og din egen rad vises; «Vis mer» åpner hele listen (serveren gir opptil 100)
const boardShort=(rows,max=10)=>{const m=rows.findIndex(x=>x.me);return `<ol class="board">${boardRows(rows,max)}</ol>${m>=max?`<ol class="board">${boardRows([rows[m]])}</ol>`:''}${rows.length>max?'<p><button class="btn ghost" data-more style="width:100%">Vis mer</button></p>':''}`};
const boardMore=(el,rows,title)=>{const b=el.querySelector('[data-more]');if(b)b.onclick=()=>boardFull(rows,title)};
function boardFull(rows,title){const d=document.createElement('dialog');d.className='bfull';d.setAttribute('aria-labelledby','bft');
  d.innerHTML=`<header><div><h2 id="bft">Resultatliste</h2><p class="small muted">${esc(title)} · ${rows.length<100?`${rows.length} plasser`:'topp 100'}</p></div><button class="btn ghost bx" aria-label="Lukk resultatlisten">✕</button></header>
    <div class="bin">${rows.findIndex(x=>x.me)>=10?'<button class="btn teal sm" data-min>Finn min plass</button>':''}<ol class="board">${boardRows(rows,100)}</ol></div>`;
  const shut=()=>d.close();d.querySelector('.bx').onclick=shut;addEventListener('hashchange',shut);
  d.onkeydown=e=>e.key==='Escape'&&e.stopPropagation(); // Escape skal ikke lukke panelet under
  d.onclose=()=>{removeEventListener('hashchange',shut);d.remove()};
  const m=d.querySelector('[data-min]');if(m)m.onclick=()=>d.querySelector('li.me').scrollIntoView({behavior:calm()?'instant':'smooth',block:'center'});
  document.body.append(d);d.showModal()}
// Hva spillerne svarte: ekte tall fra serveren, først etter eget dykk, og bare svar som står i svarbanken og er gitt av minst to
async function dayAnswers(el,day){if(!el||!NET.ok)return;
  try{const rows=await rpc('day_answers',{p_day:day});if(!rows?.length||!el.isConnected)return;
    const ids=[...new Set(rows.map(x=>x.bank))].filter(meta);await Promise.all(ids.map(loadBank));if(!el.isConnected)return;
    const mine=new Set((P().hist.find(h=>h.kind==='daily'&&h.key===day&&!h.practice)?.ans||[]).map(a=>a.id+'|'+norm(a.name||'')));
    const html=ids.map(id=>{const top=rows.filter(x=>x.bank===id&&judge(BANK[id],x.answer)?.kind==='exact').slice(0,3);
      return top.length?`<div class="daq"><b>${esc(meta(id).q)}</b><ol>${top.map(x=>{const pc=Math.round(100*x.n/x.total),me=mine.has(id+'|'+norm(x.answer));
        return `<li${me?' class="me"':''}><i style="width:${pc}%"></i><span>${esc(x.answer)}${me?' (ditt svar)':''}</span><span>${pc} %</span></li>`}).join('')}</ol></div>`:''}).join('');
    if(html)el.innerHTML=`<h2 style="margin-top:28px">Dette svarte Norge</h2><p class="small muted">Fra ${fmt(Math.max(...rows.map(x=>x.total)))} dykkere${day===today()?' så langt i dag':''}. Viser svar som minst to har gitt.</p>${html}`}
  catch(e){console.warn('Svarene kunne ikke hentes',e)}}
async function boardBox(el,day,max){
  if(!el)return;
  const retry=()=>{
   el.innerHTML='<p>Kunne ikke hente topplisten.</p><button class="btn teal sm">Prøv igjen</button>';
   el.querySelector('button').onclick=()=>{if(!NET.ok)location.reload();else window.boardBox(el,day,max)};
  };
  el.innerHTML='<p role="status">Henter topplisten …</p>';
  try{await S.netReady}catch{}
  if(!el.isConnected)return;
  if(!NET.ok)return retry();
  try{const[rows,n]=await Promise.all([rpc('day_board',{p_day:day}),rpc('day_count',{p_day:day}).catch(()=>null)]);if(!el.isConnected)return;
    el.innerHTML=`<p class="small muted">${dnice(day)}${n==null?'':' · '+fmt(n)+(n===1?' dykker':' dykkere')+' har fullført dykket.'} Alle som har spilt er med – gjester vises som «Gjest #nummer» til de lager konto. Lik dybde gir delt plass. Dykk på nøyaktig 5 000 meter vises ikke, etter spillregelen.</p>
      ${rows.length?boardShort(rows,max):'<p class="muted">Ingen på topplisten ennå.</p>'}
      ${isAcct()?'':'<p><button class="btn teal" data-acct>Opprett konto for å få navnet ditt på listen</button></p>'}`;
    el.querySelectorAll('[data-acct]').forEach(b=>b.onclick=()=>acct('ny'));boardMore(el,rows,'Dagens dykk · '+dnice(day));return rows}
  catch(e){if(el.isConnected)retry()}}

// Kategoritopplister: beste øvingsdykk med tidspress per spiller, i dag og denne uka (mandag–søndag)
// «Hva synes du om Dypdykk?» vises etter dagens dykk fra og med første til og med siste dag, til spilleren har svart eller takket nei.
// Siste dag er også rundens navn på serveren, som tar imot den fra dagen før. Ny runde: sett nye datoer, høyst to dager
const VURDER_FRA='2026-12-29',VURDER='2026-12-30';
// Kommer midt på skjermen etter dykkeanimasjonen. Bare krysset, Escape eller et sendt svar gjør den ferdig: forsvinner den på annen måte
// (nytt vindu, annen side, lukket fane), kommer den tilbake på neste rolige side så lenge dagens ekte dykk er fullført.
let vurderDag=null,vurderKlar=0;
function vurderBox(el,day){if(el)vurderDag=day}
setInterval(()=>{const v=document.body.dataset.view,d=vurderDag||(P().done[today()]&&today()),
    klar=d>=VURDER_FRA&&d<=VURDER&&NET.ok&&!document.hidden&&ld('vurdert')!==VURDER&&P().vurdert!==VURDER&&!$('.panel,.divein')
      &&(v==='resultat'?$('.rcard.show')&&!S.run?.practice:['hjem','kategorier','toppliste','journal','venner','arkiv'].includes(v));
  vurderKlar=klar?vurderKlar+1:0;if(vurderKlar>1){vurderKlar=0;vurderVis()}},700);
function vurderVis(){
    const{el:p,close}=dialog(`<form class="vur"><h2>Hva synes du om Dypdykk?</h2><p>Ærlige svar hjelper oss å utvikle Dypdykk videre. Det er helt frivillig, og navnet ditt vises ikke sammen med svaret.</p>
      <fieldset><legend class="sr">Antall stjerner</legend>${[1,2,3,4,5].map(n=>`<label><input type="radio" name="s" value="${n}" class="sr" aria-label="${n} av 5 stjerner"><span aria-hidden="true">★</span></label>`).join('')}</fieldset>
      <label for="vk">Kommentar (valgfritt)</label><textarea id="vk" class="f" rows="3" maxlength="1000" placeholder="Hva liker du, og hva kan bli bedre?"></textarea>
      <button class="btn cta">Send svar</button><p role="status" class="small"></p></form>`,'Hva synes du om Dypdykk?'),
      f=$('form',p),b=$('.cta',f),st=$('[role=status]',f),x=$('.x',p),ferdig=()=>{sv('vurdert',VURDER);const q=P();q.vurdert=VURDER;saveP(q)}; // følger kontoen til andre enheter
    p.classList.add('mid');p.tabIndex=-1;p.focus();$('.scrim').onclick=null;
    x.textContent='✕';x.onclick=()=>{ferdig();close()};p.onkeydown=e=>{if(e.key==='Escape')ferdig()};
    f.onchange=()=>st.textContent='';
    f.onsubmit=async e=>{e.preventDefault();const s=+new FormData(f).get('s');if(b.disabled)return;
      if(!s){st.textContent='Velg hvor mange stjerner du vil gi.';return}
      b.disabled=true;b.textContent='Sender …';
      try{await ensureUser();const ny=await rpc('feedback_send',{p_day:VURDER,p_stars:s,p_text:$('#vk',f).value.trim()});ferdig();
        f.innerHTML=`<h2>${ny?'Takk for svaret!':'Du har allerede svart'}</h2><p role="status">${ny?'Det hjelper oss å gjøre Dypdykk bedre.':'Det første svaret ditt er lagret. Takk!'}</p>`;$('.scrim')&&($('.scrim').onclick=close);p.focus()}
      catch(err){console.warn(err);b.disabled=false;b.textContent='Send svar';st.textContent='Svaret ble ikke sendt. Sjekk nettet og prøv igjen.'}}}
function submitCat(r){if(!NET.ok||r.kind!=='tema'||r.notime)return Promise.resolve();const[c,l]=r.key.split('-');
  return ensureUser().then(()=>rpc('submit_cat',{p_cat:c,p_lvl:+l,p_day:today(),p_pts:r.pts})).catch(e=>console.warn('Kategoriresultatet ble ikke lagret',e))}
const weekStart=()=>addDays(today(),-((new Date().getDay()+6)%7));
async function catBoardBox(el,cat,lvl,per){if(!el)return;if(!NET.ok){el.innerHTML='<p class="small muted">Topplister vises når spillet har kontakt med spillserveren.</p>';return}
  per=per||el.dataset.per||'dag';el.dataset.per=per;const nv=['Blandet','Lett','Middels','Vanskelig'][lvl];
  el.innerHTML=`<div class="hrow"><h3 style="margin:0">Toppliste · ${esc(CATS[cat]?.n||cat)} · ${nv}</h3></div>
    <div class="lvls" style="grid-template-columns:repeat(2,minmax(0,1fr));margin:10px 0"><button data-per="dag" aria-pressed="${per==='dag'}">I dag</button><button data-per="uke" aria-pressed="${per==='uke'}">Denne uka</button></div><div class="cbl"><p class="small muted">Henter …</p></div>`;
  el.querySelectorAll('[data-per]').forEach(b=>b.onclick=()=>catBoardBox(el,cat,lvl,b.dataset.per));
  try{const rows=await rpc('cat_board',{p_cat:cat,p_lvl:lvl,p_from:per==='dag'?today():weekStart(),p_to:today()});const box=el.querySelector('.cbl');if(!box)return;
    box.innerHTML=rows.length?`<p class="small muted">${fmt(rows[0].n)} ${rows[0].n===1?'dykker':'dykkere'} ${per==='dag'?'i dag':'denne uka'}. Hver dykkers beste dykk teller.</p>${boardShort(rows)}`
      :`<p class="small muted">Ingen på listen ${per==='dag'?'i dag':'denne uka'} ennå. Bli den første!</p>`;
    boardMore(box,rows,`${CATS[cat]?.n||cat} · ${nv} · ${per==='dag'?'i dag':'denne uka'}`)}
  catch{const box=el.querySelector('.cbl');box&&(box.innerHTML='<p class="warn small">Topplisten kunne ikke hentes nå.</p>')}}

V.toppliste=()=>{const p=P();let day=today();
  app.innerHTML=`<section class="sec"><div class="wrap" style="max-width:820px"><h1>Dagens dypeste dykk</h1>
  <div class="lvls" style="grid-template-columns:repeat(2,minmax(0,1fr))"><button data-day="${today()}" aria-pressed="true">I dag</button><button data-day="${addDays(today(),-1)}" aria-pressed="false">I går</button></div>
  <div id="bd"><p class="muted">Henter topplisten …</p></div>
  <h2 style="margin-top:24px">Dine dagsdykk</h2><div class="scroll"><table><thead><tr><th>Dato</th><th>Dybde</th></tr></thead><tbody>${Object.entries(p.done).sort((a,b)=>b[0].localeCompare(a[0])).map(([d,v])=>`<tr><td>${dnice(d)}</td><td>${fmt(v.pts)} m${v.pts===5000?' · maksimal poengsum, utelatt fra topplisten etter spillregelen':''}</td></tr>`).join('')||'<tr><td colspan="2" class="muted">Ingen dagsdykk ennå.</td></tr>'}</tbody></table></div></div></section>`;
  document.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{day=b.dataset.day;document.querySelectorAll('[data-day]').forEach(x=>x.setAttribute('aria-pressed',x===b));boardBox($('#bd'),day,10)});
  boardBox($('#bd'),day,10)};

/* vennegrupper */
V.venner=async()=>{
  app.innerHTML=`<section class="sec"><div class="wrap" style="max-width:860px"><h1>Vennegrupper</h1><p class="muted">Lag en gruppe og del koden. Medlemmene ser hverandres dybde i dagens dykk, ikke svarene.</p><div id="vg"></div></div></section>`;
  const el=$('#vg');if(!NET.ok){el.innerHTML=OFF;return}
  const guest=!isAcct();
  el.innerHTML=`${guest?`<div class="card aform" style="margin-bottom:14px"><label for="gnm" class="small">Navnet ditt i gruppen</label><input id="gnm" class="f" type="text" minlength="2" maxlength="24" value="${esc(P().name)}" autocomplete="nickname"><p class="small muted" style="margin:0">Du trenger ikke konto. Uten konto ligger gruppen bare i denne nettleseren. <button class="lnk" id="la">Opprett konto</button> for å ha den på alle enheter.</p></div>`:''}<div class="steps"><form class="card aform" id="gc"><h3>Ny gruppe</h3><label for="gn" class="small">Navn på gruppen</label><input id="gn" class="f" type="text" maxlength="40" required placeholder="For eksempel Klassen eller Familien"><button class="btn teal">Lag gruppe</button></form>
    <form class="card aform" id="gj"><h3>Bli med</h3><label for="gk" class="small">Gruppekode</label><input id="gk" class="f code" type="text" maxlength="6" required autocapitalize="characters" placeholder="ABC123"><button class="btn">Bli med</button></form></div><div id="gl" style="margin-top:20px"><p class="muted">Henter gruppene dine …</p></div>`;
  if(guest)$('#la').onclick=()=>acct('ny');
  $('#gc').onsubmit=async e=>{e.preventDefault();try{if(guest)await guestName($('#gnm'));const c=await rpc('create_group',{p_name:$('#gn').value.trim()});toast('Gruppen er laget. Koden er '+c+'.');render()}catch(err){toast(err.message)}};
  $('#gj').onsubmit=async e=>{e.preventDefault();try{if(guest)await guestName($('#gnm'));const n=await rpc('join_group',{p_code:$('#gk').value});toast('Du er med i '+n+'.');render()}catch(err){toast(err.message)}};
  if(!me){$('#gl').innerHTML='<p class="muted">Du er ikke med i noen grupper ennå.</p>';return}
  try{const gs=await rpc('my_groups');if(!$('#gl'))return;
    $('#gl').innerHTML=gs.length?gs.map(g=>`<div class="card" style="margin-bottom:14px"><div class="row"><h3 style="margin:0">${esc(g.name)}</h3><span class="pill soft">${g.members} ${g.members===1?'medlem':'medlemmer'}</span><span class="pill soft code">${esc(g.code)}</span>
      <button class="btn ghost sm" data-cp="${esc(g.code)}">Kopier invitasjon</button><button class="btn ghost sm" data-lv="${esc(g.code)}">Forlat</button></div><ol class="board" data-gb="${esc(g.code)}"><li class="muted">Henter …</li></ol></div>`).join(''):'<p class="muted">Du er ikke med i noen grupper ennå.</p>';
    document.querySelectorAll('[data-cp]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(`Bli med i vennegruppen min på Dypdykk med koden ${b.dataset.cp}: ${location.href.split('#')[0]}#gruppe-${b.dataset.cp}`);toast('Invitasjonen er kopiert.')}catch{toast('Koden er '+b.dataset.cp)}});
    document.querySelectorAll('[data-lv]').forEach(b=>b.onclick=async()=>{await rpc('leave_group',{p_code:b.dataset.lv});render()});
    for(const ol of document.querySelectorAll('[data-gb]')){const rows=await rpc('group_board',{p_code:ol.dataset.gb,p_day:today()});
      ol.innerHTML=rows.map((x,i)=>`<li class="${x.me?'me':''}" style="--d:${i*40}ms"><span class="rk">${x.pts==null?'–':i+1}</span>${avatar(x.suit||'gul',30)}<b>${esc(x.name)}${x.me?' (deg)':''}</b><span class="p">${x.pts==null?'<span class="small muted">ikke dykket i dag</span>':fmt(x.pts)+' m'}</span></li>`).join('')}}
  catch(e){$('#gl')&&($('#gl').innerHTML='<p class="warn">Gruppene kunne ikke hentes nå.</p>')}};
// Gjester får en egen rad med navn og drakt, så vennene i gruppen ser hvem de er. På den åpne topplisten står de fortsatt som «Gjest #nummer»
async function guestName(i){const n=i.value.trim();if(n.length<2){i.focus();throw Error('Skriv navnet ditt først, minst to tegn.')}
  const q=P();q.name=n.slice(0,24);sv('prof',q);await ensureUser();
  const{error}=await sb.from('profiles').upsert({id:me.id,name:q.name,progress:{coat:q.coat},updated_at:new Date().toISOString()});if(error)throw error}
async function joinGroupLink(code){if(!NET.ok){location.hash='venner';return}
  const go=async()=>{toast('Du er med i '+await rpc('join_group',{p_code:code})+'.');location.hash='venner'};
  if(isAcct()){try{await go()}catch(e){toast(e.message);location.hash='venner'}return}
  app.innerHTML=`<section class="sec"><div class="wrap" style="max-width:560px"><h1>Bli med i vennegruppen</h1><form class="card aform" id="jf"><p class="bigcode sm">${esc(code)}</p><label for="jn" class="small">Navnet ditt</label><input id="jn" class="f" type="text" minlength="2" maxlength="24" required value="${esc(P().name)}" autocomplete="nickname"><button class="btn cta">Bli med</button><p class="small muted" style="margin:0">Du trenger ikke konto. Vennene i gruppen ser navnet og dybden din. Har du konto? <button type="button" class="lnk" id="la">Logg inn</button></p><p class="msg" id="jm" aria-live="polite"></p></form></div></section>`;
  $('#la').onclick=()=>acct('inn');
  $('#jf').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('.cta');b.disabled=true;try{await guestName($('#jn'));await go()}catch(err){$('#jm').textContent=err.message;b.disabled=false}}}

/* rom: felles for Gruppedykk og Dykkerduell */
function roomLink(kind,code){return location.href.split('#')[0]+'#'+kind+'-'+code}
function watchRoom(code,cb){
  const ch=sb.channel('rom-'+code).on('postgres_changes',{event:'*',schema:'dyp',table:'rooms',filter:'code=eq.'+code},cb)
    .on('postgres_changes',{event:'*',schema:'dyp',table:'room_players',filter:'code=eq.'+code},cb).subscribe();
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
    curMap=makeSea($('#st'),{figs:pl.map(x=>['f'+x.seat,x.suit||SUITK[x.seat%SUITK.length],x.name]),rope:false,max:Math.max(5000,L.r.ids.length*1000),camK:.35});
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
    if(s.r.phase==='q'&&!L.key.startsWith('q'+s.r.i)){L.mine=null;L.rv=0}L.key=k;sea();app.querySelector('.gd')?.classList.toggle('live',/q|reveal/.test(s.r.phase));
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
    $('#lb').innerHTML=`<div class="qcard">${head}<div id="body"></div></div>`;ansBox($('#body'),b,send,()=>new Date(L.r.q_start)-snow()+L.r.q_secs*1000);tick()}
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
function ansBox(el,b,send,igjen=()=>9e9){
  el.innerHTML=`<form class="ansrow" id="f" autocomplete="off"><label class="sr" for="in">Ditt svar</label><input id="in" enterkeyhint="send" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Skriv svaret ditt"><button class="btn cta">Send</button></form><div class="msg" id="msg" aria-live="polite"></div><div id="sg"></div>`;
  const inp=$('#in',el);inp.focus({preventScroll:true});
  $('#f',el).onsubmit=e=>{e.preventDefault();const v=inp.value.trim();if(!v)return;const j=judge(b,v);
    // Retting: kort angrefrist uten å vise poeng. Fristen i rommet går som vanlig
    if(j?.a&&j.kind==='fuzzy'){$('#msg',el).innerHTML=`Vi rettet «${esc(v)}» til <b>«${esc(j.a.name)}»</b>. <button type="button" class="btn ghost sm" id="undo">Angre</button>`;inp.readOnly=true;
      const t=setTimeout(()=>inp.isConnected&&send(j.a,v),Math.max(0,Math.min(1500,igjen()-800)));$('#undo',el).onclick=()=>{clearTimeout(t);inp.readOnly=false;$('#msg',el).textContent='';inp.focus();inp.select()};return}
    if(j?.a)return send(j.a,v);
    if(j?.amb){const ch=ambChoices(b,j.amb,j.mente);$('#sg',el).innerHTML=ch.length?`<div class="sug"><span>${j.mente?'Mente du':`«${esc(v)}» kan bety flere svar. Hvilket mener du?`}</span>${ch.map((a,i)=>`<button type="button" class="btn teal" data-ch="${i}">${esc(a.name)}</button>`).join('')}</div>`:'';
      if(!ch.length)$('#msg',el).textContent=`«${v}» kan bety flere svar. Skriv mer presist.`;el.querySelectorAll('[data-ch]').forEach(x=>x.onclick=()=>send(ch[+x.dataset.ch],v));return}
    snd('feil');$('#msg',el).innerHTML=`<span class="warn">«${esc(v)}» står ikke i svarbanken.</span> Prøv igjen.`;inp.select()}}

/* Dykkerduell over nett: serveren holder runde, tur, 15-sekundersfrist og brukte svar (duell3.sql). Skjermen og reglene er de samme som på samme enhet (duell.js). */
async function newDuel(mode,msg){
  if(!NET.ok){msg.textContent='Duell over nett er ikke tilgjengelig i denne visningen.';return}
  const ids=duelPick(mode),label=mode==='blandet'?'Blandet':CATS[mode].n;
  try{await ensureUser();location.hash='duell-'+await rpc('create_room',{p_mode:'duell',p_ids:ids,p_label:label,p_name:P().name||'Dykker 1',p_secs:15,p_suit:coatOf(P())})}catch(e){msg.textContent=e.message}}
async function duelRoom(code){
  if(!NET.ok){location.hash='duell';return}
  app.innerHTML='<p class="wrap sec">Kobler til duellen …</p>';
  let st;try{await ensureUser();st=await roomState(code)}catch{st={}}
  if(!st.r){app.innerHTML=`<div class="wrap sec"><h2>Fant ikke duell ${esc(code)}</h2><a class="btn" href="#duell">Tilbake</a></div>`;return}
  if(!st.pl.some(x=>x.user_id===me.id)){if(st.pl.length>=2){app.innerHTML=`<div class="wrap sec"><h2>Duellen er full</h2><a class="btn" href="#duell">Lag en egen</a></div>`;return}return joinForm(code,'duell',()=>duelRoom(code))}
  const seat=st.pl.find(x=>x.user_id===me.id).seat,mode=()=>{const c=new Set(D.r.ids.map(id=>meta(id)?.cat));return c.size===1?[...c][0]:'blandet'};
  const D={r:null,pl:[],v:null,G:null,ids:'',to:0,busy:false};
  const nm=s=>D.pl.find(x=>x.seat===s)?.name||'Dykker '+(s+1);
  let busy=false;const upd=async()=>{if(busy)return;busy=true;try{const s=await roomState(code);if(s.r)await draw(s)}finally{busy=false}};
  const tick=()=>{if(Date.now()-D.to<1200)return;D.to=Date.now();rpc('duel_timeout',{p_code:code}).then(upd).catch(()=>{})};
  watchRoom(code,upd);
  function lobby(s){clearInterval(S.tick);D.v=null;const r=s.r,ok=r.ids.length===3;
    app.innerHTML=`<section class="sec"><div class="wrap" style="max-width:640px"><div class="card"><h1 style="margin-top:0">Dykkerduell</h1>
     <p><b>${esc(r.label||'Blandet')}</b> · tre runder · 15 sekunder per tur</p>
     <ul class="small">${[0,1].map(x=>`<li>${esc(nm(x))}${s.pl.some(p=>p.seat===x)?' er med':' – venter …'}</li>`).join('')}</ul>
     ${!ok?'<p class="warn">Denne duellen ble laget i en eldre versjon. Lag en ny duell.</p>':s.pl.length<2?`<p>Send koden eller lenken til motstanderen din:</p><div class="bigcode">${esc(code)}</div><p class="small"><span class="code">${esc(roomLink('duell',code))}</span> <button class="btn ghost sm" id="cp">Kopier lenke</button></p><p class="muted">Venter på dykker 2 …</p>`
       :`<p>Begge er klare. Hvem som starter, trekkes når duellen begynner.</p><button class="btn cta" id="ds">Start duellen</button>`}
     <p class="small muted">${DRULE}</p></div></div></section>`;
    $('#cp')&&($('#cp').onclick=async()=>{try{await navigator.clipboard.writeText(roomLink('duell',code));toast('Lenken er kopiert.')}catch{toast('Kopiering ble ikke tillatt her.')}});
    $('#ds')&&($('#ds').onclick=e=>{e.target.disabled=true;rpc('duel_start',{p_code:code}).then(upd).catch(err=>{e.target.disabled=false;toast(err.message)})})}
  async function draw(s){D.pl=s.pl;const r=s.r;D.r=r;
    if(r.phase==='lobby'||r.ids.length!==3)return lobby(s);
    if(D.ids!==r.ids.join()){try{await Promise.all(r.ids.map(loadBank))}catch{app.innerHTML='<p class="wrap sec">Svarbankene kunne ikke lastes.</p>';return}}
    const ts=Date.parse(r.turn_start)-NET.off,read=r.phase==='q'&&Date.now()<ts;
    const G0={ids:r.ids,names:[nm(0),nm(1)],suits:[0,1].map(x=>D.pl.find(p=>p.seat===x)?.suit),rnd:r.rnd,starter:r.starter,turn:r.turn,last:r.last_turn,
      used:r.used.map(u=>({...u,r:u.r||1})),phase:r.phase==='q'?(read?'read':'q'):r.phase,dl:r.phase==='pause'?Date.parse(r.next_at)-NET.off:read?ts:ts+DSECS};
    if(!D.v||D.ids!==r.ids.join()){D.ids=r.ids.join();D.G=G0;D.logged=false;
      D.v=duelView(D.G,{mine:G=>G.turn===seat,go:()=>{D.G.phase='q';D.G.dl=ts+DSECS;snd('duell');D.v.upd()},
        submit:async(j,v)=>{if(D.busy)return;D.busy=true;const res=await rpc('duel_answer',{p_code:code,p_qid:j.a.q,p_name:j.a.name,p_tier:j.a.tier,p_pts:TIER[j.a.tier].p}).catch(e=>e.message);D.busy=false;
          if(res==='ok'){$('#in').value='';upd()}else{$('#msg').innerHTML=`<span class="warn">${res==='brukt'?esc(j.a.name)+' er allerede brukt.':res==='tiden er ute'?'Tiden er ute.':esc(res)}</span>`;$('#in').select()}},
        timeout:tick,next:tick,
        again:()=>rpc('duel_start',{p_code:code,p_ids:duelPick(mode(),D.r.ids)}).then(()=>{D.ids='';upd()}).catch(e=>toast(e.message)),
        record:()=>{if(D.logged)return;D.logged=true;const a=dsum(D.G,seat),b=dsum(D.G,1-seat),q=P();q.duels.unshift({d:today(),vs:nm(1-seat),won:a===b?null:a>b,pts:[a,b]});q.duels=q.duels.slice(0,50);const nu=unlock(q);saveP(q);nu.forEach(x=>toast('Nytt i samlingen: '+x.n))}})}
    else{const was=D.G.turn+'|'+D.G.rnd,wasLast=D.G.last;Object.assign(D.G,G0);if(was!==D.G.turn+'|'+D.G.rnd&&D.G.phase==='q'&&D.G.turn===seat)snd('duell');
      if(D.G.last&&!wasLast&&D.G.phase==='q')D.v.flash(`Tiden er ute! ${nm(D.G.turn)} får en siste tur.`)}
    D.v.upd()}
  await draw(st)}

// Søsterlenken: en innlogget bruker får med seg en engangsnøkkel, så Tidsdykk åpner med samme konto. Gjester går rett videre.
document.addEventListener('click',async e=>{const a=e.target.closest?.('a[href^="'+SISTER+'"]');
  if(!a||!sb||!isAcct()||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();
  try{const{data,error}=await sb.functions.invoke('sso',{method:'POST'});if(error||!data?.h)throw error||new Error('ingen nøkkel');
    location.href=SISTER+'/#sso='+data.h+'.'+data.u}catch(err){console.warn('Engangsnøkkel mislyktes',err);location.href=a.href}});
