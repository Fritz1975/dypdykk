// Kopier kun navngitte svar til kategorier der hele undergruppen er gyldig.
// Bruk samme oppslag som nettleseren. Eksisterende treff og poeng har prioritet.
const fs=require('node:fs'),crypto=require('node:crypto'),M=require('./bank.cjs');
const html=fs.readFileSync(M.ROOT+'/index.html','utf8');
const files=JSON.parse(html.match(/const extraFiles=(.*);/)[1]);
const rules={
 nettsted:'nettbutikk',
 film:'norskfilm animasjon filmkomedie filmaction filmskrekk filmromantisk filmthriller filmscifi filmfantasy filmkrim filmeventyr filmkrig filmmusikal filmdok film80 film90 film00 film10 film20 filmsvensk filmdansk filmbritisk filmdisney filmwarner filmuniversal',
 tvprogram:'quizprogram reality norskserie',
 skuespiller:'skuespillerno skuespillersv skuespilleruk skuespillerus',
 fotballspiller:'fotballno fotballkvinne fotballbrasil fotballengland fotballspansk fotballtysk fotballfransk fotballitalia',
 fotballklubb:'premier klubbengland klubbspania klubbitalia klubbtyskland',
 dataspill:'nintendo dataspillps dataspillxbox dataspillpc mobilspill spillswitch spillracing spillskyte spillrolle spillplattform spillstrategi spillsport spillaction spill90 spill00 spill10 dataspillno',
 bandverden:'band bandus banduk rockeband metalband',
 forfatterverden:'forfatter forfatterus forfatteruk forfattersv krimforfatter barnebok dikter',
 bok:'roman romanbred fantasybok barnebokbred boknorsk',
 figur:'tvfigur filmfigur tegneseriefigur marvel dc spillfigur pokemon',
 dyr:'pattedyr fugl fisk insekt rovdyr primat smafugl vannfugl',
 fugl:'smafugl vannfugl',pattedyr:'primat',plante:'blomst',
 rett:'italiensk ost frukt gronnsak bakverk suppe brod kjottrett dessert',
 drikke:'alkohol cocktail brusmerke',
 byverden:'byeuropa byusa bystorbritannia byasia byafrika bysoramerika italia bytyskland',
 byeuropa:'bystorbritannia italia bytyskland',
 norskoy:'oynorge fjell fjord', bynorden:'kommune fjell oynorge fjord innsjo',
 oyverden:'oynorge middelhav',elvverden:'elv',fjellverden:'fjell',innsjoverden:'innsjo',
 kirke:'kirkenorge',museumno:'museum',politiker:'politikerno',
 selskap:'selskapnorge tekselskap flyselskap spillselskap',
 merkevare:'bilmerke klesmerke brusmerke',
 sang:'sang80 sang90 sang00 sang10 sang20 julesang barnesang eurovisionlat',
 sprak:'sprakafrika',spillfigur:'pokemon'
};
const part=html.slice(html.indexOf('const perfumeSets='),html.indexOf('const oldAsk='));
const actual=new Function('loadBank','judge','norm','EKTE','today','BANK','fetch',part+';return {loadBank,judge}')(async id=>M.load(id),M.judge,M.norm,new Set(),()=>1,{},async path=>({ok:true,json:()=>JSON.parse(fs.readFileSync(M.ROOT+'/'+path.split('?')[0]))}));
const read=id=>files[id]?JSON.parse(fs.readFileSync(M.ROOT+'/banks/extra/'+id+'.json')):{base:[],aliases:[],more:[]};
(async()=>{
 for(const [id,list] of Object.entries(rules)){
  const b=await actual.loadBank(id),d=read(id),seen=new Set([...b.map.keys(),...b.amb.keys(),...b.catalogue?.keys()||[]]);
  const ids=new Set([...b.a.map(x=>x.q),...d.more.map(x=>typeof x[0]==='number'?'Q'+x[0]:x[0])]);
  const start=d.more.length;
  for(const sub of list.split(' ')){
   const j=JSON.parse(fs.readFileSync(M.ROOT+'/banks/'+sub+'.json')),src=read(sub);
   const add=(q,n,t)=>{
    const k=M.norm(n);
    if(k.length<3||n.length>75||seen.has(k)||ids.has(q)||!/[a-z]{2}/.test(k)||/[<>\[\]{}]|^(?:list of|liste over|unknown|ukjent|untitled|diverse|ingen|annet)\b/i.test(n))return;
    if(/^(melodifestivalen|eurovision song contest|untitled|test|n a|uavklart|annet|andre|unknown|ukjent|uoffisiell|spill|episode|series|examples|samlebetegnelse)\b/.test(k))return;
    if(id==='figur'&&/^(?:table|voice actors|legacy|reception|spin-off games|critical reception|characters|genre|the turks|main characters|heroes|villains|other characters|human|story|history|design|overview|general|theme|guest characters)$/i.test(n))return;
    if(id==='nettsted'&&/porn|xhamster|naken|onlyfans|sex|voksen|casino/i.test(n))return;
    if(id==='figur'&&/^(?:table|voice actors|legacy|reception|spin-off games)$/i.test(n))return;
    seen.add(k);ids.add(q);d.more.push([/^Q\d+$/.test(q)?Number(q.slice(1)):q,n,t]);
   };
   j.a.forEach(([q,n],i)=>add(q,n,i<Math.min(j.m,250)?1:2));
   for(const [q,n,t] of src.base)add(q,n,t==='sjelden'?2:1);
   // Kun der den smale katalogen faktisk representerer en delmengde.
   if(['fisk','pattedyr','insekt','fugl','oynorge','innsjo','fjell','kirkenorge','mobilspill','skuespillerno','fotballno','norskfilm','politikerno'].includes(sub))
    for(const [q,n,t] of src.more)add(typeof q==='number'?'Q'+q:q,n,t);
  }
  if(d.more.length===start)continue;
  const txt=JSON.stringify(d);
  console.log(id,d.more.length-start,JSON.stringify(d.more.slice(start,start+3).map(x=>x[1])));
  if(process.argv.includes('--write')){
   fs.writeFileSync(M.ROOT+'/banks/extra/'+id+'.json',txt);
   files[id]=crypto.createHash('sha256').update(txt).digest('hex').slice(0,10);
  }
 }
 if(process.argv.includes('--write'))fs.writeFileSync(M.ROOT+'/index.html',html.replace(/const extraFiles=.*;/,'const extraFiles='+JSON.stringify(files)+';'));
})()
