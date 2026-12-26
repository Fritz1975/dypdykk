// Laster en bank slik spillet gjør, for tester og verktøy
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), M = require('../js/motor.js');
try { M.settEkte(fs.readFileSync(ROOT + '/banks/ord.txt', 'utf8').split('\n')) } catch {}
const idx = () => JSON.parse(fs.readFileSync(ROOT + '/banks/index.json'));
let I; const load = id => { const j = JSON.parse(fs.readFileSync(`${ROOT}/banks/${id}.json`)), m = (I ||= new Map(idx().map(b => [b.id, b]))).get(id) || {};
  const a = j.a.map(([q, name, keys, why, s], rank) => ({ q, name, keys: keys.split(';'), why, s, rank })); return { ...j, type: j.type || m.type, a, ...M.byggOppslag(j, a) } };
module.exports = { ...M, load, idx, ROOT };
