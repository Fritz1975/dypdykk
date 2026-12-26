// Redaksjonelle opplysninger om hvert spørsmål: vurdering, type svar, familie og hvem som flettes sammen.
// Vurderingene i tools/kvalitet/*.txt er redaktørens anslag (1–10), ikke brukerdata. Dekning måles av tools/test.mjs.
import fs from 'node:fs';
const ROOT = new URL('..', import.meta.url).pathname, w = s => s.split(' ');
export const DIM = ['forstaa', 'raskt', 'kjenner', 'relaterbart', 'morsomt', 'kreativt', 'tydelig', 'rettferdig', 'norsk'];
const VEKT = [1, 2, 2, 1.5, 1.5, 1.5, 1, 1, 1];
export const VURD = {};
for (const f of ['gamle', 'nye']) try { for (const l of fs.readFileSync(ROOT + `tools/kvalitet/${f}.txt`, 'utf8').split('\n')) if (/^\d{9} /.test(l)) { const [k, ...ids] = l.trim().split(/\s+/); for (const id of ids) VURD[id] = [...k].map(c => +c || 10) } } catch {}
// Samlet nivå. Kommer folk ikke raskt på et svar, eller kjenner få svar, kan spørsmålet aldri bli A eller S
export function niva(id, dekning = 9) {
  const d = VURD[id]; if (!d) return { tier: 'C', score: 0 };
  let s = d.reduce((a, x, i) => a + x * VEKT[i], 0) + dekning * 1.5; s /= VEKT.reduce((a, b) => a + b) + 1.5;
  const lav = Math.min(d[1], d[2]); let t = s >= 8.9 ? 'S' : s >= 8.1 ? 'A' : s >= 7 ? 'B' : s >= 5 ? 'C' : 'D';
  if (lav < 6 && t < 'C' && t !== 'S' || lav < 6 && t === 'S') t = 'C'; else if (lav < 7 && (t === 'S' || t === 'A')) t = 'B'; return { tier: t, score: +s.toFixed(1) };
}
// Håndskrevne sett som legges øverst i en eksisterende bank
export const FLETT = { frukt: ['frukter'], gronnsak: ['gronnsaker'], krydder: ['kryddere'], dessert: ['desserter'], bakverk: ['bakverker'], app: ['apper'], konsoll: ['konsoller'], brettspill: ['brettspilla'], norskfilm: ['norskfilmer'], filmdisney: ['disneyfilm'], bilmerke: ['bilmerker'], hunderase: ['hunder'], blomst: ['blomster'], tre: ['trar'], bynorden: ['norskby'], turist: ['severdighet'], starwars: ['starwarsfigur'], mobler: ['mobel'], selskapnorge: ['norskselskap'], klubbnorge: ['idrettsnorge'], motorsykkel: ['motorsykkelmerke'], serieanimert: ['tegnefilm'] };
// Tatt ut av spillet: dekket av bedre spørsmål
export const UT = new Set();
const T = {
  person: 'skuespiller skuespillerno skuespillersv skuespilleruk skuespillerus regissor komiker programleder bond artist komponist sanger popartist rapper gitarist trommeslager pianist dj jazz musiker vinter sjakk fotballspiller bokser alpinist fotballno fotballkvinne fotballtrener fotballbrasil fotballengland fotballspansk fotballtysk fotballfransk fotballitalia nba tennis formel1 wrestler handball ishockey svommer friidrett syklist skihopper skiskytter langrenn skoyter golfspiller turner idrettno nobelfysikk nobel forsker filosof matematiker nobelbred oppfinner grunder forfatter barnebok forfatterverden forfatterus forfatteruk forfattersv dikter krimforfatter billedkunstner arkitekt kunstner fotograf amerikaner politiker politikerno kjendisno nordmann svenske danske tysker franskmann italiener brite spanjol russer kjent50 kjent60 kjent70 kjent80 kjent90 kjent00 kjent oppdager antikken helgen ww2 konge kongelig general middelalder person1800 revolusjonaer diplomat kokk president fodtoslo fodtbergen fodtlondon fodtnewyork fodtla fodtparis',
  gruppe: 'band rockeband metalband bandverden bandus banduk bandsvensk kpop eurovision fotballklubb klubbengland klubbspania klubbitalia klubbtyskland klubbnorge premier parti',
  figur: 'tvfigur filmfigur marvel dc starwars figur tegneseriefigur tolkien spillfigur pokemon mytologi gresk gud bibel',
  sted: 'bro skyskraper slott kirke kirkenorge museumno museum fornoyelse stadion turist statue verdensarv bergen kystnorge', ord: 'sprak sprakafrika etternavn guttenavn jentenavn', aktivitet: 'idrett dans leke',
  begrep: 'yrke farge fag sjanger religion hoytid enhet sykdom', ting: 'instrument redskap elektronikk medisin mobil', merke: 'butikk merkevare restaurant selskap selskapnorge motedesigner valuta avis blad nettsted app program', natur: 'plante sopp blomst tre mineral vaer stoff stjerne stjernebilde mane grunnstoff', verk: 'maleri opera album sang sang80 sang90 sang00 sang10 sang20 skuespill diktverk', mat: '',
};
const TYPE = {}; for (const t in T) for (const id of w(T[t])) TYPE[id] = t;
const KAT = { geo: 'sted', film: 'verk', musikk: 'person', sport: 'person', bok: 'verk', spill: 'verk', hist: 'begrep', vit: 'begrep', kultur: 'sted', dyr: 'dyr', mat: 'mat', tek: 'merke', hverdag: 'ting', sprak: 'person' };
export const typeAv = (id, cat) => /^navn(?!dyr)/.test(id) ? 'person' : TYPE[id] || KAT[cat];
// Klarere spørsmål der den gamle ordlyden var tung eller hadde parenteser
export const META = {
  kortspill: { q: 'Nevn et spill man kan spille uten strøm' }, bynorden: { q: 'Nevn et sted i Norge' }, primat: { q: 'Nevn en ape, en gnager eller en hare' }, vannfugl: { q: 'Nevn en vannfugl eller en rovfugl' },
  hesterase: { q: 'Nevn en rase av hest, ku eller katt' }, dc: { q: 'Nevn en figur fra Batman, Superman eller andre DC-serier' }, formel1: { q: 'Nevn en racerfører eller rallyfører' }, sang00: { q: 'Nevn en låt fra 2000-tallets første tiår' }, film00: { q: 'Nevn en film fra 2000-tallets første tiår' }, spill00: { q: 'Nevn et dataspill fra 2000-tallets første tiår' },
  mateuropa: { q: 'Nevn en matrett fra Europa' }, matamerika: { q: 'Nevn en matrett fra Amerika' }, hodeplagg: { q: 'Nevn noe du kan ha på kroppen' }, husholdning: { q: 'Nevn noe du bruker på kjøkkenet' }, diplomat: { q: 'Nevn en kjent kvinne fra historien' }, byeuropa: { q: 'Nevn en by i Europa' }, italia: { q: 'Nevn en by i Italia' }, dinosaur: { q: 'Nevn en dinosaur' }, tolkien: { q: 'Nevn noe eller noen fra Ringenes herre' }, starwars: { q: 'Nevn noe eller noen fra Star Wars' }, golfspiller: { uten: ['cheyenne woods'] },
};
for (const id in VURD) (META[id] ||= {});
export const setType = (id, cat) => { (META[id] ||= {}).type ||= typeAv(id, cat) };
