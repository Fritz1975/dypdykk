// node tools/norsk-tillegg.cjs br.json (organisasjonsnummer -> foretaksnavn)
const fs=require('node:fs'),crypto=require('node:crypto'),{norm}=require('../norm.js');
const read=f=>JSON.parse(fs.readFileSync(f));
const companies=read(process.argv[2]);
process.chdir(require('node:path').join(__dirname,'..'));
let html=fs.readFileSync('index.html','utf8');
const files=JSON.parse(html.match(/const extraFiles=(.*);/)[1]);
for(const id of ['selskap','selskapnorge','flyplass','handball']){
 const b=read('banks/'+id+'.json'),file='banks/extra/'+id+'.json';
 const d=fs.existsSync(file)?read(file):{base:[],aliases:[],more:[]};
 const keys=new Map(),extra=new Map();
 for(const [q,name,k=''] of b.a){
  keys.set(norm(name),q);
  for(const v of k.split(';'))if(v)keys.set(v,q);
 }
 for(const [q,v] of [...d.base,...d.aliases])keys.set(norm(v),q);
 for(const row of d.more){
  const q=typeof row[0]==='number'?'Q'+row[0]:row[0];
  extra.set(q,row);if(!keys.has(norm(row[1])))keys.set(norm(row[1]),q);
 }
 const before=keys.size;
 function add(group,uid,tier='mindre'){
  const names=group.split('|').filter(n=>norm(n)&&!Object.hasOwn(b.amb,norm(n)));
  if(!names.length)return;
  let q=names.map(n=>keys.get(norm(n))).find(Boolean);
  if(!q){
   q=uid||'no:'+id+':'+norm(names[0]);
   d.base.push([q,names[0],tier]);keys.set(norm(names[0]),q);
  }
  for(const v of names)if(!keys.has(norm(v))){
   if(extra.has(q)){
    const [,name,t]=extra.get(q);
    d.base.push([q,name,['vanlig','mindre','sjelden'][t]]);
    extra.delete(q);
   }
   d.aliases.push([q,v]);keys.set(norm(v),q);
  }
 }
 if(id.startsWith('selskap')){
  for(const group of ['Equinor|Equinor ASA|Statoil|StatoilHydro','Elkjøp|Elkjøp Norge','Orkla|Orkla ASA|Orkla Group','Freia','Vygruppen|Vy|NSB','Posten Norge|Posten|Posten Bring','Vipps|Vipps MobilePay','Ruter','Peppes Pizza|Peppes','Baker Nordby','Norsk Hydro|Norsk Hydro ASA','Telenor|Telenor ASA','DNB|DNB Bank','Kongsberg Gruppen|Kongsberggruppen','NorgesGruppen','Møller Mobility Group|Møllergruppen','REMA 1000|Rema','Baker Hansen','Mester Grønn','Jernia','Bohus','Bunnpris','Hurtigruten','Norwegian Air Shuttle|Norwegian','FINN.no','Oda','TINE','Nortura','Aker BP','Storebrand','Gjensidige','SpareBank 1','Kid Interiør','Vinmonopolet','Norsk Tipping'])add(group);
  for(const [org,full] of Object.entries(companies)){
   const short=full.replace(/ ASA?$/,'').trim();
   if(norm(short).length<4||/[<>|]/.test(full))continue;
   const title=short.replace(/[A-ZÆØÅ]{4,}/g,w=>w[0]+w.slice(1).toLowerCase());
   add(title+'|'+full,'br:'+org,'sjelden');
  }
 }else if(id==='flyplass'){
  for(const row of ['Sandefjord|Torp|TRF','Trondheim|Værnes|TRD','Bergen|Flesland|BGO','Stavanger|Sola|SVG','Oslo|Gardermoen|OSL','Kristiansand|Kjevik|KRS','Ålesund|Vigra|AES','Tromsø|Langnes|TOS','Molde|Årø|MOL','Haugesund|Karmøy|HAU','Kristiansund|Kvernberget|KSU','Harstad/Narvik|Evenes|EVE','Bardufoss||BDU','Bodø||BOO','Alta||ALF','Kirkenes|Høybuktmoen|KKN']){
   const [city,n,code]=row.split('|');
   add([city+' lufthavn'+(n?', '+n:''),city+' lufthavn',city+' flyplass',n,code,n&&n+' flyplass',n&&n+' lufthavn'].join('|'));
  }
 }else for(const group of ['Torbjørn Bergerud|Torbjørn Sittrup Bergerud','Tobias Grøndahl|Tobias Skantebøl Grøndahl','Sander Sagosen','Kristian Bjørnsen','Henny Reistad','Stine Bredal Oftedal|Stine Oftedal','Nora Mørk','Katrine Lunde','Camilla Herrem','Emilie Hovden','Kari Brattset Dale|Kari Brattset','Vilde Ingstad','Bjarte Myrhol','Magnus Abelvik Rød','Harald Reinkind','Alexander Blonz','Sebastian Barthold','Gøran Johannessen','Simen Lyse'])add(group);
 d.more=[...extra.values()];
 const bytes=JSON.stringify(d);fs.writeFileSync(file,bytes);
 files[id]=crypto.createHash('sha256').update(bytes).digest('hex').slice(0,10);
 console.log(id,keys.size-before);
}
fs.writeFileSync('index.html',html.replace(/const extraFiles=.*;/,'const extraFiles='+JSON.stringify(files)+';'));
