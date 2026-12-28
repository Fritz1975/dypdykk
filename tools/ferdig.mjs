// Siste steg for alle svarbanker. Kjør: node tools/ferdig.mjs [bank …] (uten argument: alle)
// Råbankene ligger i tools/raa (fra banker.mjs) og de håndskrevne i tools/sett/*.txt. Resultatet er banks/*.json som spillet laster.
// 1 fletter håndskrevne svar inn  2 fjerner søppel og dubletter  3 vokter fornavn  4 sorterer etter norsk kjennskap  5 regner ut poenggrenser og gullkandidater
import fs from 'node:fs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url), { norm } = req('../norm.js'), ROOT = new URL('..', import.meta.url).pathname, RAA = ROOT + 'tools/raa/';
import { TILLEGG, sperret } from './tillegg.mjs';
import { EGNE } from './egne.mjs';
import { META, FLETT, UT, setType, VURD, niva } from './kvalitet.mjs';

/* ---------- håndskrevne sett ---------- */
export function lesSett() {
  const o = {};
  for (const f of fs.readdirSync(ROOT + 'tools/sett').filter(f => f.endsWith('.txt') && f !== 'ekstra.txt').sort()) { let b;
    for (const l of fs.readFileSync(ROOT + 'tools/sett/' + f, 'utf8').split('\n')) {
      if (l.startsWith('## ')) { const [id, cat, type, fam, q, hint, def] = l.slice(3).split('|').map(x => x.trim()); if (o[id]) throw new Error('dobbelt sett: ' + id); b = o[id] = { id, cat, type, fam, q, hint, def, fil: f, rader: [] }; continue }
      if (!l.trim() || !b) continue; const [name, al = ''] = l.split('|'); b.rader.push([name.trim(), al.split(';').map(x => x.trim()).filter(Boolean)]) } }
  return o;
}
const EKSTRA = {}; for (const l of fs.readFileSync(ROOT + 'tools/sett/ekstra.txt', 'utf8').split('\n')) { const m = l.match(/^([a-z0-9]+): (.+)/); if (m) (EKSTRA[m[1]] ||= []).push(...m[2].split(', ').map(x => { const [n, a = ''] = x.split('|'); return [n.trim(), a.split(';').filter(Boolean)] })) }
const STAT = { dubletter: 0, sokk: 0, fornavn: 0 };
const VIS = new Map(); try { for (const l of fs.readFileSync(ROOT + 'tools/kvalitet/visninger.tsv', 'utf8').split('\n')) { const [t, v] = l.split('\t'); VIS.set(t, +v) } } catch { console.warn('mangler visninger.tsv') }
// visninger av artikkelen på norsk Wikipedia, koblet på Q-kode, i et utvalg på 30 timer spredt over 2026
const sok = x => VIS.get(x[0]) || 0;
const poeng = x => 1.6 * Math.log2(1 + sok(x)) + Math.log2(1 + (+x[4] || 0));
const hele = rader => { const sett = new Map(), ut = []; for (const [name, al] of rader) { const ks = [...new Set([name, ...al].map(x => norm(norm(x))).filter(Boolean))], fri = ks.filter(k => !sett.has(k)); if (sett.has(norm(name))) { STAT.dubletter++; fri.forEach(k => { sett.set(k, sett.get(norm(name))); sett.get(norm(name)).push(k) }); continue } fri.forEach(k => sett.set(k, fri)); ut.push([name, fri]) } return ut };

const FORNAVN = new Set();   // vanlige fornavn alene skal aldri gi treff på en tilfeldig person
for (const f of ['guttenavn', 'jentenavn']) try { JSON.parse(fs.readFileSync(RAA + f + '.json')).a.forEach(x => x[2].split(';').forEach(k => FORNAVN.add(k))) } catch {}

