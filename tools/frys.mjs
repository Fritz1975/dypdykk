// Kjør før publisering: tar vare på bankene slik de er publisert nå (HEAD) for dagens runde og oppgitte dager, så ingen runde endres mens den pågår.
// node tools/frys.mjs [dag …]   (uten argument: i dag, norsk tid)
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const ROOT = new URL('..', import.meta.url).pathname, oslo = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Oslo' }).format(new Date()), dager = process.argv.length > 2 ? process.argv.slice(2) : [oslo];
const src = fs.readFileSync(ROOT + 'js/plan.js', 'utf8'), PLAN = new Function(src + ';return PLAN')(), BRUKT = JSON.parse(fs.readFileSync(ROOT + 'tools/brukt.json')), F = {};
fs.rmSync(ROOT + 'banks/frys', { recursive: true, force: true }); fs.mkdirSync(ROOT + 'banks/frys');
for (const d of dager) { F[d] = BRUKT[d] || PLAN.ids[Math.round((Date.parse(d) - Date.parse(PLAN.start)) / 864e5)]; for (const id of F[d]) fs.writeFileSync(ROOT + `banks/frys/${id}.json`, execFileSync('git', ['show', `HEAD:banks/${id}.json`], { cwd: ROOT, maxBuffer: 1e9 })) }
fs.writeFileSync(ROOT + 'js/plan.js', src.replace(/const FRYS=.*;/, `const FRYS=${JSON.stringify(F)};`)); console.log(F);
