// Check the actual browser extensions, not just the original bank files.
const fs=require('node:fs'),assert=require('node:assert/strict'),M=require('./bank.cjs');
const html=fs.readFileSync(M.ROOT+'/index.html','utf8');
for(const [,src] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(src);
const part=html.slice(html.indexOf('const perfumeSets='),html.indexOf('const oldAsk='));
const actual=new Function('loadBank','judge','norm','EKTE','today','BANK','fetch',part+';return {loadBank,judge}')(async id=>M.load(id),M.judge,M.norm,new Set(fs.readFileSync(M.ROOT+'/banks/ord.txt','utf8').split('\n')),()=>1,{},async path=>({ok:true,json:()=>JSON.parse(fs.readFileSync(M.ROOT+'/'+path.split('?')[0]))}));
const test=new Map();
for(const f of fs.readdirSync(M.ROOT+'/tools/test').filter(f=>f.endsWith('.txt')))for(const line of fs.readFileSync(M.ROOT+'/tools/test/'+f,'utf8').split('\n')){
 const hit=line.match(/^([a-z0-9]+):\s*(.+)/);if(hit)test.set(hit[1],hit[2].split(',').map(x=>x.trim()).filter(Boolean));
}
(async()=>{
 let total=0,ok=0,missing=0,count=0,keys=0,covered=0;const names=new Set();
 for(const {id,k,n} of M.idx()){
  const b=await actual.loadBank(id);assert(b.extended,id);
  if(id==='emoji')for(const v of ['😂','👍🏽','🇳🇴'])assert(actual.judge(b,v)?.a,v);
  if(id==='yrke')assert.equal(actual.judge(b,'plumber').a.name,'Rørlegger');
  if(id==='pattedyr')assert(!actual.judge(b,'vandrefalk')?.a);
  for(const [k,x] of M.load(id).map)assert.equal(b.map.get(k)?.q,x.q,k);
  if(id==='parfyme'){
   for(const v of ['JPG','Jean Paul','Jean-Paul','Jean Pual','Jean Paul Gaultier'])assert.equal(actual.judge(b,v).a.name,'Jean Paul Gaultier');
   for(const v of ['Jean','Paul','helt tilfeldig'])assert(!actual.judge(b,v)?.a);
  }
  const probes={
   byverden:'Oslo|Bergen|Lillestrøm|København|London|Tokyo|Paris|Manchester|New York|Los Angeles|Roma|Dubai|Budapest|Gøteborg|Bangkok|Barcelona|Stockholm|New Delhi|Madrid|Beijing|Hamar|Ålesund|Tromsø|Stavanger|Trondheim|Drammen',
   fotballklubb:'Lillestrøm|Lillestrøm SK|LSK|Vålerenga|VIF|Rælingen FK|Rosenborg|RBK|Brann|Molde|Bodø Glimt|Glimt|Manchester United|Man Utd|Manchester City|Man City|Liverpool|Chelsea|Barcelona|Real Madrid|Tottenham|PSG|Arsenal|Juventus|Inter|Bayern München|Ajax|Dortmund|AC Milan',
   kjokken:'Ostehøvel|Zalo|Airfryer|Langpanne|Stekespade|Mikro|Kjøleskap|Kniv|Gaffel|Kjele|Kjøkkenbenk|Kaffetrakter|Kaffemaskin|Tørkepapir|Tørkerull|Kjøkkenrull|Skjærefjøl|Sleiv|Slikkepott|Bakepapir|Brødrister|Vannkoker|Dørslag|Visp|Oppvaskbørste|Oppvaskmaskin|Tallerken|Sukker|Vaffeljern|Salt|Mel|Melk|Egg|Matpapir|Eple|Teskje|Kjøkkenvekt|Pastasleiv',
   middag:'Pizza|Taco|Grandis|Grandiosa|Kebab|Lasagne|Lasagna|Spaghetti bolognese|Spagetti bolognese|Sushi|Laks|Pasta|Tikka masala|Pølse i brød|Pannekaker|Fiskepinner|Kjøttkaker|Nachos|Burger|Wok|Ramen|Pad thai|Risotto|Kylling og ris|Fårikål|Pytt i panne|Fiskegrateng|Tomatsuppe|Carbonara|Kyllingfilet|Frossenpizza|Nudler|Kjøttboller|Butter chicken|Pinnekjøtt',
   superhelt:'Spider man|Spiderman|Peter Parker|Batman|Superman|Supermann|Bruce Wayne|Iron Man|Tony Stark|Hulk|Captain America|Thor|Wonder Woman|Flash|Deadpool|Wolverine|Fantomet|Black Panther|Aquaman|Hawkeye|Doctor Strange|Daredevil|Captain Marvel|Supergirl|Robin|Black Widow|Miles Morales|Lynvingen|Edderkoppen|Kaptein Supertruse',
   sang:'Balkong',norsksang:'Balkong'
  };
  if(id==='kjokken')assert(!actual.judge(b,'Ultrasonic toothbrush')?.a);
  if(['norsksang','sang'].includes(id))assert.equal(actual.judge(b,'Balkong').a.name,'Balkong');
  if(probes[id]){
   for(const v of probes[id].split('|'))assert(actual.judge(b,v)?.a,id+' mangler '+v);
   console.log('bank',id,b.a.length+(b.catalogue?.size||0));
  }
  if(n<30||k==='D'||['emoji','norsksang'].includes(id))continue;
  if(test.has(id))covered++;
  for(const v of test.get(id)||[]){total++;const j=actual.judge(b,v);if(j?.a)ok++;else if(!j?.amb){missing++;if(process.argv.includes('-v'))console.log(id,v)}}
  keys+=b.map.size+(b.catalogue?.size||0);
  count+=b.a.length+(b.catalogue?.size||0);
  for(const x of b.a)names.add(M.norm(x.name));
  if(b.catalogue)for(const [key,row] of b.catalogue){
   assert.equal(actual.judge(b,row[1])?.a?.q,'Q'+row[0],id+' '+key);
   names.add(key)
  }
 }
 console.log({covered,total,ok,missing,count,keys,names:names.size})
})()
