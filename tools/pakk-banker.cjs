// Kjør etter at extraFiles er oppdatert. Original JSON er reserve for eldre nettlesere.
const fs=require('node:fs'),zlib=require('node:zlib'),crypto=require('node:crypto');
const root=__dirname+'/..',file=root+'/index.html',html=fs.readFileSync(file,'utf8');
const packed={},dir=root+'/banks/packed';
fs.mkdirSync(dir,{recursive:true});
for(const [id,hash] of Object.entries(JSON.parse(html.match(/const extraFiles=(.*);/)[1]))){
 const raw=fs.readFileSync(root+'/banks/extra/'+id+'.json');
 if(raw.length<1500000)continue;
 if(crypto.createHash('sha256').update(raw).digest('hex').slice(0,10)!==hash)throw Error(id);
 const data=zlib.gzipSync(raw,{level:6});
 if(!zlib.gunzipSync(data).equals(raw))throw Error(id);
 fs.writeFileSync(dir+'/'+id+'.gz',data);packed[id]=hash;
}
fs.writeFileSync(file,html.replace(/const packedFiles=.*;/,'const packedFiles='+JSON.stringify(packed)+';'));
