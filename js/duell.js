/* Dykkerduell: tre runder med hvert sitt spørsmål, 15 sekunder per tur, poengene (meterne) følger med hele duellen.
   Samme skjerm og regler på samme enhet og over nett. På nett eier serveren tur, klokke og brukte svar (duell3.sql). */
const DSECS=15000,DREAD=3000,DROUNDS=3;
// Rettferdig rundeslutt: går den som startet runden tom for tid, får motstanderen én siste tur. Da har begge hatt like mange turer.
const DRULE='Dere svarer annenhver gang og har 15 sekunder per tur. Godkjent svar sender turen videre – ubrukt tid følger ikke med. Feil svar stopper ikke klokka. Når en spiller går tom for tid, er runden over. Var det den som startet runden, får motstanderen én siste tur, så begge har hatt like mange turer. Etter tre runder vinner den med flest meter totalt.';

// Duellspørsmålene: håndplukket blant de brede spørsmålene i dagens dykk. Alle har minst 500 svar, de fleste over 1000 (prøves av tools/dueltest.cjs).
const DUELL=new Set(('dyr pattedyr fisk fugl insekt hunderase byverden byeuropa bynorden rett drikke restaurant dessert ost kjottrett '
  +'film tvserie skuespiller animasjon filmkomedie filmaction filmskrekk serieanimert reality tvprogram norskfilm komiker filmromantisk filmfantasy seriekrim tvfigur filmfigur seriekomi '
  +'artist sanger sang festival popartist rockeband band instrument sang00 sang10 sang20 idrett fotballspiller fotballklubb fotballno idrettno '
  +'bilmerke bilmodell nettsted elektronikk mobil program tegneserie figur barnebokbred bok tegneseriefigur starwars '
  +'dataspill mobilspill spillfigur nintendo pokemon brettspill kortspill spillswitch spillracing spillskyte spillsport '
  +'yrke jentenavn guttenavn etternavn kjoretoy redskap husholdning leke merkevare butikk kjendisno klaer hodeplagg bygning farge fornoyelse').split(' '));
// Kategorier med under tre slike spørsmål bruker alle spørsmålene sine med minst 150 svar
const duelPool=c=>{const all=IDX.filter(b=>!['emoji','norsksang'].includes(b.id)&&b.cat===c&&b.n>=150),top=all.filter(b=>DUELL.has(b.id));return top.length<3?all:top};
// Spørsmål som ligner, som «en film» og «en komedie», havner ikke i samme duell når kategorien har nok annet
const duelLik=id=>id.replace(/^(film|tvserie|serie|sang|dataspill|spill|by|fotball|rockeband|pattedyr).*$/,(_,k)=>({tvserie:'serie',dataspill:'spill',rockeband:'band',pattedyr:'dyr'})[k]||k);
// Tre ulike spørsmål. «blandet»: fra tre ulike kategorier. De som er spilt sist på denne enheten kommer bakerst, og dagens dykk røpes ikke
function duelPick(mode,avoid=[]){
  const sett=[...ld('dsett',[]),...avoid],dag=dailyIds(today()),mix=mode==='blandet',
    pool=(mix?IDX.filter(b=>DUELL.has(b.id)):duelPool(mode)).map(b=>[dag.includes(b.id)?1e6:sett.lastIndexOf(b.id),Math.random(),b]).sort((p,q)=>p[0]-q[0]||p[1]-q[1]).map(x=>x[2]),
    out=[],har=new Set(),key=b=>mix?b.cat:duelLik(b.id);
  for(const b of pool)if(out.length<3&&!har.has(key(b))){har.add(key(b));out.push(b.id)}
  for(const b of pool)if(out.length<3&&!out.includes(b.id))out.push(b.id);
  return out}
const duelCats=()=>Object.keys(CATS).filter(c=>duelPool(c).length>=3);
const dsum=(G,s,r)=>G.used.filter(u=>u.seat===s&&(r==null||u.r===r)).reduce((t,u)=>t+u.pts,0);
const dlead=(G,nm)=>{const a=dsum(G,0),b=dsum(G,1);return a===b?(a?'Helt likt':''):`${esc(nm(a>b?0:1))} leder med ${fmt(Math.abs(a-b))} m`};

