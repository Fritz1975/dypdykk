// Bygger Tankesporets svarbanker fra Wikidata. Kjør: node tools/banker.mjs [bank …]   (uten navn: alle)
// Hver bank er ett spørsmål. Kriteriene står i selve spørringen, så hvert svar er hentet fordi det oppfyller dem.
// Hvert svar lagres med Wikidata-ID (kilde), navnevarianter, kort norsk begrunnelse og hvor kjent det er
// (antall Wikipedia-språk), som brukes til det redaksjonelle sjeldenhetsanslaget til det finnes spillerdata.
// Navnevarianter som peker på flere svar i samme bank lagres som «uklare», så spillet kan be om et mer presist svar.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { EGNE } from './egne.mjs';
import { FLERE } from './flere.mjs';
import { leggTil } from './tillegg.mjs';
const ROOT = new URL('..', import.meta.url).pathname;
const { norm } = createRequire(import.meta.url)(ROOT + 'norm.js');

const UA = 'TankesporBankBuilder/1.0 (Norwegian word game, open data)';
// Mennesker med yrke (og eventuelt statsborgerskap)
const H = (occ, extra = '') => `?i wdt:P31 wd:Q5. VALUES ?o { ${occ.map(o => 'wd:' + o).join(' ')} } ?i wdt:P106 ?o. ${extra}`;
const NO = '?i wdt:P27 wd:Q20.';
// Arter og andre taksoner under en gruppe; må ha norsk navn for at spillere skal kunne svare
const T = (tax, extra = '') => `?i wdt:P171+ wd:${tax}. ${extra}`;
// Ting som er en slags X (forekomst eller underklasse)
const C = (...cls) => cls.map(c => `{ ?i wdt:P31/wdt:P279* wd:${c} } UNION { ?i wdt:P279+ wd:${c} }`).join(' UNION ');
const B = {
  // ---- Dyr og natur
  pattedyr: { cat: 'dyr', lvl: 1, q: 'Nevn et pattedyr', hint: 'Dyrenavn – art eller dyregruppe', nb: 1, taxon: 1, min: 1, cap: 1500, why: 'Pattedyr', add: ['Q144', 'Q146', 'Q830', 'Q726', 'Q2934', 'Q787', 'Q7368', 'Q15978631', 'Q10758650'],
    def: 'Alle pattedyr (klassen Mammalia) med norsk navn: arter og grupper som «hval» eller «bjørn». Utdødde arter teller.', where: T('Q7377') },
  fugl: { cat: 'dyr', lvl: 1, q: 'Nevn en fugl', hint: 'Fuglenavn – art eller fuglegruppe', nb: 1, taxon: 1, min: 1, cap: 1500, why: 'Fugl',
    def: 'Alle fugler (klassen Aves) med norsk navn, både arter og grupper som «måke». Utdødde arter teller.', where: T('Q5113') },
  fisk: { cat: 'dyr', lvl: 1, q: 'Nevn en fisk', hint: 'Fiskenavn – art eller gruppe', nb: 1, taxon: 1, min: 1, cap: 1500, why: 'Fisk',
    def: 'Strålefinnefisker og bruskfisker (haier, skater) med norsk navn. Hvaler og blekkspruter er ikke fisk.', where: `{ ${T('Q127282')} } UNION { ${T('Q25371')} }` },
  insekt: { cat: 'dyr', lvl: 2, q: 'Nevn et insekt', hint: 'Insektnavn – art eller gruppe', nb: 1, taxon: 1, min: 1, cap: 1200, why: 'Insekt',
    def: 'Insekter (klassen Insecta) med norsk navn. Edderkopper og flått er ikke insekter.', where: T('Q1390') },
  plante: { cat: 'dyr', lvl: 2, q: 'Nevn en plante', hint: 'Plantenavn – blomst, tre, gress …', nb: 1, taxon: 1, min: 3, cap: 1500, why: 'Plante',
    def: 'Planter (riket Plantae) med norsk navn: trær, blomster, gress, mose og bregner. Sopp og alger teller ikke.', where: T('Q756') },
  sopp: { cat: 'dyr', lvl: 3, q: 'Nevn en sopp', hint: 'Soppnavn', nb: 1, taxon: 1, min: 1, cap: 800, why: 'Sopp',
    def: 'Sopper (riket Fungi) med norsk navn, også gjærsopp og muggsopp.', where: T('Q764') },
  dinosaur: { cat: 'dyr', lvl: 2, q: 'Nevn en dinosaur som ikke er en fugl', hint: 'Dinosaurnavn', taxon: 1, min: 3, cap: 800, why: 'Dinosaur',
    def: 'Slekter av ikke-flygende dinosaurer (Dinosauria, unntatt fugler). Flygeøgler og svaneøgler er ikke dinosaurer.',
    where: `?i wdt:P171+ wd:Q430; wdt:P105 wd:Q34740. FILTER NOT EXISTS { ?i wdt:P171+ wd:Q5113 }` },
  // ---- Geografi
  land: { cat: 'geo', lvl: 1, q: 'Nevn et land i verden', hint: 'Navnet på et selvstendig land', min: 1, cap: 400, why: 'Selvstendig stat', add: ['Q35', 'Q55'], drop: ['Q756617', 'Q29999'],
    def: 'Dagens suverene stater ifølge Wikidata, inkludert noen med begrenset anerkjennelse. Tidligere stater teller ikke.',
    where: `?i wdt:P31 wd:Q3624078. FILTER NOT EXISTS { ?i wdt:P576 ?e }` },
  hovedstad: { cat: 'geo', lvl: 1, q: 'Nevn en hovedstad', hint: 'Navnet på en hovedstad', min: 1, cap: 400, why: 'Hovedstad',
    def: 'Hovedstaden i et av dagens selvstendige land.', where: `?c wdt:P31 wd:Q3624078; wdt:P36 ?i. FILTER NOT EXISTS { ?c wdt:P576 ?e }` },
  byeuropa: { cat: 'geo', lvl: 2, q: 'Nevn en by i Europa med over 50 000 innbyggere', hint: 'Bynavn', min: 3, cap: 1500, why: 'By i Europa',
    def: 'Byer i europeiske land med minst 50 000 innbyggere ifølge siste registrerte folketall i Wikidata.',
    where: `?i wdt:P31/wdt:P279* wd:Q515; wdt:P17 ?c; wdt:P1082 ?p. ?c wdt:P30 wd:Q46. FILTER(?p >= 50000)` },
  italia: { cat: 'geo', lvl: 2, q: 'Nevn en by i Italia med over 10 000 innbyggere', hint: 'Italiensk by eller kommune', min: 1, cap: 1500, why: 'Italiensk kommune',
    def: 'Italienske kommuner (comuni) med minst 10 000 innbyggere ifølge Wikidata.', where: `?i wdt:P31 wd:Q747074; wdt:P1082 ?p. FILTER(?p >= 10000)` },
  elv: { cat: 'geo', lvl: 2, q: 'Nevn en elv i Europa', hint: 'Elvenavn', min: 6, cap: 1200, why: 'Elv i Europa',
    def: 'Elver som renner gjennom minst ett europeisk land.', where: `?i wdt:P31/wdt:P279* wd:Q4022; wdt:P17 ?c. ?c wdt:P30 wd:Q46.` },
  fjell: { cat: 'geo', lvl: 3, q: 'Nevn et fjell i Norge', hint: 'Fjellnavn', nb: 1, min: 1, cap: 1500, why: 'Fjell i Norge',
    def: 'Fjell og topper i Norge (fastlandet og Svalbard) med norsk navn i Wikidata.', where: `?i wdt:P31 wd:Q8502; wdt:P17 wd:Q20.` },
  kommune: { cat: 'geo', lvl: 2, q: 'Nevn en norsk kommune', hint: 'Kommunenavn', min: 1, cap: 400, why: 'Norsk kommune',
    def: 'Dagens norske kommuner slik de står i Wikidata. Nedlagte og sammenslåtte kommuner teller ikke.',
    where: `?i wdt:P31 wd:Q755707. FILTER NOT EXISTS { ?i wdt:P576 ?e }` },
  middelhav: { cat: 'geo', lvl: 3, q: 'Nevn en øy i Middelhavet', hint: 'Øynavn', min: 3, cap: 800, why: 'Øy i Middelhavet',
    def: 'Øyer i Middelhavet eller i delhav av det, som Egeerhavet og Adriaterhavet.',
    where: `?i wdt:P31/wdt:P279* wd:Q23442; wdt:P206 ?w. ?w wdt:P361* wd:Q4918.` },
  innsjo: { cat: 'geo', lvl: 3, q: 'Nevn en innsjø i Norge', hint: 'Navnet på en innsjø', nb: 1, min: 1, cap: 1500, why: 'Innsjø i Norge',
    def: 'Innsjøer og vann i Norge med norsk navn i Wikidata.', where: `?i wdt:P31/wdt:P279* wd:Q23397; wdt:P17 wd:Q20.` },
  // ---- Mat og drikke
  rett: { cat: 'mat', lvl: 1, q: 'Nevn en matrett eller matvare', hint: 'Navnet på maten', nb: 1, min: 2, cap: 1500, why: 'Mat',
    def: 'Retter og matvarer fra hele verden med norsk navn, alt Wikidata regner som en slags «rett» (også brød, honning og iskrem).', where: C('Q746549') },
  italiensk: { cat: 'mat', lvl: 2, q: 'Nevn en rett fra det italienske kjøkkenet', hint: 'Navnet på en rett', min: 3, cap: 800, why: 'Italiensk rett',
    def: 'Retter med Italia som opprinnelsesland i Wikidata.', where: `{ ${C('Q746549', 'Q178')} } ?i wdt:P495 wd:Q38.` },
  frukt: { cat: 'mat', lvl: 1, q: 'Nevn en frukt eller et bær', hint: 'Fruktnavn', nb: 1, min: 3, cap: 600, why: 'Frukt', alias: { Q12372598: ['plomme'], Q196: ['kirsebær'], Q93235: ['tyttebær'], Q160092: ['multe', 'molte'] },
    def: 'Frukt og bær som spises, med norsk navn i Wikidata.', where: C('Q3314483', 'Q13184') },
  gronnsak: { cat: 'mat', lvl: 1, q: 'Nevn en grønnsak', hint: 'Navnet på en grønnsak', nb: 1, min: 3, cap: 600, why: 'Grønnsak', alias: { Q11575: ['mais'], Q7537: ['blomkål'], Q25237: ['ert', 'erter', 'grønne erter'], Q379813: ['bønne', 'bønner'], Q42339: ['hagebønne'], Q7224565: ['reddik'], Q7533: ['squash'] },
    def: 'Grønnsaker med norsk navn i Wikidata, også rotfrukter og belgvekster.', where: C('Q11004') },
  ost: { cat: 'mat', lvl: 3, q: 'Nevn en ost', hint: 'Navnet på en ostesort', min: 3, cap: 800, why: 'Ost',
    def: 'Ostesorter fra hele verden.', where: C('Q10943') },
  krydder: { cat: 'mat', lvl: 2, q: 'Nevn et krydder', hint: 'Navnet på krydderet', nb: 1, min: 3, cap: 500, why: 'Krydder', alias: { Q15622897: ['nellik', 'kryddernellik'], Q2724976: ['muskat', 'muskatnøtt'], Q122679: ['rosmarin'], Q41611: ['koriander'] },
    def: 'Krydder med norsk navn i Wikidata.', where: C('Q42527') },
  cocktail: { cat: 'mat', lvl: 3, q: 'Nevn en cocktail eller blandingsdrink', hint: 'Navnet på drinken', min: 3, cap: 500, why: 'Cocktail',
    def: 'Navngitte cocktailer og blandingsdrinker.', where: C('Q134768') },
  bakverk: { cat: 'mat', lvl: 2, q: 'Nevn et bakverk', hint: 'Kake, brød, bolle …', nb: 1, min: 2, cap: 800, why: 'Bakverk',
    def: 'Kaker, brød, kjeks, boller og annet bakverk med norsk navn i Wikidata.', where: C('Q13360264', 'Q13266', 'Q7802', 'Q13276', 'Q477248') },
  // ---- Film og TV
  animasjon: { cat: 'film', lvl: 1, q: 'Nevn en animasjonsfilm', hint: 'Filmtittel', min: 12, cap: 1500, why: 'Animasjonsfilm', y: 'P577', yl: 'utgitt',
    def: 'Animerte spillefilmer og kortfilmer fra hele verden.', where: `?i wdt:P31/wdt:P279* wd:Q202866.` },
  spielberg: { cat: 'film', lvl: 3, q: 'Nevn en film regissert av Steven Spielberg', hint: 'Filmtittel', min: 1, cap: 100, why: 'Spielberg-film', y: 'P577', yl: 'utgitt',
    def: 'Filmer der Steven Spielberg står som regissør i Wikidata.', where: `?i wdt:P31/wdt:P279* wd:Q11424; wdt:P57 wd:Q8877.` },
  norskfilm: { cat: 'film', lvl: 2, q: 'Nevn en norsk spillefilm', hint: 'Filmtittel', min: 2, cap: 1500, why: 'Norsk film', y: 'P577', yl: 'utgitt',
    def: 'Filmer med Norge som opprinnelsesland i Wikidata.', where: `?i wdt:P31/wdt:P279* wd:Q11424; wdt:P495 wd:Q20.` },
  bond: { cat: 'film', lvl: 3, q: 'Nevn en skuespiller som har spilt i en James Bond-film', hint: 'Navnet på skuespilleren', person: 1, min: 1, cap: 800, why: 'Skuespiller i James Bond-film',
    def: 'Skuespillere oppført som medvirkende i en film i den offisielle James Bond-serien fra Eon Productions.', where: `?f wdt:P179 wd:Q2484680; wdt:P161 ?i.` },
  tvserie: { cat: 'film', lvl: 1, q: 'Nevn en TV-serie', hint: 'Seriens tittel', min: 12, cap: 2500, why: 'TV-serie', alias: { Q109645361: ['klassen'] },
    def: 'TV-serier fra hele verden med artikkel på minst 12 Wikipedia-språk, og alle norske, svenske og danske TV-serier og norske TV-programmer i Wikidata.', where: `?i wdt:P31/wdt:P279* wd:Q5398426.`,
    also: `{ ?i wdt:P31/wdt:P279* wd:Q5398426; wdt:P495 ?c. VALUES ?c { wd:Q20 wd:Q34 wd:Q35 } } UNION { ?i wdt:P31/wdt:P279* wd:Q15416; wdt:P495 wd:Q20 } ?i rdfs:label ?sl0. FILTER(LANG(?sl0) IN ('nb','nn','sv','da')) ?i wikibase:sitelinks ?n0. FILTER(?n0 >= 1)` },
  skuespiller: { cat: 'film', lvl: 2, q: 'Nevn en norsk skuespiller', hint: 'Navnet på skuespilleren', person: 1, min: 2, cap: 1500, why: 'Norsk skuespiller',
    def: 'Personer med norsk statsborgerskap og skuespiller som yrke.', where: H(['Q33999', 'Q10800557', 'Q10798782', 'Q2405480'], NO) },
  // ---- Musikk
  band: { cat: 'musikk', lvl: 2, q: 'Nevn et norsk band', hint: 'Bandnavn', min: 2, cap: 1200, why: 'Norsk band',
    def: 'Musikkgrupper med Norge som opprinnelsesland.', where: `?i wdt:P31/wdt:P279* wd:Q215380. { ?i wdt:P495 wd:Q20 } UNION { ?i wdt:P17 wd:Q20 }` },
  instrument: { cat: 'musikk', lvl: 1, q: 'Nevn et musikkinstrument', hint: 'Navnet på instrumentet', nb: 1, min: 3, cap: 1000, why: 'Musikkinstrument',
    def: 'Musikkinstrumenter fra hele verden med norsk navn i Wikidata.', where: C('Q34379') },
  sjanger: { cat: 'musikk', lvl: 2, q: 'Nevn en musikksjanger', hint: 'Navnet på sjangeren', nb: 1, min: 3, cap: 1000, why: 'Musikksjanger', alias: { Q11401: ['rap', 'rapmusikk'], Q9730: ['klassisk'] },
    def: 'Musikksjangre med norsk navn i Wikidata.', where: C('Q188451') },
  artist: { cat: 'musikk', lvl: 1, q: 'Nevn en norsk artist eller musiker', hint: 'Navnet på artisten', person: 1, min: 3, cap: 1500, why: 'Norsk artist',
    def: 'Personer med norsk statsborgerskap og yrke som sanger, musiker, rapper eller låtskriver.', where: H(['Q177220', 'Q639669', 'Q2252262', 'Q753110', 'Q488205'], NO) },
  komponist: { cat: 'musikk', lvl: 3, q: 'Nevn en komponist', hint: 'Navnet på komponisten', person: 1, min: 20, cap: 1500, why: 'Komponist',
    def: 'Komponister fra hele verden og alle tider.', where: H(['Q36834']) },
  // ---- Sport
  vinter: { cat: 'sport', lvl: 1, q: 'Nevn en norsk vinteridrettsutøver', hint: 'Navnet på utøveren', person: 1, min: 3, cap: 1500, why: 'Norsk vinteridrettsutøver',
    def: 'Norske langrennsløpere, skiskyttere, alpinister, hoppere, kombinertløpere, skøyteløpere og snowboardere.',
    where: H(['Q13382608', 'Q16029547', 'Q4144610', 'Q13382603', 'Q10866633', 'Q13382605', 'Q15709642', 'Q18617021'], NO) },
  premier: { cat: 'sport', lvl: 2, q: 'Nevn en fotballklubb som har spilt i Premier League', hint: 'Klubbnavn', min: 1, cap: 100, why: 'Premier League-klubb',
    def: 'Klubber som har deltatt i engelsk Premier League (fra 1992).', where: `?i wdt:P118 wd:Q9448; wdt:P31/wdt:P279* wd:Q476028.` },
  idrett: { cat: 'sport', lvl: 1, q: 'Nevn en idrett', hint: 'Navnet på idretten', nb: 1, min: 5, cap: 1000, why: 'Idrett',
    def: 'Idretter og sportsgrener med norsk navn i Wikidata.', where: C('Q349') },
  sjakk: { cat: 'sport', lvl: 3, q: 'Nevn en sjakkspiller', hint: 'Navnet på spilleren', person: 1, min: 8, cap: 1200, why: 'Sjakkspiller',
    def: 'Sjakkspillere fra hele verden og alle tider.', where: H(['Q10873124']) },
  fotballspiller: { cat: 'sport', lvl: 1, q: 'Nevn en fotballspiller', hint: 'Navnet på spilleren', person: 1, min: 40, cap: 1500, why: 'Fotballspiller',
    def: 'Fotballspillere fra hele verden med artikkel på minst 40 Wikipedia-språk.', where: H(['Q937857']) },
  // ---- Vitenskap
  grunnstoff: { cat: 'vit', lvl: 1, q: 'Nevn et grunnstoff', hint: 'Navnet på grunnstoffet', min: 1, cap: 130, why: 'Grunnstoff',
    def: 'De 118 grunnstoffene i det periodiske systemet. Kjemiske symboler godtas ikke.', where: `?i wdt:P31 wd:Q11344; wdt:P1086 ?z. FILTER(?z >= 1 && ?z <= 118)` },
  mane: { cat: 'vit', lvl: 2, q: 'Nevn en måne i solsystemet', hint: 'Navnet på månen', min: 1, cap: 400, why: 'Måne',
    def: 'Naturlige måner rundt Jorda, Mars, Jupiter, Saturn, Uranus, Neptun og Pluto. Nummererte måner uten navn teller ikke.',
    where: `?i wdt:P31/wdt:P279* wd:Q2537; wdt:P397 ?p. VALUES ?p { wd:Q2 wd:Q111 wd:Q319 wd:Q193 wd:Q324 wd:Q332 wd:Q339 }` },
  nobelfysikk: { cat: 'vit', lvl: 3, q: 'Nevn en vinner av Nobelprisen i fysikk', hint: 'Navnet på prisvinneren', person: 1, min: 1, cap: 300, why: 'Nobelprisvinner i fysikk',
    def: 'Personer som har fått Nobelprisen i fysikk (fra 1901).', where: `?i wdt:P31 wd:Q5; wdt:P166 wd:Q38104.` },
  nobel: { cat: 'vit', lvl: 2, q: 'Nevn en Nobelprisvinner', hint: 'Navnet på prisvinneren', person: 1, min: 1, cap: 1200, why: 'Nobelprisvinner',
    def: 'Personer som har fått en av Nobelprisene eller Sveriges Riksbanks pris i økonomisk vitenskap til minne om Alfred Nobel.',
    where: `?i wdt:P31 wd:Q5; wdt:P166 ?p. ?p wdt:P279* wd:Q7191.` },
  stjernebilde: { cat: 'vit', lvl: 3, q: 'Nevn et stjernebilde', hint: 'Navnet på stjernebildet', min: 1, cap: 100, why: 'Stjernebilde',
    def: 'De 88 offisielle stjernebildene fastsatt av Den internasjonale astronomiske union.', where: `?i wdt:P31 wd:Q8928.` },
  forsker: { cat: 'vit', lvl: 2, q: 'Nevn en vitenskapsperson', hint: 'Navnet på forskeren', person: 1, min: 40, cap: 1500, why: 'Vitenskapsperson',
    def: 'Naturvitere, matematikere og andre forskere fra alle tider, med artikkel på minst 40 Wikipedia-språk.', where: `?i wdt:P31 wd:Q5; wdt:P106 ?o. ?o wdt:P279* wd:Q901.` },
  sykdom: { cat: 'vit', lvl: 2, q: 'Nevn en sykdom', hint: 'Navnet på sykdommen', nb: 1, min: 3, cap: 2000, why: 'Sykdom', alias: { Q84263196: ['korona', 'corona', 'koronasyk'], Q12199: ['hiv'] },
    def: 'Sykdommer og lidelser med norsk navn i Wikidata, også typer av sykdommer som influensa og covid-19.', where: C('Q12136') },
  mineral: { cat: 'vit', lvl: 3, q: 'Nevn et mineral eller en edelsten', hint: 'Navnet på mineralet', nb: 1, min: 3, cap: 1000, why: 'Mineral',
    def: 'Mineraler og edelstener med norsk navn i Wikidata.', where: C('Q7946', 'Q83437') },
  // ---- Teknologi
  konsoll: { cat: 'tek', lvl: 2, q: 'Nevn en spillkonsoll', hint: 'Navnet på konsollen', min: 3, cap: 400, why: 'Spillkonsoll',
    def: 'Spillkonsoller for TV og håndholdte konsoller.', where: C('Q8076', 'Q941818') },
  sprakprog: { cat: 'tek', lvl: 2, q: 'Nevn et programmeringsspråk', hint: 'Navnet på språket', min: 5, cap: 1000, why: 'Programmeringsspråk',
    def: 'Programmeringsspråk fra hele datahistorien.', where: `?i wdt:P31/wdt:P279* wd:Q9143.` },
  bilmerke: { cat: 'tek', lvl: 1, q: 'Nevn et bilmerke', hint: 'Navnet på bilmerket', min: 5, cap: 1000, why: 'Bilmerke',
    def: 'Bilmerker og bilprodusenter, også nedlagte.', where: C('Q10429667', 'Q786820') },
  romsonde: { cat: 'tek', lvl: 3, q: 'Nevn en romsonde eller et romteleskop', hint: 'Navnet på romfartøyet', min: 5, cap: 600, why: 'Romsonde', y: 'P619', yl: 'skutt opp',
    def: 'Ubemannede romsonder og romteleskoper som er skutt opp.', where: `{ ${C('Q26529', 'Q148578')} } ?i wdt:P619 ?d.` },
  // ---- Bøker og litteratur
  forfatter: { cat: 'bok', lvl: 1, q: 'Nevn en norsk forfatter', hint: 'Navnet på forfatteren', person: 1, min: 3, cap: 1500, why: 'Norsk forfatter',
    def: 'Personer med norsk statsborgerskap og yrke som forfatter, romanforfatter, lyriker eller dramatiker.', where: H(['Q36180', 'Q6625963', 'Q49757', 'Q214917', 'Q4853732'], NO) },
  roman: { cat: 'bok', lvl: 2, q: 'Nevn en roman', hint: 'Romanens tittel', min: 20, cap: 1500, why: 'Roman', y: 'P577', yl: 'utgitt',
    def: 'Romaner fra hele verden med artikkel på minst 20 Wikipedia-språk.', where: `?i wdt:P31/wdt:P279* wd:Q8261.` },
  tegneserie: { cat: 'bok', lvl: 2, q: 'Nevn en tegneserie', hint: 'Seriens navn', min: 5, cap: 1500, why: 'Tegneserie',
    def: 'Tegneserier, tegneseriestriper og tegneserieblader.', where: C('Q1004', 'Q838795', 'Q14406742') },
  barnebok: { cat: 'bok', lvl: 3, q: 'Nevn en barnebokforfatter', hint: 'Navnet på forfatteren', person: 1, min: 12, cap: 1500, why: 'Barnebokforfatter',
    def: 'Forfattere med barnebokforfatter som yrke i Wikidata.', where: H(['Q4853732']) },
  // ---- Spill
  nintendo: { cat: 'spill', lvl: 2, q: 'Nevn et spill utgitt av Nintendo', hint: 'Spillets tittel', min: 3, cap: 1200, why: 'Nintendo-spill', y: 'P577', yl: 'utgitt',
    def: 'Dataspill med Nintendo som utgiver.', where: `?i wdt:P31/wdt:P279* wd:Q7889; wdt:P123 wd:Q8093.` },
  brettspill: { cat: 'spill', lvl: 1, q: 'Nevn et brettspill', hint: 'Spillets navn', min: 3, cap: 1200, why: 'Brettspill',
    def: 'Brettspill fra hele verden og alle tider.', where: C('Q131436') },
  dataspill: { cat: 'spill', lvl: 1, q: 'Nevn et dataspill', hint: 'Spillets tittel', min: 12, short: 1,
    also: `?i wdt:P31/wdt:P279* wd:Q7889; rdfs:label ?l. FILTER(LANG(?l) = "en" && STRSTARTS(LCASE(STR(?l)), "lego"))`, cap: 1500, why: 'Dataspill', y: 'P577', yl: 'utgitt',
    def: 'Data- og videospill med artikkel på minst 12 Wikipedia-språk, og alle LEGO-spill.', where: `?i wdt:P31/wdt:P279* wd:Q7889.` },
  // ---- Kultur og kunst
  museum: { cat: 'kultur', lvl: 2, q: 'Nevn et kunstmuseum', hint: 'Museets navn', min: 10, cap: 1200, why: 'Kunstmuseum',
    def: 'Kunstmuseer og gallerier fra hele verden med artikkel på minst 10 Wikipedia-språk.', where: `?i wdt:P31/wdt:P279* wd:Q207694.` },
  billedkunstner: { cat: 'kultur', lvl: 2, q: 'Nevn en norsk billedkunstner', hint: 'Navnet på kunstneren', person: 1, min: 2, cap: 1500, why: 'Norsk billedkunstner',
    def: 'Personer med norsk statsborgerskap og yrke som maler, billedhugger, grafiker eller billedkunstner.', where: H(['Q1028181', 'Q1281618', 'Q1925963', 'Q483501'], NO) },
  kunstretning: { cat: 'kultur', lvl: 3, q: 'Nevn en kunstretning', hint: 'Navnet på retningen', nb: 1, min: 3, cap: 600, why: 'Kunstretning',
    def: 'Kunstretninger og stilarter med norsk navn i Wikidata.', where: C('Q968159') },
  maleri: { cat: 'kultur', lvl: 2, q: 'Nevn et kjent maleri', hint: 'Maleriets tittel', min: 15, cap: 1200, why: 'Maleri',
    def: 'Malerier med artikkel på minst 15 Wikipedia-språk.', where: `?i wdt:P31 wd:Q3305213.` },
  // ---- Hverdagskunnskap
  yrke: { cat: 'hverdag', lvl: 1, q: 'Nevn et yrke', hint: 'Navnet på yrket', nb: 1, min: 10, cap: 1500, why: 'Yrke', alias: { Q384593: ['politi', 'politimann', 'politikvinne'], Q2095549: ['pilot', 'flypilot'] },
    def: 'Yrker og profesjoner med norsk navn i Wikidata.', where: `?i wdt:P31/wdt:P279* wd:Q28640.` },
  klaer: { cat: 'hverdag', lvl: 1, q: 'Nevn et klesplagg', hint: 'Navnet på plagget', nb: 1, min: 3, cap: 1000, why: 'Klesplagg',
    def: 'Klesplagg, sko og hodeplagg med norsk navn i Wikidata.', where: C('Q11460') },
  hoytid: { cat: 'hverdag', lvl: 2, q: 'Nevn en høytid eller merkedag', hint: 'Navnet på dagen', nb: 1, min: 3, cap: 1000, why: 'Høytid',
    def: 'Høytider, helligdager og merkedager fra hele verden med norsk navn i Wikidata.', where: C('Q1445650', 'Q1197685') },
  // ---- Språk og ord
  sprak: { cat: 'sprak', lvl: 1, q: 'Nevn et språk', hint: 'Navnet på språket', nb: 1, min: 15, cap: 1500, why: 'Språk',
    def: 'Levende og utdødde naturlige språk med norsk navn i Wikidata.', where: `?i wdt:P31/wdt:P279* wd:Q34770.` },
  // ---- Historie
  hersker: { cat: 'hist', lvl: 2, q: 'Nevn en konge, dronning, keiser eller annen hersker som døde før 1900', hint: 'Herskerens navn', person: 1, min: 12, cap: 1500, why: 'Hersker', y: 'P570', yl: 'død',
    def: 'Monarker og statsoverhoder som døde før 1900.',
    where: `?i wdt:P31 wd:Q5; wdt:P570 ?d. ?i wdt:P39 ?pos. ?pos wdt:P279* wd:Q116. FILTER(YEAR(?d) < 1900)` },
  oppdager: { cat: 'hist', lvl: 2, q: 'Nevn en oppdagelsesreisende', hint: 'Navnet på personen', person: 1, min: 8, cap: 1200, why: 'Oppdagelsesreisende',
    def: 'Personer med oppdagelsesreisende eller polfarer som yrke i Wikidata.', where: H(['Q11900058', 'Q13382749']) },
  slag: { cat: 'hist', lvl: 3, q: 'Nevn et slag som fant sted før 1900', hint: 'Slagets navn eller sted', min: 6, cap: 1500, why: 'Slag',
    def: 'Slag med kjent dato før 1900.',
    where: `?i wdt:P31/wdt:P279* wd:Q178561. OPTIONAL { ?i wdt:P585 ?d1 } OPTIONAL { ?i wdt:P580 ?d2 } FILTER(YEAR(COALESCE(?d1, ?d2)) < 1900)` },
};

