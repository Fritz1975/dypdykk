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
// P106 med P31=Q5. Filene inneholder bare offentlige navn, Q-ID og antall lenker.
const occupations={
 handball:['Q12840545'],tennis:['Q10833314'],bokser:['Q11338576'],golfspiller:['Q11303721'],
 nba:['Q3665646'],ishockey:['Q11774891'],arkitekt:['Q42973'],fotograf:['Q33231'],
 matematiker:['Q169470','Q170790'],dikter:['Q49757'],svommer:['Q10843402'],syklist:['Q2309784'],
 friidrett:['Q11513337'],gitarist:['Q855091'],trommeslager:['Q386854'],pianist:['Q486748'],
 filosof:['Q4964182'],komiker:['Q245068','Q18545066'],rapper:['Q2252262'],
 programleder:['Q947873','Q13590141','Q2722764'],wrestler:['Q13474373','Q11607585','Q12369333'],
 fotballspiller:['Q937857'],skuespiller:['Q33999','Q10800557','Q10798782'],forfatterverden:['Q36180','Q6625963'],
 politiker:['Q82955'],kunstner:['Q1028181'],sanger:['Q177220'],komponist:['Q36834'],regissor:['Q2526255']
};
const types={
 album:['Q482994'],bilmodell:['Q3231690'],flyselskap:['Q46970'],nasjonalpark:['Q46169'],fly:['Q15056993','Q15056995'],
 serieanimert:['Q581714'],anime:['Q63952888','Q20650540'],manga:['Q21198342'],tegneseriefigur:['Q1114461'],
 opera:['Q1344','Q2743'],festival:['Q132241'],kortspill:['Q131436'],statue:['Q860861','Q4989906'],tekselskap:['Q18388277','Q1058914','Q880371'],
 selskap:['Q4830453','Q783794'],byusa:['Q1093829'],flyplass:['Q1248784'],stadion:['Q483110','Q641226'],
 figur:['Q95074'],kirke:['Q16970'],merkevare:['Q431289'],bro:['Q12280','Q12518'],
 slott:['Q23413','Q16560','Q751876'],blad:['Q41298'],avis:['Q11032'],fotballklubb:['Q476028'],
 film:['Q11424'],tvserie:['Q5398426'],roman:['Q8261'],bok:['Q8261'],bandverden:['Q215380'],
 dataspill:['Q7889'],elvverden:['Q4022'],fjellverden:['Q8502'],innsjoverden:['Q23397'],oyverden:['Q23442'],byverden:['Q515','Q1093829']
};
// Oppdiktede figurer kan også ha yrker i Wikidata.
const characters=new Set();
const pages=fs.readdirSync(dir).filter(f=>/^Q[0-9]+(-[0-9]+)?[.]json$/.test(f)).sort();
const active=new Set(read('banks/index.json').filter(b=>!b.retired&&b.k!=='D'&&b.n>=30).map(b=>b.id));
for(const id of 'figur filmfigur tvfigur tegneseriefigur harrypotter starwars superhelt disneyfigur simpsons dc marvel spillfigur barnetvfigur'.split(' ')){
 for(const [q] of read('banks/'+id+'.json').a)characters.add(q);
}
for(const [id,classes] of Object.entries({...occupations,...types})){
 const rows=classes.flatMap(c=>pages.filter(f=>f.split(/[.-]/)[0]===c).flatMap(f=>read(path.join(dir,f))));
 if(!rows.length||!active.has(id))continue;
 const b=read('banks/'+id+'.json'),file='banks/extra/'+id+'.json';
 const data=fs.existsSync(file)?read(file):{base:[],more:[],aliases:[]};
 const before=data.more.length;
 data.more=data.more.filter(([,name])=>!/^history of /i.test(name));
 if(id in occupations)data.more=data.more.filter(([q])=>!characters.has('Q'+q));
 const keys=new Set(Object.keys(b.amb)),ids=new Set();
 for(const [q,name,k=''] of b.a){ids.add(q);keys.add(norm(name));for(const n of k.split(';'))keys.add(n)}
 for(const [q,name] of data.base){ids.add(q);keys.add(norm(name))}
 for(const [,name] of data.aliases)keys.add(norm(name));
 for(const [q,name] of data.more){ids.add(typeof q==='number'?'Q'+q:q);keys.add(norm(name))}
 const start=data.more.length;
 for(const [q,name,s] of rows.sort((a,b)=>b[2]-a[2])){
  if(!/^Q[1-9]\d*$/.test(q)||ids.has(q)||!Number.isInteger(s)||s<2||typeof name!=='string')continue;
  const n=norm(name);
  if(n.length<4||name.length>76||!/[a-z]{2}/.test(n)||/[<>\x00-\x1f]|https?:|^Q\d+$|^unknown$|^untitled$/i.test(name)||keys.has(n))continue;
  if(/^(?:history of|disambiguation|unnamed|unknown|category|template|wikimedia|list of|lists of|user|file|draft|portal|module|wikipedia)\b/i.test(name)||/^(?:https?:|www\.)|[\u202a-\u202e\u2066-\u2069]/i.test(name))continue;
  if(id in occupations&&(/^(?:anonymous|master of|unidentified|artist unknown|various artists|name unknown|n\. ?n\.)\b/i.test(name)||/\b(?:and others|et al\.)$/i.test(name)))continue;
  if(['kirke','bro','slott','flyplass','stadion'].includes(id)&&/^(church|chapel|palace|castle|bridge|airport|tower|stadium|arena|cathedral|house|fort)$/i.test(name))continue;
  if(/^(list of |category:|template:|wikimedia |unidentified |unnamed )/i.test(name)||id==='kunstner'&&q==='Q2575084')continue;
  if(id in occupations && /[(){}<>]|^.{0,1} [a-z]$/i.test(name))continue;
  if(id in occupations && (characters.has(q)||(!n.includes(' ')&&(!['rapper','komiker','gitarist','sanger','pianist'].includes(id)||s<12))||/\d/.test(name)))continue;
  if(['film','tvserie','bok','roman','dataspill'].includes(id)&&!n.includes(' ')&&n.length<7)continue;
  ids.add(q);keys.add(n);data.more.push([Number(q.slice(1)),name,s>=55?0:s>=20?1:2]);
 }
 if(data.more.length===start&&before===start)continue;
 const bytes=JSON.stringify(data);
 fs.writeFileSync(file,bytes);files[id]=crypto.createHash('sha256').update(bytes).digest('hex').slice(0,10);
 console.log(id,data.more.length-start);
}
fs.writeFileSync('index.html',html.replace(/const extraFiles=.*;/,'const extraFiles='+JSON.stringify(files)+';'));
