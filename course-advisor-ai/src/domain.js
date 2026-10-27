import {readFileSync} from 'node:fs';
import {generate,AppError,objectSchema,str,strings} from './ai.js';
export const catalog=JSON.parse(readFileSync(new URL('../data/catalog.json',import.meta.url),'utf8'));
export const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export const money=n=>new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(n);
export function selectBundle({profession,goal,budget,maxHours}) {
 if(!['odontologia','medicina'].includes(profession))throw new AppError('Selecciona una profesión válida.');
 if(typeof goal!=='string'||goal.trim().length<3||goal.length>1200)throw new AppError('Describe tu objetivo entre 3 y 1200 caracteres.');
 if(!Number.isSafeInteger(budget)||budget<0||budget>10000000)throw new AppError('Presupuesto inválido.');
 if(!Number.isSafeInteger(maxHours)||maxHours<0||maxHours>500)throw new AppError('Horas disponibles inválidas.');
 const words=normalize(goal).split(/\W+/).filter(w=>w.length>2);
 const synonyms={inteligencia:'ia',artificial:'ia',fotografias:'fotografia',fotografico:'fotografia',articulos:'investigacion',cientifica:'investigacion',cientificos:'investigacion',administrativa:'administracion',administrativas:'administracion',organizar:'gestion'};
 const tokens=new Set(words.map(w=>synonyms[w]||w));
 const eligible=catalog.filter(c=>[profession,'ambas'].includes(c.profession)).map(c=>({...c,score:c.tags.reduce((n,t)=>n+(tokens.has(t)?1:0),0)})).filter(c=>c.score>0);
 let best={items:[],score:0,total:0,hours:0};
 function visit(i,items,score,total,hours){
  if(total>budget||hours>maxHours||items.length>3)return;
  if(score>best.score || (score===best.score&&score>0&&total<best.total))best={items:[...items],score,total,hours};
  if(items.length===3)return;
  for(let j=i;j<eligible.length;j++){const c=eligible[j];visit(j+1,[...items,c],score+c.score,c.price+total,c.hours+hours);}
 }
 visit(0,[],0,0,0);return best;
}
export async function recommend(body,options) {
 const bundle=selectBundle(body);
 if(!bundle.items.length)return {engine:'rules',items:[],total:0,hours:0,summary:'No encontramos una combinación que cubra tu objetivo, presupuesto y tiempo.',reasons:[],nextSteps:['Ajusta el presupuesto, las horas o consulta con un asesor.'],proposal:'',model:null};
 const schema=objectSchema({summary:str,reasons:strings,nextSteps:strings});
 const result=await generate({schema,instructions:'Eres asesor comercial de formación continua. Explica el paquete YA VALIDADO; no cambies productos ni propongas descuentos. No inventes acreditaciones, certificaciones ni resultados clínicos. No cites precios: el servidor los añadirá. Cada motivo debe referirse al objetivo y a un producto incluido.',
 input:{profile:body,validatedBundle:bundle.items.map(({score,...c})=>c)},demo:()=>({summary:`Una ruta de formación enfocada en: ${body.goal.trim().replace(/[.!?]+$/,'')}.`,reasons:bundle.items.map(c=>`${c.title}: coincide con ${c.tags.filter(t=>normalize(body.goal).includes(t)).join(', ')||'tu objetivo de aprendizaje'}.`),nextSteps:['Revisa el contenido del paquete con un asesor antes de confirmar tu compra.']})},options);
 const items=bundle.items.map(({score,...c})=>c);
 return {...result.data,engine:result.engine,model:result.model,items,total:bundle.total,hours:bundle.hours,
 proposal:`Hola. Según tu objetivo de formación, te propongo este paquete:\n\n${items.map(c=>`• ${c.title} — ${money(c.price)}`).join('\n')}\n\nTotal: ${money(bundle.total)} · ${bundle.hours} horas de cursos.\nCatálogo ficticio de demostración. ¿Quieres revisar el contenido de cada recurso?`};
}
export async function handle({method,path,body}){
 if(method==='GET'&&path==='/api/catalog')return {items:catalog};
 if(method==='POST'&&path==='/api/recommend')return recommend(body);
 throw new AppError('Ruta no encontrada.',404);
}
export const close=()=>{};
