// Redaksjonelt utvalg etter spillerinnspill, NFI og tiårslistene over norske filmer.
// node tools/norskfilm-sjekk.cjs --skriv for å supplere en ny generert bank.
const fs=require('fs'),assert=require('node:assert/strict'),{load,judge,norm}=require('./bank.cjs')
process.chdir(__dirname+'/..')
const titles=`Velkommen til familien|Jentetur;Jente tur|Troll 2|Kraken|Team Havnaa;Havnaa|Tre menn til Vilma|Askepote|Stargate – en julefortelling;Stargate|Den første julen i Skomakergata;Jul i Skomakergata|Nr. 24;Nummer 24;Nr24|Dancing Queen|Full dekning|Marerittet|Victoria må dø|Lars er LOL|Hør her'a!;Hør hera;Hør her a|Karsten og Petra – Gullringen fra Atlantis|Perleporten|Tina & Bettina 2 – The Comeback;Tina og Bettina 2;Tina og Bettina the comeback;Tina & Bettina 2|Birk & Magna – Gruvens mørke hemmelighet;Birk og Magna;Birk & Magna|Forbannelsen|Lange flate ballær III;Lange flate ballær 3|Natt|Storm|Thomas mot Thomas|Gritt|Ingenting å le av|Nordsjøen|Tre nøtter til Askepott;3 nøtter til Askepott|Alle må dø|Brillebjørn feirer jul|Eleville Elfrid|Gledelig jul|Knerten og sjøormen|Lyset fra sjokoladefabrikken|Oslo – København|Troll|Trolljegeren|Flåklypa Grand Prix;Flåklypa;Flåklypa Grand Prix 1975|Max Manus;Max Manus krigens mann|Verdens verste menneske|Tina & Bettina – The Movie;Tina og Bettina;Tina og Bettina the movie;Tina & Bettina|Pornopung|Karsten og Petra blir bestevenner|Å begrave en hund|Detektiv Downs|Sebastians verden|Varg Veum – Dødens drabanter|Inn i mørket|Varg Veum – Kalde hjerter|The Rocka|Ta meg med!|Elsk meg|De umoralske|Haram|Utburd – Myten våkner;Utburd|Staying Alive|The Dextape|Dryads – Girls Don't Cry;Dryads|Wendyeffekten|Gråtass – Gøy på landet|Welcome to Norway!|Det som en gang var|Grand Hotel|Huset|Alt det vakre|Sensommer|Cave|Gråtass gir gass|Gilberts grusomme hevn|Kings Bay|Det norske hus|Karsten og Petra – Ut på tur|Gråtass redder gården|Hoggeren|Lyst|Prebz og Dennis: The Movie;Prebz og Dennis;Prebz & Dennis;Prebz & Dennis the movie|Gjengangere|Karsten og Petra lager teater|Ekspedisjon Knerten|Kurt Josef Wagle og mordmysteriet på Hurtigruta|Kometen|Now It's Dark|Brillebjørn på bondegården|Operasjon Mørkemann|Vann over ild|VampyrVidar|Astrup – Flammen over Jølster|Swingers|Snekker Andersen og Julenissen: Den vesle bygda som glømte at det var jul;Den vesle bygda som glømte at det var jul|Yatzy|Sommerhuset|Titanics ti liv;Titanics 10 liv|Hoppet|Marias menn|Mirakel|Sinus|37,5|Gråtass – Hemmeligheten på gården|Mot Moskva|Anolit|Folk flest bor i Kina|Lime|Mørkets høvding|De 7 dødssyndene;De syv dødssyndene|Markus og Diana|Hører du ikke hva jeg sier!|Villhesten|Til en ukjent|Viva Villaveien!|Karachi|Foxtrot|Sweetwater|Prinsen av Fogo|Trollsteinen|På stigende kurs|Makaroni Blues|Øye for øye|Velkommen hjem, Anders|Papirfuglen|Prima Veras saga om Olav den hellige|Piratene|Ja, vi elsker|Engler i sneen|I ungdommens makt|Fabel|At dere tør!|Edvard Munch|Fem døgn i august|Operasjon V for vanvidd|Stompa forelsker seg|Himmel og hav!;Stompa til sjøs|Pike med hvit ball|Marenco|Ute blåser sommervind|Hver time teller|Trollfossen|Om kjærlighet synger de|Pan|Børning|Børning 2|Børning 3;Børning asfalt og kjærlighet|Fritt vilt|Fritt vilt II;Fritt vilt 2|Fritt vilt III;Fritt vilt 3|Død snø|Død snø 2|Hodejegerne|Kon-Tiki;Kon Tiki|Kampen om Narvik;Narvik|Kongens nei|Den 12. mann;Den tolvte mann|Syk pike|Håp|Skjelvet|Bølgen|Tunnelen|Askeladden – I Dovregubbens hall;Askeladden i Dovregubbens hall|Askeladden – I Soria Moria slott|Jul i Flåklypa;Solan og Ludvig jul i Flåklypa|Solan og Ludvig – Herfra til Flåklypa;Herfra til Flåklypa|Månelyst i Flåklypa|Olsenbanden – Siste skrik!;Olsenbanden siste skrik|Kampen om tungtvannet|Kong Curling|Kraftidioten|Døden på Oslo S|Pelle og Proffen – Giftige løgner;Giftige løgner|De blå ulvene|Klatremus og de andre dyrene i Hakkebakkeskogen;Dyrene i Hakkebakkeskogen`.split('|').map(s=>s.split(';'))
const index=require('../banks/index.json')
for(const id of ['norskfilm','film']){
 const file='banks/'+id+'.json',b=JSON.parse(fs.readFileSync(file)),old=b.a.length
 const map=new Map()
 for(const a of b.a)for(const k of [norm(a[1]),...a[2].split(';')])if(!map.has(k))map.set(k,a)
 if(process.argv.includes('--skriv')){
 for(const [name,...alias] of titles){
 const k=norm(name)
 let a=map.get(k)||alias.map(norm).map(x=>map.get(x)).find(Boolean)
 if(!a){a=['no-film-'+k,name,k,'Norsk spillefilm',0];b.a.push(a);map.set(k,a)}
 for(const key of [k,...alias.map(norm)])if(!map.has(key)&&!b.amb[key]){a[2]+=';'+key;map.set(key,a)}
 }
 b.n=b.a.length;b.made='202612300030'
 const m=index.find(x=>x.id===id);m.n=b.n;m.made=b.made
 if(id==='norskfilm')m.def=b.def='Norske spillefilmer, inkludert norske samproduksjoner.'
 fs.writeFileSync(file,JSON.stringify(b))
 }
 const bank=load(id)
 console.log(id,b.n,b.n-old)
 for(const title of titles.flat())assert.equal(judge(bank,title)?.kind,'exact',title)
 for(const title of ['Jenteturr','Velkomen til familien'])assert(judge(bank,title)?.a,title)
 if(id==='norskfilm')for(const title of ['The Lion King','Avengers Endgame','Titanic'])assert(!judge(bank,title)?.a,title)
}
if(process.argv.includes('--skriv'))fs.writeFileSync('banks/index.json','['+index.map(x=>JSON.stringify(x)).join(',\n')+']')
