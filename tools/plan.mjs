// Lager js/plan.js: den faste planen for dagens dykk. Kjør: node tools/plan.mjs [første dag som kan endres, ellers i morgen]
// Dager før skillet beholdes alltid, så en runde noen har spilt aldri endres. Reglene står i KRAV og prøves på nytt av tools/plansjekk.mjs.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { niva, VURD } from './kvalitet.mjs';
import { UTENFOR, add, OVERLAPP, fam, SESONG, iSesong, lettfor, KRAV, FORNAVN } from './planregler.mjs';
const { norm } = createRequire(import.meta.url)('../norm.js');
const ROOT = new URL('..', import.meta.url).pathname, START = '2026-12-27', DAGER = 371;
const idx = JSON.parse(fs.readFileSync(ROOT + 'banks/index.json')), by = new Map(idx.map(b => [b.id, b]));
const oslo = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Oslo' }).format(new Date()), fra = process.argv[2] || add(oslo, 1);
const BRUKT = JSON.parse(fs.readFileSync(ROOT + 'tools/brukt.json'));
const HOLDES = new Set(fs.existsSync(ROOT + 'tools/kvalitet/holdt.txt') ? fs.readFileSync(ROOT + 'tools/kvalitet/holdt.txt', 'utf8').split(/\s+/) : []);   // B-spørsmål tatt ut etter test
const pool = idx.filter(b => !["bok","nettsted"].includes(b.id) && 'SAB'.includes(b.k) && !b.retired && !UTENFOR.has(b.id) && b.n >= 100 && !HOLDES.has(b.id) && VURD[b.id]).map(b => b.id), T = id => by.get(id).type, K = id => by.get(id).cat;
const lik = OVERLAPP([...new Set([...pool,'nettsted','bok',...Object.values(BRUKT).flat().filter(id=>by.has(id))])], id => JSON.parse(fs.readFileSync(ROOT + `banks/${id}.json`)));
const gammel = new Function(fs.readFileSync(ROOT + 'js/plan.js', 'utf8') + ';return PLAN')().ids;
const behold = Math.max(0, Math.min(gammel.length, Math.round((Date.parse(fra) - Date.parse(START)) / 864e5)));
const dagnr = d => Math.round((Date.parse(d) - Date.parse(START)) / 864e5), hash = s => { let h = 7; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 2654435761) >>> 0; h ^= h >>> 15; return Math.imul(h, 2246822519) >>> 0 };
function lagPlan(fro, PAUSE) {
  // Behold resten av kalenderen ved bytte av spørsmål. Historiske runder bruker originalbanken.
  const plan = gammel.slice(0, behold).map((ids,n) => add(START,n) > oslo ? ids.map(id=>id==='bok'?'boknorsk':id==='nettsted'?'landsdomene':id) : ids), sist = new Map(), famS = new Map(), bruk = new Map(), katS = new Map(); let fornavn = -99;
  const merk = (id, n) => { sist.set(id, n); famS.set(fam(id, by), n); katS.set(K(id), n); bruk.set(id, (bruk.get(id) || 0) + 1); if (FORNAVN.test(id)) fornavn = n };
  for (const [d, ids] of Object.entries(BRUKT)) ids.forEach(id => by.has(id) && merk(id, dagnr(d))); plan.forEach((ids, n) => ids.forEach(id => by.has(id) && merk(id, n)));
  const antK = {}; pool.forEach(id => antK[K(id)] = (antK[K(id)] || 0) + 1);
  for (let n = plan.length; n < DAGER; n++) { const d = add(START, n), dag = [];
    const ok = id => { if (dag.includes(id) || !iSesong(id, d) || dag.some(x => K(x) === K(id) || fam(x, by) === fam(id, by) || lik.get(id)?.has(x))) return false;
      if (n - (sist.get(id) ?? -999) < PAUSE || n - (famS.get(fam(id, by)) ?? -999) < KRAV.familie) return false;
      for (const x of lik.get(id) || []) if (n - (sist.get(x) ?? -999) < KRAV.lik) return false;
      if (FORNAVN.test(id) && n - fornavn < KRAV.fornavn) return false;
      if (T(id) === 'person' && dag.filter(x => T(x) === 'person').length >= KRAV.personer) return false;
      if (dag.filter(x => T(x) === T(id)).length >= 2) return false;
      return lettfor(id) || !dag.some(x => !lettfor(x)) };
    // Spørsmål som har ventet lengst i forhold til hvor ofte kategorien rekker rundt, går først. Sesongspørsmål går foran i sin egen tid
    const vekt = id => (fam(id) !== id ? .25 : 0) + (by.get(id).n >= 500 ? .65 : 0) + (SESONG[id] && !SESONG[id].bred ? 9 : 0) + Math.min(4, (n - (sist.get(id) ?? -PAUSE - 60 - hash(id + fro) % 60)) / PAUSE) + antK[K(id)] / 60 + ({ S: .5, A: .25 }[by.get(id).k] || 0) + (hash(id + d + fro) % 100) / 130;
    const velg = f => { const x = pool.filter(id => f(id) && ok(id)).map(id => [vekt(id), id]).sort((a, b) => b[0] - a[0])[0]; if (x) dag.push(x[1]); return !!x };
    pool.filter(id => SESONG[id] && !SESONG[id].bred && iSesong(id, d) && ok(id)).slice(0, 1).forEach(id => dag.push(id));   // høytiden får sin egen dag
    if (dag.some(id => KRAV.hverdag.has(K(id)))); else if (n < 21) velg(id => 'SA'.includes(by.get(id).k) && lettfor(id) && KRAV.hverdag.has(K(id))); else velg(id => KRAV.hverdag.has(K(id)));
    if (!dag.some(id => KRAV.moro.has(K(id)))) if (!velg(id => KRAV.moro.has(K(id)))) return { plan, stopp: d }; while (dag.length < 5 && velg(() => true)); if (dag.length < 5) return { plan, stopp: d };
    dag.forEach(id => merk(id, n)); dag.sort((a, b) => lettfor(b) - lettfor(a) || hash(a + d) - hash(b + d)); plan.push(dag) }   // lettest først
  return { plan, bruk };
}
let best; for (let p = Math.min(60, Math.floor(pool.length / 5)); p >= KRAV.samme && !best; p--) for (let f = 0; f < (p === KRAV.samme ? 100 : 6) && !best; f++) { const r = lagPlan('f' + f, p); if (!r.stopp) best = { ...r, p } }
if (!best) throw new Error('Fant ingen plan som følger reglene: ' + JSON.stringify([0, 1, 2].map(f => lagPlan('f' + f, KRAV.samme).stopp)));
let frys = {}; try { frys = new Function(fs.readFileSync(ROOT + 'js/plan.js', 'utf8') + ';return typeof FRYS==="undefined"?{}:FRYS')() } catch {}
fs.writeFileSync(ROOT + 'js/plan.js', `// Laget av tools/plan.mjs. Rediger ikke for hånd: dager som er spilt må aldri endres.\nconst PLAN={start:'${START}',ids:[\n${best.plan.map((x, n) => JSON.stringify(x) + (n < best.plan.length - 1 ? ',' : '') + ' // ' + add(START, n)).join('\n')}\n]};\n// Rundene før planen, slik de ble spilt\nconst SPILT=${JSON.stringify(BRUKT)};\n// Bankene til dagen som pågikk da nye banker ble lagt ut, spilles uendret ut dagen\nconst FRYS=${JSON.stringify(frys)};\n`);
console.log(`${pool.length} spørsmål egnet for dagens dykk, ${best.bruk.size} i bruk, ${best.plan.length} dager til og med ${add(START, best.plan.length - 1)}. Pause brukt: ${best.p} dager. ${behold} dager beholdt uendret.`);
