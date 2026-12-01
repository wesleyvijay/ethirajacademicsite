import {clipSeconds, traceFor} from './video-traces.js';

// Each frame index identifies the first moment at which the film reveals the answer.
const checkpoint = (answerFrame, question, choices, answer, explanation) => ({
  answerFrame, question, choices:choices.map(String), answer:String(answer), explanation,
  time: answerFrame * clipSeconds - 2
});
export function predictionsFor(example) {
  const frames=traceFor(example), input=example.input;
  if(example.slug==='binary-search'){
    return [1,2].map((i)=>{
      const position=frames[i].focus[0], value=input[position];
      const question=i===1?'The range is indices 0 to 6. Tap the first midpoint value.':'17 is below the target 23. Tap the next midpoint value in the remaining range, indices 4 to 6.';
      return checkpoint(i,question,input,value,'The middle index is '+position+'. Its value is '+value+'.');
    });
  }
  switch(example.slug){
    case 'bubble-sort': return [checkpoint(2,'In [5, 1, 4, 2], compare 5 with 1. Which value will occupy index 1 after the swap?',input,frames[2].values[1],'The larger neighbour moves right, so 5 takes index 1.')];
    case 'recursive-factorial': return [checkpoint(8,'factorial(2) just returned 2. What value will factorial(3) return?',[2,3,6,24],6,'Multiply 3 by the value returned from factorial(2). The result is 6.')];
    case 'linear-search': return [checkpoint(2,'14 did not match the target 8. Which value will linear search inspect next?',input,input[frames[2].focus[0]],'Linear search advances one index. Index 1 contains 9.')];
    case 'selection-sort': return [checkpoint(4,'The unsorted list is [8, 3, 6, 1]. Which value will selection sort put at index 0?',input,frames[4].values[0],'The smallest value in the unsorted range is 1. It belongs at the start of the sorted prefix.')];
    case 'insertion-sort': return [checkpoint(4,'The prefix is [2, 7] and the held key is 5. Which zero-based index will receive 5?',[0,1,2,3],frames[4].focus[0],'Move 7 right. The key 5 fits between 2 and 7 at index 1.')];
    case 'bfs': return [checkpoint(3,'S queued A before B. After visiting A, which node will breadth-first search visit next?',['A','B','C','D','G'],frames[3].node,'B was already waiting in the FIFO queue before A added its neighbours.')];
    case 'dfs': return [checkpoint(3,'From A, the outgoing neighbours are C then D. Which node will depth-first search visit next?',['A','B','C','D','G'],frames[3].node,'Depth-first search follows A’s first unvisited neighbour C before returning to a different branch.')];
    case 'a-star': return [checkpoint(3,'The frontier scores are B = 7, C = 9 and D = 8. Which node will A* expand next?',['B','C','D'],frames[3].node,'A* selects B because its estimated total cost, g + h = 4 + 3 = 7, is the lowest.')];
    case 'stacks': return [checkpoint(4,'4, 8 and 2 were pushed in that order. Which value will pop return?',[4,8,2],2,'A stack removes the most recent item. The top value is 2.')];
    case 'queues': return [checkpoint(4,'4, 8 and 2 were enqueued in that order. Which value will dequeue return?',[4,8,2],4,'A queue removes the earliest item still waiting. The front value is 4.')];
    default: return [];
  }
}
export function crossedCheckpoint(cues, previous, now, visited){
  if(!Number.isFinite(previous)||now<=previous)return null;
  return cues.find(cue=>!visited.has(cue.answerFrame) && previous<cue.time && cue.time<=now && now<cue.answerFrame*clipSeconds)||null;
}
export function predictionControls(){
  return '<div class="walk-predictions"><div class="walk-predict-settings"><label><input type="checkbox" data-predict-enable> Predict the next step</label><button class="btn ghost small" type="button" data-predict-now>Try a checkpoint now</button></div><p class="walk-predict-note">Turn on to pause for a question before a key step.</p><div data-predict-panel hidden></div></div>';
}
export function bindPredictions(host, video, example){
  const cues=predictionsFor(example), toggle=host.querySelector('[data-predict-enable]'), manual=host.querySelector('[data-predict-now]'), panel=host.querySelector('[data-predict-panel]');
  if(!cues.length||!toggle||!manual||!panel)return;
  let current=null, previous=video.currentTime, manualSeek=null, lastManual=-1;
  const visited=new Set();
  function hide(){current=null;panel.hidden=true;panel.replaceChildren();}
  function resume(){
    hide();
    if(video.error||!video.currentSrc){manual.focus();return;}
    video.focus();video.play().catch(()=>video.focus());
  }
  function ask(cue){
    current=cue;visited.add(cue.answerFrame);video.pause();
    panel.innerHTML='<div class="walk-prompt"><h2 tabindex="-1">Predict the next step</h2><fieldset><legend></legend><div class="walk-predict-choices"></div></fieldset><p class="walk-predict-feedback" role="status" aria-live="polite"></p><button class="btn secondary small" type="button" data-predict-resume>Skip and resume</button></div>';
    panel.querySelector('legend').textContent=cue.question;
    const choices=panel.querySelector('.walk-predict-choices'),feedback=panel.querySelector('[role="status"]'),continueButton=panel.querySelector('[data-predict-resume]');
    for(const value of cue.choices){
      const button=document.createElement('button');
      button.type='button';button.textContent=value;button.className='walk-predict-choice';
      button.onclick=()=>{
        for(const input of choices.children){
          input.disabled=true;
          if(input.textContent===cue.answer)input.classList.add('answer-key');
        }
        const correct=value===cue.answer;
        feedback.textContent=(correct?'Correct. ':'You chose '+value+'. The answer is '+cue.answer+'. ')+cue.explanation;
        feedback.classList.add(correct?'right':'correction');
        continueButton.textContent='Resume video';continueButton.focus();
      };
      choices.append(button);
    }
    continueButton.onclick=resume;
    panel.hidden=false;panel.querySelector('h2').focus({preventScroll:true});
    if(panel.getBoundingClientRect().bottom>window.innerHeight)panel.scrollIntoView({block:'nearest'});
  }
  manual.addEventListener('click',()=>{
    lastManual=(lastManual+1)%cues.length;
    const cue=cues[lastManual];
    if(video.readyState && !video.error && Math.abs(video.currentTime-cue.time)>.1){manualSeek=cue.time;video.currentTime=cue.time;}
    ask(cue);
  });
  toggle.addEventListener('change',()=>{
    previous=video.currentTime;
    if(!toggle.checked&&current)resume();
  });
  video.addEventListener('seeking',()=>{
    previous=video.currentTime;
    if(manualSeek===null||Math.abs(video.currentTime-manualSeek)>.15)hide();
  });
  video.addEventListener('seeked',()=>{previous=video.currentTime;manualSeek=null;});
  video.addEventListener('play',()=>{if(current)hide();previous=video.currentTime;});
  video.addEventListener('timeupdate',()=>{
    const now=video.currentTime;
    // A native full-screen video cannot display adjacent HTML controls.
    if(toggle.checked&&!current&&!video.paused&&!video.seeking&&document.fullscreenElement!==video&&!video.webkitDisplayingFullscreen&&!document.pictureInPictureElement){
      const cue=crossedCheckpoint(cues,previous,now,visited);
      if(cue)ask(cue);
    }
    previous=now;
  });
  video.addEventListener('ended',()=>{visited.clear();lastManual=-1;hide();});
}