/* Skjermen. h: {mine(G), submit(j), timeout(), next(), again(), local} */
function duelView(G,h){
  // Bare i minnet for denne duellen. Deles først når spilleren velger et forslag.
  const misses=new Map();
  function rememberMiss(b,v){
    const k=norm(v);
    if(k.length<2||v.length>80||/@|https?:|www\.|(?:\d[ .-]?){8}/i.test(v))return;
    misses.set(b.id+':'+k,{id:b.id,q:b.q,t:v});
    if(misses.size>15)misses.delete(misses.keys().next().value);
  }
  function offerReports(){
    if(!misses.size||!window.sendReport)return;
    const panel=document.createElement('details');
    panel.style.cssText='margin-top:12px;max-height:22vh;overflow:auto;text-align:left';
    panel.innerHTML='<summary style="cursor:pointer">Mangler et svar?</summary><p class="small">Velg svar du vil sende til vurdering. Spørsmålet og svaret knyttes til spillerkontoen. Poengene endres ikke.</p>';
    for(const rep of misses.values()){
      const row=document.createElement('div'),label=document.createElement('p'),btn=document.createElement('button');
      label.className='small';label.textContent=rep.q+' – «'+rep.t+'»';
      btn.className='btn ghost sm';btn.textContent='Foreslå svar';
      btn.onclick=async()=>{
        btn.disabled=true;btn.textContent='Sender …';
        const ok=await window.sendReport(rep);
        btn.textContent=ok?'Sendt til vurdering':'Kunne ikke sende. Prøv igjen';
        btn.disabled=ok;
      };
      row.append(label,btn);panel.append(row);
    }
    $('#dagain').parentElement.after(panel);
  }
  sv('dsett',[...ld('dsett',[]).filter(id=>!G.ids.includes(id)),...G.ids].slice(-90));
  clearInterval(S.tick);curMap?.stop();
  const nm=s=>G.names[s]||'Dykker '+(s+1);
  app.innerHTML=`<div class="duel live"><div class="pfold"><div class="wrap">
   <div class="dhud"><div class="drnd"><b id="drn"></b><span class="dmk" id="dmk" aria-hidden="true"></span></div>
    ${[0,1].map(s=>`<div class="dpl s${s}" id="dp${s}"><span class="dnm">${esc(nm(s))}</span><b class="dpt"><span id="dt${s}">0</span> m</b><small>Runden: <span id="dr${s}">0</span> m</small></div>`).join('')}
    <p class="dlead" id="dlead" aria-live="polite"></p></div>
   <div class="qcard"><div class="qtop"><span class="turn" id="who"></span><div class="timer"><svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="23" fill="none" stroke="var(--line)" stroke-width="6"/><circle id="tr" cx="27" cy="27" r="23" fill="none" stroke="var(--turkis)" stroke-width="6" stroke-linecap="round" stroke-dasharray="144.5"/></svg><b id="tn">15</b></div></div>
    <h2 class="qtext" id="dqt"></h2><p class="small muted" id="dqh" style="margin:0"></p>
    <form class="ansrow" id="f" autocomplete="off"><label class="sr" for="in">Svar</label><input id="in" enterkeyhint="send" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Skriv svaret ditt"><button class="btn cta">Send</button></form>
    <div class="msg" id="msg" aria-live="polite"></div></div></div>
   <section class="stage" id="st"></section></div>
   <div class="wrap"><details class="dhist"><summary>Svarene så langt</summary><div id="dh"></div></details><p class="small muted" style="margin-top:12px">${DRULE}</p></div>
   <div class="dov" id="dov" hidden></div></div>`;
  curMap=makeSea($('#st'),{figs:[0,1].map(s=>['p'+s,G.suits?.[s]||(s?'korall':'gul'),nm(s)]),rope:false,max:9000,camK:.42});
  const V={shown:[0,0],ann:'',rnd:0,last:-1,warn:0},inp=$('#in');
  const count=(el,from,to)=>{if(calm()||from===to){el.textContent=fmt(to);return}const t0=performance.now();
    const st=t=>{const k=Math.min(1,(t-t0)/420);el.textContent=fmt(Math.round(from+(to-from)*(1-(1-k)**3)));if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)};
  function hud(){const R=G.rnd||1;$('#drn').textContent=R===DROUNDS&&G.phase!=='end'?'Siste runde · 3 av 3':`Runde ${R} av ${DROUNDS}`;
    $('#dmk').innerHTML=[1,2,3].map(r=>`<i class="${r<R||G.phase==='end'||(r===R&&G.phase==='pause')?'done':r===R?'on':''}"></i>`).join('');
    [0,1].forEach(s=>{const t=dsum(G,s);if(t!==V.shown[s]){count($('#dt'+s),V.shown[s],t);V.shown[s]=t}$('#dr'+s).textContent=fmt(dsum(G,s,G.rnd));
      $('#dp'+s).classList.toggle('act',G.phase==='q'&&G.turn===s)});
    $('#dlead').innerHTML=dlead(G,nm);
    $('#dh').innerHTML=[1,2,3].filter(r=>r<=G.rnd).map(r=>`<div class="dhr"><b>Runde ${r} · ${esc(BANK[G.ids[r-1]]?.q||'')}</b><div class="dhc">${[0,1].map(s=>`<div><span class="dnm s${s}">${esc(nm(s))}</span><ul>${G.used.filter(u=>u.r===r&&u.seat===s).map(u=>`<li>${esc(u.name)} <b>+${u.pts} m</b></li>`).join('')||'<li class="muted">Ingen svar ennå</li>'}</ul></div>`).join('')}</div></div>`).join('')}
  function ask(){const b=BANK[G.ids[G.rnd-1]];$('#dqt').textContent=b.q;$('#dqh').textContent='Svar med: '+b.hint}
  function turnUI(){const mine=h.mine(G),q=G.phase==='q';
    $('#who').textContent=G.phase==='read'?`${nm(G.turn)} starter`:q?(h.local&&!h.ai?`${nm(G.turn)} sin tur`:mine?'Din tur':`${nm(G.turn)} svarer`):G.phase==='end'?'Ferdig':'Pause';$('#who').className='turn s'+G.turn;
    inp.disabled=!(q&&mine);inp.placeholder=q&&mine?(G.last?'Siste tur – skriv et svar':'Skriv svaret ditt'):G.phase==='read'?'Les spørsmålet …':`Venter på ${nm(G.turn)} …`;
    // Tøm og fokuser bare når en ny tur begynner: nettduellen henter tilstanden hvert 2,5 sekund, og det skal ikke slette det du skriver
    const tk=[G.rnd,G.turn,G.phase,G.used.length,G.last].join('|');if(q&&mine&&tk!==V.tk){inp.value='';inp.focus({preventScroll:true})}V.tk=tk;cam()}
  // Kameraet glir: begge dykkerne i bildet når de er nær hverandre, ellers den som har tur
  function cam(){const a=dsum(G,0),c=dsum(G,1),to=Math.abs(a-c)<260?(a+c)/2:dsum(G,G.turn);if(to!==V.cam){V.cam=to;curMap.pan(to,650)}}
  // Poengene vises ved dykkeren som svarte, og dykkeren svømmer ned til ny dybde
  async function gain(u){const id='p'+u.seat,to=dsum(G,u.seat);snd(u.tier==='gull'?'perle':'boble');
    curMap.tag(id,`+${u.pts} m`,u.tier);if(u.tier==='mindre')curMap.burst(id,'#18C9C2');if(u.tier==='sjelden')curMap.burst(id,'#DFF8FF');if(u.tier==='gull'){curMap.burst(id,'#FFD166');goldFx()}
    await curMap.move(id,to,{cam:false,dur:Math.min(900,500+u.pts)})}
  function overlay(html,ms){const o=$('#dov');o.innerHTML=`<div class="dcard">${html}</div>`;o.hidden=false;o.classList.remove('go');void o.offsetWidth;o.classList.add('go');
    clearTimeout(V.ot);if(ms)V.ot=setTimeout(()=>o.hidden=true,ms)}
  function intro(){const b=BANK[G.ids[G.rnd-1]],a=dsum(G,0),c=dsum(G,1);
    overlay(`<p class="dkick">${G.rnd===DROUNDS?'Siste runde':`Runde ${G.rnd} av ${DROUNDS}`}</p><p class="small muted">Nytt spørsmål</p><h2>${esc(b.q)}</h2><p><b class="s${G.starter}">${esc(nm(G.starter))}</b> starter.${G.rnd>1&&a!==c?` ${dlead(G,nm)}.`:''}</p>`,DREAD-200)}
  function summary(){const r=G.rnd,a=dsum(G,0,r),c=dsum(G,1,r);
    overlay(`<p class="dkick">Runde ${r} ferdig</p><div class="dsum">${[0,1].map(s=>`<div class="s${s}"><span>${esc(nm(s))}</span><b>+${fmt(s?c:a)} m</b><small>Totalt ${fmt(dsum(G,s))} m</small></div>`).join('')}</div><p>${dlead(G,nm)||'Helt likt etter '+r+' runde'+(r>1?'r':'')}.</p>
      ${h.local?'<button class="btn cta" id="dnext">Neste runde</button>':'<p class="small muted" id="dwait">Neste runde starter straks …</p>'}`);
    $('#dnext')&&($('#dnext').onclick=()=>h.next());$('#dnext')?.focus()}
  function final(){const a=dsum(G,0),c=dsum(G,1),w=a===c?null:a>c?0:1;$('#who').textContent='Ferdig';inp.disabled=true;
    const rows=[1,2,3].map(r=>`<tr><td>${r}</td><td>${fmt(dsum(G,0,r))}</td><td>${fmt(dsum(G,1,r))}</td></tr>`).join('');
    const show=()=>overlay(`<p class="dkick">${w==null?'Uavgjort':esc(nm(w))+' vant duellen!'}</p>
      ${w==null?`<p>Begge endte på ${fmt(a)} meter. Ingen vinner trekkes tilfeldig – ta en omkamp.</p>`:`<p class="dbig s${w}">${fmt(dsum(G,w))} m</p><p>Seiersmargin: <b>${fmt(Math.abs(a-c))} m</b></p>`}
      <table class="dtab"><thead><tr><th>Runde</th><th class="s0">${esc(nm(0))}</th><th class="s1">${esc(nm(1))}</th></tr></thead><tbody>${rows}<tr class="tot"><td>Totalt</td><td>${fmt(a)}</td><td>${fmt(c)}</td></tr></tbody></table>
      <div class="row"><button class="btn cta" id="dagain">Omkamp</button><a class="btn ghost" href="#duell">Ny duell</a><a class="btn ghost" href="#hjem">Til forsiden</a><button class="btn ghost" id="dshare">Del resultat</button></div>`);
    if(w!=null){curMap.follow('p'+w);curMap.flag('p'+w);curMap.burst('p'+w,'#FFD166')}snd(w==null?'slutt':'rekord');
    setTimeout(()=>{show();offerReports();$('#dagain').onclick=e=>{e.target.disabled=true;h.again()};
      $('#dshare').onclick=async()=>{const t=`Dykkerduell i Dypdykk\n${nm(0)} ${fmt(a)} m – ${fmt(c)} m ${nm(1)}\n${w==null?'Uavgjort':nm(w)+' vant'}\n${location.origin+location.pathname}`;
        try{if(navigator.share)await navigator.share({text:t});else{await navigator.clipboard.writeText(t);toast('Resultatet er kopiert.')}}catch{}}},calm()?0:1200)}
  let vent=0;
  $('#f').onsubmit=e=>{e.preventDefault();if(vent||G.phase!=='q'||!h.mine(G))return;const v=inp.value.trim();if(!v)return;const b=BANK[G.ids[G.rnd-1]],j=judge(b,v);
    if(!j?.a){if(!j?.amb)rememberMiss(b,v);$('#msg').innerHTML=`<span class="warn">${j?.mente?`Mente du ${j.amb.map(n=>'«'+esc(n)+'»').join(' eller ')}? Skriv det på nytt.`:j?.amb?`«${esc(v)}» kan bety flere svar – skriv mer presist.`:`Fant ikke «${esc(v)}» i svarbanken. Prøv igjen.`}</span> Klokka går.`;curMap.pose('p'+G.turn,'d-puzzle',900);inp.select();return}
    if(G.used.some(u=>u.r===G.rnd&&u.q===j.a.q)){$('#msg').innerHTML=`<span class="warn">${esc(j.a.name)} er allerede brukt.</span> Klokka går.`;inp.select();return}
    const ok=()=>{$('#msg').textContent=`${j.a.name}: ${TIER[j.a.tier].n}, +${TIER[j.a.tier].p} m.`;h.submit(j,v)};
    if(j.kind!=='fuzzy')return ok();
    // Retting: kort angrefrist uten poeng, innenfor spillerens egen tid
    const dl=G.dl;$('#msg').innerHTML=`Vi rettet «${esc(v)}» til <b>«${esc(j.a.name)}»</b>. <button type="button" class="btn ghost sm" id="undo">Angre</button>`;inp.readOnly=true;
    const slutt=()=>{clearTimeout(vent);vent=0;inp.readOnly=false};
    vent=setTimeout(()=>{slutt();if(inp.isConnected&&G.phase==='q'&&G.dl===dl)ok()},Math.max(0,Math.min(1500,G.dl-Date.now()-700)));
    $('#undo').onclick=()=>{slutt();$('#msg').textContent='Rettingen er angret. Klokka går.';inp.focus();inp.select()}};
  // Klokka: lesetid før første tur i runden, så 15 sekunder per tur
  S.tick=setInterval(()=>{const left=G.dl-Date.now();
    if(G.phase==='read'){$('#tn').textContent='';$('#tr').setAttribute('stroke-dashoffset',0);$('#tr').setAttribute('stroke','var(--line)');if(left<=0)h.go?.()}
    else if(G.phase==='q'){const l=Math.max(0,left);$('#tn').textContent=Math.ceil(l/1000);$('#tr').setAttribute('stroke-dashoffset',144.5*(1-Math.min(1,l/DSECS)));
      $('#tr').setAttribute('stroke',l<=3000?'var(--korall)':l<=6000?'var(--gul)':'var(--turkis)');
      if(l<=3000&&l>0&&V.warn!==G.dl){V.warn=G.dl;if(h.mine(G))snd('tikk')}if(left<=0)h.timeout()}
    else if(G.phase==='pause'&&!h.local){$('#dwait')&&($('#dwait').textContent=left>0?`Neste runde starter om ${Math.ceil(left/1000)} s …`:'Neste runde starter …');if(left<=-300)h.next()}
    else{$('#tn').textContent=''}},100);
  // Tegn på nytt etter en endring. Nye svar animeres; runde- og turbytter får korte overganger.
  function upd(){const k=G.phase+G.rnd;if(G.rnd&&G.rnd!==V.rnd){V.rnd=G.rnd;ask()}
    const fresh=G.used.slice(V.last+1);V.last=G.used.length-1;fresh.forEach(gain);
    if(fresh.length){const a=dsum(G,0),c=dsum(G,1),lead=a===c?-1:a>c?0:1;if(lead>=0&&V.lead!=null&&V.lead!==lead){toast(`${nm(lead)} tar ledelsen!`);curMap.pose('p'+lead,'d-cheer',1200)}V.lead=lead}
    if(k!==V.ann){const was=V.ann;V.ann=k;
      if(G.phase==='read'){intro();if(!was)[0,1].forEach(s=>curMap.place('p'+s,dsum(G,s)))}
      else if(G.phase==='pause')setTimeout(summary,calm()?0:700);
      else if(G.phase==='end'){clearInterval(S.tick);h.record?.();final()}}
    hud();turnUI()}
  return{upd,flash:t=>{$('#msg').innerHTML=`<b>${esc(t)}</b>`;curMap.pose('p'+(1-G.turn),'d-puzzle',1000)},nm}}

