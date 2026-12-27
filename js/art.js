/* Dypdykk – illustrasjoner: logo, dykker, havet med soner, fisker, koraller, belønninger.
   Alt er håndskrevet SVG i én tegnestil: myke former, lys ovenfra, mørkere skygge under. */

/* ---------- logo: maske, bølge og pil nedover i én kompakt silhuett ---------- */
const LOGO=`<svg aria-hidden="true" viewBox="0 0 48 48"><defs><linearGradient id="lg-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#113A5C"/><stop offset="1" stop-color="#0A2036"/></linearGradient><linearGradient id="lg-ln" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C4FBF5"/><stop offset="1" stop-color="#2FC4C0"/></linearGradient><clipPath id="lg-c"><rect width="48" height="48" rx="12"/></clipPath></defs><g clip-path="url(#lg-c)"><rect width="48" height="48" fill="url(#lg-bg)"/><path d="M0 34.5C8 30.5 15 38 24 35.5S39 30 48 33.5V48H0z" fill="#136F86"/><path d="M0 39C9 36 16 42.5 25.5 40S41 36.5 48 39V48H0z" fill="#2ED2C1"/><path d="M0 43.5C9 41.5 17 46 26 44S41 41.5 48 43.5V48H0z" fill="#1AA9A6"/></g><path d="M20.5 14.2h7v3.6h-7z" fill="#4FE3D6"/><rect x="6.5" y="11.5" width="15" height="14" rx="5" fill="url(#lg-ln)" stroke="#4FE3D6" stroke-width="3"/><rect x="26.5" y="11.5" width="15" height="14" rx="5" fill="url(#lg-ln)" stroke="#4FE3D6" stroke-width="3"/><path d="M10 15.5l3-1.6M30 15.5l3-1.6" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".85"/><path d="M21.6 29.4l2.4 2 2.4-2" fill="none" stroke="#FFC94D" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const FAVICON='data:image/svg+xml,'+encodeURIComponent(LOGO.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));

/* ---------- dykkeren ----------
   Tegnet liggende mot høyre, origo midt på kroppen. Posituren styres med klasser:
   d-idle (svever), d-swim (svømmer), d-stroke (ett svømmetak), d-cheer (feiring), d-puzzle (undrende), d-point (peker nedover) */
const SUITS={gul:['#FFD166','#E8A93A'],korall:['#FF6B61','#D9473F'],turkis:['#18C9C2','#0F948F'],lilla:['#9B7BFF','#6E52D6'],natt:['#3A5BA8','#263E7A'],perle:['#F4EEE2','#C9BFA9']};
function diver(id,suit='gul',o={}){
  const[s,sd]=SUITS[suit]||SUITS.gul,nv='#102B42',fin=o.fin||'#087EAD';
  return `<g class="dv" id="${id}"><g class="bubs">${[0,1,2,3].map(i=>`<circle class="bb" style="--i:${i}" cx="${58+i%2*4}" cy="-6" r="${2.4+i%3}" fill="none" stroke="#DFF8FF" stroke-width="1.6"/>`).join('')}</g>
  <g class="dvr"><g class="dvb">
   <path class="beam" d="M66 10L300-60V110z" fill="url(#beam)"/>
   <g class="leg l2"><path d="M-26 6c-18 1-34 3-50 1" stroke="${sd}" stroke-width="14" stroke-linecap="round" fill="none"/>
    <path class="fin" d="M-74 1c-12-9-32-14-46-12 6 8 7 19 1 28 14 2 33-2 45-8z" fill="${fin}" opacity=".85"/></g>
   <rect x="-38" y="-33" width="58" height="18" rx="9" fill="#8FA6BE"/><rect x="-34" y="-31" width="48" height="5" rx="2.5" fill="#C9D8E6"/><rect x="18" y="-30" width="7" height="12" rx="2" fill="#5E7590"/>
   <path d="M-34-14c18-9 50-10 70 0 9 5 8 20-3 25-20 8-48 8-66 1-10-5-10-21-1-26z" fill="${s}"/>
   <path d="M-35 4c18 7 46 7 66 0 4-1 6 1 4 4-20 9-48 9-68 1z" fill="${sd}"/>
   <path d="M-4-19c2 9 2 21-1 30" stroke="${nv}" stroke-width="6" fill="none"/><path d="M14-18c-3 6-3 14 0 22" stroke="#FF6B61" stroke-width="3" fill="none" opacity=".9"/>
   <g class="leg l1"><path d="M-26 10c-16 6-32 9-48 10" stroke="${s}" stroke-width="14" stroke-linecap="round" fill="none"/><path d="M-64 18c-4 1-8 2-11 2" stroke="${sd}" stroke-width="14" stroke-linecap="round"/>
    <path class="fin" d="M-72 14c-14-6-33-6-46 0 8 6 10 16 5 26 14 0 32-6 43-14z" fill="${fin}"/></g>
   <g class="arm"><path d="M22 2c10 6 20 9 32 9" stroke="${s}" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="56" cy="11" r="6.5" fill="${nv}"/>
    <rect x="58" y="5" width="16" height="11" rx="3" fill="#5E7590"/><rect x="72" y="4" width="5" height="13" rx="2" fill="#FFF3C4"/><circle class="lampglow" cx="76" cy="10.5" r="9" fill="url(#lampg)"/></g>
   <g class="hd"><circle cx="46" cy="-10" r="17" fill="${nv}"/><path d="M36-23c8-4 18-3 24 3" stroke="#28507A" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="44" y="-22" width="25" height="20" rx="8" fill="#18C9C2"/><rect x="47" y="-19.5" width="19.5" height="15" rx="6" fill="#BDF2FA"/>
    <path d="M49-17.5l5 0" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".9"/>
    <g class="eye"><ellipse cx="59" cy="-12" rx="3.4" ry="3.8" fill="#fff"/><circle cx="60" cy="-11.6" r="2" fill="${nv}"/></g>
    <path class="brow" d="M55.5-17.2q3.6-1.6 7 0" stroke="${nv}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <path d="M58-2c4 0 7 2 8 5" stroke="#2A3F55" stroke-width="4.5" stroke-linecap="round" fill="none"/><circle cx="66" cy="3.5" r="3.4" fill="#2A3F55"/>
    <path d="M40 1c-10 2-20-4-24-14" stroke="#2A3F55" stroke-width="2.5" fill="none"/></g>
  </g></g>${o.name?`<g class="nm"><text x="0" y="-62" text-anchor="middle">${o.name}</text></g>`:''}</g>`}

/* liten maske-avatar til lister og profil */
function avatar(suit='gul',size=40){const[s,sd]=SUITS[suit]||SUITS.gul;
  return `<svg class="av" width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="${s}"/><path d="M4 26c8 10 24 10 32 0v6c-8 8-24 8-32 0z" fill="${sd}"/>
  <circle cx="20" cy="17" r="11" fill="#102B42"/><rect x="11" y="10" width="18" height="12" rx="5" fill="#18C9C2"/><rect x="13" y="11.6" width="14" height="8.8" rx="3.6" fill="#BDF2FA"/><circle cx="22.5" cy="16" r="1.8" fill="#102B42"/><path d="M14.5 13.4h3" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/></svg>`}

/* ---------- havdyr og planter ---------- */
let SEED=1;const srand=()=>(SEED=(SEED*16807)%2147483647)/2147483647;
function fish(x,y,sc,kind,col,o={}){const[c1,c2]=col,sw=o.swim,flip=(sw ? sw[0]<0 : o.flip)?-1:1;
  const body={
   tang:`<path d="M-24 0c4-16 26-20 40-8 4 4 4 12 0 16-14 12-36 8-40-8z" fill="${c1}"/><path d="M-22 4c10 6 26 8 38 0-2 6-8 9-14 10-10 1-20-2-24-10z" fill="${c2}"/><path d="M-6-14c6-6 16-6 20 0z" fill="${c2}"/><path d="M-4 10c4 6 10 6 14 2z" fill="${c2}"/>`,
   slim:`<path d="M-26 0c8-8 30-10 44-2 2 1 2 3 0 4-14 8-36 6-44-2z" fill="${c1}"/><path d="M-24 1c10 4 28 5 42 0-12 5-30 6-42 0z" fill="${c2}"/><path d="M-4-6l8-5 4 5z" fill="${c2}"/>`,
   klovn:`<path d="M-20 0c3-12 22-15 34-6 4 3 4 9 0 12-12 9-31 6-34-6z" fill="#FF7A3D"/><path d="M-4-11c3 6 3 16 0 22M8-9c2 5 2 13 0 18" stroke="#fff" stroke-width="5"/><path d="M-4-11c3 6 3 16 0 22M8-9c2 5 2 13 0 18" stroke="#102B42" stroke-width="1" opacity=".4"/>`,
   rund:`<ellipse cx="0" cy="0" rx="17" ry="14" fill="${c1}"/><path d="M-14 6c8 8 22 8 30 0-6 8-24 10-30 0z" fill="${c2}"/><g fill="${c2}" opacity=".7"><circle cx="-6" cy="-5" r="1.6"/><circle cx="2" cy="-8" r="1.6"/><circle cx="-2" cy="2" r="1.6"/></g>`,
   lang:`<path d="M-40 0c12-7 50-8 66-1 2 1 2 2 0 3-16 6-54 5-66-2z" fill="${c1}"/><path d="M-36 1c16 3 42 3 60 0" stroke="${c2}" stroke-width="2"/>`}[kind];
  const tail={tang:'M-24 0l-12-10v20z',slim:'M-26 0l-12-8 2 8-2 8z',klovn:'M-20 0l-11-9v18z',rund:'M-17 0l-10-8v16z',lang:'M-40 0l-10-6v12z'}[kind];
  const eye=({tang:16,slim:14,klovn:10,rund:9,lang:20})[kind];
  return `<g transform="translate(${x} ${y})"><g class="${sw?'swim':''}" style="${sw?`--d:${sw[0]}px;--t:${sw[1]}s;--dl:${sw[2]||0}s`:''}"><g transform="scale(${sc*flip} ${sc})">
   <g class="tail"><path d="${tail}" fill="${c2}"/></g>${body}<circle cx="${eye}" cy="-3" r="2.6" fill="#fff"/><circle cx="${eye+.6}" cy="-3" r="1.4" fill="#102B42"/></g></g></g>`}
function school(x,y,n,col,o={}){let s='';for(let i=0;i<n;i++){const a=i*2.4,r=8+i*3.2;s+=fish(Math.cos(a)*r*1.6,Math.sin(a)*r*.7,.32+srand()*.12,'slim',col,{flip:o.d<0})}
  return `<g transform="translate(${x} ${y})"><g class="school" style="--d:${o.d||520}px;--t:${o.t||70}s">${s}</g></g>`}
function branch(x,y,h,col,ang=-90,depth=3){if(depth<0||h<6)return'';const a=ang*Math.PI/180,x2=x+Math.cos(a)*h,y2=y+Math.sin(a)*h;
  return `<path d="M${x} ${y}Q${(x+x2)/2+(srand()-.5)*8} ${(y+y2)/2} ${x2} ${y2}" stroke="${col}" stroke-width="${2+depth*2.2}" stroke-linecap="round" fill="none"/>`+
    branch(x2,y2,h*(.62+srand()*.15),col,ang-18-srand()*22,depth-1)+branch(x2,y2,h*(.62+srand()*.15),col,ang+18+srand()*22,depth-1)}
function coral(kind,x,y,sz,col){const[c1,c2,c3]=col;
  switch(kind){
   case'gren':return `<g>${branch(x,y,sz*.42,c2,-90,3)}${branch(x+3,y,sz*.36,c1,-80,3)}</g>`;
   case'vifte':{let l='';for(let i=0;i<9;i++){const a=(-160+i*17.5)*Math.PI/180;l+=`<path d="M${x} ${y}q${Math.cos(a)*sz*.3} ${Math.sin(a)*sz*.5} ${Math.cos(a)*sz*.55} ${Math.sin(a)*sz*.8}" stroke="${c2}" stroke-width="2" fill="none"/>`}
     return `<g><path d="M${x} ${y}c${-sz*.7} ${-sz*.2} ${-sz*.7} ${-sz*.9} 0 ${-sz*.85}c${sz*.7} ${-sz*.05} ${sz*.7} ${sz*.65} 0 ${sz*.85}z" fill="${c1}" opacity=".85"/>${l}<path d="M${x} ${y}v${-sz*.3}" stroke="${c3}" stroke-width="4" stroke-linecap="round"/></g>`}
   case'hjerne':{const r=sz*.4;return `<g><ellipse cx="${x}" cy="${y-r*.55}" rx="${r}" ry="${r*.72}" fill="${c1}"/><ellipse cx="${x+r*.15}" cy="${y-r*.3}" rx="${r*.8}" ry="${r*.4}" fill="${c3}" opacity=".35"/>
     ${[0,1,2,3].map(i=>`<path d="M${x-r*.8+i*r*.1} ${y-r*(.3+i*.22)}q${r*.25} ${-r*.18} ${r*.5} 0t${r*.5} 0t${r*.5} 0" stroke="${c2}" stroke-width="2.2" fill="none"/>`).join('')}<ellipse cx="${x-r*.3}" cy="${y-r*1.05}" rx="${r*.35}" ry="${r*.12}" fill="#fff" opacity=".25"/></g>`}
   case'ror':return `<g>${[[-.3,.75,c1],[0,1,c2],[.28,.6,c1],[.5,.42,c2],[-.52,.4,c2]].map(([dx,h,c])=>`<rect x="${x+dx*sz-5}" y="${y-h*sz}" width="10" height="${h*sz}" rx="5" fill="${c}"/><ellipse cx="${x+dx*sz}" cy="${y-h*sz+2}" rx="5.5" ry="2.6" fill="${c3}"/>`).join('')}</g>`;
   case'anemone':{let t='';for(let i=0;i<11;i++){const a=-150+i*12;t+=`<path class="tent" style="--dl:${-i*.3}s" d="M${x} ${y-sz*.2}q${Math.cos(a*Math.PI/180)*sz*.2} ${-sz*.4} ${Math.cos(a*Math.PI/180)*sz*.42} ${Math.sin(a*Math.PI/180)*sz*.6}" stroke="${c1}" stroke-width="5" stroke-linecap="round" fill="none"/>`}
     return `<g>${t}<ellipse cx="${x}" cy="${y-sz*.12}" rx="${sz*.24}" ry="${sz*.14}" fill="${c2}"/></g>`}
   case'tang':return `<g class="kelp" style="--dl:${-srand()*4}s"><path d="M${x} ${y}c-10 ${-sz*.25} 12 ${-sz*.45} 0 ${-sz*.7}s10 ${-sz*.2} 2 ${-sz}" stroke="${c1}" stroke-width="7" fill="none" stroke-linecap="round"/>
     ${[.25,.45,.65,.85].map((k,i)=>`<path d="M${x+(i%2?4:-3)} ${y-sz*k}c${i%2?16:-16} -6 ${i%2?22:-22} -18 ${i%2?24:-24} -26" stroke="${c2}" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('')}</g>`;
   case'stjerne':return `<path d="M${x} ${y-14}l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="${c1}" stroke="${c2}" stroke-width="1.5" stroke-linejoin="round"/>`;
   case'skjell':return `<g><path d="M${x-14} ${y}c0-16 28-16 28 0z" fill="${c1}"/>${[-9,-4,1,6].map(d=>`<path d="M${x} ${y}l${d*1.4} -12" stroke="${c2}" stroke-width="1.6"/>`).join('')}<path d="M${x-4} ${y}h8v4h-8z" fill="${c2}"/></g>`;
  }}
