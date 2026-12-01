import {units,labs} from './content.js';

function safeStudyHash(value) {
  return typeof value==='string' && /^#[a-z][a-z0-9-]*(?:\/[A-Za-z0-9_.,%=&~-]+)*$/i.test(value) &&
    !/^#(?:signin|main)(?:\/|$)/i.test(value) && value.length<=320 ? value : '#home';
}

export function studyContext(hash) {
  const [view,part,lesson]=safeStudyHash(hash).slice(1).split('/');
  const num=Number(part);
  if(view==='lab' && labs[num-1])return {subject:'python',unit:num,label:'Python Lab · '+labs[num-1].title};
  if(view==='unit' && units[num-1])return {subject:'intelligence',unit:num,label:'Unit '+num+' · '+(units[num-1].lessons[Number(lesson)]?.[0]||units[num-1].title)};
  if(view==='workshops' && part==='prolog')return {subject:'intelligence',unit:4,label:'Unit IV–V · Prolog lab'};
  if(view==='workshops' && part==='proof')return {subject:'intelligence',unit:2,label:'Units II–III · Logic proof checker'};
  if(view==='workshops' && part==='debug') {
    const lab=labs[Number(lesson)-1];
    return {subject:'python',unit:lab?.id||0,label:lab?'Python debugging · '+lab.title:'Python · Debugging challenge'};
  }
  if(['labs','debugging','debug','record','lab-record'].includes(view))return {subject:'python',unit:0,label:'Python Laboratory'};
  if(['prolog','proof','logic'].includes(view))return {subject:'intelligence',unit:view==='prolog'?4:2,label:view==='prolog'?'Prolog lab':'Logic workshop'};
  if(view==='videos' && part==='recursive-factorial')return {subject:'python',unit:6,label:'Algorithms · Recursive factorial'};
  if(view==='videos'&&part){const titles={'binary-search':'Binary search','bubble-sort':'Bubble sort','linear-search':'Linear search','selection-sort':'Selection sort','insertion-sort':'Insertion sort',bfs:'Breadth-first search',dfs:'Depth-first search','a-star':'A* search',stacks:'Stacks',queues:'Queues'};if(titles[part])return {subject:['bfs','dfs','a-star'].includes(part)?'intelligence':'python',unit:0,label:'Algorithms · '+titles[part]}}
  if(view==='aptitude')return {subject:'aptitude',unit:0,label:'Aptitude Test 1'};
  return {subject:'intelligence',unit:0,label:'Computer Science · '+({lectures:'Lessons',faculty:'Faculty workspace',exams:'Practice and exams',home:'Learning dashboard',videos:'Algorithm videos',glossary:'Glossary'}[view]||'Study space')};
}
const noteIndex = [
  ...units.flatMap(u=>u.lessons.map(([title,body,example],i)=>({subject:'intelligence',unit:u.id,label:'Unit '+u.id,title,text:body+' '+example,url:'#unit/'+u.id+'/'+i}))),
  ...labs.map(l=>({subject:'python',unit:l.id,label:'Experiment '+l.id,title:l.title,text:[l.objective,...l.algorithm,l.mistake].join(' '),url:'#lab/'+l.id}))
];
export function matchingNotes(query,context) {
  const terms=[...new Set(String(query).toLowerCase().match(/[\p{L}\p{N}]+/gu)||[])].filter(w=>w.length>2&&!['why','what','how','does','the','this','for','and','explain','can','with','that','your'].includes(w));
  return noteIndex.map(note=>{
    const title=note.title.toLowerCase(),body=note.text.toLowerCase();
    const match=terms.reduce((sum,t)=>sum+(title.includes(t)?4:0)+(body.includes(t)?1:0),0);
    const nearby=note.subject===context.subject && note.unit===context.unit;
    return {note,match,rank:match+(nearby?2:0)};
  }).filter(row=>terms.length?row.match>0:row.note.subject===context.subject && (!context.unit||row.note.unit===context.unit)).sort((a,b)=>b.rank-a.rank).slice(0,5).map(row=>row.note);
}