Object.assign(B, FLERE);
const LANGS = ['nb', 'nn', 'da', 'sv', 'en', 'de', 'fr', 'es', 'it', 'pt'], ALANGS = ['nb', 'nn', 'en', 'da', 'sv'];
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(url, opt = {}) {
  for (let k = 0; k < 6; k++) {
    try { const r = await fetch(url, { ...opt, signal: AbortSignal.timeout(120000), headers: { 'User-Agent': UA, ...(opt.headers || {}) } }); if (r.ok) return r.json(); console.warn(r.status, url.slice(0, 60)); if (r.status === 400) throw new Error('ugyldig spørring');
      // QLever har en tidskvote per time og sier hvor lenge vi må vente
      if (r.status === 429) { const m = (await r.text()).match(/retry in (\d+)s/); if (m) { await sleep((+m[1] + 5) * 1000); k--; continue } } }
    catch (e) { console.warn(e.message); if (/ugyldig/.test(e.message)) throw e }
    await sleep(4000 * (k + 1));
  }
  throw new Error('Wikidata svarte ikke');
}
const PFX = `PREFIX wd: <http://www.wikidata.org/entity/> PREFIX wdt: <http://www.wikidata.org/prop/direct/> PREFIX wikibase: <http://wikiba.se/ontology#>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#> PREFIX skos: <http://www.w3.org/2004/02/skos/core#> PREFIX schema: <http://schema.org/>\n`;
// Utvalget går mot QLever (tåler store spørringer), navneoppslagene mot Wikidatas egen tjeneste
const wdqs = q => get('https://query.wikidata.org/sparql', { method: 'POST', body: new URLSearchParams({ query: q }), headers: { Accept: 'application/sparql-results+json' } });
// Når QLevers timekvote er brukt opp, prøves Wikidatas egen tjeneste først (klarer de lettere spørringene innen 60 s)
async function wd1(q, ms = 40000) { try { const r = await fetch('https://query.wikidata.org/sparql', { method: 'POST', signal: AbortSignal.timeout(ms), body: new URLSearchParams({ query: PFX + q }), headers: { Accept: 'application/sparql-results+json', 'User-Agent': UA } }); if (r.ok) return await r.json(); console.warn('wdqs', r.status) } catch (e) { console.warn('wdqs', e.message.slice(0, 60)) } return null }
async function sparql(q) {
  const opt = { method: 'POST', body: new URLSearchParams({ query: PFX + q }), headers: { Accept: 'application/sparql-results+json', 'User-Agent': UA } };
  try { const r = await fetch('https://qlever.dev/api/wikidata', { ...opt, signal: AbortSignal.timeout(120000) }); if (r.ok) return r.json(); console.warn('qlever', r.status) } catch (e) { console.warn(e.message) }
  try { const r = await fetch('https://query.wikidata.org/sparql', { ...opt, signal: AbortSignal.timeout(120000), body: new URLSearchParams({ query: PFX + q }) }); if (r.ok) return r.json(); console.warn('wdqs', r.status) } catch (e) { console.warn(e.message) }
  return get('https://qlever.dev/api/wikidata', { method: 'POST', body: new URLSearchParams({ query: PFX + q }), headers: { Accept: 'application/sparql-results+json' } });
}

