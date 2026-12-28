const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(__dirname+'/../index.html','utf8'),app=fs.readFileSync(__dirname+'/../js/app.js','utf8');
const changes=html.slice(html.indexOf('let revisionBusy='),html.indexOf('window.revisedScores='));
const row={review_id:1,day:'2026-12-28',bank:'dyr',canonical:'<Test>',level:'gull',award:1000,pts:1400,pending:true};
const p={hist:[{kind:'daily',key:row.day,pts:400,ans:[{id:'dyr'}]}],done:{}};
const notices=[],acks=[],stored={};let list=[row];
const c={me:{id:'a'},NET:{ok:true},document:{body:{dataset:{view:'spill'}}},S:{},P:()=>p,saveP(){},$:()=>null,render(){},
 ld:(k,d)=>stored[k]||d,sv:(k,v)=>stored[k]=v,esc:s=>s.replace(/</g,'&lt;'),dnice:s=>s,meta:()=>null,fmt:String,requestAnimationFrame:f=>f(),
 rpc:async(name,a)=>name==='my_score_changes'?list:acks.push(a.ids.join(',')),dialog:s=>{notices.push(s);return {el:{isConnected:true,dataset:{},querySelector:()=>({focus(){}})}}},console};
vm.createContext(c);vm.runInContext(changes,c);
(async()=>{
 await c.revisedScores();assert.equal(notices.length,0);assert.equal(acks.length,0);assert.equal(p.done[row.day].pts,1400);
 c.document.body.dataset.view='hjem';await c.revisedScores();assert.equal(notices.length,1);assert.match(notices[0],/&lt;Test>.*1000 m/);assert.equal(acks[0],'1');
 await c.revisedScores();assert.equal(notices.length,1);
 list=[{...row,pending:false,award:500,pts:900}];await c.revisedScores();assert.equal(p.hist[0].ans[0].pts,500);assert.equal(notices.length,1);
 list=[2,3].map(review_id=>({...row,review_id}));await c.revisedScores();assert.equal(notices.length,2);assert.equal(acks.at(-1),'2,3');
 const tiers=vm.runInNewContext(app.slice(app.indexOf('const TIER='),app.indexOf('function goldOf'))+';TIER');
 assert.deepEqual(Object.values(tiers).map(x=>x.p),[100,200,400,1000,0]);
 console.log('Poeng, historikk, utsatt visning, flere varsler og engangsvisning OK');
})().catch(e=>{console.error(e);process.exitCode=1});
