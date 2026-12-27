const fs=require('fs'),assert=require('node:assert/strict'),read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const src=read('js/duell.js'),online=read('js/online.js');
const send=new Function('NET','ensureUser','sb',online.slice(online.indexOf('async function sendReport'),online.indexOf('// Redaktørsiden'))+';return sendReport');
const el=()=>({children:[],append(...a){this.children.push(...a)},style:{}});
let panel;const calls=[];
const report=send({ok:true},async()=>{}, {from:()=>({insert:async m=>{calls.push(m);return {error:null}}})});
const f=new Function('norm','document','window','$',src.slice(src.indexOf('const misses='),src.indexOf("  sv('dsett'"))+';return {rememberMiss,offerReports}')(require('../norm.js').norm,{createElement:el},{sendReport:report},()=>({parentElement:{after:p=>panel=p}}));
(async()=>{
 for(let t of ['A@a.no','Unik tittel','unik tittel'])f.rememberMiss({id:'film',q:'Nevn en film'},t);
 f.offerReports();assert.equal(calls.length,0);assert.equal(panel.children.length,1);
 const btn=panel.children[0].children[1];
 await btn.onclick();assert.equal(calls.length,1);assert(btn.disabled);console.log('report mock OK')
})()
