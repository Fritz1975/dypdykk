const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync(__dirname+'/../js/online.js','utf8');
const block=src.slice(src.indexOf('async function boardBox('),src.indexOf('// Kategoritopplister'));
const NET={ok:false},S={},btn={},el={isConnected:true,querySelectorAll:()=>[],querySelector:()=>btn};
let resolve,requests=0;
S.netReady=new Promise(r=>resolve=r);
const rows=[{rank:1,name:'test',pts:1200}];
const rpc=async f=>{requests++;if(f==='day_count')throw Error('offline');return rows};
const board=new Function('NET','S','rpc','dnice','fmt','boardShort','boardMore','isAcct',block+';return boardBox')(NET,S,rpc,String,String,items=>items[0].name,()=>{},()=>true);
(async()=>{
 const loading=board(el,'2027-01-01',5);
 assert.match(el.innerHTML,/Henter topplisten/);
 assert.equal(requests,0);NET.ok=true;resolve();
 assert.equal(await loading,rows);assert.match(el.innerHTML,/test/);
 NET.ok=false;await board(el,'2027-01-01',5);assert.match(el.innerHTML,/Prøv igjen/);
 assert.equal(requests,2);
 console.log('Forsinket tilkobling, separat teller og ny tilkobling OK')
})()
