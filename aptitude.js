import {aptitudeBank, exhibits, sections} from './aptitude-bank.js';

import {chooseFollowUps, followUp, newWeakAttempt, practiceReason, readWeakAttempt, scoreFollowUps, skillFor} from './weak-practice.js';

export const aptitudeKey = 'ethiraj-aptitude-1-v1';
export const practiceDefaults = Object.freeze({minutes:60, correctMarks:1, penalty:0});
const total = aptitudeBank.length;
const positions = new Set(aptitudeBank.map((_, index) => index));
const validChoice = value => Number.isInteger(value) && value >= 0 && value < 4;
const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

function settingsFrom(source) {
  if (!source || typeof source !== 'object') source = {};
  function number(name, min, max) {
    const n = Number(source[name] ?? practiceDefaults[name]);
    return Number.isFinite(n) && n >= min && n <= max ? n : practiceDefaults[name];
  }
  return {minutes:Math.round(number('minutes', 1, 180)), correctMarks:number('correctMarks', 0.25, 10), penalty:number('penalty', 0, 10)};
}

export function createAttempt(now = Date.now(), settings = practiceDefaults) {
  const rules = settingsFrom(settings);
  return {
    version:1, start:now, deadline:now + rules.minutes * 60000, submitted:null, reason:null, rules,
    question:0, answers:Array(total).fill(null), flagged:Array(total).fill(false)
  };
}

export function restoreAttempt(value) {
  if (!value || value.version !== 1 || !Number.isFinite(value.start) || !Number.isFinite(value.deadline) || value.deadline <= value.start) return null;
  if (!Array.isArray(value.answers) || value.answers.length !== total || !value.answers.every(a => a === null || validChoice(a))) return null;
  if (!Array.isArray(value.flagged) || value.flagged.length !== total || !value.flagged.every(f => typeof f === 'boolean')) return null;
  if (value.submitted !== null && !Number.isFinite(value.submitted)) return null;
  return {...value, rules:settingsFrom(value.rules), question:positions.has(value.question) ? value.question : 0};
}

export function finishAttempt(attempt, now = Date.now(), manual = false) {
  if (!attempt || attempt.submitted !== null || (!manual && now < attempt.deadline)) return attempt;
  return {...attempt, submitted:Math.min(now, attempt.deadline), reason:now >= attempt.deadline ? 'timeout' : 'manual'};
}

export function scoreAttempt(attempt) {
  const bySection = sections.map(section => ({...section, correct:0, incorrect:0, unanswered:0}));
  const lookup = new Map(bySection.map(section => [section.id, section]));
  const result = {correct:0, incorrect:0, unanswered:0, bySection};
  aptitudeBank.forEach((q, i) => {
    const answer = attempt.answers[i];
    const status = !validChoice(answer) ? 'unanswered' : q.correct === answer ? 'correct' : 'incorrect';
    result[status]++;
    lookup.get(q.section)[status]++;
  });
  result.marks = Math.round((result.correct * attempt.rules.correctMarks - result.incorrect * attempt.rules.penalty) * 100) / 100;
  result.maxMarks = total * attempt.rules.correctMarks;
  result.percent = Math.round(1000 * result.marks / result.maxMarks) / 10;
  return result;
}

let memory = null;
let storeOK = true;
let clock = null;
let pendingConfirm = '';
let reviewFilter = 'all';

function readAttempt() {
  try {
    const raw = localStorage.getItem(aptitudeKey);
    // A shared-PC sign-out can clear the key from this or another tab.
    if (storeOK) memory = raw ? restoreAttempt(JSON.parse(raw)) : null;
  } catch { storeOK = false; }
  return memory;
}

function storeAttempt(attempt) {
  memory = attempt;
  try { localStorage.setItem(aptitudeKey, JSON.stringify(attempt)); storeOK = true; }
  catch { storeOK = false; }
}

function settle(attempt, now = Date.now(), manual = false) {
  const next = finishAttempt(attempt, now, manual);
  if (next !== attempt) {
    storeAttempt(next);
    const {correct, incorrect, unanswered} = scoreAttempt(next);
    window.dispatchEvent(new CustomEvent('ethiraj:aptitude-complete', {detail:{score:correct, total, correct, incorrect, unanswered}}));
    pendingConfirm = '';
    reviewFilter = 'all';
  }
  return next;
}

export function aptitudePage() {
  return '<section class="aptitude" id="aptitude-workspace" aria-label="Aptitude Test 1"></section>';
}

