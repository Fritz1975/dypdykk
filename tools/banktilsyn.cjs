// Check the actual browser extensions, not just the original bank files.
const fs=require('node:fs'),assert=require('node:assert/strict'),M=require('./bank.cjs');
const html=fs.readFileSync(M.ROOT+'/index.html','utf8');
for(const [,src] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(src);
const part=html.slice(html.indexOf('const perfumeSets='),html.indexOf('const oldAsk='));
const actual=new Function('loadBank','judge','norm','EKTE','today','BANK','fetch',part+';return {loadBank,judge}')(async id=>M.load(id),M.judge,M.norm,new Set(fs.readFileSync(M.ROOT+'/banks/ord.txt','utf8').split('\n')),()=>1,{},async path=>({ok:true,json:()=>JSON.parse(fs.readFileSync(M.ROOT+'/'+path.split('?')[0]))}));
const test=new Map(),add=(id,list)=>test.set(id,[...new Set([...(test.get(id)||[]),...list.map(s=>s.trim()).filter(Boolean)])]);
for(const f of fs.readdirSync(M.ROOT+'/tools/test').filter(f=>f.endsWith('.txt')))for(const line of fs.readFileSync(M.ROOT+'/tools/test/'+f,'utf8').split('\n')){
 const hit=line.match(/^([a-z0-9]+):\s*(.+)/);if(hit)add(hit[1],hit[2].split(','));
}
for(const l of fs.readFileSync(__dirname+'/kvalitet/norske-proever.txt','utf8').trim().split('\n')){
 const i=l.indexOf(':');if(i>0)add(l.slice(0,i),l.slice(i+1).split('|'));
}
(async()=>{
const report={};
const negatives=new Set(['pattedyr:vandrefalk','bad:flisekutter','kortspilla:ruter knekt','norskmatmerke:mør','treningssenter:gymmers','bilting:pommes frites under setet','rimsol:bestefarhatt']);
const plan=new Function(fs.readFileSync(M.ROOT+'/js/plan.js','utf8')+';return PLAN')();
const daily=new Set(plan.ids.slice(5).flat());
const paused=new Set(['filmdansk','nettsted','skihopper','skoyter','serieanimert','brusmerke']);
const held=new Set(fs.readFileSync(__dirname+'/kvalitet/holdt.txt','utf8').split(/\s+/));
for(const id of daily)assert(!held.has(id)&&!paused.has(id),id);
for(const {id,k,n,q,retired} of M.idx()){
 const b=await actual.loadBank(id),missing=[],ambiguous=[],rejected=[],guesses=test.get(id)||[];
 for(const v of guesses){
  const j=actual.judge(b,v);
  if(negatives.has(id+':'+v)){assert(!j?.a,id+' '+v);rejected.push(v);continue}
  if(!j?.a)(j?.amb?ambiguous:missing).push(v);
 }
 const size=b.a.length+(b.catalogue?.size||0);
 const status=retired||n<30||k==='D'||paused.has(id)?'arkiv':daily.has(id)?'dagens':'kategori';
 if(status!=='arkiv')assert(guesses.length,id);
 report[id]={q,status,size,tests:guesses.length,rejected,missing,ambiguous};
 if(!retired&&n>=30&&k!=='D'&&(missing.length||ambiguous.length||!guesses.length))console.log(id,missing.join('|'),ambiguous.length?'?'+ambiguous.join('|'):'')
}
fs.writeFileSync(process.argv[2]||__dirname+'/kvalitet/rapport.json',JSON.stringify(report,null,1)+'\n')
})()