function rock(x,y,w,h,c1,c2){const p=[[0,0],[.08,-.6],[.3,-.95],[.55,-1],[.8,-.72],[1,0]].map(([a,b])=>[x+a*w+(srand()-.5)*w*.08,y+b*h+(srand()-.5)*h*.1]);
  return `<g><path d="M${p.map(q=>q.join(' ')).join('L')}z" fill="${c1}"/><path d="M${p[1][0]} ${p[1][1]}L${p[2][0]} ${p[2][1]}L${p[3][0]} ${p[3][1]}L${p[3][0]-w*.1} ${p[3][1]+h*.25}z" fill="${c2}" opacity=".55"/></g>`}
function jelly(x,y,sz,col,dl=0){return `<g transform="translate(${x} ${y}) scale(${sz})"><g class="jelly" style="--dl:${dl}s"><circle r="26" cy="-4" fill="${col}" opacity=".18"/>
  <path d="M-16 0c0-14 7-20 16-20s16 6 16 20c-5-3-8 2-11 0s-6 3-10 0-7 3-11 0z" fill="${col}" opacity=".8"/><path d="M-9-12c3-4 8-4 11-2" stroke="#fff" stroke-width="2" opacity=".6" fill="none" stroke-linecap="round"/>
  ${[-10,-4,2,8,13].map((d,i)=>`<path class="jt" style="--dl:${-i*.4}s" d="M${d} 1c-3 8 3 14 0 22s3 12 0 18" stroke="${col}" stroke-width="1.8" fill="none" opacity=".7"/>`).join('')}</g></g>`}
