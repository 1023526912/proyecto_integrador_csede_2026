import {DatabaseSync} from 'node:sqlite';
import {mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {generate,AppError,objectSchema,str,strings} from './ai.js';
export const stages=['nuevo','contactado','propuesta','ganado','perdido'];
let db;
export function database(){
 if(db)return db;
 const dir=fileURLToPath(new URL('../var/',import.meta.url));mkdirSync(dir,{recursive:true});
 db=new DatabaseSync(process.env.DB_PATH||dir+'crm.sqlite');
 db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS leads(id INTEGER PRIMARY KEY, name TEXT NOT NULL, profession TEXT NOT NULL, interest TEXT NOT NULL, value INTEGER NOT NULL CHECK(value>=0), stage TEXT NOT NULL, next_date TEXT NOT NULL, notes TEXT NOT NULL, created_at TEXT NOT NULL); CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);');
 return db;
}
export function seed(){
 const d=database();if(d.prepare("SELECT value FROM settings WHERE key='seeded'").get())return;
 if(d.prepare('SELECT count(*) as n FROM leads').get().n){d.prepare("INSERT INTO settings VALUES('seeded','1')").run();return;}
 const date=new Date().toISOString().slice(0,10);
 for(const row of [['Laura Demo','odontologia','Fotografía y marketing dental',368000,'propuesta','Le interesan cursos cortos. Solicitó un resumen del contenido.'],['Mateo Ejemplo','medicina','Gestión de consulta médica',219000,'contactado','Pide información sobre tiempo de acceso. No se ha confirmado ningún pago.'],['Sara Prueba','odontologia','Herramientas de IA',159000,'nuevo','Quiere aprender a organizar tareas administrativas.'],['Daniel Demo','medicina','Lectura crítica de artículos',199000,'ganado','Venta ficticia para mostrar métricas.']])d.prepare('INSERT INTO leads(name,profession,interest,value,stage,next_date,notes,created_at) VALUES(?,?,?,?,?,?,?,?)').run(row[0],row[1],row[2],row[3],row[4],date,row[5],new Date().toISOString());
 d.prepare("INSERT INTO settings VALUES('seeded','1')").run();
}
export function validateLead(body){
 const fields={name:80,interest:500,notes:3000};
 for(const [f,max] of Object.entries(fields))if(typeof body[f]!=='string'||body[f].length>max||(f!=='notes'&&!body[f].trim()))throw new AppError(`Campo ${f} inválido.`);
 if(!['odontologia','medicina','otra'].includes(body.profession))throw new AppError('Profesión inválida.');
 if(!stages.includes(body.stage))throw new AppError('Etapa inválida.');
 if(!Number.isSafeInteger(body.value)||body.value<0||body.value>100000000)throw new AppError('Valor inválido.');
 if(typeof body.next_date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(body.next_date)||Number.isNaN(Date.parse(body.next_date))||new Date(body.next_date).toISOString().slice(0,10)!==body.next_date)throw new AppError('Fecha inválida.');
 return {...body,name:body.name.trim(),interest:body.interest.trim(),notes:body.notes.trim()};
}
export function list(){seed();return database().prepare('SELECT * FROM leads ORDER BY id DESC').all();}
export function create(body){const b=validateLead(body);const r=database().prepare('INSERT INTO leads(name,profession,interest,value,stage,next_date,notes,created_at) VALUES(?,?,?,?,?,?,?,?)').run(b.name,b.profession,b.interest,b.value,b.stage,b.next_date,b.notes,new Date().toISOString());return database().prepare('SELECT * FROM leads WHERE id=?').get(Number(r.lastInsertRowid));}
export function metrics(leads){const active=leads.filter(l=>!['ganado','perdido'].includes(l.stage));const today=new Date().toISOString().slice(0,10);return {total:leads.length,pipeline:active.reduce((n,l)=>n+l.value,0),won:leads.filter(l=>l.stage==='ganado').reduce((n,l)=>n+l.value,0),due:active.filter(l=>l.next_date<=today).length};}
export async function analyze(lead,options){
 const {name,profession,interest,stage,notes}=lead;
 const result=await generate({schema:objectSchema({summary:str,nextAction:str,message:str,missing:strings}),instructions:'Eres un asistente de seguimiento comercial de recursos educativos. Resume solo hechos del registro. Separa hechos de datos faltantes. No inventes conversaciones, consentimiento, compras, urgencias, certificados ni ofertas. Sugiere UNA acción razonable para el estado actual; no contactes a nadie. El mensaje es borrador y no debe mencionar información no confirmada.',input:{name,profession,interest,stage,notes},demo:()=>({summary:`${name} está en etapa ${stage}. Interés registrado: ${interest}. ${notes}`,nextAction:stage==='ganado'?'Verificar que haya recibido el acceso antes de proponer nuevos recursos.':stage==='perdido'?'Revisar el motivo de cierre antes de considerar un nuevo contacto.':'Confirmar el objetivo de formación y resolver las preguntas pendientes.',message:`Hola, ${name}. Quisiera dar seguimiento a tu interés en ${interest}. ¿Tienes alguna pregunta sobre el contenido que podamos revisar?`,missing:['Confirmar disponibilidad de tiempo.','Verificar las condiciones del recurso en el catálogo.']})},options);
 return {...result.data,engine:result.engine,model:result.model};
}
export async function handle({method,path,body}){
 if(method==='GET'&&path==='/api/leads'){const leads=list();return {leads,metrics:metrics(leads)};}
 if(method==='POST'&&path==='/api/leads')return {status:201,data:create(body)};
 const match=path.match(/^\/api\/leads\/([1-9]\d*)(\/analyze)?$/);
 if(match){const id=Number(match[1]);if(!Number.isSafeInteger(id))throw new AppError('ID inválido.');const lead=database().prepare('SELECT * FROM leads WHERE id=?').get(id);if(!lead)throw new AppError('Cliente no encontrado.',404);
  if(method==='POST'&&match[2])return analyze(lead);
  if(method==='PATCH'&&!match[2]){const b=validateLead({...lead,...body});database().prepare('UPDATE leads SET name=?,profession=?,interest=?,value=?,stage=?,next_date=?,notes=? WHERE id=?').run(b.name,b.profession,b.interest,b.value,b.stage,b.next_date,b.notes,id);return database().prepare('SELECT * FROM leads WHERE id=?').get(id);}
  if(method==='DELETE'&&!match[2]){database().prepare('DELETE FROM leads WHERE id=?').run(id);return {deleted:true};}
 }
 throw new AppError('Ruta no encontrada.',404);
}
export function close(){if(db){db.close();db=undefined;}}
