// node tools/navnetillegg.cjs katalog
// SSB-tabellenes JSON-stat-metadata og Names_2010Census.csv fra Census Bureau.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{norm}=require('../norm.js');
const dir=path.resolve(process.argv[2]);
process.chdir(path.resolve(__dirname,'..'));
const read=f=>JSON.parse(fs.readFileSync(f));
const lists={jentenavn:[],guttenavn:[],etternavn:[]};
for(const n of [10501,10467,12891]){
 const j=read(path.join(dir,n+'.json'));
 for(const [key,name] of Object.entries(j.dimension[j.id[0]].category.label)){
  const id=n===12891?'etternavn':({'1':'jentenavn','2':'guttenavn'})[key[0]];
  if(id&&/^[\p{L}]+([ -][\p{L}]+)*$/u.test(name))lists[id].push(['ssb:'+n+':'+key,name,1]);
 }
}
for(const line of fs.readFileSync(path.join(dir,'Names_2010Census.csv'),'utf8').split(/\r?\n/)){
 const [name,rank,count]=line.split(',');
 if(!/^[A-Z]{4,}$/.test(name)||!Number.isInteger(+rank)||!(+count>=150))continue;
 lists.etternavn.push(['us:'+name,name[0]+name.slice(1).toLowerCase(),+rank<=250?1:2]);
}
let html=fs.readFileSync('index.html','utf8');
const files=JSON.parse(html.match(/const extraFiles=(.*);/)[1]);
for(const [id,rows] of Object.entries(lists)){
 const b=read('banks/'+id+'.json'),file='banks/extra/'+id+'.json';
 const data=fs.existsSync(file)?read(file):{base:[],more:[],aliases:[]};
 const keys=new Set(Object.keys(b.amb));
 for(const [,name,variants] of b.a){keys.add(norm(name));for(const k of variants.split(';'))keys.add(k)}
 for(const [,name] of [...data.base,...data.more,...data.aliases])keys.add(norm(name));
 const start=data.more.length;
 for(const row of rows){
  const k=norm(row[1]);if(keys.has(k)||k.length<2)continue;
  keys.add(k);data.more.push(row)
 }
 const bytes=JSON.stringify(data);fs.writeFileSync(file,bytes);
 files[id]=crypto.createHash('sha256').update(bytes).digest('hex').slice(0,10);
 console.log(id,data.more.length-start);
}
fs.writeFileSync('index.html',html.replace(/const extraFiles=.*;/,'const extraFiles='+JSON.stringify(files)+';'));
