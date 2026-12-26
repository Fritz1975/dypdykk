// Kvalitetsprøver for svarbankene. Kjør: node tools/test.mjs [struktur|svar|stavefeil|negativ|fart] [-v]   (uten argument: alt)
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { load, judge, idx, norm, tett, skrivefeilIndeks, ROOT } = createRequire(import.meta.url)('./bank.cjs');
const del = process.argv[2]?.[0] !== '-' ? process.argv[2] : null, V = process.argv.includes('-v'), I = idx(), kan = I.filter(b => 'SAB'.includes(b.k)).map(b => b.id), B = new Map(), bank = id => B.get(id) || B.set(id, load(id)).get(id);
const pst = (a, b) => (100 * a / b).toFixed(1) + ' %', kjor = (n, f) => (!del || del === n) && f(); let kritisk = 0;
// Uavhengige svar, skrevet uten å se på bankene
const TEST = new Map(); for (const f of fs.existsSync(ROOT + '/tools/test') ? fs.readdirSync(ROOT + '/tools/test').filter(f => f.endsWith('.txt')) : []) for (const l of fs.readFileSync(ROOT + '/tools/test/' + f, 'utf8').split('\n')) { const m = l.match(/^([a-z0-9]+):\s*(.+)/); if (m) TEST.set(m[1], m[2].split(',').map(x => x.trim()).filter(Boolean)) }

kjor('struktur', () => { const f = [], q = new Map(); let alias = 0, svar = 0;
  for (const m of I) { if (m.id === 'eurovision') continue;   // tom siden før; beholdes i oversikten så gamle dagsrunder ikke endres, men vises aldri
    const j = JSON.parse(fs.readFileSync(`${ROOT}/banks/${m.id}.json`)), e = t => f.push(m.id + ': ' + t), ids = new Set(), navn = new Set(), eier = new Map();
    if (j.n !== j.a.length || m.n !== j.n || m.made !== j.made) e('antall eller versjon stemmer ikke'); if (!j.q || !j.def || !j.hint) e('mangler tekst'); if (/[()]/.test(j.q)) e('parentes i spørsmålet');
    if (q.has(j.q)) e('samme spørsmål som ' + q.get(j.q)); q.set(j.q, m.id); if (!(j.v > 0 && j.m > j.v && j.n > j.m)) e(`poenggrenser ${j.v}/${j.m} av ${j.n}`);
    if ('SAB'.includes(m.k) && j.g.length < 5) e('bare ' + j.g.length + ' gullkandidater'); if (j.g.some(i => i < j.v || i >= j.n)) e('gull utenfor');
    for (const [id, name, keys] of j.a) { svar++; const n = norm(name); if (!n) e('tomt navn'); if (ids.has(id)) e('dobbel id ' + id); ids.add(id); if (navn.has(n)) e('dobbelt navn ' + name); navn.add(n); if (!keys) e('uten nøkler: ' + name);
      for (const k of keys.split(';')) { alias++; if (k !== norm(k)) e(`nøkkel «${k}» er ikke normalisert`); if (eier.has(k)) e(`«${k}» står på både ${eier.get(k)} og ${name}`); eier.set(k, name) } }
    for (const k in j.amb) for (const n of j.amb[k]) if (!navn.has(norm(n))) e('uklart navn peker på ukjent svar: ' + n); }
  console.log(`STRUKTUR  ${I.length} banker, ${svar} svar, ${alias} skrivemåter, ${f.length} feil`); f.slice(0, V ? 200 : 12).forEach(x => console.log('  ' + x)); kritisk += f.length });

const treff = (id, v) => { const r = judge(bank(id), v); return !r ? 'nei' : r.a ? r.kind === 'exact' ? 'ja' : 'rettet' : 'spor' };
kjor('svar', () => { const T = {}, svak = []; let tot = 0; for (const [id, l] of TEST) { if (!I.some(b => b.id === id)) continue; const bom = []; for (const v of l) { const t = treff(id, v); T[t] = (T[t] || 0) + 1; tot++; if (t === 'nei') bom.push(v) } svak.push([1 - bom.length / l.length, id, bom]) }
  if (!tot) return console.log('SVAR  ingen testsvar'); svak.sort((a, b) => a[0] - b[0]);
  console.log(`SVAR  ${svak.length} spørsmål, ${tot} uavhengige norske svar: godtatt ${pst(tot - (T.nei || 0) - (T.spor || 0), tot)} (${T.rettet || 0} av dem med vist retting), spør «mente du» ${pst(T.spor || 0, tot)}, ikke funnet ${pst(T.nei || 0, tot)}. Under 80 %: ${svak.filter(x => x[0] < .8).length}`);
  svak.slice(0, V ? 400 : 20).forEach(x => x[2].length && console.log(`  ${x[1]} ${Math.round(100 * x[0])} %: ${x[2].join(', ')}`)); fs.writeFileSync(ROOT + '/tools/kvalitet/dekning.json', JSON.stringify(Object.fromEntries(svak.map(x => [x[1], +x[0].toFixed(3)])))) });

