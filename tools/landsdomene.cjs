// node tools/landsdomene.cjs < tlds-alpha-by-domain.txt
const fs=require('node:fs'),assert=require('node:assert/strict');
const [version,...lines]=fs.readFileSync(0,'utf8').split(/\r?\n/);
const codes=lines.filter(x=>/^[A-Z]{2}$/.test(x)).map(x=>x.toLowerCase());
assert(/^# Version \d+/.test(version)&&codes.length>230&&codes.includes('no'));
const common='no se dk uk de us fi fr es it is nl ru jp pl eu tv ai io ca au ch br cn'.split(' ');
const mid='be at nu pt gr ie in nz tr cz za mx ar kr co me gg to cc ly ee ua hr hu th id il eg sk lv lt ro rs bg cy cl lu hk sg vn ph pk ma fo gl'.split(' ');
const ranked=[...new Set([...common,...mid,...codes])].filter(c=>codes.includes(c));
const meta={id:'landsdomene',cat:'tek',type:'begrep',lvl:1,q:'Nevn et landsdomene med to bokstaver',hint:'De to bokstavene etter siste punktum i en nettadresse.',def:'Alle toppdomener med to bokstaver i IANAs liste teller, også for territorier. Punktum er valgfritt.',n:ranked.length,made:version.split(' ')[2]};
const bank={...meta,kilde:'https://data.iana.org/TLD/tlds-alpha-by-domain.txt '+version,v:common.length,m:common.length+mid.length,g:mid.map(c=>ranked.indexOf(c)).filter(i=>i>=0),amb:{},a:ranked.map(c=>['tld:'+c,'.'+c,c,'',0])};
const root=__dirname+'/../banks/';
fs.writeFileSync(root+'landsdomene.json',JSON.stringify(bank));
const idx=JSON.parse(fs.readFileSync(root+'index.json')).filter(x=>x.id!==meta.id);
idx.push({...meta,k:'A',since:'2026-12-31'});
fs.writeFileSync(root+'index.json','['+idx.map(x=>JSON.stringify(x)).join(',\n')+']');
