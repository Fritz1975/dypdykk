// Google-kobling: gjesten må sendes med link_identity og beholde økten; feil må komme fram med koden.
const fs=require('fs'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/../js/online.js','utf8'),fn=src.match(/async function googleToken[\s\S]*?\n(?=function acct)/)[0];
(async()=>{
  const log=[];let svar={ok:true,body:{access_token:'ny',refresh_token:'r'}},okt={access_token:'gjest'};
  const sb={auth:{signInWithIdToken:async x=>(log.push(['inn',x]),{error:null}),getSession:async()=>({data:{session:okt}}),setSession:async x=>(log.push(['okt',x]),{error:null})}};
  const fetch=async(u,o)=>(log.push(['fetch',u,o]),{ok:svar.ok,json:async()=>svar.body});
  const g=new Function('sb','fetch','SB_URL','SB_KEY',fn+';return googleToken')(sb,fetch,'https://x','k');
  await g('t','n',false);assert.deepEqual(log[0],['inn',{provider:'google',token:'t',nonce:'n'}]);assert.equal(log.length,1);
  log.length=0;await g('t','n',true);
  const b=JSON.parse(log[0][2].body);assert.equal(log[0][2].headers.authorization,'Bearer gjest');assert.equal(b.link_identity,true);assert.equal(b.nonce,'n');assert.equal(log[1][1].access_token,'ny');
  svar={ok:false,body:{error_code:'identity_already_exists',msg:'finnes'}};log.length=0;
  await assert.rejects(g('t','n',true),e=>e.code==='identity_already_exists');assert.equal(log.length,1);
  okt=null;await assert.rejects(g('t','n',true),/Økten/);
  console.log('Google-kobling OK')})();
