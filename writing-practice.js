import {units} from './content.js';
import {starterGuides} from './writing-guides.js';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const markSizes=[2,8,10], wordTargets={2:50,8:200,10:500};
const draftPrefix='ethiraj-writing-draft-v1:';
const unitOptions=(selected)=>units.map(u=>'<option value="'+u.id+'" '+(u.id===selected?'selected':'')+'>Unit '+u.id+' · '+esc(u.title)+'</option>').join('');
const markOptions=(selected)=>markSizes.map(m=>'<option value="'+m+'" '+(m===selected?'selected':'')+'>'+m+' marks</option>').join('');
const sample = guide=>String(guide?.id||'').startsWith('sample-');
function content(guide){
  return {unit:guide?.unit,marks:guide?.marks,question:String(guide?.question??'').trim(),
    criteria:(Array.isArray(guide?.criteria)?guide.criteria:[]).map(c=>({text:String(c?.text??'').trim(),marks:c?.marks}))};
}
export function validWritingGuide(guide){
  const v=content(guide);
  return Number.isInteger(v.unit)&&v.unit>=1&&v.unit<=5&&markSizes.includes(v.marks)&&
    typeof guide.question==='string'&&v.question.length>=10&&v.question.length<=1500&&v.criteria.length>0&&v.criteria.length<=10&&
    v.criteria.every((c,i)=>typeof guide.criteria[i]?.text==='string'&&c.text.length>=3&&c.text.length<=600&&Number.isInteger(c.marks)&&c.marks>=1&&c.marks<=10)&&v.criteria.reduce((n,c)=>n+c.marks,0)===v.marks;
}
export function unchangedGuide(original,edited) {
  return !!original&&!!edited&&original.id===edited.id&&original.revision===edited.revision&&JSON.stringify(content(original))===JSON.stringify(content(edited));
}
function scoreValue(raw,max){
  if((typeof raw!=='number' && typeof raw!=='string') || (typeof raw==='string'&&!raw.trim()))return null;
  const n=Number(raw);
  return Number.isFinite(n)&&n>=0&&n<=max&&Number.isInteger(n*2)?n:null;
}
export function selfAssessment(guide,values){
  if(!validWritingGuide(guide)||!Array.isArray(values))return {total:0,complete:false};
  const scores=guide.criteria.map((c,i)=>scoreValue(values[i],c.marks));
  return {total:Math.min(guide.marks,scores.reduce((n,x)=>n+(x??0),0)),complete:scores.every(x=>x!==null)};
}
function readDraft(id){
  try{const data=JSON.parse(localStorage.getItem(draftPrefix+id));return data?.v===1&&typeof data.answer==='string'?data:null;}catch{return null;}
}
function storedSelection(){
  try{return JSON.parse(sessionStorage.getItem('ethiraj-writing-selection'))||{};}catch{return {};}
}
function routeChoice(){
  const [,unit,marks,id]=location.hash.slice(1).split('/');
  const remembered=storedSelection(),n=Number(unit),m=Number(marks);
  const selectedUnit=units.some(u=>u.id===n)?n:units.some(u=>u.id===remembered.unit)?remembered.unit:1;
  const selectedMarks=markSizes.includes(m)?m:(!n||n===remembered.unit)&&markSizes.includes(remembered.marks)?remembered.marks:2;
  return {unit:selectedUnit,marks:selectedMarks,id:(id||((!n||n===remembered.unit)&&(!m||m===remembered.marks)?remembered.id:''))||''};
}
function remember(guide){
  try{sessionStorage.setItem('ethiraj-writing-selection',JSON.stringify({id:guide.id,unit:guide.unit,marks:guide.marks}));}catch{}
}
const guidance = g=>sample(g)?'Sample guide · awaiting faculty review':'Faculty-approved guide';
export function writingPage(){
  const r=routeChoice();
  return '<section class="wp" id="wp-student"><a class="back" href="#exams">Practice &amp; exams</a><header><div><h1>Writing practice</h1><p>Write an answer, then use its marking guide to assess your own work.</p></div><a class="wp-link" href="#writing/faculty">Faculty review</a></header>'+
    '<div class="wp-box"><div class="wp-picks"><label>Unit<select class="field" id="wp-unit">'+unitOptions(r.unit)+'</select></label><label>Question length<select class="field" id="wp-marks">'+markOptions(r.marks)+'</select></label></div><label>Practice question<select class="field" id="wp-guide"></select></label><p class="wp-note" role="status" id="wp-source">Checking the college guide collection…</p></div><div id="wp-question"></div></section>';
}
function showDraft(guide){
  const saved=readDraft(guide.id),same=saved?.revision===guide.revision;
  const scores=same&&Array.isArray(saved.scores)?guide.criteria.map((c,i)=>scoreValue(saved.scores[i],c.marks)):guide.criteria.map(()=>null);
  return {v:1,revision:guide.revision,answer:(saved?.answer||'').slice(0,25000),revealed:!!same&&saved?.revealed===true&&!!saved.answer.trim(),scores};
}
function persistDraft(guide,draft,root){
  const note=root.querySelector('#wp-saved');
  try{localStorage.setItem(draftPrefix+guide.id,JSON.stringify(draft));if(note)note.textContent='Draft saved on this browser.';}
  catch{if(note)note.textContent='Browser storage is unavailable or full. Keep this page open or copy your answer.';}
}
function paintStudent(root,guide,draft){
  const host=root.querySelector('#wp-question');
  host.innerHTML='<article class="wp-box"><span class="wp-state">'+esc(guidance(guide))+'</span><h2>'+esc(guide.question)+'</h2><p class="wp-note">'+guide.marks+' marks · Suggested length '+wordTargets[guide.marks]+' words</p><label for="wp-answer">Your answer</label><textarea class="field" id="wp-answer" rows="8" maxlength="25000" '+(draft.revealed?'readonly':'')+'>'+esc(draft.answer)+'</textarea><div class="wp-meta"><span id="wp-words"></span><span id="wp-saved" role="status"></span></div><div class="wp-actions">'+
    (draft.revealed?'<button class="btn secondary" id="wp-revise">Revise my answer</button>':'<button class="btn" id="wp-reveal">Reveal marking guide</button>')+'</div><p id="wp-help" role="status"></p></article>'+
    (draft.revealed?'<section class="wp-box" aria-labelledby="wp-assess-title"><h2 id="wp-assess-title">Student self-assessment</h2><p>Compare your answer with each criterion and award 0 to its maximum. Half marks are available.</p><ol class="wp-rubric">'+guide.criteria.map((c,i)=>'<li><span>'+esc(c.text)+'</span><label for="wp-score-'+i+'">Marks out of '+c.marks+'</label><select id="wp-score-'+i+'" class="field" data-score="'+i+'"><option value="">Choose marks</option>'+Array.from({length:c.marks*2+1},(_,n)=>'<option value="'+n/2+'" '+(draft.scores[i]===n/2?'selected':'')+'>'+n/2+'</option>').join('')+'</select></li>').join('')+'</ol><p id="wp-total" class="wp-total" role="status"></p></section>':'');
  const answer=root.querySelector('#wp-answer'),words=root.querySelector('#wp-words');
  function wordCount(){const n=answer.value.trim()?answer.value.trim().split(/\s+/u).length:0;words.textContent=n+' '+(n===1?'word':'words');}
  wordCount();
  answer.oninput=()=>{draft.answer=answer.value;wordCount();persistDraft(guide,draft,root);};
  const reveal=root.querySelector('#wp-reveal'),revise=root.querySelector('#wp-revise');
  if(reveal)reveal.onclick=()=>{
    if(!draft.answer.trim()){root.querySelector('#wp-help').textContent='Enter your answer first.';answer.focus();return;}
    draft.revealed=true;paintStudent(root,guide,draft);persistDraft(guide,draft,root);
    root.querySelector('[data-score]')?.focus();
  };
  if(revise)revise.onclick=()=>{
    draft.revealed=false;draft.scores=guide.criteria.map(()=>null);paintStudent(root,guide,draft);persistDraft(guide,draft,root);root.querySelector('#wp-answer').focus();
  };
  function showScore(){
    const result=selfAssessment(guide,draft.scores),el=root.querySelector('#wp-total');if(!el)return;
    const completed=draft.scores.filter(x=>x!==null).length;
    el.textContent=result.complete?'Your self-assessed score: '+result.total+' / '+guide.marks:'Self-assessment so far: '+result.total+' / '+guide.marks+' · '+completed+' of '+guide.criteria.length+' criteria marked.';
  }
  root.querySelectorAll('[data-score]').forEach(el=>el.onchange=()=>{const i=Number(el.dataset.score);draft.scores[i]=scoreValue(el.value,guide.criteria[i].marks);showScore();persistDraft(guide,draft,root);});
  showScore();
}
function mountStudent(root){
  const initial=routeChoice(),unit=root.querySelector('#wp-unit'),marks=root.querySelector('#wp-marks'),list=root.querySelector('#wp-guide'),source=root.querySelector('#wp-source');
  const available=starterGuides;
  let active=null,changed=false;
  function choose(guide){
    if(!guide)return;
    active=guide;list.value=guide.id;remember(guide);
    if(changed)history.replaceState(history.state,'','#writing/'+guide.unit+'/'+guide.marks+'/'+encodeURIComponent(guide.id));
    paintStudent(root,guide,showDraft(guide));
  }
  function choices(preferred){
    const matches=available.filter(g=>g.unit===Number(unit.value)&&g.marks===Number(marks.value));
    list.innerHTML=matches.map(g=>'<option value="'+esc(g.id)+'">'+esc(g.question)+' · '+(sample(g)?'Sample':'Approved')+'</option>').join('');
    const next=matches.find(g=>g.id===preferred)||matches[0];
    if(next && (active?.id!==next.id||active?.revision!==next.revision))choose(next);else if(next)list.value=next.id;
  }
  function change(){changed=true;choices('');}
  unit.onchange=change;marks.onchange=change;list.onchange=()=>{changed=true;choose(available.find(g=>g.id===list.value));};
  choices(initial.id);
  source.textContent='All 15 sample questions include self-assessment guides and work in this browser.';

}

export function mountWriting(){
  const student=document.getElementById('wp-student');
  if(student)mountStudent(student);
}