function glowdots(x0,y0,w,h,n,col){let s='';for(let i=0;i<n;i++)s+=`<circle class="tw" style="--dl:${-srand()*4}s" cx="${x0+srand()*w}" cy="${y0+srand()*h}" r="${1+srand()*2.4}" fill="${col}"/>`;return `<g>${s}</g>`}
function angler(x,y,sc,flip){return `<g transform="translate(${x} ${y}) scale(${flip?-sc:sc} ${sc})"><path d="M-30 0c2-20 40-24 50-6 4 8 0 16-8 18-14 4-38 4-42-12z" fill="#1B2C44"/>
  <path d="M10 6l12 2-12 4M14 4l4 6" stroke="#E8F1F8" stroke-width="1.6" fill="none"/><path d="M-30 0l-14-10 2 10-2 10z" fill="#14233A"/><path d="M4-20c6-18 22-18 26-6" stroke="#2A4060" stroke-width="2" fill="none"/>
  <circle class="lure" cx="30" cy="-25" r="4" fill="#FFF3A8"/><circle class="lure" cx="30" cy="-25" r="14" fill="url(#lampg)"/><circle cx="8" cy="-5" r="2.4" fill="#C8F6FF"/></g>`}
function wreck(x,y,sc){return `<g transform="translate(${x} ${y}) rotate(-12) scale(${sc})" opacity=".92">
  <path d="M-150 0h270l-30 52H-120z" fill="#3B3A36"/><path d="M-150 0h270l-6 10H-146z" fill="#55524A"/>
  ${[-110,-70,-30,10,50].map(px=>`<circle cx="${px}" cy="24" r="6" fill="#1A2630"/><circle cx="${px}" cy="24" r="6" fill="none" stroke="#7A6A4A" stroke-width="2"/>`).join('')}
  ${[-130,-90,-50,-10,30,70,100].map(px=>`<path d="M${px} 12v36" stroke="#2C2B28" stroke-width="2"/>`).join('')}
  <path d="M-60 0v-120M-60-100h-40M-60-80h34" stroke="#4A463E" stroke-width="7" stroke-linecap="round"/><path d="M-60-120l12-30" stroke="#4A463E" stroke-width="6" stroke-linecap="round"/>
  <path d="M40 0v-60l26 8v52z" fill="#47443D"/><rect x="46" y="-46" width="12" height="10" fill="#1A2630"/>
  <path d="M-100 0c-6-14 2-30-2-46M-20 0c4-12-4-24 2-36M90 0c6-10 0-22 6-30" stroke="#2F6B5A" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M120 0l26 18-18 34" fill="#3B3A36"/></g>`}