/* AI-motstander: tenketid (ms), sjanse for å gå tom for tid (øker for hvert svar i runden) og hvor sjeldne svar den finner */
const AIL={lett:{n:'Lett',t:[5000,12000],miss:.18,grow:.09,w:{vanlig:.8,mindre:.18,sjelden:.02,gull:0}},
  middels:{n:'Middels',t:[3500,9000],miss:.08,grow:.06,w:{vanlig:.45,mindre:.4,sjelden:.14,gull:.01}},
  vanskelig:{n:'Vanskelig',t:[2000,6000],miss:.03,grow:.04,w:{vanlig:.15,mindre:.42,sjelden:.4,gull:.03}}};
// Et tilfeldig svar som ikke er brukt i runden, med nivåets fordeling av sjeldenhet
function aiPick(b,used,lvl){const free=b.a.filter(a=>!used.has(a.q));if(!free.length)return null;
  let x=Math.random(),tier='vanlig';for(const[t,w]of Object.entries(AIL[lvl].w)){if((x-=w)<0){tier=t;break}}
  const pool=free.filter(a=>a.tier===tier);return(pool.length?pool:free)[Math.floor(Math.random()*(pool.length?pool:free).length)]}

/* Samme enhet: reglene kjører i nettleseren. ai: nivå når spiller 2 er AI */
function duel(ids,names,mode,ai=null){
  const G={ids,names,rnd:0,s1:Math.random()<.5?0:1,starter:0,turn:0,last:false,used:[],phase:'read',dl:0};
  let aiT=0;const think=()=>{clearTimeout(aiT);if(!ai||G.phase!=='q'||G.turn!==1)return;const L=AIL[ai],k=G.used.filter(u=>u.r===G.rnd&&u.seat===1).length;
    if(Math.random()<L.miss+L.grow*k)return; // lar klokka gå ut, som en spiller som står fast
    aiT=setTimeout(()=>{if(!$('#f')||G.phase!=='q'||G.turn!==1)return;const a=aiPick(BANK[G.ids[G.rnd-1]],new Set(G.used.filter(u=>u.r===G.rnd).map(u=>u.q)),ai);if(!a)return;
      $('#msg').textContent=`${names[1]}: ${a.name} – ${TIER[a.tier].n}, +${TIER[a.tier].p} m.`;H.submit({a})},L.t[0]+Math.random()*(L.t[1]-L.t[0]))};
  const round=r=>{clearTimeout(aiT);G.rnd=r;G.starter=r===1?G.s1:r===2?1-G.s1:(Math.random()<.5?0:1);G.turn=G.starter;G.last=false;G.phase='read';G.dl=Date.now()+DREAD;v.upd()};
  const endRound=()=>{clearTimeout(aiT);G.phase=G.rnd<DROUNDS?'pause':'end';v.upd()};
  const H={local:true,ai:!!ai,mine:ai?G=>G.turn===0:()=>true,
    go:()=>{G.phase='q';G.dl=Date.now()+DSECS;snd('duell');v.upd();think()},
    submit:j=>{const pts=TIER[j.a.tier].p;G.used.push({seat:G.turn,q:j.a.q,name:j.a.name,tier:j.a.tier,pts,r:G.rnd});
      if(G.last)return endRound();G.turn=1-G.turn;G.dl=Date.now()+DSECS;snd('duell');v.upd();think()},
    timeout:()=>{clearTimeout(aiT);if(G.turn===G.starter&&!G.last){G.last=true;G.turn=1-G.turn;G.dl=Date.now()+DSECS;v.flash(`Tiden er ute! ${v.nm(G.turn)} får en siste tur.`);v.upd();think()}
      else{v.flash('Tiden er ute');endRound()}},
    next:()=>{$('#dov').hidden=true;round(G.rnd+1)},
    again:async()=>{const n=duelPick(mode,ids);try{await Promise.all(n.map(loadBank))}catch{toast('Svarbankene kunne ikke lastes.');return}duel(n,names,mode,ai)},
    record:()=>{const q=P(),a=dsum(G,0),b=dsum(G,1);q.duels.unshift(ai?{d:today(),vs:names[1],won:a===b?null:a>b,pts:[a,b]}:{d:today(),vs:names.join(' mot '),won:null,pts:[a,b]});q.duels=q.duels.slice(0,50);saveP(q)}};
  const v=duelView(G,H);
  round(1)}

