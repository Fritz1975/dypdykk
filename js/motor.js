// Svarmotoren: avgjør om det spilleren skrev er et gyldig svar. Brukes likt i dagens dykk, kategorier, gruppedykk, duell og i testene.
// Rekkefølge: eksakt → bøyd form → uten mellomrom og med romertall som tall → skrivefeil med vektet avstand.
// Et eksakt gyldig svar rettes aldri til noe annet. Er to svar omtrent like sannsynlige, spør vi i stedet for å gjette.
if (typeof module !== 'undefined') { var { norm, stem } = require('../norm.js') }
const ROM = { ii: '2', iii: '3', iv: '4', v: '5', vi: '6', vii: '7', viii: '8', ix: '9', x: '10' };
const tett = n => n.split(' ').filter((w, i) => !i || !/^(og|and|the)$/.test(w)).map((w, i) => i && ROM[w] || w).join('');
const NAVNLIK = new Set(['person', 'gruppe', 'merke', 'sted', 'figur', 'verk']);
const forms = n => n.length < 5 ? [] : ['ene', 'ane', 'ne', 'er', 'en', 'et', 'ar', 'a', 'e', 's', 'n', 'r', 't'].filter(x => n.endsWith(x) && n.length - x.length >= 3).map(x => n.slice(0, -x.length));

/* ---------- vektet Damerau-Levenshtein: vanlige mobilfeil koster mindre enn tilfeldige bokstaver ---------- */
const NABO = {}; ['1234567890', 'qwertyuiopa', 'asdfghjkloa', 'zxcvbnm'].forEach((rad, r, alle) => [...rad].forEach((c, i) => { for (const [y, x] of [[r, i - 1], [r, i + 1], [r + 1, i], [r + 1, i - 1], [r - 1, i], [r - 1, i + 1]]) { const d = alle[y]?.[x]; if (d) (NABO[c] ||= new Set()).add(d) } }));
const LYD = new Set(['ck', 'cs', 'sz', 'vw', 'iy', 'ij', 'dt', 'bp', 'gk', 'fv', 'kq', 'gj', 'jy'].flatMap(p => [p, p[1] + p[0]])), VOKAL = /[aeiouy]/, TALL = /\d/;
const byttKost = (a, b) => TALL.test(a) || TALL.test(b) ? 9 : LYD.has(a + b) ? .6 : NABO[a]?.has(b) || (VOKAL.test(a) && VOKAL.test(b)) ? .7 : 1;
const ekstraKost = (c, ved) => TALL.test(c) ? 9 : c === ved ? .5 : c === 'h' ? .7 : VOKAL.test(c) ? .9 : 1;
function avstand(a, b, tak) {
  const m = a.length, n = b.length, F = .3; let p2 = null, p = [0];
  for (let j = 1; j <= n; j++) p[j] = p[j - 1] + ekstraKost(b[j - 1], b[j - 2]) + (j === 1 ? F : 0);
  for (let i = 1; i <= m; i++) {
    const c = [p[0] + ekstraKost(a[i - 1], a[i - 2]) + (i === 1 ? F : 0)]; let min = c[0];
    for (let j = 1; j <= n; j++) {
      const x = a[i - 1], y = b[j - 1], forst = i === 1 && j === 1 ? F : 0;
      let v = p[j - 1] + (x === y ? 0 : byttKost(x, y) + forst);
      v = Math.min(v, p[j] + ekstraKost(x, a[i - 2] === x ? x : y === x ? y : a[i]), c[j - 1] + ekstraKost(y, b[j - 2] === y ? y : b[j]));
      if (i > 1 && j > 1 && x !== y && x === b[j - 2] && a[i - 2] === y && !TALL.test(x + y)) v = Math.min(v, p2[j - 2] + .7);
      c[j] = v; if (v < min) min = v;
    }
    if (min > tak + 1) return 99;   // +1: et bytte av nabobokstaver kan hente seg inn igjen på neste rad
    p2 = p; p = c;
  }
  return p[n];
}
// Hvor mye feil som tåles, etter lengden på det som ble skrevet
const tak = l => l < 4 ? 0 : l === 4 ? .8 : l === 5 ? 1 : l === 6 ? 1.4 : l === 7 ? 1.5 : l <= 9 ? 2 : l <= 15 ? 2.6 : 3.6;
const maske = s => { let m = 0; for (const c of s) { const k = c.charCodeAt(0); m |= 1 << (k > 96 ? k - 97 : 26 + k % 5) } return m };
const biter = x => { x -= x >>> 1 & 0x55555555; x = (x & 0x33333333) + (x >>> 2 & 0x33333333); return (x + (x >>> 4) & 0x0f0f0f0f) * 0x01010101 >>> 24 };

