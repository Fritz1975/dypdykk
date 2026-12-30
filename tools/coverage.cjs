// Check the actual browser extensions, not just the original bank files.
const fs=require('node:fs'),assert=require('node:assert/strict'),M=require('./bank.cjs');
const html=fs.readFileSync(M.ROOT+'/index.html','utf8');
for(const [,src] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(src);
const part=html.slice(html.indexOf('const perfumeSets='),html.indexOf('const oldAsk='));
const actual=new Function('loadBank','judge','norm','EKTE','today','BANK','fetch',part+';return {loadBank,judge}')(async id=>M.load(id),M.judge,M.norm,new Set(fs.readFileSync(M.ROOT+'/banks/ord.txt','utf8').split('\n')),()=>1,{},async path=>({ok:true,json:()=>JSON.parse(fs.readFileSync(M.ROOT+'/'+path.split('?')[0]))}));
const files=JSON.parse(html.match(/const extraFiles=(.*);/)[1]);
for(const [id,hash] of Object.entries(files)){
 const data=fs.readFileSync(M.ROOT+'/banks/extra/'+id+'.json');
 assert.equal(require('node:crypto').createHash('sha256').update(data).digest('hex').slice(0,10),hash,id);
}
for(const [id,hash] of Object.entries(JSON.parse(html.match(/const packedFiles=(.*);/)[1]))){
 assert.equal(hash,files[id]);
 assert(require('node:zlib').gunzipSync(fs.readFileSync(M.ROOT+'/banks/packed/'+id+'.gz')).equals(fs.readFileSync(M.ROOT+'/banks/extra/'+id+'.json')),id);
}
const test=new Map();
for(const f of fs.readdirSync(M.ROOT+'/tools/test').filter(f=>f.endsWith('.txt')))for(const line of fs.readFileSync(M.ROOT+'/tools/test/'+f,'utf8').split('\n')){
 const hit=line.match(/^([a-z0-9]+):\s*(.+)/);if(hit)test.set(hit[1],hit[2].split(',').map(x=>x.trim()).filter(Boolean));
}
(async()=>{
 let active=0,unreachable=0,total=0,ok=0,missing=0,count=0,keys=0,covered=0;const names=new Set();
 for(const {id,k,n,retired} of M.idx()){
  const b=await actual.loadBank(id);assert(b.extended,id);
  if(id==='landsdomene'){
   for(const x of b.a)for(const text of [x.name,x.name.slice(1).toUpperCase()])assert.equal(actual.judge(b,text)?.a?.q,x.q,text);
   for(const text of ['.com','vg.no','.zz','Norge','noo','us!','n o'])assert(!actual.judge(b,text),text);
  }
  if(id==='klubbnorge'){
   const club=name=>actual.judge(b,name)?.a?.q;
   for(const name of ['Båtsfjord Sjakklubb','Rælingen Klatreklubb','Lillestrøm Håndballklubb','Rælingen HK','Båtsfjord SK'])assert(club(name),name);
   assert.equal(club('Rælingen HK'),club('Rælingen Håndballklubb'));
   assert.notEqual(club('Rælingen HK'),club('Rælingen FK'));
   assert.equal(club('Båtsfjord SK'),club('Båtsfjord Sportsklubb'));
  }
  if(id==='film'){
   for(const title of ['Shrek 5','Frost 3','Sonic 4','Spider-Man Beyond the Spider-Verse','Avengers Secret Wars'])assert(actual.judge(b,title)?.a,title);
   assert.equal(actual.judge(b,'Frozen 3').a.q,actual.judge(b,'Frost 3').a.q);
  }
  if(id==='emoji')for(const v of ['😂','👍🏽','🇳🇴'])assert(actual.judge(b,v)?.a,v);
  if(id==='yrke')assert.equal(actual.judge(b,'plumber').a.name,'Rørlegger');
  if(id==='pattedyr')assert(!actual.judge(b,'vandrefalk')?.a);
  for(const [k,x] of M.load(id).map)assert.equal(b.map.get(k)?.q,x.q,k);
  if(id==='parfyme'){
   for(const v of ['JPG','Jean Paul','Jean-Paul','Jean Pual','Jean Paul Gaultier'])assert.equal(actual.judge(b,v).a.name,'Jean Paul Gaultier');
   for(const v of ['Jean','Paul','helt tilfeldig'])assert(!actual.judge(b,v)?.a);
  }
  if(id==='restaurant'){
   const baker=actual.judge(b,'baker nordby')?.a;
   assert.equal(baker?.name,'Baker Nordby');
   for(const text of ['BAKER NORDBY','BakerNordby','Baker-Nordby','Baker Norby','Baker Norbdy','Baker Nordbi','Nordby bakeri','Baker Nordby Triaden','Baker Nordby Metro']){
    const a=actual.judge(b,text)?.a;
    assert.equal(a?.q,baker.q,text);assert.equal(a.tier,baker.tier,text);
   }
   for(const text of ['Baker Hansen','Baker Brun','Baker Jørgensen'])assert.notEqual(actual.judge(b,text).a.q,baker.q);
   for(const text of ['kafé','bakeri','kaffe','restaurant','Baker','Nordby'])assert(!actual.judge(b,text)?.a,text);
  }
  if(id==='flyplass'){
   for(const [city,short,code] of [['Sandefjord','Torp','TRF'],['Trondheim','Værnes','TRD']]){
    const ref=actual.judge(b,city+' lufthavn, '+short).a;
    for(const v of [short,code,city+' flyplass']){
     const a=actual.judge(b,v).a;assert.equal(a.q,ref.q,v);assert.equal(a.tier,ref.tier,v);
    }
   }
  }
  if(files[id]){
   const extra=JSON.parse(fs.readFileSync(M.ROOT+'/banks/extra/'+id+'.json'));
   for(const [q,name] of [...extra.base,...extra.aliases]){
    if(q.startsWith('nisje:'))assert.equal(actual.judge(b,name)?.a?.q,q,id+' '+name);
   }
  }
  const nichePairs={
   parfyme:[['PDM Althair','Parfums de Marly Althaïr'],['Megamare','Orto Parisi Megamare'],['LV Pacific Chill','Louis Vuitton Pacific Chill']],
   spillsport:[['DSJ 2','Deluxe Ski Jump 2']],
   motorsykkel:[['ZX4RR','Kawasaki Ninja ZX-4RR']],
   klesmerke:[['Tramarossa','Sartoria Tramarossa']]
  };
  for(const [short,full] of nichePairs[id]||[]){
   const a=actual.judge(b,short)?.a,ref=actual.judge(b,full)?.a;
   assert(a&&ref,short);assert.equal(a.q,ref.q,short);assert.equal(a.tier,ref.tier,short);
  }
  const probes={
   selskap:'Equinor|Elkjøp|Baker Nordby|Orkla|Vipps',
   selskapnorge:'Equinor|Elkjøp|Baker Nordby|Peppes Pizza',
   flyplass:'Torp|Værnes|Flesland|Gardermoen|TRF|TRD',
   handball:'Torbjørn Bergerud|Tobias Grøndahl',
   restaurant:'Baker Nordby|Åpent Bakeri|Kaffebønna|Kanelsnurren|Baker Klausen|WB Samson|Peppes|Bastard Burgers|Fattigmann|Kverneriet|Råde Bakeri|Bislett Kebab House|Dromedar',
   norskfilm:'Jentetur|Velkommen til familien|Velkomen til familien|Jenteturr|Fritt vilt|Hør hera|Tina og Bettina 2',
   mobilspill:'Snake|Hay Day|Subway Surfers|Bounce|Space Impact|Clash Royale',
   reality:'Spillet|Kompani Lauritzen|Farmen|71 grader nord|Boksen',
   butikk:'Follestad|Rema 1000|Apotek 1|Normal|Gullfunn|Norli',
   burger:'Chilimayo|Baconmarmelade|Sprøstekt løk|Jarlsberg|Kantarell',
   fjord:'Verdalsfjorden|Adventfjorden|Sognefjord|Hjørundfjorden|Lysefjorden',
   leke:'Slå på ring|Baby Born|Stiv heks|Kongen befaler|Bionicle|Kanonball|Boksen går|Hot Wheels',
   boknorsk:"Fyrtårnets hemmeligheter|Vaffelhjerte|Fuglane|Sofies verden|Mamma på dass|Harry Potter og de vises sten|Bukkene Bruse på badeland|Et dukkehjem|Tante Ulrikkes vei|Brune|En pingles dagbok",
   bok:'Fyrtårnets hemmeligheter|Mamma på dass|Tante Ulrikkes vei|Maskeblomstfamilien|Kongeriket|Kabalmysteriet|Luridiumstyven|Mors gaver|Snøsøsteren|Vaffelhjarte|Ti kniver i hjertet',
   filmscifi:'Interstellar|Dune 2|Tilbake til fremtiden',
   dyr:'Vortesvin|Moskushjort',
   tvprogram:'Kongen befaler|Gladiatorene',
   dataspill:'Pokémon Violet',
   nettsted:'https://www.alta.kommune.no/|østensjøbasket.no|https://www.dypdykk.no/|rb.no|Aunivers|Salaby|Visma InSchool|Dypdykk.no|Tidsdykk.no|Helsenorge|SNL',
   spillfigur:'Snorlax|Piper|Reodor Felgen|Reyna|Waluigi|Squirtle|Fishstick|Daxter',
   tvserie:"Skam|Rådebank|Raadebank|Side om side|Førstegangstjenesten|Nytt på nytt|Lilyhammer|Hjem til jul|Pørni|Exit|Ragnarok|Vikingane|Norsemen|Makta|Flus|Dagsrevyen|Klassen|Lik meg|Hvite gutter|Helt perfekt|Kongen befaler|Fleksnes fataliteter|Fleksnes|Hotel Cæsar|Hotel Caesar|Neste sommer|Kampen for tilværelsen|Dag|Jul i Blåfjell|Snøfall|The Last of Us|The Office|Stranger Things|The Boys|The Walking Dead|The Bear|Wednesday|Game of Thrones|GOT|Outer Banks|OBX",
   fisk:"Laks|Ørret|Aure|Sei|Torsk|Makrell|Kveite|Abbor|Røye|Breiflabb|Gullfisk|Sik|Steinbit|Sjøørret|Skrei|Uer|Tunfisk|Sverdfisk|Berggylte|Gjedde|Mort|Gjørs|Suter|Karuss|Sørv|Brasme|Harr|Lake|Ørekyt|Hork|Hvithai|Klovnefisk",
   spillsport:"FIFA|FIFA 23|EA Sports FC 24|FC 24|FC24|EA Sports FC 25|FC 25|FC25|EA Sports FC 26|FC 26|FC26|Wii Sports|Wii Sports Resort|Nintendo Switch Sports|Rocket League|NBA 2K|Football Manager|FM|Football Manager 2024|FM24|Steep|Riders Republic|Skate 3|Tony Hawk's Pro Skater|SSX|eFootball|Pro Evolution Soccer|PES|F1 24|NHL 24|Madden NFL 24|Punch-Out!!|Mario Tennis Aces|Mario Golf: Super Rush",
   dessert:"Kvæfjordkake|Verdens beste|Sjokoladekake|Pavlova|Gulrotkake|Krumkake|Karamellpudding|Riskrem|Skolebrød|Skolebolle|Ostekake|Brownies|Brownie|Tilslørte bondepiker|Trollkrem|Panna cotta|Pannacotta|Suksessterte|Suksesskake|Dronning Maud-pudding|Dronning Mauds pudding|Firkløverkake|Sjokoladefondant|Vaffel|Multekrem|Moltekrem|Eplekake|Rullekake|Bløtkake|Iskake|Softis|Sorbet|Tiramisu|Crème brûlée|Daimkake|Oreokake|Kanelbolle|Smuldrepai",
   jentenavn:"Ylva|Linnea|Nora|Emilie|Ada|Leah|Sara|Sofie|Sofia|Emma|Maja|Mia|Solveig|Ingeborg|Sigrid|Lykke|Ingrid|Jenny|Frida|Tuva|Ella|Iben|Live|Oda|Hedda|Tiril|Selma|Thea|Mathilde|Julie|Alma|Astrid|Aurora|Sunniva|Amalie|Vilde|Sanna|Aisha|Fatima|Amira|Nadia|Kaja|Ida",

   byverden:'Oslo|Bergen|Lillestrøm|København|London|Tokyo|Paris|Manchester|New York|Los Angeles|Roma|Dubai|Budapest|Gøteborg|Bangkok|Barcelona|Stockholm|New Delhi|Madrid|Beijing|Hamar|Ålesund|Tromsø|Stavanger|Trondheim|Drammen',
   fotballklubb:'Lillestrøm|Lillestrøm SK|LSK|Vålerenga|VIF|Rælingen FK|Rosenborg|RBK|Brann|Molde|Bodø Glimt|Glimt|Manchester United|Man Utd|Manchester City|Man City|Liverpool|Chelsea|Barcelona|Real Madrid|Tottenham|PSG|Arsenal|Juventus|Inter|Bayern München|Ajax|Dortmund|AC Milan',
   kjokken:'Ostehøvel|Zalo|Airfryer|Langpanne|Stekespade|Mikro|Kjøleskap|Kniv|Gaffel|Kjele|Kjøkkenbenk|Kaffetrakter|Kaffemaskin|Tørkepapir|Tørkerull|Kjøkkenrull|Skjærefjøl|Sleiv|Slikkepott|Bakepapir|Brødrister|Vannkoker|Dørslag|Visp|Oppvaskbørste|Oppvaskmaskin|Tallerken|Sukker|Vaffeljern|Salt|Mel|Melk|Egg|Matpapir|Eple|Teskje|Kjøkkenvekt|Pastasleiv',
   middag:'Pizza|Taco|Grandis|Grandiosa|Kebab|Lasagne|Lasagna|Spaghetti bolognese|Spagetti bolognese|Sushi|Laks|Pasta|Tikka masala|Pølse i brød|Pannekaker|Fiskepinner|Kjøttkaker|Nachos|Burger|Wok|Ramen|Pad thai|Risotto|Kylling og ris|Fårikål|Pytt i panne|Fiskegrateng|Tomatsuppe|Carbonara|Kyllingfilet|Frossenpizza|Nudler|Kjøttboller|Butter chicken|Pinnekjøtt',
   superhelt:'Spider man|Spiderman|Peter Parker|Batman|Superman|Supermann|Bruce Wayne|Iron Man|Tony Stark|Hulk|Captain America|Thor|Wonder Woman|Flash|Deadpool|Wolverine|Fantomet|Black Panther|Aquaman|Hawkeye|Doctor Strange|Daredevil|Captain Marvel|Supergirl|Robin|Black Widow|Miles Morales|Lynvingen|Edderkoppen|Kaptein Supertruse',
   sang:'Balkong',norsksang:'Balkong'
  };
  if(id==='kjokken')assert(!actual.judge(b,'Ultrasonic toothbrush')?.a);
  if(['norsksang','sang'].includes(id))assert.equal(actual.judge(b,'Balkong').a.name,'Balkong');
  if(id==='lego')assert.equal(actual.judge(b,'LEGO Ninjago').a.q,actual.judge(b,'Ninjago').a.q);
  if(id==='sprakprog')assert.equal(new Set(['C','C++','C#'].map(s=>actual.judge(b,s).a.q)).size,3);
  if(probes[id]){
   for(const v of probes[id].split('|'))assert(actual.judge(b,v)?.a,id+' mangler '+v);
   console.log('bank',id,b.a.length+(b.catalogue?.size||0));
  }
  if(n<30||k==='D'||retired||['filmdansk','nettsted','skihopper','skoyter','serieanimert','brusmerke'].includes(id))continue;
  active++;if(test.has(id))covered++;
  for(const v of test.get(id)||[]){total++;const j=actual.judge(b,v);if(j?.a)ok++;else if(!j?.amb){missing++;if(process.argv.includes('-v'))console.log(id,v)}}
  keys+=b.map.size+(b.catalogue?.size||0);
  count+=b.a.length+(b.catalogue?.size||0);
  for(const x of b.a){
    const k=M.norm(x.name);names.add(k);
    if(k&&!b.map.has(k)&&!b.amb.has(k)&&!b.catalogue?.has(k)&&!actual.judge(b,x.name)?.a)unreachable++;
  }
  if(b.catalogue)for(const [key,row] of b.catalogue){
   assert.equal(actual.judge(b,row[1])?.a?.q,typeof row[0]==='number'?'Q'+row[0]:row[0],id+' '+key);
   names.add(key)
  }
 }
 assert.equal(unreachable,0);
 assert(names.size>=3000000, "Under 3 000 000 normaliserte navn i aktive banker");
 console.log({active,unreachable,covered,total,ok,missing,count,keys,names:names.size})
})()