function sectionOf(question) {
  return sections.find(section => section.id === question.section).name;
}

function exhibitMarkup(key) {
  if (!key) return '';
  const e = exhibits[key];
  return tableMarkup({caption:e.title,headers:e.columns,rows:e.rows});
}
function tableMarkup(e) {
  if (!e) return '';
  return '<div class="apt-table-wrap"><table><caption>' + esc(e.caption) + '</caption><thead><tr>' +
    e.headers.map(cell => '<th scope="col">' + esc(cell) + '</th>').join('') +
    '</tr></thead><tbody>' + e.rows.map(row => '<tr><th scope="row">' + esc(row[0]) +
      '</th>' + row.slice(1).map(cell => '<td>' + esc(cell) + '</td>').join('') + '</tr>').join('') +
    '</tbody></table></div>';
}

function formatClock(ms) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return Math.floor(seconds / 60).toString().padStart(2,'0') + ':' + (seconds % 60).toString().padStart(2,'0');
}

const bankLabel = () => '<span class="apt-draft" data-reviewed="false">Draft question bank · Faculty review pending</span>';

const button = (action, label, kind = 'secondary', extra = '') =>
  '<button type="button" class="btn ' + kind + '" data-apt="' + action + '" ' + extra + '>' + label + '</button>';

function introductory() {
  return `<a href="#exams" class="back">Practice &amp; exams</a>
    <div class="apt-header"><div><p class="apt-kicker">First-year practice</p><h1>Aptitude Test 1</h1></div>${bankLabel()}</div>
    <div class="apt-intro-grid">
      <div class="apt-card apt-start">
        <h2>Take a full-length practice test</h2>
        <p>Work through four sections at your own pace within the time limit. Submit to see your score, each answer and its explanation.</p>
        <dl class="apt-metrics"><div><dt>Questions</dt><dd>50</dd></div><div><dt>Default time</dt><dd>60 min</dd></div><div><dt>Marks each</dt><dd>1</dd></div></dl>
        <form id="apt-setup"><details class="apt-settings"><summary>Practice settings</summary>
          <div class="apt-settings-grid"><label>Time limit (minutes)<input class="field" name="minutes" type="number" min="1" max="180" step="1" value="60" required></label>
          <label>Marks per correct answer<input class="field" name="correctMarks" type="number" min="0.25" max="10" step="0.25" value="1" required></label>
          <label>Penalty per incorrect answer<input class="field" name="penalty" type="number" min="0" max="10" step="0.25" value="0" required></label></div></details>
          <p class="apt-note">Guest practice saves this attempt in this browser so you can refresh or return. The timer starts when you select Start practice. Blank answers earn zero.</p>
          <div class="btn-row"><button type="submit" class="btn">Start practice</button><a class="btn secondary" href="#signin">Sign in</a></div>
        </form>
      </div>
      <aside class="apt-card"><h2>Test sections</h2><ul class="apt-section-list">${sections.map(s => '<li><span>'+s.name+'</span><strong>'+s.count+'</strong></li>').join('')}</ul>
        <p class="apt-note">One answer per question. Move between questions and flag any you want to revisit.</p></aside>
    </div>`;
}

function navGrid(a) {
  return `<section class="apt-card apt-navigation" aria-label="Question navigator"><h2>Question navigator</h2>
    <p class="apt-legend"><span><i class="apt-dot answered"></i>Answered</span><span><i class="apt-dot"></i>Unanswered</span><span><i class="apt-flag-mark"></i>For review</span></p>
    <div class="apt-grid">${aptitudeBank.map((q,i) => {
      const answered = validChoice(a.answers[i]);
      const current = i === a.question;
      const flag = a.flagged[i];
      return '<button type="button" data-apt="jump" data-index="'+i+'" class="'+[answered?'answered':'',current?'current':'',flag?'flagged':''].join(' ')+'" aria-label="Question '+q.id+', '+(answered?'answered':'unanswered')+(flag?', marked for review':'')+'"'+(current?' aria-current="step"':'')+'>'+q.id+'</button>';
    }).join('')}</div></section>`;
}

function confirmPanel(title, text, action, label) {
  return `<section class="apt-confirm" role="group" aria-labelledby="apt-confirm-title"><h3 id="apt-confirm-title" tabindex="-1">${title}</h3><p>${text}</p>
    <div class="btn-row">${button('cancel','Cancel')}${button(action,label,'')}</div></section>`;
}

