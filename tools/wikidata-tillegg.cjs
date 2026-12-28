// node tools/wikidata-tillegg.cjs katalog
// Filnavn Q<klasse>.json. Rader med Q-ID, engelsk navn, antall språklenker.
// Importer bare P106 (yrker) eller P31 (typer) som svarer til spørsmålet.
const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const {norm}=require('../norm.js');
const dir=path.resolve(process.argv[2]);
process.chdir(path.join(__dirname,'..'));
const read=f=>JSON.parse(fs.readFileSync(f));
let html=fs.readFileSync('index.html','utf8');
const files=JSON.parse(html.match(/const extraFiles=(.*);/)[1]);
const occupations={
 fotballspiller:['Q937857'],skuespiller:['Q33999','Q10800557'],forfatterverden:['Q36180'],
 politiker:['Q82955'],kunstner:['Q1028181'],sanger:['Q177220'],komponist:['Q36834'],regissor:['Q2526255']
};
const types={
 film:['Q11424'],tvserie:['Q5398426'],roman:['Q8261'],bok:['Q8261'],bandverden:['Q215380'],
 dataspill:['Q7889'],elvverden:['Q4022'],fjellverden:['Q8502'],innsjoverden:['Q23397'],oyverden:['Q23442'],byverden:['Q515']
};
// Oppdiktede figurer kan også ha yrker i Wikidata.
const characters=new Set();
for(const id of 'figur filmfigur tvfigur tegneseriefigur harrypotter starwars superhelt disneyfigur simpsons dc marvel spillfigur barnetvfigur'.split(' ')){
 for(const [q] of read('banks/'+id+'.json').a)characters.add(q);
}
for(const [id,classes] of Object.entries({...occupations,...types})){
 const rows=classes.flatMap(c=>{const f=path.join(dir,c+'.json');return fs.existsSync(f)?read(f):[]});
 if(!rows.length)continue;
 const b=read('banks/'+id+'.json'),file='banks/extra/'+id+'.json';
 const data=fs.existsSync(file)?read(file):{base:[],more:[],aliases:[]};
 const before=data.more.length;
 if(id in occupations)data.more=data.more.filter(([q])=>!characters.has('Q'+q));
 const keys=new Set(Object.keys(b.amb)),ids=new Set();
 for(const [q,name,k=''] of b.a){ids.add(q);keys.add(norm(name));for(const n of k.split(';'))keys.add(n)}
 for(const [q,name] of data.base){ids.add(q);keys.add(norm(name))}
 for(const [,name] of data.aliases)keys.add(norm(name));
 for(const [q,name] of data.more){ids.add('Q'+q);keys.add(norm(name))}
 const start=data.more.length;
 for(const [q,name,s] of rows.sort((a,b)=>b[2]-a[2])){
  if(!/^Q[1-9]\d*$/.test(q)||ids.has(q)||!Number.isInteger(s)||s<2||typeof name!=='string')continue;
  const n=norm(name);
  if(n.length<4||name.length>76||!/[a-z]{2}/.test(n)||/[<>\x00-\x1f]|https?:|^Q\d+$|^unknown$|^untitled$/i.test(name)||keys.has(n))continue;
  if(/^(list of |category:|template:|wikimedia |unidentified |unnamed )/i.test(name)||id==='kunstner'&&q==='Q2575084')continue;
  if(id in occupations && (characters.has(q)||!n.includes(' ')||/\d/.test(name)))continue;
  if(['film','tvserie','bok','roman','dataspill'].includes(id)&&!n.includes(' ')&&n.length<7)continue;
  ids.add(q);keys.add(n);data.more.push([Number(q.slice(1)),name,s>=55?0:s>=20?1:2]);
 }
 if(data.more.length===start&&before===start)continue;
 const bytes=JSON.stringify(data);
 fs.writeFileSync(file,bytes);files[id]=crypto.createHash('sha256').update(bytes).digest('hex').slice(0,10);
 console.log(id,data.more.length-start);
}
fs.writeFileSync('index.html',html.replace(/const extraFiles=.*;/,'const extraFiles='+JSON.stringify(files)+';'));
