import {algorithmSteps, graph, searchSteps} from './learning.js';

export const clipSeconds = 4;
export const graphEdges = Object.entries(graph).flatMap(([from, node]) => node.edges.map(([to, cost]) => [from, to, cost]));
export const heuristics = {S: 5, A: 4, B: 3, C: 4, D: 2, G: 0};
const examples = [
  ['binary-search','Binary search','Searching','Binary Search',[3,8,12,17,23,31,42],23],
  ['bubble-sort','Bubble sort','Sorting','Bubble Sort',[5,1,4,2]],
  ['recursive-factorial','Recursive factorial','Recursion','factorial',4],
  ['linear-search','Linear search','Searching','Linear Search',[14,9,26,8,17],8],
  ['selection-sort','Selection sort','Sorting','Selection Sort',[8,3,6,1]],
  ['insertion-sort','Insertion sort','Sorting','Insertion Sort',[7,2,5,3]],
  ['bfs','Breadth-first search','Graph traversal','BFS','S to G'],
  ['dfs','Depth-first search','Graph traversal','DFS','S to G'],
  ['a-star','A* search','Pathfinding','A*','S to G'],
  ['stacks','Stacks','Data structures','stack','+4 +8 +2 - -'],
  ['queues','Queues','Data structures','queue','+4 +8 +2 - -']
];
export const recordings = examples.map(([slug,title,category,algorithm,input,target]) => ({slug,title,category,algorithm,input,target}));
const lists = new Set(['Linear Search','Binary Search','Bubble Sort','Selection Sort','Insertion Sort']);
export const isGraph = a => ['BFS','DFS','A*'].includes(a);
export function describeInput(example) {
  if (Array.isArray(example.input)) return '[' + example.input.join(', ') + ']' + (example.target === undefined ? '' : ' · target ' + example.target);
  if (isGraph(example.algorithm)) return 'Directed graph · start S · goal G';
  if (example.algorithm === 'factorial') return 'factorial(' + example.input + ')';
  return example.input.split(' ').map(operation => operation === '-' ? (example.algorithm === 'stack'?'pop':'dequeue') : operation.slice(1)).join(' · ');
}
function frame(title, detail, values=[], focus=[], more={}) {
  return {title,detail,values:[...values],focus:[...new Set(focus)],...more};
}
function listTrace(example, input, target) {
  const steps=algorithmSteps(example.algorithm,input,target);
  return steps.flatMap((s,i) => {
    const msg=s.message, a=s.array, idx=s.active, av=idx.map(j=>a[j]);
    if (msg.startsWith('Binary search requires')) return [];
    if (!i) {
      const context=example.algorithm === 'Binary Search' ? 'Start with values in ascending order. Look for '+target+'.' :
        example.algorithm === 'Linear Search' ? 'Look for '+target+', starting at the first element.' :
        'Arrange the values from smallest to largest.';
      return [frame('Read the input',context,a)];
    }
    let title=msg, detail=msg+'.';
    if (msg.startsWith('Search interval')) {
      const m=idx[1];
      title='Inspect index '+m;
      detail='Bounds '+idx[0]+' to '+idx[2]+'. Compare '+a[m]+' with '+target+'. '+(a[m]===target?'The values match.':a[m]<target?'Continue in the right half.':'Continue in the left half.');
      return [frame(title,detail,a,[m])];
    }
    if (msg.startsWith('Compare positions')) {title='Compare neighbours'; detail='Compare '+av[0]+' with '+av[1]+'. '+(av[0]>av[1]?'They need to swap.':'Keep them in this order.');}
    else if (msg.startsWith('Swap')) {title='Swap neighbours'; detail='Positions '+idx[0]+' and '+idx[1]+' now hold '+av[0]+' and '+av[1]+'.';}
    else if (msg.startsWith('Smallest')) {title='Find the remaining minimum';detail='Inspect index '+idx[1]+'. The smallest candidate is '+av[0]+' at index '+idx[0]+'.';}
    else if (msg.startsWith('Place minimum')) {title='Extend the sorted prefix';detail='Put '+av[0]+' in position '+idx[0]+'. Everything through this index is in its final place.';}
    else if (msg.startsWith('Shift')) {title='Make room for the key';detail='Copy '+av[0]+' one position to the right. The insertion key is held separately.';}
    else if (msg.startsWith('Insert')) {title='Insert the key';detail='Put '+av[0]+' at index '+idx[0]+'. The prefix considered so far is sorted.';}
    else if (msg.startsWith('Sorted in')) {title='Read the sorted output';detail='The final list is ['+a.join(', ')+'].';}
    else if (msg.startsWith('Compare ')) {title='Inspect index '+idx[0];detail='Compare '+av[0]+' with '+target+'. '+(av[0]===target?'The values match.':'Move one position to the right.');}
    else if (msg.startsWith('Found')) {title='Return index '+s.found;detail='The target '+target+' is at zero-based index '+s.found+'.';}
    else if (msg.startsWith('Target not')) {title='Return no match';detail='The search ended without finding '+target+'.';}
    return [frame(title,detail,a,idx)];
  });
}
function factorialTrace(n) {
  const calls=[], frames=[frame('Read the input','Find '+n+'! using n! = n × (n − 1)! and 0! = 1.')];
  function evaluate(v){
    calls.push(v);
    if(!v) {
      frames.push(frame('Reach the base case','0! returns 1. This ends the descent.',calls,[calls.length-1]));
      calls.pop(); return 1;
    }
    frames.push(frame('Call factorial('+v+')','Hold '+v+' on the call stack and evaluate factorial('+(v-1)+').',calls,[calls.length-1]));
    const smaller=evaluate(v-1),result=v*smaller;
    frames.push(frame('Return '+result,v+' × '+smaller+' = '+result+'. Pass this value back to the caller.',calls,[calls.length-1]));
    calls.pop(); return result;
  }
  const answer=evaluate(n);
  frames.push(frame('Read the result','factorial('+n+') returns '+answer+'.',[answer],[0]));
  return frames;
}
function graphTrace(algorithm) {
  const rules={BFS:'Visit by increasing edge count with a FIFO queue.',DFS:'Explore the first unvisited neighbour deeply, using a stack.','A*':'Choose the node with the lowest g + h, estimated total cost.'};
  const steps=searchSteps(algorithm), states=[frame('Read the directed graph',rules[algorithm]+' Start at S and search for G.',[],[],{graph:true,visited:[],node:'S',trail:[]})];
  for (const s of steps){
    const cost=algorithm==='A*'?' Cost g = '+s.cost+', h = '+heuristics[s.node]+', f = '+(s.cost+heuristics[s.node])+'.':' Path so far: '+s.path.join(' → ')+'.';
    states.push(frame('Visit '+s.node, (s.node==='G'?'G is the goal.':'Expand '+s.node+' and consider its outgoing edges.')+cost,[],[],{graph:true,visited:s.visited,node:s.node,trail:s.path}));
  }
  const end=steps.at(-1);
  states.push(frame('Return the path',end.path.join(' → ') + ' · '+(end.path.length-1)+' edges · total weight '+end.cost+'.',[],[],{graph:true,visited:end.visited,node:'G',trail:end.path}));
  return states;
}
function structureTrace(algorithm, input) {
  const values=[],removed=[],lifo=algorithm==='stack';
  const frames=[frame('Start empty',lifo?'Push at the right end and pop from that same end.':'Enqueue at the right end and dequeue from the left.')];
  for(const operation of input.trim().split(/\s+/)){
    if(operation==='-'){
      if(!values.length) {frames.push(frame('Underflow','The structure is empty. No value can be removed.'));continue;}
      const v=lifo?values.pop():values.shift();removed.push(v);
      frames.push(frame((lifo?'Pop ':'Dequeue ')+v,lifo?'Remove the most recently added item, '+v+'.':'Remove the earliest item still in the queue, '+v+'.',values));
    }else{
      const v=Number(operation.slice(1));values.push(v);
      frames.push(frame((lifo?'Push ':'Enqueue ')+v,'Add '+v+' to the right end.',values,[values.length-1]));
    }
  }
  frames.push(frame('Read the final state','Removed: '+(removed.length?removed.join(', '):'none')+'. Remaining: ['+values.join(', ')+'].',values));
  return frames;
}
export function traceFor(example, input=example.input, target=example.target) {
  if(lists.has(example.algorithm)) return listTrace(example,input,target);
  if(example.algorithm==='factorial') return factorialTrace(input);
  if(isGraph(example.algorithm)) return graphTrace(example.algorithm);
  return structureTrace(example.algorithm,input);
}
export function parseExample(example, raw, target) {
  const integer=v=>/^-?\d+$/.test(v)&&Number.isSafeInteger(Number(v))&&Math.abs(Number(v))<=999;
  if(Array.isArray(example.input)) {
    const fields=raw.split(',').map(x=>x.trim());
    if(!fields.length||fields.length>10||fields.some(v=>!integer(v))) throw Error('Use 1 to 10 comma-separated whole numbers from −999 to 999.');
    const numbers=fields.map(Number);
    if(example.algorithm==='Binary Search' && numbers.some((n,i)=>i>0&&n<numbers[i-1])) throw Error('Use an ascending list for binary search.');
    if(example.target!==undefined && !integer(target.trim())) throw Error('Enter a whole-number target from −999 to 999.');
    return {input:numbers,target:example.target!==undefined?Number(target):undefined};
  }
  if(example.algorithm==='factorial'){
    if(!/^\d+$/.test(raw.trim())||Number(raw)>8)throw Error('Use a whole number from 0 to 8.');
    return {input:Number(raw)};
  }
  if(isGraph(example.algorithm))return {input:example.input};
  const tokens=raw.trim().split(/\s+/);
  if(tokens.length>12 || tokens.some(v=>v!=='-'&&!/^\+-?\d{1,3}$/.test(v)))throw Error('Use up to 12 operations. +4 adds 4. A single − typed as a hyphen removes one item.');
  return {input:tokens.join(' ')};
}