function currentQuestion(a) {
  const i = a.question, q = aptitudeBank[i];
  const answered = a.answers.filter(validChoice).length;
  const flagged = a.flagged.filter(Boolean).length;
  const questionTools = button('flag',a.flagged[i]?'Unmark review':'Mark for review','secondary','aria-pressed="'+a.flagged[i]+'"') +
    button('clear','Clear answer','ghost',a.answers[i] === null ? 'disabled' : '');
  return `<div class="apt-header"><div><p class="apt-kicker">Guest practice</p><h1>Aptitude Test 1</h1></div>${bankLabel()}</div>
    <div class="apt-running-bar"><div class="apt-time"><span>Time left</span><strong id="apt-clock" role="timer" aria-live="off">${formatClock(a.deadline-Date.now())}</strong></div>
      <div class="apt-stats"><span><b>${answered}</b> answered</span><span><b>${total-answered}</b> unanswered</span><span><b>${flagged}</b> for review</span></div>
      ${button('submit-check','Submit test','secondary')}</div>
    ${pendingConfirm === 'submit' ? confirmPanel('Submit this attempt?', 'You have answered '+answered+' of '+total+' questions. Your selections become final when you submit.', 'submit-final','Submit and see score') : ''}
    <section class="apt-card apt-question">
      <p class="apt-section">${sectionOf(q)} <span>·</span> Question ${q.id} of ${total}</p>
      <h2 id="apt-question-heading" tabindex="-1">${esc(q.question)}</h2>${exhibitMarkup(q.exhibit)}
      <fieldset class="apt-options" aria-labelledby="apt-question-heading">${q.options.map((op, index) =>
        '<label class="apt-choice'+(a.answers[i]===index?' selected':'')+'"><input type="radio" name="apt-choice" value="'+index+'"'+(a.answers[i]===index?' checked':'')+'><span class="apt-letter">'+String.fromCharCode(65+index)+'</span><span>'+esc(op)+'</span></label>').join('')}</fieldset>
      <div class="apt-question-footer"><div class="btn-row">${questionTools}</div><div class="btn-row">${button('previous','Previous','secondary',i===0?'disabled':'')}${i===total-1?button('submit-check','Finish test',''):button('next','Next question','')}</div></div>
    </section>${navGrid(a)}
    <p class="apt-note">The original deadline continues when you refresh or leave this page. Any answered questions count at timeout.</p>`;
}

const filterNames = {all:'All answers',incorrect:'Incorrect',unanswered:'Unanswered',correct:'Correct'};
function reviewRows(a) {
  return aptitudeBank.map((q, i) => {
    const answer = a.answers[i];
    const status = answer === null ? 'unanswered' : answer === q.correct ? 'correct' : 'incorrect';
    if (reviewFilter !== 'all' && reviewFilter !== status) return '';
    return `<details class="apt-review-row">
      <summary><span class="apt-review-question"><small>${sectionOf(q)} · Question ${q.id} · ${esc(skillFor(q.id))}</small>${esc(q.question)}</span><span class="apt-status ${status}">${filterNames[status]}</span></summary>
      <div class="apt-review-detail">${exhibitMarkup(q.exhibit)}
        <p><b>Your answer</b> ${answer === null?'Unanswered':esc(q.options[answer])}</p>
        <p><b>Correct answer</b> ${esc(q.options[q.correct])}</p><p>${esc(q.explanation)}</p>
        <div class="btn-row">${status!=='correct'?button('explain','Explain my mistake','secondary','data-index="'+i+'"'):''}
          ${status==='incorrect'?button('save-mistake','Save this mistake','secondary','data-index="'+i+'"'):''}</div>
      </div></details>`;
  }).join('') || '<p class="apt-note">There are no answers in this group.</p>';
}

