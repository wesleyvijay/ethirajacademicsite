import {truthTable} from './logic.js';

export const proofRules = {
  mp:'Modus ponens', mt:'Modus tollens', hs:'Hypothetical syllogism',
  ds:'Disjunctive syllogism', simplify:'Simplification', add:'Addition',
  conjunction:'Conjunction', resolution:'Resolution'
};
const ascii = input => input.trim().replaceAll('↔','<->').replaceAll('→','->').replaceAll('¬','!').replaceAll('~','!').replaceAll('∧','&').replaceAll('∨','|');
const order = {'<->':1,'->':2,'|':3,'^':4,'&':5};
function shape(input) {
  const words = ascii(input).match(/<->|->|[A-Za-z]+|\S/g) || [];
  if (!words.length || words.length > 100) throw Error('Use 1–100 symbols per formula.');
  let at = 0;
  function parse(min) {
    let token = words[at++], tree;
    if (token === '!') tree = ['!',parse(6)];
    else if (token === '(') {
      tree = parse(1);
      if (words[at++] !== ')') throw Error('A closing parenthesis is missing.');
    } else if (token && /^[A-Za-z]$/.test(token)) tree = token.toUpperCase();
    else throw Error('Use single letters, connectives and parentheses.');
    while ((order[words[at]] ?? 0) >= min) {
      const op = words[at++];
      tree = [op,tree,parse(order[op] + (op === '->' ? 0 : 1))];
    }
    return tree;
  }
  const ast = parse(1);
  if (at !== words.length) throw Error('Unexpected symbol in formula.');
  return ast;
}
const equal = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const op = (t,s) => Array.isArray(t) && t[0] === s;
const opposite = (a,b) => (op(a,'!') && equal(a[1],b)) || (op(b,'!') && equal(b[1],a));
const disjuncts = t => op(t,'|') ? [...disjuncts(t[1]),...disjuncts(t[2])] : [t];
function resolves(a,b,result) {
  const first = disjuncts(a), second = disjuncts(b);
  const key = parts => [...new Set(parts.map(x=>JSON.stringify(x)))].sort().join(';');
  const wanted = key(disjuncts(result));
  return first.some((p,i)=>second.some((q,j)=>opposite(p,q) && wanted === key([
    ...first.filter((_,k)=>k!==i), ...second.filter((_,k)=>k!==j)
  ])));
}

export function checkProofStep(from, result, rule) {
  if (!Object.hasOwn(proofRules,rule)) throw Error('Choose an inference rule.');
  const count = ['simplify','add'].includes(rule) ? 1 : 2;
  if (from.length !== count) throw Error('Select exactly ' + count + (count === 1 ? ' supporting line.' : ' supporting lines.'));
  const sources = from.map(shape), r = shape(result);
  function matches(a,b) {
    switch (rule) {
      case 'mp': return op(a,'->') && equal(a[1],b) && equal(a[2],r);
      case 'mt': return op(a,'->') && op(b,'!') && equal(a[2],b[1]) && op(r,'!') && equal(a[1],r[1]);
      case 'hs': return op(a,'->') && op(b,'->') && equal(a[2],b[1]) && op(r,'->') && equal(a[1],r[1]) && equal(b[2],r[2]);
      case 'ds': return op(a,'|') && ((opposite(a[1],b) && equal(r,a[2])) || (opposite(a[2],b) && equal(r,a[1])));
      case 'simplify': return op(a,'&') && (equal(a[1],r)||equal(a[2],r));
      case 'add': return op(r,'|') && (equal(r[1],a)||equal(r[2],a));
      case 'conjunction': return op(r,'&') && equal(r[1],a) && equal(r[2],b);
      case 'resolution': return resolves(a,b,r);
    }
  }
  return !!(matches(sources[0],sources[1]) || (count === 2 && matches(sources[1],sources[0])));
}
export function checkArgument(premises, conclusion) {
  if (!premises.length || premises.length > 12) throw Error('Enter between 1 and 12 premises, one per line.');
  const tables = [...premises,conclusion].map(value=>truthTable(ascii(value)));
  const vars = [...new Set(tables.flatMap(t=>t.variables))].sort();
  if (vars.length > 5) throw Error('Use at most five distinct variables across the argument.');
  let consistent = false;
  for (let i=0; i<2**vars.length; i++) {
    const values = Object.fromEntries(vars.map((v,j)=>[v,Boolean(i & (1 << j))]));
    const results = tables.map(t=>t.rows[t.variables.reduce((nr,v)=>2*nr + Number(values[v]),0)].result);
    if (results.slice(0,-1).every(Boolean)) {
      consistent = true;
      if (!results.at(-1)) return {valid:false, consistent:true, counterexample:values};
    }
  }
  return {valid:true, consistent, counterexample:null};
}
export function sameFormula(a,b) { return equal(shape(a),shape(b)); }
