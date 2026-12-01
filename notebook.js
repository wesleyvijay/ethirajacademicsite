const storeKey = 'ethiraj-notebook-v1';
const labels = {aptitude:'Aptitude', python:'Python lab', concept:'Concept checks'};
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const text = (value, limit) => typeof value === 'string' ? value.slice(0,limit) : '';
let search = '', category = 'all', retryLab = null, installed = false, noticeTimer;
const retryChoices = new Map();
const reasonDrafts = new Map();

export function sourceCategory(hash) {
  if (/^#aptitude(?:\/review(?:\/\d+)?)?$/.test(hash)) return 'aptitude';
  if (/^#lab\/(?:[1-9]|1[0-5])$/.test(hash)) return 'python';
  if (/^#(?:practice|exams)(?:\/[a-z0-9-]+){0,3}$/.test(hash) || /^#unit\/[1-5]\/[0-3]$/.test(hash)) return 'concept';
  return null;
}
function validTable(value) {
  if(!value || !Array.isArray(value.rows)) return null;
  const headers=value.headers || value.columns;
  if(!Array.isArray(headers) || headers.length<2 || headers.length>12 || value.rows.length>100) return null;
  if(!value.rows.every(row => Array.isArray(row) && row.length===headers.length)) return null;
  const safeCell=value=>String(value ?? '').slice(0,240);
  return {headers:headers.map(safeCell),rows:value.rows.map(row=>row.map(safeCell)),caption:text(value.caption||value.title,280)};
}
function validRetry(value,source) {
  if(!value || typeof value!=='object')return null;
  if(source==='python' && typeof value.input==='string' && typeof value.expected==='string'){
    return {kind:'python',input:value.input.slice(0,10000),expected:value.expected.slice(0,8000)};
  }
  if(!Array.isArray(value.options) || value.options.length<2 || value.options.length>12 ||
    !value.options.every(o=>typeof o==='string' && o.length>0) || !Number.isInteger(value.answer) || value.answer<0 ||
    value.answer>=value.options.length || !text(value.question,3500).trim())return null;
  return {kind:'question',question:text(value.question,3500),options:value.options.map(o=>text(o,1800)),answer:value.answer,table:validTable(value.table)};
}
export function notebookEntry(data, now=Date.now()) {
  if(!data || typeof data!=='object')return null;
  const source=sourceCategory(data.sourceHash);
  const prompt=text(data.prompt,5500).trim(), key=text(data.key,400).trim();
  if(!source || !prompt || !key || typeof data.correction!=='string')return null;
  return {
    key,sourceHash:data.sourceHash,source,title:text(data.title,240).trim()||labels[source],prompt,
    chosen:text(data.chosen,4000),correction:text(data.correction,7500),
    retry:validRetry(data.retry,source),reason:text(data.reason,3500),savedAt:Number.isFinite(data.savedAt)?data.savedAt:now
  };
}
export function readNotebook(storage) {
  const raw=storage.getItem(storeKey);
  if(raw===null)return [];
  let value;
  try{value=JSON.parse(raw);}catch{throw Error('This browser’s notebook could not be read. Its saved copy has been preserved.');}
  if(value?.version!==1 || !Array.isArray(value.entries))throw Error('This browser’s notebook format is unavailable.');
  return value.entries.map(entry=>notebookEntry(entry)).filter(Boolean);
}
export function saveNotebookEntry(storage,data) {
  const entry=notebookEntry({...data,reason:'',savedAt:Date.now()});
  if(!entry)throw Error('Only public practice questions and Python lab exercises can be saved.');
  const entries=readNotebook(storage);
  if(entries.some(item=>item.key===entry.key && item.sourceHash===entry.sourceHash))return false;
  storage.setItem(storeKey,JSON.stringify({version:1,entries:[entry,...entries]}));
  return true;
}
export function updateNotebookEntry(storage,key,sourceHash,reason) {
  const entries=readNotebook(storage),index=entries.findIndex(e=>e.key===key && e.sourceHash===sourceHash);
  if(index===-1)return false;
  if(reason===null)entries.splice(index,1);
  else entries[index].reason=text(reason,3500);
  storage.setItem(storeKey,JSON.stringify({version:1,entries}));
  return true;
}
export function notebookMatches(entry,term,group) {
  return (group==='all' || entry.source===group) && (!term.trim() || [entry.title,entry.prompt,entry.chosen,entry.reason].join(' ').toLocaleLowerCase().includes(term.trim().toLocaleLowerCase()));
}
function lockWrite(action) {
  if(globalThis.navigator?.locks?.request)return navigator.locks.request(storeKey,action);
  return Promise.resolve().then(action);
}
function notify(message,link=false) {
  let toast=document.getElementById('nb-feedback');
  if(!toast){toast=document.createElement('aside');toast.id='nb-feedback';toast.className='nb-feedback';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');document.body.append(toast);}
  toast.hidden=false;toast.replaceChildren(document.createTextNode(message));
  if(link){const a=document.createElement('a');a.href='#notebook';a.textContent='Open notebook';a.onclick=()=>{toast.hidden=true};toast.append(a);}
  clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{toast.hidden=true;},7000);
}
function failure(error){return /notebook|public practice/i.test(error.message)?error.message:'Browser storage is unavailable or full. The change could not be saved.';}
function keyFor(entry){return JSON.stringify([entry.sourceHash,entry.key]);}
function tableHtml(table) {
  if(!table)return '';
  return '<div class="nb-table"><table><caption>'+escape(table.caption||'Question data')+'</caption><thead><tr>'+table.headers.map(h=>'<th scope="col">'+escape(h)+'</th>').join('')+'</tr></thead><tbody>'+table.rows.map(row=>'<tr>'+row.map(cell=>'<td>'+escape(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function retryHtml(entry,i) {
  const retry=entry.retry;
  if(!retry)return '<a class="btn secondary small" href="'+escape(entry.sourceHash)+'">Open source exercise</a>';
  if(retry.kind==='python')return '<div class="nb-retry"><h3>Reproduce the test</h3><div class="nb-inputs"><div>Test input<pre>'+escape(retry.input||'(empty)')+'</pre></div><div>Expected output<pre>'+escape(retry.expected||'(empty)')+'</pre></div></div><a class="btn secondary small" data-nb-lab href="'+escape(entry.sourceHash)+'">Retry in Python lab</a></div>';
  const picked=retryChoices.get(keyFor(entry));
  return '<div class="nb-retry"><fieldset><legend>Retry the question</legend><p>'+escape(retry.question)+'</p>'+tableHtml(retry.table)+retry.options.map((option,j)=>'<label class="nb-option"><input type="radio" name="nb-retry-'+i+'" value="'+j+'" '+(picked?.choice===j?'checked':'')+'><span>'+escape(option)+'</span></label>').join('')+'</fieldset><button class="btn secondary small" data-nb-check>Check retry</button><p role="status" data-nb-result>'+escape(picked?.message||'')+'</p></div>';
}
function card(entry,i) {
  const alias=keyFor(entry);
  return '<article class="nb-card" data-index="'+i+'"><div class="nb-card-head"><div><span class="nb-subject">'+labels[entry.source]+'</span><h2>'+escape(entry.title)+'</h2></div><button class="nb-remove" data-nb-remove type="button" aria-label="Remove '+escape(entry.title)+' from notebook">Remove</button></div><p class="nb-prompt">'+escape(entry.prompt)+'</p>'+
    '<details class="nb-correction"><summary>Reveal correction</summary><h3>Your original answer</h3><p>'+escape(entry.chosen||'Unanswered')+'</p><h3>Correction</h3><p>'+escape(entry.correction||'Review the original exercise.')+'</p></details>'+
    '<label class="nb-reason" for="nb-reason-'+i+'">My reasoning</label><textarea class="field" rows="2" id="nb-reason-'+i+'" maxlength="3500" placeholder="What went wrong? What will you check next time?">'+escape(reasonDrafts.get(alias)??entry.reason)+'</textarea><div class="nb-reason-actions"><button class="btn ghost small" data-nb-reason>Save reasoning</button><span aria-live="polite" data-nb-status></span></div>'+retryHtml(entry,i)+'</article>';
}
export function notebookPage() {
  return '<section class="notebook" aria-labelledby="nb-title"><a class="back" href="#home">Dashboard</a><header><h1 id="nb-title">Mistake notebook</h1><p>Revisit questions and failed tests you chose to save on this browser.</p></header><div class="nb-filters"><label>Search notebook<input type="search" maxlength="200" class="field" id="nb-search" placeholder="Question, topic or reasoning" value="'+escape(search)+'"></label><label>Subject<select class="field" id="nb-filter">'+Object.entries({all:'All subjects',...labels}).map(([id,name])=>'<option value="'+id+'" '+(category===id?'selected':'')+'>'+name+'</option>').join('')+'</select></label></div><p id="nb-count" role="status"></p><div id="nb-list"></div></section>';
}
function paintNotebook() {
  const root=document.getElementById('nb-list');if(!root)return;
  let entries;
  try{entries=readNotebook(localStorage);}catch(error){document.getElementById('nb-count').textContent=failure(error);root.replaceChildren();return;}
  const matches=entries.filter(row=>notebookMatches(row,search,category));
  document.getElementById('nb-count').textContent=entries.length?(matches.length===entries.length?entries.length+' saved '+(entries.length===1?'entry':'entries'):matches.length+' of '+entries.length+' saved entries'):'';
  if(!matches.length){
    root.innerHTML=entries.length?'<p class="nb-empty">No entries match these filters.</p>':'<div class="nb-empty"><h2>Your notebook is empty</h2><p>Choose “Save to mistake notebook” after reviewing a practice answer or a failed Python test.</p><a class="btn secondary small" href="#aptitude">Open aptitude practice</a> <a class="btn ghost small" href="#labs">Open Python labs</a></div>';
    return;
  }
  root.innerHTML=matches.map(card).join('');
  root.oninput=event=>{
    const article=event.target.closest('[data-index]');if(!article || !event.target.matches('textarea'))return;
    const entry=matches[Number(article.dataset.index)];if(entry)reasonDrafts.set(keyFor(entry),event.target.value);
  };
  root.onchange=event=>{
    if(!event.target.matches('input[type=radio]'))return;
    const article=event.target.closest('[data-index]'),entry=matches[Number(article?.dataset.index)];
    if(!entry)return;
    retryChoices.set(keyFor(entry),{choice:Number(event.target.value),message:''});
    article.querySelector('[data-nb-result]').textContent='';
  };
  root.onclick=async event=>{
    const button=event.target.closest('button,a[data-nb-lab]'), article=button?.closest('[data-index]');
    if(!article)return;
    const entry=matches[Number(article.dataset.index)],status=article.querySelector('[data-nb-status]'),alias=keyFor(entry);
    if(button.hasAttribute('data-nb-check')){
      const checked=article.querySelector('input[type=radio]:checked'), result=article.querySelector('[data-nb-result]');
      if(!checked){result.textContent='Select an answer first.';return;}
      const choice=Number(checked.value),message=choice===entry.retry.answer?'Correct. You can add what helped to your reasoning.':'Try again or reveal the correction.';
      result.textContent=message;retryChoices.set(alias,{choice,message});return;
    }
    if(button.hasAttribute('data-nb-lab')){retryLab=entry;return;}
    if(button.hasAttribute('data-nb-remove')){
      button.textContent='Confirm removal';button.setAttribute('aria-label','Confirm removal of '+entry.title);button.setAttribute('data-nb-confirm','');button.removeAttribute('data-nb-remove');
      const cancel=document.createElement('button');cancel.type='button';cancel.className='nb-remove';cancel.textContent='Cancel';cancel.dataset.nbCancel='';
      button.after(cancel);return;
    }
    if(button.hasAttribute('data-nb-cancel')){
      const confirm=article.querySelector('[data-nb-confirm]');confirm.textContent='Remove';confirm.setAttribute('aria-label','Remove '+entry.title+' from notebook');confirm.dataset.nbRemove='';confirm.removeAttribute('data-nb-confirm');button.remove();confirm.focus();return;
    }
    const removing=button.hasAttribute('data-nb-confirm');
    if(!removing && !button.hasAttribute('data-nb-reason'))return;
    button.disabled=true;
    try{
      const reason=removing?null:article.querySelector('textarea').value;
      const changed=await lockWrite(()=>updateNotebookEntry(localStorage,entry.key,entry.sourceHash,reason));
      reasonDrafts.delete(alias);
      if(removing||!changed){retryChoices.delete(alias);paintNotebook();notify(changed?'Entry removed.':'This entry was removed in another tab.');}
      else status.textContent='Reasoning saved on this browser.';
    }catch(error){status.textContent=failure(error);}
    finally{button.disabled=false;}
  };
}
function applyLabRetry() {
  if(!retryLab)return;
  const entry=retryLab;retryLab=null;
  if(location.hash!==entry.sourceHash)return;
  const input=document.getElementById('stdin');
  if(!input || entry.retry?.kind!=='python')return;
  input.value=entry.retry.input;input.dispatchEvent(new Event('input',{bubbles:true}));
  const hint=document.createElement('p');hint.className='nb-lab-hint';hint.setAttribute('role','status');
  const back=document.createElement('a');back.href='#notebook';back.textContent='Return to notebook';
  hint.append(document.createTextNode('Your saved test input is ready. Use Run code, then compare the output with '+(entry.retry.expected||'(empty)')+'. '),back);
  input.after(hint);
}
export function mountNotebook() {
  if(!installed){
    installed=true;
    window.addEventListener('ethiraj:save-mistake',async event=>{
      if(/^#(?:recorded|review|faculty|classroom)(?:\/|$)/.test(location.hash))return;
      try{
        const added=await lockWrite(()=>saveNotebookEntry(localStorage,event.detail));
        notify(added?'Saved to your mistake notebook.':'Already in your mistake notebook.',true);paintNotebook();
      }catch(error){notify(failure(error));}
    });
    window.addEventListener('storage',event=>{
      if(event.key===storeKey || event.key===null){if(!event.newValue){reasonDrafts.clear();retryChoices.clear();}paintNotebook();}
    });
  }
  applyLabRetry();
  const filter=document.getElementById('nb-filter'), field=document.getElementById('nb-search');if(!filter||!field)return;
  field.oninput=()=>{search=field.value;paintNotebook();};
  filter.onchange=()=>{category=filter.value;paintNotebook();};
  paintNotebook();
}
