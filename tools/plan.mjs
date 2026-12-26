// Lager js/plan.js: den faste planen for dagens dykk. Kjør: node tools/plan.mjs [første dag som kan endres, ellers i morgen]
// Regler: minst 500 svar per spørsmål, fem ulike kategorier per dag, og samme spørsmål tidligst igjen etter 60 dager.
// Dager før skillet beholdes alltid, så en runde noen har spilt aldri endres. Stopper med feil hvis en regel brytes.
import fs from 'node:fs';
import { FLERE } from './flere.mjs';
const ROOT = new URL('..', import.meta.url).pathname, START = '2026-12-27', MIN = 500, PAUSE = 60, DAGER = 366;
const add = (d, n) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10) };
const i = JSON.parse(fs.readFileSync(ROOT + 'banks/index.json')), by = new Map(i.map(b => [b.id, b]));
const fra = process.argv[2] || add(new Date(Date.now() + 36e5).toISOString().slice(0, 10), 1);
// Eldre banker som er brede nok, i tillegg til alle i flere.mjs. NEI: sett på og funnet for smale eller for rotete til dagens dykk.
const ELDRE = 'pattedyr fugl fisk insekt plante byeuropa rett ost animasjon tvserie band instrument sjanger artist vinter idrett fotballspiller sykdom bilmerke tegneserie brettspill dataspill yrke klaer sprak nintendo norskfilm forfatter'.split(' ');
const NEI = new Set([]);
// Det folk har fått i dagens dykk siden 19. desember, før planen startet
const BRUKT = JSON.parse(fs.readFileSync(ROOT + 'tools/brukt.json'));
const pool = [...ELDRE, ...Object.keys(FLERE)].filter(id => !NEI.has(id) && by.get(id)?.n >= MIN);
let gammel = []; try { gammel = new Function(fs.readFileSync(ROOT + 'js/plan.js', 'utf8') + ';return PLAN')().ids } catch {}
const behold = Math.max(0, Math.min(gammel.length, Math.round((Date.parse(fra) - Date.parse(START)) / 864e5)));
const plan = gammel.slice(0, behold), sist = new Map();
for (const [d, ids] of Object.entries(BRUKT)) for (const id of ids) sist.set(id, d);
plan.forEach((ids, n) => ids.forEach(id => sist.set(id, add(START, n))));
// Første dager er valgt for hånd blant banker som er prøvd med vanlige norske svar
const FORST = [['plante', 'ost', 'skuespiller', 'dataspillps', 'instrument'], ['rett', 'artist', 'byeuropa', 'insekt', 'fotballklubb'], ['tvserie', 'sykdom', 'guttenavn', 'sanger', 'fisk']];
FORST.slice(plan.length).forEach(ids => { ids.forEach(id => sist.set(id, add(START, plan.length))); plan.push(ids) });
const hash = s => { let h = 7; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 2654435761) >>> 0; return h };
const kat = id => by.get(id).cat, igjen = {};
for (let n = plan.length; n < DAGER; n++) {
  const d = add(START, n), fri = pool.filter(id => !sist.has(id) || (Date.parse(d) - Date.parse(sist.get(id))) / 864e5 >= PAUSE);
  const g = {}; for (const id of fri) (g[kat(id)] ||= []).push(id);
  // Kategoriene med flest ventende spørsmål først, så ingen kategori blir stående igjen alene til slutt
  const cats = Object.keys(g).sort((a, b) => g[b].length - g[a].length || hash(a + d) - hash(b + d)).slice(0, 5);
  if (cats.length < 5) break;
  const dag = cats.map(c => g[c].sort((a, b) => (sist.get(a) || '').localeCompare(sist.get(b) || '') || hash(a) - hash(b))[0]);
  dag.sort((a, b) => hash(a + d) - hash(b + d)); dag.forEach(id => sist.set(id, d)); plan.push(dag);
}
const sett = new Map(Object.entries(BRUKT).flatMap(([d, ids]) => ids.map(id => [id, d])));
plan.forEach((ids, n) => { const d = add(START, n);
  if (ids.length !== 5 || new Set(ids.map(kat)).size !== 5) throw new Error(d + ': ikke fem ulike kategorier');
  for (const id of ids) { if (by.get(id).n < MIN) throw new Error(`${d}: ${id} har under ${MIN} svar`);
    if (sett.has(id) && (Date.parse(d) - Date.parse(sett.get(id))) / 864e5 < PAUSE) throw new Error(`${d}: ${id} gjentas for tidlig`); sett.set(id, d) } });
fs.writeFileSync(ROOT + 'js/plan.js', `// Laget av tools/plan.mjs. Rediger ikke for hånd: dager som er spilt må aldri endres.\nconst PLAN={start:'${START}',ids:[\n${plan.map((x, n) => JSON.stringify(x) + (n < plan.length - 1 ? ',' : '') + ' // ' + add(START, n)).join('\n')}\n]};\n`);
console.log(`${pool.length} spørsmål i bruk, ${plan.length} dager planlagt, til og med ${add(START, plan.length - 1)}. ${behold} dager beholdt uendret.`);