// Skrivefeil laget etter faste mønstre, med fast tilfeldighet så tallene kan sammenlignes mellom kjøringer
let S = 42; const rnd = n => (S = Math.imul(S ^ S >>> 15, 2246822519) + 1640531527 >>> 0) % n, nabo = { a: 's', s: 'a', e: 'r', r: 'e', t: 'r', i: 'o', o: 'i', n: 'm', m: 'n', l: 'k', k: 'l', d: 's', g: 'h', h: 'g', b: 'v', v: 'b', u: 'i', p: 'o', f: 'g', j: 'k', y: 't', c: 'v' };
const FEIL = { mangler: (s, i) => s.slice(0, i) + s.slice(i + 1), bytte: (s, i) => s.slice(0, i) + (s[i + 1] || '') + s[i] + s.slice(i + 2), nabo: (s, i) => s.slice(0, i) + (nabo[s[i]] || 'e') + s.slice(i + 1), dobbel: (s, i) => s.slice(0, i) + s[i] + s.slice(i), mellomrom: (s, i) => s.includes(' ') ? s.replace(' ', '') : s.slice(0, i) + ' ' + s.slice(i), 'første bokstav': s => (nabo[s[0]] || 'e') + s.slice(1), 'to feil': (s, i) => s.length < 8 ? null : FEIL.dobbel(FEIL.mangler(s, i), 1 + (i + 3) % (s.length - 3)) };
kjor('stavefeil', () => { const R = {}, galt = []; for (const id of kan) { const b = bank(id), topp = b.a.slice(0, 40).filter(a => norm(a.name).length >= 5); for (let n = 0; n < 24 && topp.length; n++) { const a = topp[rnd(topp.length)], s = norm(a.name); if (/\d/.test(s)) continue; const typer = Object.keys(FEIL), t = typer[n % typer.length], v = FEIL[t](s, 1 + rnd(s.length - 2)); if (!v || v === s) continue;
      const r = judge(b, v), x = R[t] ||= { n: 0, rett: 0, spor: 0, galt: 0, nei: 0 }; x.n++; if (b.map.has(norm(v)) && b.map.get(norm(v)) !== a) { x.n--; continue } if (!r) x.nei++; else if (r.a) { if (r.a === a) x.rett++; else { x.galt++; galt.push(`${id}: ${v} → ${r.a.name} (${a.name})`) } } else r.amb.includes(a.name) ? x.spor++ : x.nei++ } }
  const sum = k => Object.values(R).reduce((s, x) => s + x[k], 0); console.log(`STAVEFEIL  ${sum('n')} lagde feil: riktig svar ${pst(sum('rett'), sum('n'))}, «mente du» med riktig valg ${pst(sum('spor'), sum('n'))}, feil svar ${pst(sum('galt'), sum('n'))}, ikke gjenkjent ${pst(sum('nei'), sum('n'))}`);
  for (const t in R) console.log(`  ${t.padEnd(15)} ${pst(R[t].rett, R[t].n)} rett, ${pst(R[t].galt, R[t].n)} galt (${R[t].n})`); galt.slice(0, V ? 100 : 10).forEach(x => console.log('  galt: ' + x)) });

// Ekte ord som ikke passer spørsmålet: eksakte treff kan være riktige, men en retting er nesten alltid gal
kjor('negativ', () => { const ord = [...new Set([...TEST.values()].flat())]; let n = 0, rett = 0; const eks = []; for (const id of kan) { const b = bank(id); for (let k = 0; k < 60; k++) { const v = ord[rnd(ord.length)]; n++; const r = judge(b, v); if (r?.a && r.kind === 'fuzzy') { rett++; eks.push(`${id}: ${v} → ${r.a.name}`) } } }
  const tull = ['asdf', 'qwerty', 'jeg vet ikke', 'hei', 'xxxxx', 'ingenting', 'vet ikke', 'hjelp', 'aaaaaa', 'pass']; let t = 0; for (const id of kan) for (const v of tull) if (judge(bank(id), v)?.a) { t++; V && console.log('  tull', id, v, judge(bank(id), v).a.name) }
  console.log(`NEGATIV  ${n} ord fra andre spørsmål: ${pst(rett, n)} ble rettet til et svar. Tulleord godtatt: ${t} av ${kan.length * tull.length}`); eks.slice(0, V ? 200 : 12).forEach(x => console.log('  ' + x)) });

kjor('fart', () => { const A = [], O = []; for (const id of kan) { const j = load(id); let t = performance.now(); skrivefeilIndeks(j); O.push(performance.now() - t); for (const a of j.a.slice(0, 12)) { const s = norm(a.name); if (s.length < 5) continue; const v = FEIL.bytte(s, 2); t = performance.now(); judge(j, v); A.push(performance.now() - t) } } for (const l of [A, O]) l.sort((a, b) => a - b); const p = (l, q) => l[Math.floor(l.length * q)].toFixed(2);
  console.log(`FART  skrivefeil: median ${p(A, .5)} ms, 95 % under ${p(A, .95)} ms, verst ${p(A, .9999)} ms (${A.length} målinger). Klargjøring av banken: median ${p(O, .5)} ms, verst ${p(O, .9999)} ms`) });
process.exitCode = kritisk ? 1 : 0;
