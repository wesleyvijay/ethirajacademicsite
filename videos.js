import {predictionControls, bindPredictions} from './video-predictions.js';
import {renderComparison, bindComparison} from './search-comparison.js';
import {recordings, traceFor, describeInput, isGraph, parseExample, clipSeconds, graphEdges, heuristics} from './video-traces.js';

const escapeHTML=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const asset=(example,ext)=>'./media/algorithm-v1/'+example.slug+'.'+ext;
const linkFor=e=>'#videos/'+e.slug;
const route=()=>window.location.hash.slice(1).split('/');
const duration=e=>traceFor(e).length*clipSeconds;
const stamp=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
function backLink(href,label){return '<a class="back" href="'+href+'">'+label+'</a>';}
function tile(example){
  return '<a class="video-tile" href="'+linkFor(example)+'"><div class="video-tile-image"><img loading="lazy" width="768" height="432" src="'+asset(example,'webp')+'" alt=""><span class="video-runtime">'+stamp(duration(example))+'</span></div><div class="video-tile-copy"><small>'+example.category+'</small><h2>'+example.title+'</h2><p>'+escapeHTML(describeInput(example))+'</p></div></a>';
}
const compareLink='<a class="walk-related" href="#videos/compare">Compare linear and binary search</a>';
const compareFor=e=>e.slug==='binary-search'||e.slug==='linear-search'?compareLink:'';
function library(){
  return '<section class="video-hub"><div class="page-head"><div><div class="eyebrow">Computer Science · Semester I</div><h1>Algorithm walkthroughs</h1><p>Watch each algorithm run, then open its input in the step-by-step lab.</p>'+compareLink+'</div></div><div class="video-grid">'+recordings.map(tile).join('')+'</div></section>';
}
function graphInfo(example){
  if(!isGraph(example.algorithm))return '';
  return '<details class="walk-graph-info"><summary>Graph edges and weights</summary><p>Each edge points from the first node to the second. Neighbours are considered in the order shown.</p><ul>'+graphEdges.map(([a,b,w])=>'<li>'+a+' → '+b+' · '+w+'</li>').join('')+'</ul>'+(example.algorithm==='A*'?'<p>Heuristic estimates to G: '+Object.entries(heuristics).map(([k,v])=>k+' = '+v).join(', ')+'.</p>':'')+'</details>';
}
function player(e){
  const steps=traceFor(e);
  return '<section class="video-hub">'+backLink('#videos','All algorithm walkthroughs')+'<div class="page-head"><div><div class="eyebrow">'+e.category+'</div><h1>'+e.title+'</h1><p>'+escapeHTML(describeInput(e))+'</p></div></div><div class="walk-player-layout"><div><video class="walk-video" controls playsinline preload="metadata" poster="'+asset(e,'webp')+'" aria-label="'+e.title+' algorithm walkthrough"><source src="'+asset(e,'mp4')+'" type="video/mp4"><track kind="captions" src="'+asset(e,'vtt')+'" srclang="en" label="English"><a href="'+asset(e,'mp4')+'">Open the MP4 recording</a></video><p class="walk-player-note">Silent walkthrough with English captions and a transcript · '+stamp(duration(e))+'</p><p class="walk-media-error" role="status" hidden></p>'+predictionControls()+'</div><aside class="walk-brief"><h2>Run the same example</h2><p>Move through the steps at your own pace and compare the final output.</p><a class="btn" href="'+linkFor(e)+'/lab">Try this example</a>'+graphInfo(e)+compareFor(e)+(e.algorithm==='factorial'?'<a class="walk-related" href="#lab/6">Open Python experiment 6</a>':'')+'</aside></div><details class="walk-transcript"><summary>Walkthrough transcript</summary><ol>'+steps.map((step,i)=>'<li><button type="button" data-walk-seek="'+(clipSeconds*i)+'" aria-label="Seek to '+stamp(i*clipSeconds)+'">'+stamp(i*clipSeconds)+'</button><div><strong>'+escapeHTML(step.title)+'</strong><p>'+escapeHTML(step.detail)+'</p></div></li>').join('')+'</ol></details></section>';
}
function inputForm(e){
  if(isGraph(e.algorithm))return graphInfo(e);
  const array=Array.isArray(e.input), factorial=e.algorithm==='factorial';
  const label=array?'Values in order':factorial?'Factorial input':'Operations';
  const guidance=array?'Separate whole numbers with commas.':factorial?'Choose a whole number from 0 to 8.':'Use +4 to add a value and - to remove one. Separate operations with spaces.';
  return '<details class="walk-transcript walk-edit"><summary>Change the input</summary><form data-walk-form><label>'+label+'<input class="field" name="values" type="text" required maxlength="180" value="'+escapeHTML(array?e.input.join(', '):e.input)+'"></label><p>'+guidance+'</p>'+(e.target===undefined?'':'<label>Target<input class="field" name="target" type="text" required value="'+e.target+'"></label>')+'<div class="btn-row"><button class="btn" type="submit">Run with this input</button><button class="btn ghost" type="button" data-walk-original>Restore video input</button></div><p data-walk-error role="status"></p></form></details>';
}
const positions={S:[48,90],A:[168,33],B:[168,147],C:[310,33],D:[310,147],G:[438,90]};
function graphDiagram(state){
  const lines=graphEdges.map(([a,b,cost])=>{
    const [ax,ay]=positions[a], [bx,by]=positions[b], dx=bx-ax,dy=by-ay, length=Math.hypot(dx,dy),u=dx/length,v=dy/length;
    const selected=state.trail.some((n,i)=>n===a&&state.trail[i+1]===b),style=selected?'selected':'';
    const x=bx-u*17,y=by-v*17;
    return '<g class="walk-edge '+style+'"><line x1="'+(ax+u*15)+'" y1="'+(ay+v*15)+'" x2="'+x+'" y2="'+y+'"></line><path d="M '+x+' '+y+' l '+(-8*u+3*v)+' '+(-8*v-3*u)+' l '+(-6*v)+' '+(6*u)+' z"></path><rect x="'+((ax+bx)/2-8)+'" y="'+((ay+by)/2-10)+'" width="16" height="20" rx="3"></rect><text x="'+((ax+bx)/2)+'" y="'+((ay+by)/2+4)+'">'+cost+'</text></g>';
  });
  const nodes=Object.entries(positions).map(([k,[x,y]])=>'<g class="walk-node '+(state.node===k?'current':state.visited.includes(k)?'visited':'')+'"><circle cx="'+x+'" cy="'+y+'" r="15"></circle><text x="'+x+'" y="'+(y+5)+'">'+k+'</text></g>');
  return '<svg class="walk-graph" viewBox="0 0 480 180" role="img" aria-label="Directed graph. Current node '+state.node+'. Path '+state.trail.join(', ')+'.">'+lines.join('')+nodes.join('')+'</svg>';
}
function drawStep(frame,index,count,ex){
  let diagram=frame.graph?graphDiagram(frame):'<div class="walk-array">'+(frame.values.map((v,i)=>'<div class="walk-cell '+(frame.focus.includes(i)?'is-focus':'')+'"><strong>'+escapeHTML(v)+'</strong><small>'+i+'</small></div>').join('') || '<span>Empty</span>')+'</div>';
  if(frame.graph)diagram+='<p class="walk-step-info">Visited in order · '+(frame.visited.join(', ')||'None yet')+'</p>';
  else if(!frame.values.length&&ex.algorithm==='factorial')diagram='<div class="walk-array"><strong>n! = n × (n − 1)!</strong></div>';
  else diagram+='<p class="walk-step-info">'+(ex.algorithm==='factorial'?(index===count-1?'Returned value':'Call stack · newest call on the right'):ex.algorithm==='stack'?'Top at the right':ex.algorithm==='queue'?'Front at the left · rear at the right':'Zero-based indices')+'</p>';
  return '<div class="walk-step-head"><p class="eyebrow">Step '+(index+1)+' of '+count+'</p><h2>'+escapeHTML(frame.title)+'</h2></div>'+diagram+'<p class="walk-explanation">'+escapeHTML(frame.detail)+'</p>';
}
function lab(e){
  const steps=traceFor(e);
  return '<section class="video-hub">'+backLink(linkFor(e),'Back to the video')+'<div class="page-head"><div><div class="eyebrow">Interactive algorithm lab</div><h1>'+e.title+'</h1><p data-walk-input-label>'+escapeHTML(describeInput(e))+'</p></div></div><div class="walk-lab-grid"><div class="walk-lab" aria-label="Algorithm trace"><div data-walk-display aria-live="polite">'+drawStep(steps[0],0,steps.length,e)+'</div><div class="walk-controls"><button class="btn secondary" type="button" data-walk-back disabled>Previous step</button><button class="btn" type="button" data-walk-next>Next step</button><button class="btn ghost" type="button" data-walk-reset>Restart</button></div></div><aside>'+inputForm(e)+compareFor(e)+(e.algorithm==='factorial'?'<a class="walk-related" href="#lab/6">Practise in Python experiment 6</a>':'')+'</aside></div></section>';
}
export function renderVideos(){
  const [,slug,mode]=route();
  if(!slug)return library();
  if(slug==='compare')return renderComparison();
  const e=recordings.find(ex=>ex.slug===slug);
  if(!e)return library();
  return mode==='lab'?lab(e):player(e);
}
export function bindVideos(){
  const [,slug,mode]=route(), host=document.querySelector('.video-hub');
  if(host&&slug==='compare'){bindComparison(host);return;}
  const e=recordings.find(ex=>ex.slug===slug);
  if(!e||!host)return;
  if(mode!=='lab'){
    const video=host.querySelector('video');
    bindPredictions(host,video,e);
    const error=()=>{const message=host.querySelector('.walk-media-error');message.hidden=false;message.textContent='This browser could not load the recording. The complete transcript and interactive example are available below.';};
    video.addEventListener('error',error);
    video.querySelector('source').addEventListener('error',error);
    host.querySelectorAll('[data-walk-seek]').forEach(btn=>btn.addEventListener('click',()=>{
      const seek=()=>{video.currentTime=Number(btn.dataset.walkSeek);video.focus();};
      if(video.readyState)seek();else{video.addEventListener('loadedmetadata',seek,{once:true});video.load();}
    }));
    return;
  }
  let steps=traceFor(e), index=0;
  const previous=host.querySelector('[data-walk-back]'), next=host.querySelector('[data-walk-next]');
  const repaint=()=>{host.querySelector('[data-walk-display]').innerHTML=drawStep(steps[index],index,steps.length,e);previous.disabled=index===0;next.disabled=index===steps.length-1;};
  previous.onclick=()=>{if(index>0){index--;repaint();}};next.onclick=()=>{if(index+1<steps.length){index++;repaint();}};
  host.querySelector('[data-walk-reset]').onclick=()=>{index=0;repaint();};
  const form=host.querySelector('[data-walk-form]');
  if(!form)return;
  const error=host.querySelector('[data-walk-error]');
  form.onsubmit=event=>{
    event.preventDefault();try{
      const {input,target}=parseExample(e,form.elements.namedItem('values').value,form.elements.namedItem('target')?.value||'');
      steps=traceFor(e,input,target);index=0;repaint();error.textContent='';
      host.querySelector('[data-walk-input-label]').textContent=describeInput({...e,input,target});host.querySelector('.walk-lab').scrollIntoView({block:'nearest'});
    } catch(problem){error.textContent=problem.message;}
  };
  host.querySelector('[data-walk-original]').onclick=()=>{
    form.reset();index=0;steps=traceFor(e);repaint();host.querySelector('[data-walk-input-label]').textContent=describeInput(e);error.textContent='';
  };
}
