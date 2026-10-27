import http from 'node:http';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,resolve,extname} from 'node:path';
import {parseArgs} from 'node:util';
import {config} from './config.js';
import {AppError} from './ai.js';
import {handle,close} from './domain.js';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
for(const env of [resolve(root,'.env.local'),resolve(root,'../.env.local')]) {
  if(existsSync(env)) {
    const prior={...process.env};process.loadEnvFile(env);
    for(const [k,v] of Object.entries(prior))process.env[k]=v;
  }
}
const headers={'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY',
  'Content-Security-Policy':"default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"};
const allowed=new Map([['/','index.html'],['/app.js','app.js'],['/style.css','style.css'],['/favicon.svg','favicon.svg']]);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml'};
export function createServer() {
 const buckets=new Map();
 return http.createServer(async(req,res)=>{
  for(const [k,v] of Object.entries(headers))res.setHeader(k,v);
  const json=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
  try {
   const url=new URL(req.url,'http://localhost');
   if(req.method==='GET'&&url.pathname==='/api/health')return json(200,{ok:true,app:config.name,kind:config.kind,mode:process.env.AI_MODE || 'demo',configured:!!process.env.OPENAI_API_KEY});
   if(url.pathname.startsWith('/api/')){
    if(!['GET','POST','PATCH','DELETE'].includes(req.method))return json(405,{error:'Método no permitido.'});
    if(req.method!=='GET') {
     // Cross-origin mutation protection for this loopback-only portfolio server.
     if(req.headers.origin && new URL(req.headers.origin).host!==req.headers.host)throw new AppError('Origen no permitido.',403);
     if(!req.headers['content-type']?.startsWith('application/json'))throw new AppError('Se requiere application/json.',415);
     const now=Date.now(),ip=req.socket.remoteAddress;
     for(const [key,b] of buckets)if(now-b.start>600000)buckets.delete(key);
     const bucket=buckets.get(ip)||{start:now,count:0};
     if(++bucket.count>40)throw new AppError('Demasiadas solicitudes. Intenta en unos minutos.',429);
     buckets.set(ip,bucket);
    }
    let body={};
    if(req.method!=='GET'){
     let size=0;const chunks=[];
     for await(const chunk of req){size+=chunk.length;if(size>16384)throw new AppError('Solicitud demasiado grande.',413);chunks.push(chunk);}
     try{body=JSON.parse(Buffer.concat(chunks).toString()||'{}');}catch{throw new AppError('JSON inválido.');}
     if(!body || typeof body!=='object'||Array.isArray(body))throw new AppError('Se requiere un objeto JSON.');
    }
    const result=await handle({method:req.method,path:url.pathname,body,query:url.searchParams});
    return json(result.status||200,result.data??result);
   }
   if(req.method!=='GET'||!allowed.has(url.pathname))return json(404,{error:'Recurso no encontrado.'});
   const file=resolve(root,'public',allowed.get(url.pathname));
   res.writeHead(200,{'Content-Type':mime[extname(file)],'Cache-Control':'no-cache'});res.end(readFileSync(file));
  } catch(e){json(e instanceof AppError?e.status:500,{error:e instanceof AppError?e.message:'Ocurrió un error interno.'});}
 });
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const {values}=parseArgs({options:{host:{type:'string'},port:{type:'string'},strictPort:{type:'boolean'}},strict:true});
 const server=createServer();const port=Number(values.port||process.env.PORT||config.port);const host=values.host||process.env.HOST||'127.0.0.1';
 server.listen(port,host,()=>console.log(`${config.name}: http://${host}:${port} · ${process.env.AI_MODE||'demo'}`));
 const stop=()=>server.close(()=>{close();process.exit(0);});process.on('SIGINT',stop);process.on('SIGTERM',stop);
}
