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

let result;
$('#example').addEventListener('click',()=>{$('#profession').value='odontologia';$('#goal').value='Quiero aprender fotografía dental y marketing digital para mi consulta.';$('#budget').value='400000';$('#maxHours').value='16';$('#goal').focus();});
$('#advisor-form').addEventListener('submit',e=>{e.preventDefault();busy($('#generate'),async()=>{
 const form=Object.fromEntries(new FormData(e.target));form.budget=Number(form.budget);form.maxHours=Number(form.maxHours);
 result=await api('/api/recommend',form);
 $('#result').innerHTML=`${engineBadge(result)}<p class="summary">${esc(result.summary)}</p>${result.items.map(c=>`<div class="product"><div class="product-icon">${c.kind==='Libro'?'▤':'▷'}</div><div><h3>${esc(c.title)}</h3><p>${esc(c.kind)} · ${c.hours?c.hours+' horas':'Lectura autónoma'}</p></div><span class="price">${money(c.price)}</span></div>`).join('')}${result.items.length?`<div class="total"><div>Inversión total<br><small>${result.hours} h de cursos · ${result.items.length} recursos</small></div><strong>${money(result.total)}</strong></div><div class="result-section"><h3>Por qué este paquete</h3>${list(result.reasons)}</div>`:''}<div class="result-section"><h3>Próximo paso</h3>${list(result.nextSteps)}</div>${result.proposal?'<button class="btn full" id="copy-proposal">Copiar propuesta para WhatsApp</button>':''}<div class="note">◈ <span>Catálogo ficticio. No acredita competencias clínicas ni representa una oferta de venta real.</span></div>`;
 $('#copy-proposal')?.addEventListener('click',()=>copy(result.proposal));
 });});
try{const {items}=await api('/api/catalog');$('#reference-content').innerHTML=`<div class="split-head"><h2>Catálogo de demostración</h2><span class="badge">${items.length} RECURSOS</span></div><p class="summary">Precios ficticios en COP. Los libros no consumen horas de curso; su lectura requiere tiempo adicional.</p><div class="catalog-grid">${items.map(c=>`<article class="panel catalog-item"><span class="badge">${esc(c.kind)} · ${c.profession==='ambas'?'Salud':esc(c.profession)}</span><h3>${esc(c.title)}</h3><p>${c.hours?c.hours+' horas':'Lectura autónoma'} · ${esc(c.id)}</p><strong>${money(c.price)}</strong></article>`).join('')}</div>`;}catch(e){showError(e.message);}
