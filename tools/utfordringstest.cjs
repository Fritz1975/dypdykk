// Lenken #utfordring-… kommer utenfra: bare gyldige dybder slipper inn, og et ødelagt navn stopper ikke siden
const src=require('fs').readFileSync(__dirname+'/../js/app.js','utf8'),assert=require('assert');
const readDare=eval('('+src.match(/function readDare[\s\S]*?\n  return\{.*?\}\}/)[0]+')');
assert.deepEqual(readDare('utfordring-20261229-2300-Ola%20N-B'),{day:'2026-12-29',pts:2300,name:'Ola N-B'});
assert.deepEqual(readDare('utfordring-20261229-0'),{day:'2026-12-29',pts:0,name:''});
assert.equal(readDare('utfordring-20261229-100-%E0%A4%A').name,'');
for(const h of ['utfordring-20261229-5100','utfordring-20261229-2350','utfordring-tull'])assert.equal(readDare(h),null);
console.log('Utfordringslenker OK');
