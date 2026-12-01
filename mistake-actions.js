export function saveConceptMistake(question, choice, sourceHash='#practice') {
  window.dispatchEvent(new CustomEvent('ethiraj:save-mistake',{detail:{
    key:'concept-'+question.unit+'-'+question.q, title:'Unit '+question.unit+' · Concept check',
    prompt:question.q, chosen:question.options[choice]||'Unanswered', correction:question.options[question.answer]+'. '+question.why, sourceHash,
    retry:{question:question.q,options:question.options,answer:question.answer}
  }}));
}
export function savePythonMistake(lab, index, test, result) {
  window.dispatchEvent(new CustomEvent('ethiraj:save-mistake',{detail:{
    key:'lab-'+lab.id+'-'+index+'-'+test.input+'-'+test.expected, title:lab.title+' · Test '+(index+1),
    prompt:'Run the program with this input:\n'+(test.input||'(empty input)'),
    chosen:[result.output,result.error].filter(Boolean).join('\n')||'(empty output)',
    correction:'Expected output:\n'+(test.expected||'(empty output)')+'\n'+lab.mistake,
    sourceHash:'#lab/'+lab.id,retry:{input:test.input,expected:test.expected}
  }}));
}
export function addLabMistakeButtons(out, lab, cases, results) {
  const failures=results.map((r,i)=>r.error||r.output.trim()!==cases[i].expected.trim()?i:-1).filter(i=>i>=0);
  if(!failures.length)return;
  const box=document.createElement('div');box.className='lab-mistakes';box.id='lab-mistake-actions';
  for(const i of failures){
    const button=document.createElement('button');button.type='button';button.className='btn secondary small';
    button.textContent='Save test '+(i+1)+' to mistake notebook';
    button.onclick=()=>savePythonMistake(lab,i,cases[i],results[i]);box.append(button);
  }
  out.after(box);
}