V.duell=()=>{
  const p=P(),cats=duelCats();
  app.innerHTML=`<section class="sec"><div class="wrap" style="max-width:860px"><h1>Dykkerduell</h1>
  <p>Tre runder, tre ulike spørsmål. ${DRULE}</p>
  <label for="dq" class="small">Spørsmål</label><select id="dq" class="f"><option value="blandet">Blandet – tre spørsmål fra ulike kategorier</option>${cats.map(c=>`<option value="${c}">Bare ${esc(CATS[c].n.toLowerCase())}</option>`).join('')}</select>
  <div class="steps" style="margin-top:16px"><div class="card"><h3>Over nett</h3><p class="small">Send en lenke eller kode til motstanderen. Hver spiller bruker sin egen enhet.</p><button class="btn cta" id="dn">Lag duell</button><p class="msg" id="dm"></p></div>
   <div class="card"><h3>På samme enhet</h3><div class="steps"><div><label for="pa" class="small">Spiller 1</label><input id="pa" class="f" type="text" maxlength="18" value="${esc(p.name||'Spiller 1')}"></div><div><label for="pb" class="small">Spiller 2</label><input id="pb" class="f" type="text" maxlength="18" value="Spiller 2"></div></div><button class="btn teal" id="ds" style="margin-top:12px">Start duellen</button></div>
   <div class="card"><h3>Mot AI</h3><p class="small">Spill alene mot en datamotstander. Den følger de samme reglene og klokka som deg.</p>
    <div class="ailvl" role="radiogroup" aria-label="Nivå">${Object.entries(AIL).map(([k,l],i)=>`<label><input type="radio" name="ail" value="${k}"${k===(sessionStorage.getItem('ts-ail')||'middels')?' checked':''}><span>${l.n}</span></label>`).join('')}</div>
    <button class="btn cta" id="dai" style="margin-top:12px">Spill mot AI</button></div></div>
  <form class="card aform" id="dj" style="margin-top:14px"><h3>Har du fått en kode?</h3><label for="dk" class="small">Duellkode</label><input id="dk" class="f code" inputmode="numeric" maxlength="6" placeholder="123456" required><button class="btn">Bli med</button></form></div></section>`;
  $('#ds').onclick=async()=>{const mode=$('#dq').value,ids=duelPick(mode),names=[$('#pa').value.trim()||'Spiller 1',$('#pb').value.trim()||'Spiller 2'];app.innerHTML='<p class="wrap sec">Henter svarbankene …</p>';
    try{await Promise.all(ids.map(loadBank))}catch{app.innerHTML='<p class="wrap sec">Svarbankene kunne ikke lastes.</p>';return}duel(ids,names,mode)};
  $('#dai').onclick=async()=>{const mode=$('#dq').value,ids=duelPick(mode),lvl=document.querySelector('[name=ail]:checked').value;sessionStorage.setItem('ts-ail',lvl);
    const names=[p.name||'Deg','AI · '+AIL[lvl].n];app.innerHTML='<p class="wrap sec">Henter svarbankene …</p>';
    try{await Promise.all(ids.map(loadBank))}catch{app.innerHTML='<p class="wrap sec">Svarbankene kunne ikke lastes.</p>';return}duel(ids,names,mode,lvl)};
  $('#dn').onclick=()=>window.newDuel?window.newDuel($('#dq').value,$('#dm')):($('#dm').textContent='Duell over nett er ikke tilgjengelig her.');
  $('#dj').onsubmit=e=>{e.preventDefault();location.hash='duell-'+$('#dk').value.trim()}};