function weakMarkup(a) {
  const plan=chooseFollowUps(a);
  const reason=practiceReason(plan);
  const weak=readWeakAttempt(a.weakPractice);
  const header='<h2 id="apt-weak-title" tabindex="-1">'+reason.heading+'</h2><p>'+esc(reason.text)+'</p>';
  if (!weak) {
    return header+'<ul class="apt-skills">'+reason.labels.map(label=>'<li>'+esc(label)+'</li>').join('')+'</ul>'+
      button('weak-start','Start five-question practice','');
  }
  const cards=plan.questions.map(({id,variant},i) => {
    const q=followUp(id,variant), picked=weak.answers[i], correct=picked===q.answer;
    const heading='<span class="apt-section">Question '+(i+1)+' of 5 · '+esc(q.skill)+'</span>';
    if (weak.graded) {
      return '<article class="apt-weak-item">'+heading+'<h3>'+esc(q.question)+'</h3>'+tableMarkup(q.table)+
        '<span class="apt-status '+(correct?'correct':'incorrect')+'">'+(correct?'Correct':'Incorrect')+'</span>'+
        '<p><b>Your answer</b> '+esc(q.options[picked])+'</p><p><b>Correct answer</b> '+esc(q.options[q.answer])+'</p><p>'+esc(q.explanation)+'</p>'+
        (correct?'':button('save-weak','Save this mistake','secondary','data-index="'+i+'"'))+'</article>';
    }
    const name='apt-weak-'+i;
    return '<div class="apt-weak-item">'+heading+'<h3 tabindex="-1" id="'+name+'-heading">'+esc(q.question)+'</h3>'+tableMarkup(q.table)+
      '<fieldset class="apt-options" aria-labelledby="'+name+'-heading">'+q.options.map((option,j)=>
        '<label class="apt-choice'+(picked===j?' selected':'')+'"><input type="radio" name="'+name+'" data-weak-choice="'+i+'" value="'+j+'"'+(picked===j?' checked':'')+'>'+
        '<span class="apt-letter">'+String.fromCharCode(65+j)+'</span><span>'+esc(option)+'</span></label>').join('')+'</fieldset></div>';
  }).join('');
  if (weak.graded) {
    const marks=scoreFollowUps(plan,weak);
    return header+'<p class="apt-weak-score" id="apt-weak-score" tabindex="-1">Practice score <strong>'+marks+'/5 · '+(20*marks)+'%</strong></p>'+
      '<details class="apt-worked" open><summary>Worked answers</summary>'+cards+'</details>'+button('weak-retry','Retry these five','secondary');
  }
  return header+'<p class="apt-note">Untimed practice · Saved on this device</p>'+cards+
    '<div class="apt-weak-footer"><span id="apt-weak-count">'+weak.answers.filter(validChoice).length+' of 5 answered</span>'+
    button('weak-grade','Check my answers','')+'</div><p class="apt-note" role="status" id="apt-weak-message"></p>';
}

function refreshWeak(a,focus) {
  const region=document.getElementById('apt-weak-area');
  if (!region) return;
  region.innerHTML=weakMarkup(a);
  document.getElementById(focus)?.focus();
}

export function notebookMistake(attempt, index, weakItem=false) {
  if (!Number.isFinite(attempt?.submitted) || !Number.isInteger(index)) return null;
  let q, picked, key, title;
  if (weakItem) {
    const weak=readWeakAttempt(attempt.weakPractice);
    if (!weak?.graded || index<0 || index>=5) return null;
    const {id,variant}=chooseFollowUps(attempt).questions[index];
    q=followUp(id,variant); picked=weak.answers[index];
    key='aptitude-1-followup-'+id+'-'+variant; title='Follow-up · '+q.skill;
  } else {
    if (!positions.has(index)) return null;
    const original=aptitudeBank[index], exhibit=exhibits[original.exhibit];
    q={...original,answer:original.correct,table:exhibit && {caption:exhibit.title,headers:exhibit.columns,rows:exhibit.rows}};
    picked=attempt.answers[index];
    key='aptitude-1-question-'+original.id;
    title='Aptitude Q'+original.id+' · '+skillFor(original.id);
  }
  if (!validChoice(picked) || picked===q.answer) return null;
  return {key,title,prompt:q.question,chosen:q.options[picked],correction:q.options[q.answer]+'. '+q.explanation,sourceHash:'#aptitude',
    retry:{question:q.question,options:q.options,answer:q.answer,table:q.table}};
}

function weakAction(a,action){
  let weak=readWeakAttempt(a.weakPractice);
  if (action==='weak-start' || action==='weak-retry') {
    if (action==='weak-start' && weak || action==='weak-retry' && !weak?.graded) return;
    a.weakPractice=newWeakAttempt(); storeAttempt(a); refreshWeak(a,'apt-weak-0-heading');
    return;
  }
  if (!weak || weak.graded) return;
  const missing=weak.answers.indexOf(null);
  if (missing!==-1) {
    const msg=document.getElementById('apt-weak-message');
    if (msg) msg.textContent='Choose an answer for each of the five questions.';
    document.getElementById('apt-weak-'+missing+'-heading')?.focus();
    return;
  }
  weak.graded=true; storeAttempt(a);refreshWeak(a,'apt-weak-score');
}

