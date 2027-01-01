const fs=require('node:fs'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(__dirname+'/../'+file,'utf8');
const html=read('index.html'),app=read('js/app.js');
for(const [,s] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(s);
const root={hidden:true,append(node){this.node=node},querySelector(){return this.node}};
const host={closest(){return {querySelector:()=>root}}};
const {pctBeat,crowdLevel,lightChart}=new Function('document',html.slice(html.indexOf('function pctBeat('),html.indexOf('const sessionMoves='))+';return {pctBeat,crowdLevel,lightChart}')({createElement:()=>({})});
for(const [players,beaten,answer] of [[10,8,89],[1,0,null],[4,0,0],[3,2,100],[4,4,null],[8,null,null],[300,298,99]])assert.equal(pctBeat({players,beaten}),answer);
assert.equal(crowdLevel(1,19),'');
assert.equal(new Set([1,2,5,10,25,50].map(n=>crowdLevel(n,100))).size,6);
lightChart(host,[{pts:100}]);assert.equal(root.node,undefined);
lightChart(host,[{pts:300,me:true},{pts:300},{pts:100},{pts:null}]);
assert.equal(root.node.innerHTML.match(/<circle/g).length,3);
assert(!root.node.innerHTML.includes('NaN'));
const {markDive,sayAnswer}=new Function('esc','fmt','yOf',app.slice(app.indexOf('function markDive('),app.indexOf('function lock('))+';return {markDive,sayAnswer}')(v=>v.replaceAll('<','&lt;'),String,v=>v);
const marks=[],el={insertAdjacentHTML:(_,s)=>marks.push(s),querySelector:()=>null},map={svg:{querySelector:()=>el}};
markDive(map,[{a:{name:'<test>'},pts:100},{pts:0},{a:{name:'test'},pts:400}]);
sayAnswer(map,'<test>');assert.equal(marks.length,3);assert(marks[1].includes('500 m'));assert(marks.every(x=>!x.includes('<test>')));
console.log('Visning OK')
