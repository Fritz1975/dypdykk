// Prøver utvalget av duellspørsmål. Kjør: node tools/dueltest.cjs
const fs = require('fs'), assert = require('assert'), R = __dirname + '/../', src = fs.readFileSync(R + 'js/duell.js', 'utf8');
const IDX = require(R + 'banks/index.json'), del = src.slice(src.indexOf('const DUELL='), src.indexOf('const dsum=')), lager = { dsett: [] };
const dag = ['film', 'dyr', 'sang', 'yrke', 'rett'], CATS = Object.fromEntries(IDX.map(b => [b.cat, 1]));
const { DUELL, duelPick, duelCats, duelPool, duelLik } = new Function('IDX', 'CATS', 'ld', 'dailyIds', 'today', del + ';return{DUELL,duelPick,duelCats,duelPool,duelLik}')(IDX, CATS, (k, d) => lager[k] || d, () => dag, () => '');
const by = new Map(IDX.map(b => [b.id, b]));
for (const id of DUELL) assert(by.get(id)?.n >= 500, id + ' mangler eller har under 500 svar');
for (const mode of ['blandet', ...duelCats()]) {
  lager.dsett = []; const spilt = [];
  for (let i = 0; i < 300; i++) {
    const p = duelPick(mode); assert(p.every(id => !by.get(id).retired), mode); assert(p.length === 3 && new Set(p).size === 3, mode);
    if (mode === 'blandet') { assert.equal(new Set(p.map(id => by.get(id).cat)).size, 3); assert(p.every(id => DUELL.has(id))); assert(!p.some(id => dag.includes(id)), 'røper dagens dykk') }
    else assert(p.every(id => by.get(id).cat === mode));
    lager.dsett = [...lager.dsett.filter(x => !p.includes(x)), ...p].slice(-90); spilt.push(...p);
  }
  let til = spilt.findIndex((x, i) => spilt.indexOf(x) < i); console.log(mode.padEnd(8), 'spørsmål:', new Set(spilt).size, '– dueller før noe gjentas:', Math.floor(til / 3));
}
const n = [...DUELL].map(id => by.get(id).n).sort((a, b) => a - b); console.log('spørsmål', n.length, 'minst', n[0], 'median', n[n.length >> 1], 'over 1000:', n.filter(x => x >= 1000).length);
