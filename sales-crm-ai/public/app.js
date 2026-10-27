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

let leads=[],selectedId=null,editingId=null,returnFocus;
const stages={nuevo:'Nuevo',contactado:'Contactado',propuesta:'Propuesta',ganado:'Ganado',perdido:'Perdido'};
const dateLabel=s=>new Intl.DateTimeFormat('es-CO',{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(s+'T12:00:00Z'));
function renderTable(){const q=$('#search').value.toLowerCase(),stage=$('#stage-filter').value;const shown=leads.filter(l=>(l.name+' '+l.interest).toLowerCase().includes(q)&&(!stage||l.stage===stage));$('#lead-count').textContent=`${shown.length} de ${leads.length} prospectos · Selecciona uno para ver su contexto`;
 $('#leads').innerHTML=shown.length?shown.map(l=>`<tr class="${l.id===selectedId?'selected':''}"><td><button class="btn secondary small" data-select="${l.id}">${esc(l.name)}</button><small>${esc(l.interest)}</small></td><td><span class="stage ${l.stage}">${stages[l.stage]}</span></td><td>${money(l.value)}</td><td>${dateLabel(l.next_date)}</td></tr>`).join(''):'<tr><td colspan="4">No hay prospectos para esta búsqueda.</td></tr>';
 $$('[data-select]').forEach(b=>b.addEventListener('click',()=>selectLead(Number(b.dataset.select))));
}
async function refresh(){const r=await api('/api/leads');leads=r.leads;for(const [key,value]of Object.entries(r.metrics))$('#metric-'+key).textContent=['pipeline','won'].includes(key)?money(value):value;renderTable();}
function selectLead(id){selectedId=id;renderTable();const l=leads.find(l=>l.id===id);if(!l)return;
 $('#lead-detail').innerHTML=`<span class="stage ${l.stage}">${stages[l.stage]}</span><h2 class="result-section">${esc(l.name)}</h2><p class="summary">${esc(l.interest)}</p><div class="source"><h3>Contexto registrado</h3><p>${esc(l.notes||'Sin notas todavía.')}</p></div><p class="hint">Seguimiento: ${dateLabel(l.next_date)} · ${money(l.value)}</p><div class="actions result-section"><button class="btn secondary small" id="edit-lead">Editar registro</button><button class="btn danger small" id="delete-lead">Eliminar</button></div><button class="btn full" id="analyze">✦ Preparar seguimiento con IA</button><div id="analysis"></div>`;
 $('#edit-lead').addEventListener('click',()=>openModal(l));
 $('#delete-lead').addEventListener('click',async()=>{if(!confirm(`¿Eliminar el prospecto ${l.name}?`))return;try{await api('/api/leads/'+l.id,{},'DELETE');selectedId=null;$('#lead-detail').innerHTML='<p class="summary">Prospecto eliminado. Selecciona otro para continuar.</p>';await refresh();toast('Prospecto eliminado.');}catch(e){showError(e.message);}});
 $('#analyze').addEventListener('click',()=>busy($('#analyze'),async()=>{const r=await api('/api/leads/'+l.id+'/analyze',{});$('#analysis').innerHTML=`<div class="drawer">${engineBadge(r)}<h3 class="result-section">Resumen del contexto</h3><p class="summary">${esc(r.summary)}</p><h3>Próxima acción sugerida</h3><p class="summary">${esc(r.nextAction)}</p><h3 class="result-section">Borrador de seguimiento</h3><div class="result-text">${esc(r.message)}</div><button class="btn secondary small" id="copy-followup">Copiar borrador</button><h3 class="result-section">Datos por confirmar</h3>${list(r.missing)}<p class="hint">No se ha enviado ningún mensaje. Revisa el borrador antes de usarlo.</p></div>`;$('#copy-followup').addEventListener('click',()=>copy(r.message));}));
}
function openModal(lead){editingId=lead?.id||null;returnFocus=document.activeElement;$('#lead-form').reset();$('#modal-title').textContent=lead?'Editar prospecto':'Nuevo prospecto';$('#next_date').value=new Date().toISOString().slice(0,10);if(lead)for(const k of ['name','profession','interest','stage','value','next_date','notes'])$('#lead-form').elements[k].value=lead[k];$('#modal-error').classList.add('hidden');$('#lead-modal').classList.remove('hidden');$('#name').focus();}
function closeModal(){$('#lead-modal').classList.add('hidden');returnFocus?.focus();}
$('#new-lead').addEventListener('click',()=>openModal());$('#close-modal').addEventListener('click',closeModal);
$('#lead-modal').addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();if(e.key==='Tab'){const f=[...$('#lead-modal').querySelectorAll('button,input,select,textarea')].filter(x=>!x.disabled);const a=f[0],z=f.at(-1);if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}});
$('#lead-form').addEventListener('submit',async e=>{e.preventDefault();const b=Object.fromEntries(new FormData(e.target));b.value=Number(b.value);const button=$('#save-lead');button.disabled=true;try{const l=await api('/api/leads'+(editingId?'/'+editingId:''),b,editingId?'PATCH':'POST');closeModal();await refresh();selectLead(l.id);toast('Prospecto guardado.');}catch(e){$('#modal-error').textContent=e.message;$('#modal-error').classList.remove('hidden');}finally{button.disabled=false;}});
$('#search').addEventListener('input',renderTable);$('#stage-filter').addEventListener('change',renderTable);
$('#reference-content').innerHTML='<section class="panel"><div class="panel-head"><h2>Un flujo comercial trazable</h2></div><div class="panel-body"><div class="source"><h3>1. Registra</h3><p>Crea un prospecto con interés, valor, etapa y fecha de seguimiento. SQLite guarda cada cambio en el servidor.</p></div><div class="source"><h3>2. Organiza</h3><p>Busca por nombre o interés, filtra etapas y actualiza el contexto. Las métricas se calculan a partir de los registros.</p></div><div class="source"><h3>3. Prepara el seguimiento</h3><p>La IA recibe el contexto del prospecto seleccionado y propone resumen, próxima acción y borrador. No recibe los demás prospectos.</p></div><div class="source"><h3>4. Revisa y actúa</h3><p>Una persona revisa el texto y decide cómo contactar. El sistema no envía mensajes ni confirma pagos.</p></div><p class="summary">Las ventas ganadas son la suma de los valores registrados en esa etapa; no se verifican contra un sistema de pagos. Este CRM es de un solo usuario y requiere autenticación antes de uso público.</p></div></section>';
try{await refresh();}catch(e){showError(e.message);}
