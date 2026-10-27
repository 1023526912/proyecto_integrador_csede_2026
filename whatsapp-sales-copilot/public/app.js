const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(n);
const list=items=>`<ul>${items.map(v=>`<li>${esc(v)}</li>`).join('')}</ul>`;
const engineBadge=r=>`<span class="badge">${r.engine==='openai'?'OpenAI · '+esc(r.model):r.engine==='rules'?'Reglas del catálogo':'Demo · reglas y plantillas'}</span>`;
let toastTimer;
function toast(message){$('#toast').textContent=message;$('#toast').classList.remove('hidden');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.add('hidden'),3500);}
function showError(message){$('#error').textContent=message;$('#error').classList.toggle('hidden',!message);}
async function api(path,body,method='POST'){
 const response=await fetch(path,body===undefined?{}:{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const result=await response.json();if(!response.ok)throw new Error(result.error||'No fue posible completar la solicitud.');return result;
}
async function copy(text){try{await navigator.clipboard.writeText(text);toast('Texto copiado. Revisa antes de enviarlo.');}catch{toast('Tu navegador no permite copiar. Selecciona el texto para copiarlo.');}}
async function busy(button,work){const old=button.textContent;button.disabled=true;button.textContent='Preparando...';showError('');try{await work();}catch(e){showError(e.message||'No fue posible conectar.');}finally{button.disabled=false;button.textContent=old;}}
function navigate(view){$$('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view));['workspace','reference','about'].forEach(v=>$('#'+v+'-view').classList.toggle('hidden',v!==view));}
$$('[data-view]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.view)));
let health;
try{health=await api('/api/health');$('#engine-status').innerHTML=`<span class="dot"></span>${health.mode==='live'?'IA real · OpenAI':'Modo demostración'}`;}catch(e){$('#engine-status').textContent='Sin conexión';showError('No se pudo conectar con el servidor.');}

const samples={courses:'Hola, soy odontóloga y quiero aprender a usar inteligencia artificial para organizar las tareas de mi consultorio. ¿Qué recursos tienen?',refund:'Compré un curso y quiero solicitar la devolución del dinero. ¿Cómo puedo hacerlo?',certificate:'¿El curso de fotografía dental tiene certificación oficial o acreditación?'};
$$('[data-sample]').forEach(b=>b.addEventListener('click',()=>{$('#message').value=samples[b.dataset.sample];$('#message').focus();}));
$('#support-form').addEventListener('submit',e=>{e.preventDefault();busy($('#generate'),async()=>{
 const r=await api('/api/draft',Object.fromEntries(new FormData(e.target)));
 $('#result').innerHTML=`<div class="split-head">${engineBadge(r)}<span class="badge">${esc(r.intent.replaceAll('_',' '))}</span></div><p class="summary">${esc(r.summary)}</p>${r.escalate?'<div class="warning">Requiere revisión de un asesor humano. No confirmes condiciones ni resultados antes de verificar la solicitud.</div>':''}<div class="chat-preview"><div class="chat-label">BORRADOR PARA EL CLIENTE</div><div class="bubble">${esc(r.reply).replaceAll('\n','<br>')}</div></div><div class="actions result-section"><button class="btn" id="copy-reply">Copiar respuesta</button></div><h3>Información por confirmar</h3>${list(r.questions)}<div class="result-section"><h3>Fuentes entregadas al modelo</h3>${r.sources.map(s=>`<div class="source"><span class="badge">${esc(s.id)}</span><strong> ${esc(s.title)}</strong><p>${esc(s.text)}</p></div>`).join('')}${r.products.length?`<p class="hint">Productos recuperados del catálogo: ${r.products.map(p=>esc(p.id)+' · '+esc(p.title)).join('; ')}.</p>`:''}</div><div class="note">◈ <span>Las fuentes son el contexto suministrado; no representan una verificación automática de cada frase generada.</span></div>`;
 $('#copy-reply').addEventListener('click',()=>copy(r.reply));
 });});
try{const {sources}=await api('/api/knowledge');$('#reference-content').innerHTML=`<div class="panel"><div class="panel-head"><h2>Base de conocimiento comercial</h2><span class="badge">${sources.length} FUENTES</span></div><div class="panel-body"><p class="summary">Información ficticia y explícita que delimita lo que el asistente puede ofrecer.</p>${sources.map(s=>`<article class="source"><span class="badge">${esc(s.id)}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></article>`).join('')}</div></div>`;}catch(e){showError(e.message);}
