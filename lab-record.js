const records = new Map();
const explanations = new Map();
const escapeText = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function captureLabRun(lab, code, cases, results, tested) {
  const previous = records.get(lab.id);
  const record = previous?.code === code ? previous : {code, runs:[], tests:[]};
  record[tested ? 'tests' : 'runs'] = cases.map((row, i) => ({
    input:row.input, output:results[i].output, error:results[i].error,
    expected:tested ? row.expected : null,
    passed:tested ? !results[i].error && results[i].output.trim() === row.expected.trim() : null,
  }));
  record.time = new Date().toISOString();
  records.set(lab.id, record);
}
export function recordPanel(lab) {
  return `<details class="panel record-panel"><summary><strong>Digital lab record</strong></summary><p>${lab.id === 12 ? 'Record the dimensions and drawing you observed in desktop Python.' : 'Run your code and its tests to capture the inputs and outputs for this version.'}</p>
    ${lab.id===12?'<label for="desktop-observation">Observed desktop result</label><textarea class="field" id="desktop-observation" placeholder="Window size, drawing and any error"></textarea>':''}
    <label for="record-explanation">My explanation</label><textarea id="record-explanation" class="field" maxlength="5000" placeholder="What did your program do, and why did it give this result?">${escapeText(explanations.get(lab.id)||'')}</textarea>
    <button class="btn secondary" id="print-lab-record">Print / save lab record as PDF</button><p class="note" id="record-feedback" role="status"></p></details>`;
}
export function labRecordHtml(lab, record, explanation, desktopObservation='') {
  const pre = value => `<pre>${escapeText(value||'(empty)')}</pre>`;
  const rows = items => items.map((r,i)=>`<article><h4>${r.passed === null ? 'Run' : 'Test'} ${i+1}${r.passed===null?'':r.passed?' · Passed':' · Failed'}</h4><b>Input</b>${pre(r.input)}<b>Actual output</b>${pre(r.output)}${r.error?`<b>Execution error</b>${pre(r.error)}`:''}${r.expected!==null?`<b>Expected output</b>${pre(r.expected)}`:''}</article>`).join('');
  return `<header><p>Ethiraj College for Women (Autonomous), Chennai · Computer Science</p><h1>Python laboratory record</h1><p>Experiment ${lab.id} · ${escapeText(lab.title)}</p></header><h3>Aim</h3><p>${escapeText(lab.objective)}</p><h3>Student code</h3>${pre(record.code)}
    ${lab.id===12?`<h3>Desktop observation · student reported</h3>${pre(desktopObservation)}<p>Manual GUI exercise. No browser test cases.</p>`:`<h3>Execution evidence</h3>${rows(record.runs)}<h3>Test results</h3>${rows(record.tests)}`}
    <h3>Student explanation</h3>${pre(explanation)}<p>Recorded ${escapeText(new Date(record.time).toLocaleString())}</p>`;
}
export function bindLabRecord(lab) {
  const why=document.querySelector('#record-explanation');
  why.addEventListener('input',()=>explanations.set(lab.id,why.value));
  document.querySelector('#print-lab-record').onclick=()=>{
    const record=records.get(lab.id), code=document.querySelector('#code').value, feedback=document.querySelector('#record-feedback');
    const observation=document.querySelector('#desktop-observation')?.value.trim()||'';
    if (!why.value.trim()){feedback.textContent='Add your explanation before printing the record.'; why.focus();return}
    if(lab.id===12 && !observation){feedback.textContent='Add your desktop observation first.';return}
    if(lab.id!==12 && (record?.code!==code || !record.runs.length || !record.tests.length)){feedback.textContent='Use Run code and Run tests on this version of your program before printing.';return}
    document.getElementById('lab-record-print')?.remove();
    const sheet=document.createElement('section');sheet.id='lab-record-print';sheet.className='record-print';
    sheet.innerHTML=labRecordHtml(lab,lab.id===12?{code,time:new Date().toISOString()}:record,why.value,observation);
    document.body.append(sheet);document.body.classList.add('printing-lab');
    window.addEventListener('afterprint',()=>{sheet.remove();document.body.classList.remove('printing-lab')},{once:true});
    window.print();
  };
}
