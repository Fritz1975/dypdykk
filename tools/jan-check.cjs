// Check the actual browser extensions, not just the original bank files.
const fs=require('node:fs'),assert=require('node:assert/strict'),M=require('./bank.cjs');
const html=fs.readFileSync(M.ROOT+'/index.html','utf8');
for(const [,src] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(src);
const part=html.slice(html.indexOf('const perfumeSets='),html.indexOf('const oldAsk='));
const actual=new Function('loadBank','judge','norm','EKTE','today','BANK','fetch',part+';return {loadBank,judge}')(async id=>M.load(id),M.judge,M.norm,new Set(fs.readFileSync(M.ROOT+'/banks/ord.txt','utf8').split('\n')),()=>1,{},async path=>({ok:true,json:()=>JSON.parse(fs.readFileSync(M.ROOT+'/'+path.split('?')[0]))}));
;(async()=>{for(let l of fs.readFileSync(__dirname+'/kvalitet/januar.txt','utf8').trim().split('\n')){
let [id,words]=l.split(':'),b=await actual.loadBank(id)
for(const word of words.split("|"))assert(actual.judge(b,word)?.a,id+" mangler "+word);console.log(id,words.split("|").length)
}})()