export function lag(id, sett) {
  const forst = sett[id] || EGNE[id]; if (!forst?.type) { const c = forst?.cat || (fs.existsSync(RAA + id + '.json') && JSON.parse(fs.readFileSync(RAA + id + '.json')).cat); if (c) setType(id, c) }
  const m = META[id] || {}, egen = sett[id] || (EGNE[id] && { ...EGNE[id], rader: EGNE[id].t.trim().split('\n').map(l => { const [n, a = ''] = l.split('|'); return [n, a.split(';').filter(Boolean)] }) });
  const kilder = [`topp-${id}`, ...(FLETT[id] || [])].map(x => sett[x]).filter(Boolean), haand = hele([...(egen?.rader || []), ...kilder.flatMap(k => k.rader), ...(EKSTRA[id] || [])]);
  const raa = fs.existsSync(RAA + id + '.json') && !EGNE[id] ? JSON.parse(fs.readFileSync(RAA + id + '.json')) : null;
  if (!raa && !haand.length) return null;
  const type = m.type || egen?.type || 'ting', amb = { ...(raa?.amb || {}) };
  /* 2 rydd råbanken: søppelnavn, sperrede svar og like navn */
  let a = []; const navn = new Map();
  for (const x of raa?.a || []) { const n = norm(x[1]);
    if (!n || x[1].length > 60 || /^Q\d+$/.test(x[1]) || (/^\d+$/.test(n) && type !== 'verk') || sperret(x) || (m.uten || []).includes(n)) { STAT.sokk++; continue }
    const y = navn.get(n); if (y) { STAT.dubletter++; y[2] = [...new Set([...y[2].split(';'), ...x[2].split(';')])].join(';'); if ((+x[4] || 0) > (+y[4] || 0)) y[4] = x[4]; continue }
    const z = [...x]; navn.set(n, z); a.push(z) }
  for (const x of a) x[2] = [...new Set(x[2].split(';').map(norm).filter(Boolean))].join(';') || norm(x[1]);
  /* 3 fornavn alene */
  if (type === 'person') for (const x of a) { const n = norm(x[1]); if (!n.includes(' ')) continue; const ks = x[2].split(';'), ok = ks.filter(k => k.includes(' ') || !FORNAVN.has(k)); if (ok.length < ks.length) { STAT.fornavn += ks.length - ok.length; x[2] = ok.join(';') || n } }
  // Svar fra tillegg.mjs er skrevet inn fordi nordmenn svarer dem: de havner aldri lavere enn blant de 45 første
  a = a.map(x => [poeng(x), x]).sort((x, y) => y[0] - x[0]);
  if (TILLEGG[id]) { const t = new Set(TILLEGG[id].split('\n').filter(l => l[0] !== '+').map(l => norm(l.split('|')[0]))), gulv = a[Math.min(45, a.length - 1)][0]; a.forEach(p => { if (p[0] < gulv && t.has(norm(p[1][1]))) p[0] = gulv + .001 }); a.sort((x, y) => y[0] - x[0]) }
  /* 1 flett inn håndskrevne svar. Rekkefølgen deres er redaksjonell og går foran */
  const eier = new Map(); a.forEach(p => p[1][2].split(';').forEach(k => eier.has(k) || eier.set(k, p)));
  const brukt = new Set(), topp = haand.map(([name, ks]) => { const n = norm(name), p = eier.get(n); ks.forEach(k => delete amb[k]);
    if (p && !brukt.has(p)) { brukt.add(p); const x = p[1]; return [x[0], name, [...new Set([...ks, ...x[2].split(';')])], x[3], x[4], 1] }
    return [`${id}:${n.replace(/ /g, '-')}`, name, ks, '', 0, 1] });
  // Et håndskrevet navn eier nøklene sine alene
  const lukket = new Set(topp.flatMap(x => haand.find(h => h[0] === x[1])[1]));
  const rest = a.filter(p => !brukt.has(p)).map(p => { const ks = p[1][2].split(';').filter(k => !lukket.has(k)); return [p[1][0], p[1][1], ks, p[1][3], p[1][4], 0] }).filter(x => x[2].length && !lukket.has(norm(x[1])));
  const sett2 = new Set(lukket); topp.forEach(x => { x[2] = x[2].filter(k => haand.length && (lukket.has(k) ? haand.find(h => h[0] === x[1])[1].includes(k) : !sett2.has(k) && sett2.add(k))) });
  for (const x of rest) x[2] = x[2].filter(k => !sett2.has(k)); const rest2 = rest.filter(x => x[2].length);
  let ut; if (!topp.length) ut = rest2; else { const k = Math.ceil(topp.length * (rest2.length > topp.length ? .7 : 1)); ut = topp.slice(0, k); const h = topp.slice(k); for (let i = 0; i < rest2.length || h.length; i++) { if (h.length) ut.push(h.shift()); if (rest2[i]) ut.push(rest2[i]) } }
  const alle = new Set(ut.flatMap(x => x[2])); for (const k in amb) if (alle.has(k) && lukket.has(k)) delete amb[k];
  const nn = new Set(ut.map(x => x[1])); for (const k in amb) { const l = amb[k].filter(x => nn.has(x)); if (l.length) amb[k] = l; else delete amb[k] }
  /* 5 poenggrenser etter antall svar folk faktisk kan tenkes å skrive, ikke etter prosent av en lang liste */
  const id2 = new Set(); for (const x of ut) { while (id2.has(x[0])) x[0] += '-b'; id2.add(x[0]) }
  const n = ut.length, v = Math.max(3, Math.round(Math.min(60, n * .2))), mm = Math.max(v + 3, Math.round(Math.min(400, n * .55)));
  // Gullkandidater: tydelige navn folk kan kjenne, aldri blant de aller vanligste og aldri helt ukjente
  const til = Math.min(n, Math.round(haand.length > n * .6 ? n * .9 : Math.min(500, n * .6)));
  const kand = ut.map((x, i) => [x, i]).slice(v, til).filter(([x]) => /[a-zæøå]{3}/i.test(x[1]) && x[1].length <= 30 && x[1].split(' ').length <= 4 && !/[«»:]|\d{3}|^utøya$|breivik|kvinnelig omskjæring|voldtekt|selvmord/i.test(x[1]));
  // Finnes en håndskrevet liste, kommer gullsvaret derfra, og ikke fra den mest ukjente tredelen av den
  let hr = 0; const hpl = new Map(ut.map(x => [x, x[5] ? hr++ : -1])), hk = haand.length >= 40 ? kand.filter(([x]) => x[5] && hpl.get(x) < haand.length * .66) : [];
  let egnet = hk.length >= 10 ? hk : kand.filter(([x]) => x[5] || sok(x) >= 4);
  // Smale temaer mangler norske artikler: bruk antall språk i stedet
  if (egnet.length < 10) egnet = kand.filter(([x]) => x[5] || +x[4] >= 3);
  const steg = Math.max(1, egnet.length / 80), g = egnet.filter((_, i) => Math.floor(i / steg) !== Math.floor((i - 1) / steg)).map(x => x[1]);
  const q = (m.q || egen?.q || raa.q).replace(/\.$/, ''), b = { id, cat: m.cat || egen?.cat || raa.cat, type, lvl: egen?.lvl || raa?.lvl || 1, q, hint: m.hint || egen?.hint || raa.hint, def: egen?.def || raa.def, kilde: raa ? haand.length ? 'Wikidata (CC0) og redaksjonell liste' : 'Wikidata (CC0)' : 'Redaksjonell liste', n, v, m: mm, g, amb, a: ut.map(x => [x[0], x[1], x[2].join(';'), x[3], x[4]]) };
  return Object.assign(b, { haand: haand.length });
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const sett = lesSett(), bare = process.argv.slice(2), brukt = new Set(Object.values(FLETT).flat());
  const ids = bare.length ? bare : [...new Set([...fs.readdirSync(RAA).map(f => f.slice(0, -5)), ...Object.keys(EGNE), ...Object.keys(sett)])].filter(id => !UT.has(id) && !brukt.has(id) && !id.startsWith('topp-'));
  let k = 0; for (const id of ids) { const b = lag(id, sett); if (!b) { console.log('tom', id); continue } const { haand, ...o } = b, f = ROOT + `banks/${id}.json`;
    let gml; try { gml = JSON.parse(fs.readFileSync(f)) } catch {} const { made, vern, ...kjerne } = gml || {};
    const lik = gml && JSON.stringify(kjerne) === JSON.stringify(o); if (lik) continue;
    fs.writeFileSync(f, JSON.stringify({ ...o, made: new Date().toISOString().slice(0, 16).replace(/\D/g, '') })); k++ }
  // Ekte ord fra de håndskrevne listene, vanlige fornavn og det folk skriver når de gir opp
  const ord = new Set('hjelp pass hei hallo ingenting vet ikke ingen noe null hva hvem ja nei test asdf qwerty help lol haha usikker aner aldri kanskje'.split(' '));
  for (const s of Object.values(sett)) if (!['person', 'merke', 'verk', 'figur', 'gruppe'].includes(s.type) && !/^(topp-(?!yrke|dyr|rett|klaer|pattedyr|fisk|idrett|kjoretoy|fugl|instrument|sprak|farge|insekt|plante|sykdom|redskap|husholdning|hodeplagg|bygning|dans|mobler)|slang|dialektord|nettord|emoji)/.test(s.id)) for (const [n] of s.rader) { const k = norm(n); if (/^[a-zæøå]{4,12}$/.test(k)) ord.add(k) }
  for (const f of ['guttenavn', 'jentenavn']) JSON.parse(fs.readFileSync(RAA + f + '.json')).a.slice(0, 250).forEach(x => ord.add(norm(x[1])));
  fs.writeFileSync(ROOT + 'banks/ord.txt', [...ord].sort().join('\n'));
  /* oversikten spillet laster. Rekkefølgen styrer gamle dagsrunder: gamle banker beholder plassen, nye legges sist */
  let old = []; try { old = JSON.parse(fs.readFileSync(ROOT + 'banks/index.json')) } catch {}
  const pos = new Map(old.map((o, i) => [o.id, i])), liste = fs.readdirSync(ROOT + 'banks').filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).filter(f => f !== 'index').map(id => { const j = JSON.parse(fs.readFileSync(ROOT + `banks/${id}.json`)), o = old[pos.get(id)];
    return { id, cat: j.cat, type: j.type, lvl: j.lvl, q: j.q, hint: j.hint, def: j.def, n: j.n, k: niva(id).tier, made: j.made, retired: o?.retired, since: o?.since || new Date().toISOString().slice(0, 10) } }).sort((x, y) => (pos.get(x.id) ?? 1e9) - (pos.get(y.id) ?? 1e9));
  fs.writeFileSync(ROOT + 'banks/index.json', JSON.stringify(liste).replace(/},{/g, '},\n{'));
  console.log(ids.length, 'banker,', k, 'skrevet.', JSON.stringify(STAT));
}
