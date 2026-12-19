// Selvtest av svarvurderingen mot ekte banker. Kjør fra Tankespor-mappen: node tools/selvtest.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.join(__dirname, '..');
const { norm, stem } = require(path.join(ROOT, 'norm.js'));
const h = fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8');
// Henter vurderingskoden rett fra spillets egen fil (ikke ekstern kode, derfor eval), så testen alltid prøver det spillerne får
const src = h.slice(h.indexOf('/* ---------- svarbanker'), h.indexOf('/* ---------- havet'));
globalThis.fetch = async u => ({ ok: true, json: async () => JSON.parse(fs.readFileSync(path.join(ROOT, u))) });
eval(src.replace('let IDX=[]', 'var IDX=[]') + ';globalThis.J={loadBank,judge}');
const T = [
  ['pattedyr', 'løve', 'Løve', 'exact'], ['pattedyr', 'Løven', 'Løve', 'exact'], ['pattedyr', 'løver', 'Løve', 'exact'],
  ['pattedyr', 'nebbdir', 'Nebbdyr', 'fuzzy'], ['pattedyr', 'pizza', null],
  ['hovedstad', 'Kopenagen', 'København', 'fuzzy'], ['hovedstad', 'Peking', 'Beijing', 'exact'], ['hovedstad', 'Sydney', null],
  ['byeuropa', 'Bergen', 'Bergen', 'exact'], ['byeuropa', 'Rome', 'Roma', 'exact'], ['land', 'Kongo', 'Kongo', 'exact'], ['fugl', 'spurv', 'amb'],
  ['grunnstoff', 'jern', 'Jern', 'exact'],
];
(async () => {
  let ok = 0;
  for (const [id, input, want, kind] of T) {
    if (!fs.existsSync(path.join(ROOT, 'banks', id + '.json'))) { console.log('hopper over', id); continue }
    const r = J.judge(await J.loadBank(id), input);
    if (want === 'amb') assert(r && r.amb, `${id} «${input}» skulle vært uklart`);
    else if (want === null) assert(!r || !r.a, `${id} «${input}» skulle vært avvist, ble ${r && r.a && r.a.name}`);
    else { assert(r && r.a && r.a.name === want, `${id} «${input}» → ${r && r.a && r.a.name}, ventet ${want}`); if (kind) assert.strictEqual(r.kind, kind, `${id} «${input}» type`) }
    ok++;
  }
  console.log(`selvtest: ${ok} av ${T.length} bestått`);
})().catch(e => { console.error(e.message); process.exit(1) });