function resultPage(a) {
  const s = scoreAttempt(a);
  return `<a href="#exams" class="back">Practice &amp; exams</a>
    <div class="apt-header"><div><p class="apt-kicker">Practice results</p><h1>Aptitude Test 1</h1></div>${bankLabel()}</div>
    <div class="apt-result-grid"><section class="apt-card apt-score-card"><h2>Your score</h2>
      <p class="apt-score" id="apt-score-heading" tabindex="-1">${s.marks}/${s.maxMarks} <span>· ${s.percent}%</span></p>
      <p>${a.reason==='timeout'?'The timer expired and your saved answers were submitted.':'Your attempt was submitted.'}</p>
      <dl class="apt-metrics"><div><dt>Correct</dt><dd>${s.correct}</dd></div><div><dt>Incorrect</dt><dd>${s.incorrect}</dd></div><div><dt>Unanswered</dt><dd>${s.unanswered}</dd></div></dl>
      <div class="btn-row">${button('retake-check','Practise again','secondary')}</div>
    </section>
    <section class="apt-card"><h2>Section breakdown</h2><p class="apt-note">Correct answers out of the questions in each section</p>
      ${s.bySection.map(section => `<div class="apt-breakdown"><div><strong>${section.name}</strong><span>${section.correct}/${section.count}</span></div>
      <progress value="${section.correct}" max="${section.count}" aria-label="${section.name} correct"></progress>
      <small>${section.incorrect} incorrect · ${section.unanswered} unanswered</small></div>`).join('')}
    </section></div>
    ${pendingConfirm==='retake'?confirmPanel('Start another practice?', 'Starting a new practice replaces the detailed review of this attempt on this device.', 'retake','Choose practice settings'):''}
    <section class="apt-card apt-weak-area" id="apt-weak-area" aria-labelledby="apt-weak-title">${weakMarkup(a)}</section>
    <section class="apt-card apt-review"><div class="apt-header"><h2>Answer review</h2><label class="apt-review-filter">Show <select class="field" id="apt-filter">${Object.entries(filterNames).map(([value,name])=>'<option value="'+value+'"'+(value===reviewFilter?' selected':'')+'>'+name+' ('+(value==='all'?total:s[value])+')</option>').join('')}</select></label></div>
    <div id="apt-review-rows">${reviewRows(a)}</div></section>`;
}

function render(a = settle(readAttempt()), focusId) {
  const host = document.getElementById('aptitude-workspace');
  if (!host) return;
  host.innerHTML = !a ? introductory() : a.submitted === null ? currentQuestion(a) : resultPage(a);
  if (!storeOK) host.insertAdjacentHTML('afterbegin','<p class="apt-confirm" role="status">Browser storage is unavailable. Keep this tab open to retain your attempt.</p>');
  if (focusId) {
    const el = document.getElementById(focusId);
    if (el) el.focus({preventScroll:false});
  }
  setClock(a);
}

function tick() {
  const a = readAttempt();
  const next = settle(a);
  const clockEl = document.getElementById('apt-clock');
  if (a !== next || (clockEl && next?.submitted !== null)) render(next);
  else if (clockEl && next) clockEl.textContent = formatClock(next.deadline - Date.now());
  if (!next || next.submitted !== null) setClock(next);
}

function setClock(a) {
  if (!a || a.submitted !== null) {
    if (clock !== null) window.clearInterval(clock);
    clock = null;
  } else if (clock === null) {
    clock = window.setInterval(tick, 1000);
  }
}

function shareMistake(a, i) {
  if (!positions.has(i) || a.submitted === null) return;
  const q = aptitudeBank[i], selectedAnswer = a.answers[i] === null?'Unanswered':q.options[a.answers[i]];
  const correctAnswer = q.options[q.correct];
  const prompt = 'Explain my mistake in Aptitude Test 1, question '+q.id+'. '+q.question+' My answer: '+selectedAnswer+'. Correct answer: '+correctAnswer+'. Worked explanation: '+q.explanation;
  window.dispatchEvent(new CustomEvent('ethiraj:explain-mistake',{detail:{question:q.question,selectedAnswer,correctAnswer,explanation:q.explanation,section:sectionOf(q),prompt}}));
}