function chest(x,y,sc){return `<g transform="translate(${x} ${y}) scale(${sc})"><rect x="-22" y="-14" width="44" height="22" rx="3" fill="#7A4A26"/><path d="M-22-14c0-14 44-14 44 0z" fill="#8C5630"/>
  <path d="M-22-14h44M-22-4h44" stroke="#C9973A" stroke-width="3"/><rect x="-4" y="-10" width="8" height="9" rx="1.5" fill="#FFD166"/><circle class="tw" cx="14" cy="-22" r="3" fill="#FFD166"/></g>`}

/* ---------- havet: soner, vegger, lys og dyr ---------- */
const ZONES=[['Solsonen',0,'Lyst turkis vann, solstråler og fiskestimer'],['Revsonen',100,'Store korallrev, grotter og skjulte skjell'],['Skumringsvannet',300,'Mørkere vann og lysende maneter'],
  ['Vraksonen',600,'Et gammelt skipsvrak og lykta som tar over'],['Dyphavet',1000,'Selvlysende skapninger i mørket'],['Avgrunnen',1500,'Nesten svart hav og mystiske fjell'],['Dypeste punkt',2000,'Krystallformasjoner og havets sjeldne lys']];
const zoneOf=m=>ZONES.filter(z=>z[1]<=m).at(-1);
const YT=140,YK=2.4,yOf=m=>YT+m*YK;
const REEF=[['#FF6B61','#D9473F','#FFC2B8'],['#FFD166','#E8A93A','#FFF0C4'],['#B07CFF','#7F52D6','#E4D4FF'],['#18C9C2','#0F948F','#BDF5F1'],['#FF8FB3','#D9587F','#FFD9E6']];
function seaSVG(max,u){SEED=7;const H=yOf(max)+320,yy=yOf;
  // Veggene langs sidene blir mørkere nedover; midten er åpent vann der dykkerne svømmer
  const wall=(side)=>{let d=side<0?`M-700 ${yy(70)}`:`M1700 ${yy(70)}`;const pts=[];for(let m=70;m<=max+120;m+=40){const e=side<0?150+Math.sin(m/90)*55+srand()*40+(m>300?40:0):850-Math.sin(m/110)*55-srand()*40-(m>300?40:0);pts.push([e,yy(m)])}
    d+=`L${side<0?-700:1700} ${yy(70)}`;d+=pts.map(([x,y])=>`L${x} ${y}`).join('');d+=`L${side<0?-700:1700} ${H}z`;return d};
  const deco=[];const sideX=(side,m)=>side<0?140+Math.sin(m/90)*55:860-Math.sin(m/110)*55;
  // Solsonen
  deco.push(school(250,yy(30),16,['#A4E9F5','#5FC8DF'],{d:420,t:60}),school(640,yy(72),12,['#FFE7A3','#E8B54A'],{d:-380,t:75}));
  deco.push(fish(160,yy(48),.9,'tang',['#2D7FF9','#FFD166'],{swim:[560,46,-8]}),fish(820,yy(18),.7,'slim',['#F2FAFF','#A4E9F5'],{flip:1,swim:[-520,38,-20]}));
  // Revsonen
  for(const side of[-1,1])for(let m=86;m<300;m+=26){const x=sideX(side,m)+side*(srand()*20),k=['gren','vifte','hjerne','ror','anemone','tang'][Math.floor(srand()*6)],c=REEF[Math.floor(srand()*REEF.length)];deco.push(coral(k,x,yy(m),48+srand()*40,c))}
  deco.push(coral('stjerne',200,yy(170),0,['#FF8A5B','#D9603B']),coral('skjell',790,yy(150),0,['#FFE1D0','#E0A88E']),chest(230,yy(262),1.1));
  deco.push(`<ellipse cx="${sideX(1,220)-20}" cy="${yy(215)}" rx="46" ry="30" fill="#05304F"/><ellipse cx="${sideX(1,220)-14}" cy="${yy(212)}" rx="30" ry="18" fill="#031C30"/>`);
  deco.push(fish(560,yy(150),.8,'klovn',['#FF7A3D','#FF7A3D'],{swim:[-200,30,-5]}),fish(380,yy(205),1,'tang',['#FFD166','#FF9F43'],{swim:[300,40,-12]}),fish(700,yy(250),.8,'rund',['#9B7BFF','#6E52D6'],{flip:1,swim:[-260,44,-3]}));
  deco.push(`<g opacity=".35">${wreck(470,yy(265),.45).replace('opacity=".92"','')}</g>`);
  // Skumringsvannet
  deco.push(jelly(330,yy(360),1.1,'#B9A2FF',0),jelly(690,yy(420),1.4,'#7FE7F5',-2),jelly(420,yy(520),.9,'#FF9FD0',-4),jelly(800,yy(560),1,'#B9A2FF',-1));
  deco.push(fish(250,yy(470),1.1,'lang',['#4A7FA8','#2D5C82'],{swim:[420,60,-20]}),fish(760,yy(330),.7,'slim',['#7FB2D6','#4A7FA8'],{flip:1,swim:[-300,50,-9]}));
  for(const side of[-1,1])for(let m=320;m<600;m+=60)deco.push(coral(srand()<.5?'tang':'vifte',sideX(side,m)+side*20,yy(m),50+srand()*30,[['#2D6E8C','#1F5670','#7FC4D9'],['#5A4A9C','#3E3275','#B4A6F0']][Math.floor(srand()*2)]));
  // Vraksonen
  deco.push(wreck(730,yy(800),1.35),rock(150,yy(720),160,90,'#0D3550','#1E5878'),rock(700,yy(950),180,110,'#0B2F48','#1A4E6E'),glowdots(120,yy(620),760,yy(1000)-yy(620),40,'#7FE7F5'));
  deco.push(fish(300,yy(880),1.2,'lang',['#26557A','#163C58'],{swim:[380,70,-30]}),jelly(260,yy(980),.9,'#7FE7F5',-3));
  // Dyphavet
  deco.push(angler(310,yy(1150),1.3,false),angler(740,yy(1380),1,true),glowdots(80,yy(1000),840,yy(1500)-yy(1000),70,'#9FF4FF'),jelly(640,yy(1220),1.2,'#FF8FD8',-2),jelly(250,yy(1440),1,'#8FA8FF',-5));
  // Avgrunnen
  if(max>=1500){deco.push(`<path d="M-200 ${yy(2000)}L60 ${yy(1620)}L200 ${yy(1760)}L330 ${yy(1560)}L470 ${yy(1800)}L600 ${yy(1600)}L780 ${yy(1740)}L900 ${yy(1580)}L1200 ${yy(2000)}z" fill="#06142A" opacity=".9"/>`,glowdots(60,yy(1500),880,yy(2000)-yy(1500),90,'#6FF0E0'),angler(520,yy(1680),1.1,false));}
  // Dypeste punkt: krystaller, et sjeldent lysfenomen og en perle i et kjempeskjell
  if(max>=2000){deco.push(`<g class="aurora"><path d="M60 ${yy(2150)}c180-90 300 60 460-10s300-70 420 20" stroke="url(#aur${u})" stroke-width="70" fill="none" opacity=".5" stroke-linecap="round"/></g>`);
    for(const[cx,h,c]of[[140,260,'#6FF0E0'],[230,160,'#9F8CFF'],[780,300,'#6FF0E0'],[870,180,'#FFD166'],[690,140,'#9F8CFF']])deco.push(`<path d="M${cx-28} ${yy(max)+40}L${cx} ${yy(max)+40-h}L${cx+28} ${yy(max)+40}z" fill="${c}" opacity=".55"/><path d="M${cx} ${yy(max)+40-h}L${cx+28} ${yy(max)+40}h-14z" fill="#fff" opacity=".18"/>`);
    deco.push(glowdots(80,yy(2000),840,yy(max)-yy(2000),80,'#FFE9A8'),`<g transform="translate(500 ${yy(max)+30})"><path d="M-70 0c0-50 140-50 140 0z" fill="#2B3E66"/><path d="M-70 0c10 20 130 20 140 0z" fill="#1C2C4E"/><circle class="tw" cy="-14" r="13" fill="#FFF7E0"/><circle cy="-14" r="34" fill="url(#lampg)"/></g>`)}
  // Dybdemåler langs høyre kant og sonenavn til venstre
  let ticks='';for(let m=100;m<=max;m+=100)ticks+=`<path d="M972 ${yy(m)}h22" stroke="#F2FAFF" stroke-opacity=".35" stroke-width="2"/><text x="966" y="${yy(m)+5}" text-anchor="end" class="tick">${m} m</text>`;
  const zl=ZONES.filter(z=>z[1]<=max).map(([n,m])=>`<text x="26" y="${yy(m)+(m?34:92)}" class="zl">${n}</text>`).join('');
  const rays=[[120,60],[300,90],[470,70],[650,110],[820,80]].map(([x,w],i)=>`<path class="ray" style="--dl:${-i*1.7}s" d="M${x} 0h${w}l${120+i*20} ${yy(380)}h${-w*2.4}z" fill="url(#ray${u})"/>`).join('');
  const stops=[[0,'#8FE6EE'],[40,'#2FC6C9'],[150,'#0C8DB6'],[330,'#0A5F92'],[620,'#083D6B'],[1000,'#072B50'],[1500,'#051A36'],[2000,'#030F24'],[2600,'#020817']];
  return `<svg class="sea" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><defs>
   <linearGradient id="wat${u}" gradientUnits="userSpaceOnUse" x1="0" y1="${YT}" x2="0" y2="${yy(2600)}">${stops.map(([m,c])=>`<stop offset="${m/2600}" stop-color="${c}"/>`).join('')}</linearGradient>
   <linearGradient id="wl${u}" gradientUnits="userSpaceOnUse" x1="0" y1="${YT}" x2="0" y2="${yy(Math.min(max,2600))}"><stop offset="0" stop-color="#0E7FA0"/><stop offset=".12" stop-color="#0A5578"/><stop offset=".4" stop-color="#062E4C"/><stop offset="1" stop-color="#010812"/></linearGradient>
   <linearGradient id="ray${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2FAFF" stop-opacity=".55"/><stop offset="1" stop-color="#F2FAFF" stop-opacity="0"/></linearGradient>
   <linearGradient id="aur${u}" x1="0" x2="1"><stop offset="0" stop-color="#6FF0E0"/><stop offset=".5" stop-color="#9F8CFF"/><stop offset="1" stop-color="#FFD166"/></linearGradient>
   <linearGradient id="beam" x1="0" x2="1"><stop offset="0" stop-color="#FFF3C4" stop-opacity=".55"/><stop offset="1" stop-color="#FFF3C4" stop-opacity="0"/></linearGradient>
   <linearGradient id="sky${u}" gradientUnits="userSpaceOnUse" x1="0" y1="-900" x2="0" y2="${YT}"><stop offset="0" stop-color="#0B2545"/><stop offset=".6" stop-color="#2C7FB8"/><stop offset="1" stop-color="#BFF3FA"/></linearGradient>
   <radialGradient id="lampg"><stop offset="0" stop-color="#FFF3C4" stop-opacity=".9"/><stop offset="1" stop-color="#FFF3C4" stop-opacity="0"/></radialGradient></defs>
   <rect x="-2000" y="-400" width="5000" height="${H+800}" fill="url(#wat${u})"/>
   <rect x="-2000" y="-4000" width="5000" height="${YT+4000}" fill="url(#sky${u})"/><rect class="sky0" x="-2000" y="-400" width="5000" height="${YT+400}" fill="#BFF3FA"/>
   <path d="M-2000 ${YT}h5000v-14c-40 10-60-10-100 0s-60-10-100 0z" fill="#BFF3FA"/>
   <g class="surf"><path d="M-200 ${YT}q50-16 100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0" fill="none" stroke="#F2FAFF" stroke-width="5" opacity=".8"/></g>
   <g class="rays">${rays}</g>
   <path d="${wall(-1)}" fill="url(#wl${u})"/><path d="${wall(1)}" fill="url(#wl${u})"/>
   ${deco.join('')}<g class="gauge">${ticks}</g>${zl}
   <g class="rope"><path class="line" d="M500 ${YT}V${YT}" stroke="var(--line-c,#18C9C2)" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round" fill="none"/><circle cx="500" cy="${YT-4}" r="12" fill="#FF6B61"/><path d="M488 ${YT-6}h24" stroke="#fff" stroke-width="3"/></g>
   <g class="divers"></g><g class="fx"></g></svg>`}

