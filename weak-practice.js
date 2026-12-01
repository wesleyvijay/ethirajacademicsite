import {aptitudeBank} from './aptitude-bank.js';
import {numericExercise, dataExercise} from './weak-numeracy.js';
import {logicalExercise} from './weak-logic.js';
import {verbalExercise} from './weak-verbal.js';

const skillNames = new Map();
export function followUp(sourceId, variant) {
  if (!Number.isInteger(sourceId) || sourceId < 1 || sourceId > 50 || !Number.isInteger(variant) || variant < 0 || variant > 4) throw new RangeError('Unknown follow-up exercise');
  if (sourceId <= 15) return numericExercise(sourceId,variant);
  if (sourceId <= 30) return logicalExercise(sourceId,variant);
  if (sourceId <= 40) return verbalExercise(sourceId,variant);
  return dataExercise(sourceId,variant);
}
export function skillFor(id) {
  if (!skillNames.has(id)) skillNames.set(id,followUp(id,0).skill);
  return skillNames.get(id);
}

export function chooseFollowUps(attempt) {
  if (!attempt || !Number.isFinite(attempt.submitted)) return null;
  const incorrect = [], skipped = [];
  aptitudeBank.forEach((q,index) => {
    if (attempt.answers[index] === null) skipped.push(q);
    else if (attempt.answers[index] !== q.correct) incorrect.push(q);
  });
  if (!incorrect.length && (!skipped.length || skipped.length===aptitudeBank.length)) {
    const mode = skipped.length ? 'starter' : 'challenge';
    const picks = mode==='challenge' ? [5,17,36,41,14] : [1,20,31,48,15];
    return {mode, questions:picks.map(id=>({id,variant:0}))};
  }
  const mode = incorrect.length ? 'missed' : 'skipped';
  const candidates = incorrect.length ? incorrect : skipped;
  // Rotate between sections so a long string of early quantitative misses cannot hide every other subject.
  const sections = [...new Set(candidates.map(q=>q.section))];
  const groups = sections.map(section=>candidates.filter(q=>q.section===section));
  const ordered = [];
  while (groups.some(group=>group.length)) for (const group of groups) if (group.length) ordered.push(group.shift());
  return {mode,questions:Array.from({length:5},(_,index)=>({id:ordered[index%ordered.length].id,variant:Math.floor(index/ordered.length)}))};
}

export function newWeakAttempt() {
  return {version:1, answers:Array(5).fill(null), graded:false};
}
export function readWeakAttempt(value) {
  if (!value || value.version!==1 || !Array.isArray(value.answers) || value.answers.length!==5 || typeof value.graded!=='boolean') return null;
  if (!value.answers.every(choice=>choice===null || (Number.isInteger(choice) && choice>=0 && choice<4))) return null;
  if (value.graded && value.answers.includes(null)) return null;
  return value;
}
export function scoreFollowUps(plan, weak) {
  return plan.questions.reduce((sum,{id,variant},i)=>sum+Number(followUp(id,variant).answer===weak.answers[i]),0);
}
export function practiceReason(plan) {
  const labels=[...new Set(plan.questions.map(q=>skillFor(q.id)))];
  const sources=[...new Set(plan.questions.map(q=>q.id))].sort((a,b)=>a-b).join(', ');
  switch (plan.mode) {
    case 'missed': return {heading:'Practise my weak areas',text:'These five questions practise skills from your incorrect answers to '+(sources.includes(',')?'questions ':'question ')+sources+'.', labels};
    case 'skipped': return {heading:'Practise skipped skills',text:'Every answer you gave was correct. This set revisits skills from the questions you skipped.',labels};
    case 'challenge': return {heading:'Try a mixed challenge',text:'You answered all 50 correctly. Try five more across the four sections.',labels};
    default: return {heading:'Try a five-question starter',text:'You left all 50 questions blank. Try a short sample across the four sections to find a starting point.',labels};
  }
}