function onClick(event) {
  const control = event.target.closest('[data-apt]');
  if (!control) return;
  const action = control.dataset.apt;
  const prior = readAttempt();
  const a = settle(prior);
  if (!a || a !== prior) {render(a);return;}
  if (action === 'explain') return shareMistake(a,Number(control.dataset.index));
  if (action === 'cancel') {pendingConfirm='';render(a);return;}
  if (a.submitted !== null) {
    if (action === 'save-mistake' || action === 'save-weak') {
      const detail=notebookMistake(a,Number(control.dataset.index),action==='save-weak');
      if (detail) window.dispatchEvent(new CustomEvent('ethiraj:save-mistake',{detail}));
      return;
    }
    if (['weak-start','weak-retry','weak-grade'].includes(action)) return weakAction(a,action);
    if (action === 'retake-check') {pendingConfirm='retake';render(a,'apt-confirm-title');}
    if (action === 'retake' && pendingConfirm === 'retake') {
      try {localStorage.removeItem(aptitudeKey);} catch {storeOK=false;}
      memory = null; pendingConfirm=''; reviewFilter='all'; render(null);
    }
    return;
  }
  if (action === 'submit-check') {pendingConfirm='submit';render(a,'apt-confirm-title');return;}
  if (action === 'submit-final' && pendingConfirm === 'submit') {render(settle(a,Date.now(),true),'apt-score-heading');return;}
  if (action === 'flag') a.flagged[a.question] = !a.flagged[a.question];
  else if (action === 'clear') a.answers[a.question] = null;
  else if (action === 'previous') a.question = Math.max(0,a.question-1);
  else if (action === 'next') a.question = Math.min(total-1,a.question+1);
  else if (action === 'jump' && positions.has(Number(control.dataset.index))) a.question = Number(control.dataset.index);
  else return;
  pendingConfirm = ''; storeAttempt(a);
  const moving = ['previous','next','jump'].includes(action);
  render(a,moving?'apt-question-heading':undefined);
  if (!moving) document.querySelector('[data-apt="'+(action==='clear'?'flag':action)+'"]')?.focus({preventScroll:true});
}

function onChange(event) {
  const a = settle(readAttempt());
  if (!a) return render(null);
  const control = event.target;
  if (control.hasAttribute('data-weak-choice') && a.submitted!==null) {
    const weak=readWeakAttempt(a.weakPractice), index=Number(control.dataset.weakChoice), choice=Number(control.value);
    if (!weak || weak.graded || !Number.isInteger(index) || index<0 || index>=5 || !validChoice(choice)) return;
    weak.answers[index]=choice;storeAttempt(a);
    control.closest('fieldset').querySelectorAll('.apt-choice').forEach(label=>label.classList.toggle('selected',label.contains(control)));
    const count=document.getElementById('apt-weak-count');
    if (count) count.textContent=weak.answers.filter(validChoice).length+' of 5 answered';
    const msg=document.getElementById('apt-weak-message');
    if (msg) msg.textContent='';
  } else if (control.id === 'apt-filter' && a.submitted !== null && Object.hasOwn(filterNames,control.value)) {
    reviewFilter = control.value;
    document.getElementById('apt-review-rows').innerHTML=reviewRows(a);
  } else if (control.name === 'apt-choice') {
    if (a.submitted !== null) return render(a);
    const answer = Number(control.value);
    if (!validChoice(answer)) return;
    a.answers[a.question] = answer;
    pendingConfirm = ''; storeAttempt(a); render(a);
    document.querySelector('input[name="apt-choice"]:checked')?.focus({preventScroll:true});
  }
}

function onSubmit(event) {
  if (event.target.id !== 'apt-setup') return;
  event.preventDefault();
  const ongoing = settle(readAttempt());
  if (ongoing) return render(ongoing);
  const a = createAttempt(Date.now(),Object.fromEntries(new FormData(event.target)));
  storeAttempt(a);
  render(a,'apt-question-heading');
}

export function mountAptitude() {
  const host = document.getElementById('aptitude-workspace');
  if (!host) return;
  if (!host.dataset.bound) {
    host.addEventListener('click',onClick);
    host.addEventListener('change',onChange);
    host.addEventListener('submit',onSubmit);
    host.dataset.bound='true';
  }
  render();
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', event => {
    if (event.key !== aptitudeKey && event.key !== null) return;
    pendingConfirm=''; const a = settle(readAttempt()); setClock(a); render(a);
  });
  document.addEventListener('visibilitychange',() => {if (!document.hidden) tick();});
  window.setTimeout(() => {const a = settle(readAttempt());setClock(a);},0);
}
