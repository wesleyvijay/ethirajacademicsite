import {savePythonMistake} from './mistake-actions.js';
import {units,labs} from './content.js';
import {runPython} from './runner.js';
import {prologSolutions} from './workshop-prolog.js';
import {proofRules,checkProofStep,checkArgument,sameFormula} from './workshop-proof.js';
import {prologExamples,proofExamples,debugChallenges,glossaryDrafts} from './workshop-content.js';

const escape = x => String(x ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const panes = [
  ['prolog','Prolog lab','Query facts and rules, then follow the alternatives.','Units IV–V'],
  ['proof','Logic proof checker','Build a derivation and test it against every truth assignment.','Units II–III'],
  ['debug','Python debugging','Reproduce a bug, edit the program and test the repair.','Python Laboratory'],
  ['glossary','Tamil–English glossary','Read a definition in either language and open its lesson.','Course reference']
];
const currentTab = () => location.hash.split('/')[1] || '';
const selectOptions = (records,index) => records.map((item,i)=>`<option value="${i}" ${i===index?'selected':''}>${escape(item.name||item.title)}</option>`).join('');
const button = (id,label,secondary=false) => `<button type="button" class="btn${secondary?' secondary':''}" id="${id}">${label}</button>`;
const lessonLink = (unit,lesson) => `<a class="ws-link" href="#unit/${unit}/${lesson}">Unit ${['I','II','III','IV','V'][unit-1]} · ${escape(units[unit-1].lessons[lesson][0])}</a>`;

let prologIndex=0, proofIndex=0, debugIndex=0;
let programDrafts=new Map(),debugDrafts=new Map(),proofSession=null;
export function clearWorkshopDrafts() { programDrafts.clear(); debugDrafts.clear(); proofSession=null; }
function prologPane() {
  const example=prologExamples[prologIndex], draft=programDrafts.get(prologIndex)||example;
  return `<div class="ws-grid"><section class="panel"><label for="ws-program-set">Starting program</label><select class="field" id="ws-program-set">${selectOptions(prologExamples,prologIndex)}</select>
    <p>${escape(example.prompt)}</p><label for="ws-source">Facts and rules</label><textarea class="field ws-code" id="ws-source" spellcheck="false" rows="10">${escape(draft.program)}</textarea>
    <label for="ws-query">Query</label><input class="field ws-code" id="ws-query" value="${escape(draft.query)}" autocapitalize="off" spellcheck="false">
    <div class="ws-actions">${button('ws-run-query','Run query')}${button('ws-next-answer','Next solution',true)}</div></section>
    <aside class="panel"><h2>Solutions</h2><p id="ws-query-status" role="status">Run a query to see its first answer.</p><ol id="ws-solutions" class="ws-answer-list"></ol>
    ${lessonLink(example.unit,example.lesson)}<details class="hint-block"><summary>Supported Prolog</summary><p>Facts, rules, conjunction, recursion, lists, unification with an occurs check, arithmetic with is, numeric comparisons, true, fail and cut. The lab searches clauses from top to bottom and goals from left to right. Large or unbounded searches stop at a limit.</p></details></aside></div>`;
}
function bindProlog(root) {
  const $ = s=>root.querySelector(s), source=$('#ws-source'), query=$('#ws-query'), next=$('#ws-next-answer'), status=$('#ws-query-status'), list=$('#ws-solutions');
  let answers=null,count=0; next.disabled=true;
  function edited(){ programDrafts.set(prologIndex,{program:source.value,query:query.value}); answers=null; count=0; next.disabled=true; list.replaceChildren(); status.textContent='Run the edited query to calculate new answers.'; }
  source.oninput=edited; query.oninput=edited;
  $('#ws-program-set').onchange=e=>{prologIndex=Number(e.target.value); refresh(root);};
  function advance(){
    try {
      const result = answers.next();
      if (result.done) { next.disabled=true; status.textContent=count ? (count===1?'Search exhausted. One solution was found.':'Search exhausted. All '+count+' solutions are shown.') : 'false. No matching solution.'; return; }
      const row=document.createElement('li'), code=document.createElement('code');
      code.textContent=Object.entries(result.value).map(([k,v])=>k+' = '+v).join(', ')||'true';
      row.append(code);list.append(row);count++;status.textContent='Solution ' + count + ' found. Request another to continue backtracking.'; next.disabled=false;
    } catch(error){ next.disabled=true; status.textContent=error.message; }
  }
  $('#ws-run-query').onclick=()=>{list.replaceChildren();count=0;next.disabled=true;try{answers=prologSolutions(source.value,query.value);advance()}catch(error){status.textContent=error.message;}};
  next.onclick=advance; query.onkeydown=e=>{if(e.key==='Enter') $('#ws-run-query').click();};
}
function newProof(){const e=proofExamples[proofIndex];return {premises:e.premises.join('\n'),goal:e.goal,lines:null}}
function proofPane() {
  const e=proofExamples[proofIndex], session=proofSession||=newProof();
  return `<div class="ws-grid"><section class="panel"><label for="ws-proof-set">Argument</label><select class="field" id="ws-proof-set">${selectOptions(proofExamples,proofIndex)}</select>
  <label for="ws-premises">Premises, one per line</label><textarea class="field ws-code" id="ws-premises" rows="4" spellcheck="false">${escape(session.premises)}</textarea>
  <label for="ws-goal">Conclusion to prove</label><input class="field ws-code" id="ws-goal" value="${escape(session.goal)}" spellcheck="false">
  <p class="note">Use single letters, ! (not), &amp; (and), | (or), -&gt; (implies), ^ (exclusive or) and &lt;-&gt; (equivalent).</p>
  ${button('ws-validate','Check argument')}<div id="ws-validity" class="ws-outcome" role="status"></div>
  <details class="hint-block"><summary>Example hint</summary><p>${escape(e.hint)}</p></details>
  ${lessonLink(3,1)}</section>
  <section class="panel"><h2>Derivation</h2><p id="ws-step-guide">Check the argument, then select the numbered lines that justify your next step.</p>
  <div id="ws-lines"></div><label for="ws-rule">Inference rule</label><select class="field" id="ws-rule">${Object.entries(proofRules).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select>
  <label for="ws-derived">Statement derived</label><input id="ws-derived" class="field ws-code" placeholder="Q" spellcheck="false">
  ${button('ws-add-line','Check and add step')}<p role="status" id="ws-step-feedback"></p></section></div>`;
}
function bindProof(root) {
  const $=s=>root.querySelector(s),session=proofSession,linesEl=$('#ws-lines'),fb=$('#ws-step-feedback'),goal=$('#ws-goal'),prem=$('#ws-premises');
  function paintLines(){linesEl.innerHTML=(session.lines||[]).map((l,i)=>`<label class="ws-proof-line"><input type="checkbox" value="${i}"><strong>${i+1}. <code>${escape(l.text)}</code></strong><span>${escape(l.reason)}</span></label>`).join('');$('#ws-add-line').disabled=!session.lines;}
  function reset(){session.premises=prem.value;session.goal=goal.value;session.lines=null;$('#ws-validity').textContent='';fb.textContent='';paintLines();}
  $('#ws-proof-set').onchange=e=>{proofIndex=Number(e.target.value);proofSession=null;refresh(root)};
  function validate(keep=false){
    try {
      const premises=prem.value.split('\n').map(s=>s.trim()).filter(Boolean);
      const {valid,consistent,counterexample}=checkArgument(premises,goal.value);
      if(!keep)session.lines=premises.map(text=>({text,reason:'Premise'}));
      $('#ws-validity').textContent=valid ? consistent ? 'Valid argument. Every assignment satisfying all premises satisfies the conclusion.' : 'Valid vacuously. No assignment satisfies every premise.' : 'Invalid argument. Counterexample: ' + Object.entries(counterexample).map(([k,v])=>k+' = '+v).join(', ')+'. Every premise is true and the conclusion is false.';
      paintLines(); fb.textContent=session.lines.some(l=>sameFormula(l.text,goal.value))?'The conclusion is present in the proof.':'';
    } catch(error){session.lines=null;paintLines();$('#ws-validity').textContent=error.message;fb.textContent='';}
  }
  prem.oninput=reset; goal.oninput=reset; $('#ws-validate').onclick=()=>validate(); if(session.lines)validate(true);else paintLines();
  $('#ws-add-line').onclick=()=>{
    if (!session.lines) return;
    const refs=[...linesEl.querySelectorAll(':checked')].map(x=>Number(x.value)),rule=$('#ws-rule').value,text=$('#ws-derived').value.trim();
    try {
      if (session.lines.length>=48) throw Error('Start another argument after 48 proof lines.');
      const selected=refs.map(i=>session.lines[i].text);
      if(!checkProofStep(selected,text,rule)){
        const {counterexample}=checkArgument(selected,text);
        fb.textContent='That statement does not follow by '+proofRules[rule]+' from the selected lines.'+(counterexample?' Counterexample: '+Object.entries(counterexample).map(([k,v])=>k+' = '+v).join(', ')+'.':' Try another rule or add an intermediate step.');
        return;
      }
      session.lines.push({text,reason:proofRules[rule]+' · '+refs.map(i=>i+1).join(', ')});
      paintLines();$('#ws-derived').value='';fb.textContent=sameFormula(text,goal.value)?'Proof complete. The justified step reaches your conclusion.':'Step accepted. Use this line in the next inference.';
    } catch(error){fb.textContent=error.message;}
  };
}
function debugPane() {
  const challenge=debugChallenges[debugIndex], draft=debugDrafts.get(challenge.id)||{};
  return `<div class="ws-grid"><section class="panel"><label for="ws-debug-set">Debugging challenge</label><select class="field" id="ws-debug-set">${selectOptions(debugChallenges,debugIndex)}</select><p>${escape(challenge.prompt)}</p>
  <label for="ws-buggy">Editable Python</label><textarea id="ws-buggy" class="field ws-code" rows="13" spellcheck="false">${escape(draft.code??challenge.code)}</textarea>
  <a class="ws-link" href="#lab/${challenge.id}">Open experiment ${challenge.id} · ${escape(challenge.lab)}</a></section>
  <section class="panel"><h2>Test the repair</h2><label for="ws-bug-input">Your test input, one value per line</label><textarea class="field ws-code" rows="4" id="ws-bug-input">${escape(draft.input??challenge.tests[0].input)}</textarea>
  <label for="ws-bug-expected">Your expected output</label><textarea class="field ws-code" rows="3" id="ws-bug-expected">${escape(draft.expected??challenge.tests[0].expected)}</textarea>
  <div class="ws-actions">${button('ws-run-case','Run your test')}${button('ws-run-suite','Run regression tests',true)}</div>
  <p role="status" id="ws-debug-status"></p><div id="ws-debug-results"></div></section></div>`;
}
function bindDebug(root) {
  const $=s=>root.querySelector(s),challenge=debugChallenges[debugIndex],editor=$('#ws-buggy'),input=$('#ws-bug-input'),expected=$('#ws-bug-expected'),out=$('#ws-debug-results'),status=$('#ws-debug-status'),buttons=[$('#ws-run-case'),$('#ws-run-suite')];
  const store=()=>{debugDrafts.set(challenge.id,{code:editor.value,input:input.value,expected:expected.value});out.replaceChildren();status.textContent='';};
  [editor,input,expected].forEach(el=>el.oninput=store);
  $('#ws-debug-set').onchange=e=>{debugIndex=Number(e.target.value);location.hash='workshops/debug/'+debugChallenges[debugIndex].id;};
  async function execute(cases){
    buttons.forEach(b=>b.disabled=true);out.replaceChildren();status.textContent='Loading the browser Python runtime…';
    try{
      const code=editor.value, snapshot=[editor.value,input.value,expected.value].join('\u0000');
      const results=await runPython({code,cases,onReady:()=>{status.textContent='Running Python…'}});
      if(!out.isConnected)return;
      if(snapshot!==[editor.value,input.value,expected.value].join('\u0000')){status.textContent='Editor or input changed during execution. Rerun to check the current version.';return;}
      const normalize=x=>x.replace(/\r\n/g,'\n').trimEnd();
      let passed=0;
      out.innerHTML=results.map((r,i)=>{const ok=!r.error&&normalize(r.output)===normalize(cases[i].expected);if(ok)passed++;
        return `<details class="ws-test" ${ok?'':'open'}><summary>Test ${i+1} · ${ok?'Passed':'Failed'}</summary><dl><dt>Input</dt><dd><pre>${escape(cases[i].input||'(empty)')}</pre></dd><dt>Expected output</dt><dd><pre>${escape(cases[i].expected||'(empty)')}</pre></dd><dt>Actual output</dt><dd><pre>${escape(r.output||'(empty)')}</pre></dd>${r.error?`<dt>Python error</dt><dd><pre>${escape(r.error)}</pre></dd>`:''}</dl>${ok?'':'<button type="button" class="btn secondary small" data-ws-save="'+i+'">Save this mistake</button>'}</details>`;
      }).join('');status.textContent=passed+' of '+cases.length+' tests passed.';
      out.querySelectorAll('[data-ws-save]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.wsSave);savePythonMistake(labs[challenge.id-1],i,cases[i],results[i])});
      window.dispatchEvent(new CustomEvent('ethiraj-debug-result',{detail:{experiment:challenge.id,tests:results.map((r,i)=>({id:String(i+1),passed:!r.error&&normalize(r.output)===normalize(cases[i].expected)})),suite:cases===challenge.tests}}));
    }catch(error){status.textContent=error.message;}finally{buttons.forEach(b=>b.disabled=false);}
  }
  buttons[0].onclick=()=>execute([{input:input.value,expected:expected.value}]);buttons[1].onclick=()=>execute(challenge.tests);
}
function glossaryPane(){return `<section class="panel"><label for="ws-term-search">Search in English or Tamil</label><input id="ws-term-search" type="search" class="field" placeholder="Recursion · தற்சுழற்சி"><div id="ws-glossary-state" class="note" role="status">Checking for faculty-reviewed entries…</div><div id="ws-terms"></div></section>`;}
function bindGlossary(root){
  const found=root.querySelector('#ws-terms'), field=root.querySelector('#ws-term-search'), state=root.querySelector('#ws-glossary-state');let entries=glossaryDrafts;
  function paint(){
    const needle=field.value.trim().toLocaleLowerCase();
    const matches=entries.filter(x=>[x.term,x.tamil,x.definition,x.tamil_definition].join(' ').toLocaleLowerCase().includes(needle));
    found.innerHTML=matches.map(x=>{
      const unit=Number(x.unit),lesson=Number(x.lesson), validLesson=(x.subject==='intelligence'||!x.subject)&&Number.isInteger(unit)&&Number.isInteger(lesson)&&units[unit-1]?.lessons?.[lesson];
      const pythonLab=x.subject==='python'&&labs.find(l=>l.id===unit);
      return `<article class="ws-term"><div class="ws-term-head"><h2>${escape(x.term)} <span lang="ta">${escape(x.tamil)}</span></h2><span class="pill ${x.status==='approved'?'purple':'gray'}">${x.status==='approved'?'Faculty reviewed':'Draft'}</span></div><p>${escape(x.definition)}</p><p lang="ta">${escape(x.tamil_definition)}</p><div class="ws-term-example">${escape(x.example)}</div>${validLesson?lessonLink(unit,lesson):pythonLab?`<a class="ws-link" href="#lab/${unit}">Experiment ${unit} · ${escape(pythonLab.title)}</a>`:''}</article>`;
    }).join('')||'<p>No matching entries. Try a shorter term in either language.</p>';
  }
  field.oninput=paint;paint();
  state.textContent="These bilingual study definitions are drafts awaiting faculty review.";

}
const views={prolog:[prologPane,bindProlog],proof:[proofPane,bindProof],debug:[debugPane,bindDebug],glossary:[glossaryPane,bindGlossary]};
function refresh(root){const view=views[currentTab()];if(!view)return;root.innerHTML=view[0]();view[1](root);}
export function workshopsPage(){
  const slug=currentTab(), selected=panes.find(item=>item[0]===slug);
  if(slug==='debug'){const id=Number(location.hash.split('/')[2]),index=debugChallenges.findIndex(c=>c.id===id);if(index>=0)debugIndex=index;}
  const nav=panes.map(([id,title])=>`<a href="#workshops/${id}" ${slug===id?'aria-current="page"':''}>${title}</a>`).join('');
  return `<div class="workshops"><div class="page-head"><div><div class="eyebrow">${escape(selected?.[3]||'Semester I · Computer Science')}</div><h1>${escape(selected?.[1]||'Syllabus workshops')}</h1><p>${escape(selected?.[2]||'Choose a workshop to practise a concept from your course.')}</p></div></div>${selected?`<nav class="ws-nav" aria-label="Syllabus workshops">${nav}</nav><div id="ws-view">${views[slug][0]()}</div>`:`<div class="ws-tiles">${panes.map(([id,title,desc,unit])=>`<a class="panel ws-tile" href="#workshops/${id}"><span class="ws-context">${unit}</span><h2>${title}</h2><p>${desc}</p></a>`).join('')}</div>`}</div>`;
}
export function bindWorkshops(){const root=document.querySelector('#ws-view');if(root)views[currentTab()]?.[1](root);}