/* ---------- oppslag for én bank ---------- */
function byggOppslag(j, a) {
  const map = new Map(), st = new Map(), amb = new Map(Object.entries(j.amb || {})), navn = new Map();
  for (const x of a) { const n = norm(x.name); if (!navn.has(n)) navn.set(n, x); for (const k of x.keys) if (k && !map.has(k)) map.set(k, x) }
  for (const [k, x] of map) { const s = stem(k); if (!st.has(s)) st.set(s, x) }
  // Dyr og planter: «løvetann» kan være både slekten og arten. Da godtas det mest kjente med en gang, uten valg
  for (const [k, names] of amb) if (j.cat === 'dyr' || names.length === 1) { const x = a.find(y => names.includes(y.name)); if (x) { map.set(k, x); amb.delete(k) } }
  for (const k of amb.keys()) { const s = stem(k); if (!st.has(s)) st.set(s, null) }
  return { map, st, amb, navn, tt: null };
}
function skrivefeilIndeks(b) {   // lages først når noen skriver feil, eller når nettleseren har ledig tid
  if (b.tt) return b.tt; const t = new Map(), L = [];
  for (const [k, x] of b.map) { const c = tett(k), y = t.get(c); if (y === undefined) t.set(c, x); else if (y !== x) t.set(c, y && x && y.rank * 8 + 20 < x.rank ? y : x && y && x.rank * 8 + 20 < y.rank ? x : null) }
  for (const [c, x] of t) if (x && c.length > 3) (L[c.length] ||= []).push([c, x, maske(c)]);
  return b.tt = { t, L };
}
// Ekte norske ord (banks/ord.txt). Skriver noen «grevling» på et plantespørsmål, er det ikke en skrivefeil for «krekling»
let EKTE = new Set(); const settEkte = l => { EKTE = new Set(l) };
function judge(b, input) {
  const n = norm(input); if (!n) return null;
  if (b.map.has(n)) return { a: b.map.get(n), kind: 'exact' };
  // Et uklart navn som er hovednavnet til et svar («Bergen»), betyr det svaret. Heter flere det samme, menes det mest kjente
  if (b.amb.has(n)) { const own = b.navn.get(n); return own ? { a: own, kind: 'exact' } : { amb: b.amb.get(n) } }
  const { t, L } = skrivefeilIndeks(b), c = tett(n), lik = b.type && NAVNLIK.has(b.type) ? 'fuzzy' : 'exact', vernet = EKTE.has(n);
  if (t.get(c)) return { a: t.get(c), kind: 'exact' };
  if (!vernet || lik === 'exact') {   // «poteter» er et ekte ord, men også flertall av «potet»
    // Bøyde former: «løven», «løver», «eplene» → grunnformen. Egennavn bøyes ikke; der tar skrivefeilleddet små avvik
    for (const f of forms(n)) if (b.map.has(f)) return { a: b.map.get(f), kind: lik };
    const s = stem(n); if (lik === 'exact' && b.st.has(s)) { const a = b.st.get(s); return a ? { a, kind: lik } : { amb: b.amb.get(n) || ['flere svar'] } }
  }
  if (c.length === 3) {   // for kort til å rettes, men «Ira» kan bety Iran eller Irak
    const h = [...new Set((L[4] || []).filter(e => e[0].startsWith(c)).map(e => e[1]))]; return h.length > 1 && h.length < 4 ? { amb: h.map(x => x.name), mente: true } : null }
  const T = tak(c.length); if (!T) return null;
  const m = maske(c), best = new Map(), vid = T + .5;
  for (let l = Math.max(4, c.length - 4); l <= c.length + 4; l++) for (const [k, x, km] of L[l] || []) {
    if (biter(m ^ km) > 2 * vid + 1) continue;
    const d = avstand(c, k, vid); if (d <= vid && d < (best.get(x) ?? 99)) best.set(x, d);
  }
  if (!best.size) return null;
  const r = [...best].sort((x, y) => x[1] - y[1] || x[0].rank - y[0].rank), [a, d] = r[0], nar = r.filter(x => x[1] - d < .55);
  // Er ett av de nære svarene mye bedre kjent enn resten, er det det som menes
  const kjent = nar.length > 1 ? [...nar].sort((x, y) => x[0].rank - y[0].rank) : null, klar = !kjent || (kjent[0][0].rank < 150 && kjent[1][0].rank > kjent[0][0].rank * 8 + 40 && kjent[0][1] - d <= .25);
  const valgt = kjent && klar ? kjent[0] : r[0];
  if (valgt[1] <= T && klar && !vernet) return { a: valgt[0], kind: 'fuzzy' };
  if (vernet && d > .8) return null;                       // et vanlig ord som bare ligner
  if (d > T + .3 || nar.length > 3) return null;
  return { amb: nar.map(x => x[0].name), mente: true };
}
// Et uklart svar gir et kort valg. Fornavn som passer på mange, gir ingen navneliste: da må spilleren skrive hele navnet
const ambChoices = (b, names, mente) => b.type === 'person' && !mente && names.length > 2 ? [] : names.map(n => b.a.find(x => x.name === n)).filter(Boolean).slice(0, 3);
if (typeof module !== 'undefined') module.exports = { norm, stem, tett, avstand, byggOppslag, skrivefeilIndeks, judge, ambChoices, settEkte };
