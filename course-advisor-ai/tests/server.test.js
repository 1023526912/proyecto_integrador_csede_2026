import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createServer} from '../src/server.js';
import {generate,objectSchema,str} from '../src/ai.js';
const schema=objectSchema({message:str});
test('adapter: demo never calls the provider',async()=>{
 const r=await generate({schema,demo:()=>({message:'local'})},{mode:'demo',fetcher:()=>{throw Error('network forbidden');}});
 assert.equal(r.engine,'demo');assert.equal(r.data.message,'local');
});
test('adapter: parses structured output without exposing credentials',async()=>{
 const old=process.env.OPENAI_API_KEY;process.env.OPENAI_API_KEY='test-only-not-a-secret';
 try{const r=await generate({schema,instructions:'test',input:{text:'hello'}},{mode:'live',fetcher:async(url,options)=>{
  assert.equal(url,'https://api.openai.com/v1/responses');const b=JSON.parse(options.body);assert.equal(b.store,false);assert.equal(b.text.format.strict,true);
  return new Response(JSON.stringify({status:'completed',output:[{content:[{type:'output_text',text:'{"message":"ok"}'}]}]}),{status:200});
 }});assert.equal(r.engine,'openai');assert.equal(r.data.message,'ok');}finally{if(old===undefined)delete process.env.OPENAI_API_KEY;else process.env.OPENAI_API_KEY=old;}
});
test('adapter: rejects malformed output, incomplete output and provider errors',async()=>{
 const old=process.env.OPENAI_API_KEY;process.env.OPENAI_API_KEY='test';
 try{for(const [status,data] of [[200,{output:[{content:[{type:'output_text',text:'{"message":7}'}]}]}],[200,{status:'incomplete'}],[429,{error:{message:'SECRET raw error'}}]]){
  await assert.rejects(generate({schema,instructions:'test',input:{}},{mode:'live',fetcher:async()=>new Response(JSON.stringify(data),{status})}),e=>e.status>=400&&!e.message.includes('SECRET'));
 }}finally{if(old===undefined)delete process.env.OPENAI_API_KEY;else process.env.OPENAI_API_KEY=old;}
});
test('HTTP: static allowlist, CSP, malformed JSON and cross-origin protection',async()=>{
 const server=createServer();server.listen(0,'127.0.0.1');await once(server,'listening');const base='http://127.0.0.1:'+server.address().port;
 try{
  const page=await fetch(base);assert.equal(page.status,200);assert.match(page.headers.get('content-security-policy'),/script-src 'self'/);
  for(const p of ['/.env.local','/src/ai.js','/data/catalog.json','/../.env.local'])assert.equal((await fetch(base+p)).status,404);
  assert.equal((await fetch(base+'/api/health')).status,200);
  assert.equal((await fetch(base+'/api/nope',{method:'POST',headers:{'Content-Type':'application/json','Origin':'https://attacker.invalid'},body:'{}'})).status,403);
  assert.equal((await fetch(base+'/api/nope',{method:'POST',headers:{'Content-Type':'application/json'},body:'not-json'})).status,400);
  assert.equal((await fetch(base+'/api/nope',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:'a'.repeat(17000)})})).status,413);
 }finally{server.close();server.closeAllConnections();}
});
