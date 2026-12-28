// Spiller gjennom hele planen dag for dag og prøver alle reglene uavhengig av hvordan planen ble laget. Kjør: node tools/plansjekk.mjs
import fs from 'node:fs';
import { UTENFOR, add, OVERLAPP, fam, iSesong, lettfor, KRAV, FORNAVN } from './planregler.mjs';
const ROOT = new URL('..', import.meta.url).pathname, PLAN = new Function(fs.readFileSync(ROOT + 'js/plan.js', 'utf8') + ';return PLAN')(), idx = JSON.parse(fs.readFileSync(ROOT + 'banks/index.json')), by = new Map(idx.map(b => [b.id, b]));
const dager = [...Object.entries(JSON.parse(fs.readFileSync(ROOT + 'tools/brukt.json'))), ...PLAN.ids.map((x, n) => [add(PLAN.start, n), x])], fra = process.argv[2] || '2026-12-29';
const brukt = [...new Set(PLAN.ids.flat())], lik = OVERLAPP(brukt, id => JSON.parse(fs.readFileSync(ROOT + `banks/${id}.json`)));
const nr = d => Date.parse(d) / 864e5, feil = [], sist = new Map(), famS = new Map(); let minS = 999, minL = 999, minF = 999, sistNavn = -999, minN = 999; const hyll = {};
for (const [d, ids] of dager) { const n = nr(d), ny = d >= fra, F = m => ny && feil.push(d + ': ' + m); hyll[d.slice(0, 7)] = (hyll[d.slice(0, 7)] || 0) + 1;
  if (ids.length !== 5 || new Set(ids).size !== 5) F('ikke fem ulike');
  if (ny) for (const id of ids) { const b = by.get(id); if (!b || !fs.existsSync(ROOT + `banks/${id}.json`)) { F('mangler bank ' + id); continue } if (b.retired||UTENFOR.has(id)||b.n<100) F(id+' mangler dekning'); if (!'SAB'.includes(b.k)) F(id + ' har nivå ' + b.k); if (!iSesong(id, d)) F(id + ' utenfor sesong');
    if (sist.has(id)) { const a = n - sist.get(id); minS = Math.min(minS, a); if (a < KRAV.samme) F(`${id} etter ${a} dager`) }
    for (const x of lik.get(id) || []) if (sist.has(x)) { const a = n - sist.get(x); minL = Math.min(minL, a); if (a < KRAV.lik) F(`${id} ligner ${x}, ${a} dager siden`) }
    const f = fam(id, by); if (famS.has(f) && f !== id) { const a = n - famS.get(f); minF = Math.min(minF, a); if (a < KRAV.familie) F(`familie ${f} etter ${a}`) }
    if (FORNAVN.test(id)) { minN = Math.min(minN, n - sistNavn); if (n - sistNavn < KRAV.fornavn) F('navnespørsmål for tett') } }
  if (ny) { const B = ids.map(id => by.get(id)); if (new Set(B.map(b => b.cat)).size < 5) F('ikke fem temaer'); if (ids.filter(lettfor).length < 4) F('under fire lette'); if (!B.some(b => KRAV.hverdag.has(b.cat))) F('ingen hverdag'); if (!B.some(b => KRAV.moro.has(b.cat))) F('ingen underholdning'); if (B.filter(b => b.type === 'person').length > KRAV.personer) F('for mange personer') }
  ids.forEach(id => { sist.set(id, n); famS.set(fam(id, by), n); if (FORNAVN.test(id)) sistNavn = n }) }
dager.forEach(([d], i) => i && nr(d) - nr(dager[i - 1][0]) !== 1 && feil.push('hull i kalenderen ' + d));
console.log(`${dager.length} dager prøvd, ${brukt.length} ulike spørsmål. Korteste avstand: samme spørsmål ${minS}, svært like ${minL === 999 ? 'ingen' : minL}, samme familie ${minF}, navnespørsmål ${minN} dager. Feil: ${feil.length}`);
feil.slice(0, 20).forEach(f => console.log(' ', f)); process.exitCode = feil.length ? 1 : 0;