const ROMAN = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10, xi: 11, xii: 12, xiii: 13, xiv: 14, xv: 15, xvi: 16 };
function variants(s, person, surname, short) {
  const out = new Set(), add = x => { const n = norm(x); if (n.length >= 2 && !/^\d+$/.test(n)) out.add(n) };
  const base = s.replace(/\s*\(.*?\)\s*/g, ' ').trim(); add(base);
  // Tittel uten undertittel («Lego Star Wars» for «Lego Star Wars: The Video Game»); deles den av flere, blir den uklar
  if (short) { const m = base.split(/\s*[:–—]\s+/)[0]; if (m !== base && m.length >= 4) add(m) }
  for (const v of [...out]) { const t = v.split(' '), r = ROMAN[t.at(-1)]; if (person && r && t.length > 1) out.add([...t.slice(0, -1), r].join(' ')) }
  // Etternavn alene («Ibsen»); deles det av flere i banken, blir det uklart og spillet ber om mer
  if (person && surname) { const t = norm(base).split(' '); if (t.length >= 2 && t.at(-1).length >= 4 && !ROMAN[t.at(-1)]) out.add(t.at(-1)) }
  return [...out];
}

// Håndskrevet bank: rekkefølgen i lista er sjeldenheten. Samme navn på to svar er en feil i lista og stopper byggingen.
function buildOwn(id) {
  const b = EGNE[id], own = new Map(), a = b.t.trim().split('\n').map(l => {
    const [name, al = ''] = l.split('|'), keys = [...new Set([name, ...al.split(';')].map(norm).filter(Boolean))];
    for (const k of keys) { if (own.has(k)) throw new Error(`«${k}» står både på ${own.get(k)} og ${name}`); own.set(k, name) }
    return [`${id}:${norm(name).replace(/ /g, '-')}`, name, keys.join(';'), b.why, 0] });
  fs.writeFileSync(ROOT + `banks/${id}.json`, JSON.stringify({ id, cat: b.cat, lvl: b.lvl, q: b.q, hint: b.hint, def: b.def, made: new Date().toISOString().slice(0, 10), kilde: 'Redaksjonell liste', n: a.length, amb: {}, a }));
  console.log(id, 'lagret', a.length, 'svar');
}
const PORSJON = process.env.NAVN_QLEVER ? 1000 : 300, NAVN = new Map();   // navn hentet tidligere i samme kjøring
// NAVNFIL: navn hentet på forhånd, én [Q-kode, navn] per linje
if (process.env.NAVNFIL) for (const l of fs.readFileSync(process.env.NAVNFIL, 'utf8').split('\n')) if (l) NAVN.set(...JSON.parse(l));
async function build(id) {
  if (EGNE[id]) return buildOwn(id);
  const b = B[id];
  const nbf = b.nb ? `?i rdfs:label ?nbl. FILTER(LANG(?nbl) = 'nb' || LANG(?nbl) = 'nn')` : '';
  // add: kjente svar som kriteriespørringen bommer på (f.eks. husdyr uten overordnet takson); drop: dubletter som «Kongeriket Danmark»
  const where = (b.add ? `{ ${b.where} } UNION { VALUES ?i { ${b.add.map(x => 'wd:' + x).join(' ')} } }` : b.ny ? `{ ${b.where} }` : b.where) + (b.drop ? ` FILTER(?i NOT IN (${b.drop.map(x => 'wd:' + x).join(',')}))` : '');
  // RADER: mappe med ferdig utvalgte svar per bank (Q-kode og kjenthet), laget fra et samlet uttrekk av Wikidata
  const ferdig = b.ny && process.env.RADER && fs.existsSync(`${process.env.RADER}/${id}.json`) && JSON.parse(fs.readFileSync(`${process.env.RADER}/${id}.json`));
  let min = b.min, q, rows;
  // For få treff? Senk kravet til hvor kjent svaret må være, til lista er full eller grensen er nådd
  for (;;) {
    q = `SELECT ?i (MAX(?sl) AS ?s) WHERE { ${where} ${nbf} ?i wikibase:sitelinks ?sl. FILTER(?sl >= ${min}) } GROUP BY ?i ORDER BY DESC(?s) LIMIT ${b.cap}`;
    if (ferdig) { rows = ferdig.map(([q, s]) => ({ q, s })); break }
    rows = ((b.ny && !process.env.BARE_QLEVER && await wd1(q)) || (process.env.BARE_WDQS ? (() => { throw new Error('wdqs ga opp') })() : await sparql(q))).results.bindings.map(r => ({ q: r.i.value.split('/').pop(), s: +r.s.value }));
    if (!b.ny || rows.length >= 1200 || min <= 1) break;
    min = Math.max(1, Math.floor(min / 4));
  }
  if (b.norsk && !ferdig) { const seen = new Set(rows.map(r => r.q)), x = await wd1(`SELECT ?i (MAX(?sl) AS ?s) WHERE { { ${b.where} } ${b.norsk} ?i wikibase:sitelinks ?sl. FILTER(?sl >= 1) } GROUP BY ?i ORDER BY DESC(?s) LIMIT 1000`);
    for (const r of x?.results.bindings || []) { const qq = r.i.value.split('/').pop(); if (!seen.has(qq)) { seen.add(qq); rows.push({ q: qq, s: +r.s.value }) } } console.log(id, 'norsk tillegg', x ? rows.length : 'feilet') }
  // Tillegg uten krav om mange Wikipedia-språk (f.eks. hele LEGO-spillserien)
  if (b.also) { const seen = new Set(rows.map(r => r.q));
    for (const r of (await sparql(`SELECT ?i (MAX(?sl) AS ?s) WHERE { ${b.also} ?i wikibase:sitelinks ?sl. } GROUP BY ?i`)).results.bindings) { const qq = r.i.value.split('/').pop(); if (!seen.has(qq)) { seen.add(qq); rows.push({ q: qq, s: +r.s.value }) } } }
  // alias: kjente svar med vanlige norske navn som Wikidata mangler eller ikke har som etikett («nellik», «politi»). Tas med uansett terskel.
  if (b.alias) { const seen = new Set(rows.map(r => r.q)), miss = Object.keys(b.alias).filter(q => !seen.has(q));
    if (miss.length) for (const r of (await sparql(`SELECT ?i (MAX(?sl) AS ?s) WHERE { VALUES ?i { ${miss.map(q => 'wd:' + q).join(' ')} } ?i wikibase:sitelinks ?sl. } GROUP BY ?i`)).results.bindings) rows.push({ q: r.i.value.split('/').pop(), s: +r.s.value }) }
  console.log(id, rows.length, 'treff');
  const ent = {};
  // Nye banker: navn på færre språk, i større porsjoner. «mul» er Wikidatas felles navnefelt, der mange personnavn nå ligger.
  const NYL = ['mul', 'nb', 'nn', 'en', 'da', 'sv'], N1 = b.ny ? NYL : LANGS, N2 = b.ny ? NYL : ALANGS;
  if (b.ny) { for (const r of rows) if (NAVN.has(r.q)) ent[r.q] = NAVN.get(r.q) }
  const mangler = b.ny && !b.taxon ? rows.filter(r => !NAVN.has(r.q)) : rows;
  if (b.ny) for (let k = 0; k < mangler.length; k += PORSJON) {
    await sleep(700); const j = await (process.env.NAVN_QLEVER ? sparql : wdqs)(`SELECT ?i ?p ?v WHERE { VALUES ?i { ${mangler.slice(k, k + PORSJON).map(r => 'wd:' + r.q).join(' ')} } VALUES ?p { rdfs:label skos:altLabel schema:description${b.taxon ? ' wdt:P225' : ''} } ?i ?p ?v. FILTER(LANG(?v) IN ('', ${NYL.map(l => `'${l}'`).join(',')})) }`);
    for (const r of j.results.bindings) { const q = r.i.value.split('/').pop(), l = r.v['xml:lang'], v = r.v.value, p = r.p.value.split(/[#/]/).pop(), e = ent[q] ||= { L: {}, A: {}, D: {}, y: null, t: [] };
      if (p === 'label') e.L[l] = v; else if (p === 'altLabel') (e.A[l] ||= []).push(v); else if (p === 'description') e.D[l] = v; else if (p === 'P225') e.t.push(v) }
  }
  if (b.ny) { if (!b.taxon) for (const r of mangler) if (ent[r.q]) NAVN.set(r.q, ent[r.q]) }
  else for (let k = 0; k < rows.length; k += 100) {
    const vals = rows.slice(k, k + 100).map(r => 'wd:' + r.q).join(' ');
    const yq = b.y ? ` UNION { ?i wdt:${b.y} ?v. BIND("y" AS ?p) }` : '';
    const tq = b.taxon ? ` UNION { ?i <http://www.wikidata.org/prop/direct/P225> ?v. BIND("t" AS ?p) }` : '';
    const j = await wdqs(`SELECT ?i ?p ?v WHERE { VALUES ?i { ${vals} } { VALUES ?p { rdfs:label skos:altLabel schema:description } ?i ?p ?v.
      FILTER(LANG(?v) IN (${LANGS.map(l => `'${l}'`).join(',')})) }${yq}${tq} }`);
    for (const r of j.results.bindings) {
      const q = r.i.value.split('/').pop(), l = r.v['xml:lang'], v = r.v.value, p = r.p.value.split(/[#/]/).pop();
      const e = ent[q] ||= { L: {}, A: {}, D: {}, y: null, t: [] };
      if (p === 'label') e.L[l] = v; else if (p === 'altLabel') (e.A[l] ||= []).push(v); else if (p === 'description') e.D[l] = v;
      else if (p === 'y') { const yy = +v.slice(0, 5).replace(/^\+/, ''); if (!isNaN(yy) && (e.y == null || yy < e.y)) e.y = yy } else if (p === 't') e.t.push(v);
    }
    await sleep(300);
  }
  const A = [];
  for (const r of rows) {
    const e = ent[r.q]; if (!e) continue;
    const al = b.alias?.[r.q] || [];
    const name = (e.L.nb && !/^[A-Z][a-z]+ [a-z]+$/.test(e.L.nb) ? e.L.nb : al[0]) || e.L.nb || e.L.nn || e.L.mul || e.L.en || e.L.da || e.L.sv || e.L.de; if (!name || /^Q\d+$|^(Modul|Module|Mal|Template|Wikipedia|Kategori|Category|Portal|Hjelp|Help|Bruker|MediaWiki):/.test(name)) continue;
    const keys = new Set();
    for (const l of N1) if (e.L[l]) variants(e.L[l], b.person, ['nb', 'en', 'mul'].includes(l), b.short).forEach(k => keys.add(k));
    for (const l of N2) for (const a of e.A[l] || []) if (a.length <= 60) variants(a, b.person, false, b.short).forEach(k => keys.add(k));
    for (const t of e.t) variants(t).forEach(k => keys.add(k));
    // Klubber: «SK Brann» godtas også som «Brann»
    if (/klubb/.test(id)) for (const k of [...keys]) { const x = k.split(' ').filter(w => !/^(fc|fk|sk|il|if|bk|tf|tif|ik|ff|cf|afc|ac|as|ssc|ss|sc|sv|vfb|vfl|tsg|cd|ud|sd|rcd|rc|us|ca|fotball|fotballklubb|football|club|idrettslag|idrettsforening|sportsklubb|ballklubb|ballklubben|toppfotball)$/.test(w)).join(' '); if (x.length >= 3) keys.add(x) }
    const ak = new Set(); for (const a of al) variants(a).forEach(k => { keys.add(k); ak.add(k) });
    // Nøkler som bare finnes som tittel uten undertittel
    const full = new Set();if (b.short) { for (const l of N1) if (e.L[l]) variants(e.L[l], b.person, ['nb', 'en'].includes(l)).forEach(k => full.add(k));
      for (const l of N2) for (const a of e.A[l] || []) if (a.length <= 60) variants(a, b.person).forEach(k => full.add(k)); for (const t of e.t) variants(t).forEach(k => full.add(k)) }
    // Ett-tegns og to-tegns forkortelser («Au», «UK») er for tvetydige som svar, unntatt hele navn som «Ra»
    for (const k of [...keys]) if (k.length < 3 && k !== norm(name)) keys.delete(k);
    const desc = e.D.nb || e.D.nn || b.why;
    const yr = e.y == null ? '' : e.y <= 0 ? `${1 - e.y} f.Kr.` : String(e.y);
    const cap = s => s && s[0].toUpperCase() + s.slice(1);
    if (!name.replace(/\s*\(.*?\)\s*$/, '')) continue;   // hele navnet står i parentes
    A.push({ q: r.q, name: cap(name.replace(/\s*\(.*?\)\s*$/, '')), keys: [...keys], sk: new Set(b.short ? [...keys].filter(k => !full.has(k)) : []), ak, why: cap([desc, yr && `${b.yl} ${yr}`].filter(Boolean).join(', ')), s: r.s });
  }
  // Uklare navn: én nøkkel for flere svar. Er ett svar minst 2,5 ganger så kjent, er det det spillere mener.
  const owners = new Map();
  for (const a of A) for (const k of a.keys) (owners.get(k) || owners.set(k, []).get(k)).push(a);
  const amb = {};
  for (const [k, os] of owners) { if (os.length < 2) continue; os.sort((x, y) => y.s - x.s);
    // Kort serienavn («Lego Star Wars») som ingen har som full tittel: det mest kjente spillet i serien
    // Har bare ett av dem navnet som full tittel eller alias, er det det som menes
    const fullO = os.filter(a => !a.sk.has(k));
    // Et redaksjonelt alias eller det norske hovednavnet («Frisør», ikke barberer med dansk alias «frisør») vinner
    const byAlias = os.filter(a => a.ak.has(k)), byName = os.filter(a => norm(a.name) === k);
    const keep = byAlias.length === 1 ? byAlias[0] : byName.length === 1 || (byName.length && byName.length === os.length) ? byName[0] : os[0].s >= 2.5 * Math.max(os[1].s, 1) || !fullO.length ? os[0] : b.short && fullO.length === 1 ? fullO[0] : null;
    for (const a of os) if (a !== keep) a.keys = a.keys.filter(x => x !== k);
    if (!keep) amb[k] = [...new Set(os.map(a => a.name))].slice(0, 6) }
  const ok = A.filter(a => a.keys.length);
  const out = { id, cat: b.cat, lvl: b.lvl, q: b.q, hint: b.hint, def: b.def, made: new Date().toISOString().slice(0, 10), kilde: 'Wikidata (CC0)',
    query: q.replace(/\s+/g, ' '), n: ok.length, amb, a: ok.map(a => [a.q, a.name, a.keys.join(';'), a.why, a.s]) };
  fs.mkdirSync(ROOT + 'banks', { recursive: true });
  fs.writeFileSync(ROOT + `banks/${id}.json`, JSON.stringify(out));
  console.log(id, 'lagret', ok.length, 'svar,', Object.keys(amb).length, 'uklare');
}
// Oversikten spillet leser: spørsmål, kategori, nivå og faktisk antall svar per bank
// since: første dag banken fantes. Den beholdes ved ombygging, så dagsrunden for en gitt dato aldri endres.
function writeIndex() {
  let old = []; try { old = JSON.parse(fs.readFileSync(ROOT + 'banks/index.json')) } catch {}
  const list = [...Object.keys(B), ...Object.keys(EGNE)].filter(id => fs.existsSync(ROOT + `banks/${id}.json`)).map(id => {
    const j = JSON.parse(fs.readFileSync(ROOT + `banks/${id}.json`)); return { id, cat: j.cat, lvl: j.lvl, q: j.q, hint: j.hint, def: j.def, n: j.n, made: j.made, since: old.find(o => o.id === id)?.since || j.made } });
  // Rekkefølgen styrer trekningen av dagens dykk: gamle banker beholder plassen, nye legges sist
  const pos = id => { const i = old.findIndex(o => o.id === id); return i < 0 ? 1e9 : i }; list.sort((x, y) => pos(x.id) - pos(y.id));
  fs.writeFileSync(ROOT + 'banks/index.json', JSON.stringify(list, null, 0).replace(/},{/g, '},\n{'));
  console.log('indeks:', list.length, 'banker,', list.reduce((s, x) => s + x.n, 0), 'svar');
}
// --index: bare skriv oversikten på nytt fra bankene som finnes
const args = process.argv.slice(2), which = args[0] === '--index' ? [] : args.length ? args : [...Object.keys(B), ...Object.keys(EGNE)];
for (const id of which) { if (!B[id] && !EGNE[id]) { console.error('ukjent bank', id); continue } try { await build(id); leggTil(id) } catch (e) { console.error(id, 'feilet:', e.message) } }
writeIndex();