/* ---------- belønninger: illustrerte gjenstander i ulike materialer ---------- */
const MAT={perlemor:['#FFF4EE','#E6C9D8','#B9D9E8'],gull:['#FFE58A','#E2A93B','#B07A1E'],solv:['#F1F5F9','#B8C4D0','#7D8C9C'],korall:['#FFB0A0','#FF6B61','#C2413B'],krystall:['#E2FBFF','#8FE6F5','#4AA8C9'],glass:['#FFF6C9','#FFD166','#9FF4FF']};
function item(k,mat,lock){const[a,b,c]=MAT[mat],g=`ig${k}${mat}`;
  const shapes={
   skjell:`<path d="M10 44c0-26 44-26 44 0z" fill="url(#${g})"/>${[-14,-7,0,7,14].map(d=>`<path d="M32 44l${d} -20" stroke="${c}" stroke-width="2"/>`).join('')}<rect x="26" y="44" width="12" height="6" rx="2" fill="${c}"/>`,
   korall:`<path d="M32 54V34M32 40c-8-4-12-12-12-20M32 36c8-4 12-12 12-22M20 22c-4-2-6-6-6-10M44 18c4-2 6-6 6-8" stroke="url(#${g})" stroke-width="7" stroke-linecap="round" fill="none"/>`,
   sjostjerne:`<path d="M32 8l7 15 16 2-12 11 3 16-14-8-14 8 3-16L9 25l16-2z" fill="url(#${g})" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><g fill="${c}"><circle cx="32" cy="22" r="1.6"/><circle cx="26" cy="30" r="1.6"/><circle cx="38" cy="30" r="1.6"/></g>`,
   klokke:`<rect x="24" y="4" width="16" height="56" rx="6" fill="${c}"/><circle cx="32" cy="32" r="17" fill="url(#${g})"/><circle cx="32" cy="32" r="12.5" fill="#08213B"/><path d="M32 32V23M32 32l6 4" stroke="#18C9C2" stroke-width="2.6" stroke-linecap="round"/><circle cx="32" cy="32" r="2" fill="#fff"/>`,
   perle:`<path d="M8 40c0-12 48-12 48 0 0 10-48 10-48 0z" fill="#B9C6D6"/><circle cx="32" cy="34" r="13" fill="url(#${g})"/><circle cx="27" cy="29" r="4" fill="#fff" opacity=".8"/><circle cx="32" cy="34" r="22" fill="${b}" opacity=".18"/>`,
   kompass:`<circle cx="32" cy="32" r="22" fill="url(#${g})"/><circle cx="32" cy="32" r="16" fill="#F2FAFF"/><path d="M32 18l5 14-5 14-5-14z" fill="#FF6B61"/><path d="M32 32l5 0-5 14-5-14z" fill="#102B42"/><circle cx="32" cy="32" r="2.4" fill="${c}"/>`,
   anker:`<circle cx="32" cy="12" r="5" fill="none" stroke="url(#${g})" stroke-width="4"/><path d="M32 17v38M22 26h20M12 40c2 10 10 15 20 15s18-5 20-15" stroke="url(#${g})" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M8 42l5-6 4 7zM56 42l-5-6-4 7z" fill="${c}"/>`,
   drakt:`<path d="M20 10h24l6 12-6 6v30H20V28l-6-6z" fill="url(#${g})"/><path d="M32 10v48" stroke="${c}" stroke-width="2.4"/><path d="M20 30h24" stroke="#102B42" stroke-width="4"/><rect x="24" y="12" width="16" height="10" rx="4" fill="#18C9C2"/>`,
   merke:`<path d="M32 4l24 10v18c0 14-10 24-24 28C18 56 8 46 8 32V14z" fill="url(#${g})"/><path d="M32 18v18m-8-8l8 8 8-8" stroke="#08213B" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
   lykt:`<rect x="22" y="14" width="20" height="34" rx="6" fill="url(#${g})"/><rect x="26" y="20" width="12" height="20" rx="3" fill="#FFF3C4"/><path d="M26 14c0-8 12-8 12 0" stroke="${c}" stroke-width="3" fill="none"/><circle cx="32" cy="30" r="18" fill="#FFF3C4" opacity=".25"/>`,
   boble:`<circle cx="32" cy="34" r="18" fill="url(#${g})" opacity=".9"/><circle cx="25" cy="27" r="5" fill="#fff" opacity=".7"/><circle cx="50" cy="14" r="6" fill="${b}" opacity=".6"/><circle cx="14" cy="16" r="4" fill="${b}" opacity=".5"/>`};
  return `<svg viewBox="0 0 64 64" aria-hidden="true" class="item ${lock?'locked':''}"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>${shapes[k]}</svg>`}
