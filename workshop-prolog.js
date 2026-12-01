// A bounded, depth-first Horn-clause interpreter for the syllabus exercises.
// Each predicate invocation owns a cut barrier. A cut commits only that invocation.
const term = (name, args = []) => ({ name, args });
const variable = (name, key) => ({ name, key });
const isVar = value => Object.hasOwn(value, 'key');
const isNumber = value => !isVar(value) && typeof value.name === 'number';
const precedence = new Map([['=',1],['\\=',1],['is',1],['=:=',1],['=\\=',1],['<',1],['>',1],['=<',1],['>=',1],['+',2],['-',2],['*',3],['/',3],['//',3],['mod',3]]);
function parser(source, prefix) {
  if (source.length > 18000) throw Error('Keep the program under 18,000 characters.');
  const scan = /\s+|%[^\n]*|:-|\?-|=:=|=\\=|\\=|=<|>=|\/\/|[A-Za-z_][A-Za-z_\d]*|\d+(?:\.\d+)?|'(?:[^'\\]|\\.)*'|[.,|()[\]!+*\/=<>-]/gy;
  const tokens = [];
  let offset = 0;
  while (offset < source.length) {
    scan.lastIndex = offset;
    const match = scan.exec(source);
    if (!match) throw Error('Unexpected character near “' + source.slice(offset, offset + 18) + '”.');
    const word = match[0];
    if (!/^\s|^%/.test(word)) tokens.push(word);
    offset = scan.lastIndex;
  }
  if (tokens.length > 2800) throw Error('Use a smaller program or query.');
  let position = 0, scope = 0, anonymous = 0, depth = 0;
  let named = new Map();
  const peek = () => tokens[position];
  function take(expected) {
    if (peek() !== expected) throw Error('Expected “' + expected + '” near “' + (peek() || 'end of input') + '”.');
    position++;
  }
  function atom() {
    if (++depth > 70) throw Error('Term nesting is too deep.');
    try {
      const word = tokens[position++];
      if (!word) throw Error('Incomplete term.');
      if (word === '(') { const inside = expression(); take(')'); return inside; }
      if (word === '-') return term('neg', [expression(4)]);
      if (word === '[') {
        if (peek() === ']') { take(']'); return term('[]'); }
        const entries = [expression()];
        while (peek() === ',') { take(','); entries.push(expression()); }
        let tail = term('[]');
        if (peek() === '|') { take('|'); tail = expression(); }
        take(']');
        return entries.reduceRight((rest, head) => term('.', [head,rest]), tail);
      }
      if (/^[A-Z_]/.test(word)) {
        if (word === '_') return variable('_', prefix + scope + ':_' + (++anonymous));
        if (!named.has(word)) named.set(word, variable(word, prefix + scope + ':' + word));
        return named.get(word);
      }
      if (/^\d/.test(word)) return term(Number(word));
      if (!/^(?:[a-z]|'|!)/.test(word)) throw Error('Expected an atom, number, list or variable, found “' + word + '”.');
      const name = word.startsWith("'") ? word.slice(1,-1).replace(/\\(.)/g,'$1') : word;
      if (peek() !== '(') return term(name);
      take('(');
      const args = [expression()];
      while (peek() === ',') { take(','); args.push(expression()); }
      take(')');
      return term(name,args);
    } finally { depth--; }
  }
  function expression(min = 1) {
    let left = atom();
    while ((precedence.get(peek()) ?? 0) >= min) {
      const op = tokens[position++];
      left = term(op,[left,expression(precedence.get(op)+1)]);
    }
    return left;
  }
  function goals() {
    const list = [expression()];
    while (peek() === ',') { take(','); list.push(expression()); }
    return list;
  }
  return {
    clauses() {
      const clauses = [];
      while (peek()) {
        named = new Map(); scope++;
        const head = expression();
        if (isVar(head) || isNumber(head)) throw Error('A clause head must name a predicate.');
        const body = peek() === ':-' ? (take(':-'), goals()) : [];
        take('.'); clauses.push({ head, body });
      }
      return clauses;
    },
    query() {
      if (peek() === '?-') take('?-');
      const sequence = goals();
      if (peek() === '.') take('.');
      if (peek()) throw Error('Use one query at a time.');
      return { sequence, named };
    }
  };
}
function dereference(value, env) {
  while (isVar(value) && env.has(value.key)) value = env.get(value.key);
  return value;
}
function occurs(key, value, env, charge) {
  charge();
  const v = dereference(value, env);
  return isVar(v) ? key === v.key : v.args.some(arg => occurs(key, arg, env, charge));
}
function unify(a, b, incoming, charge) {
  const env = new Map(incoming), pairs = [[a,b]];
  while (pairs.length) {
    charge();
    const [x,y] = pairs.pop().map(v => dereference(v,env));
    if (isVar(x) && isVar(y) && x.key === y.key) continue;
    if (isVar(x) || isVar(y)) {
      const [v, other] = isVar(x) ? [x,y] : [y,x];
      if (occurs(v.key,other,env,charge)) return null;
      env.set(v.key,other); continue;
    }
    if (x.name !== y.name || x.args.length !== y.args.length) return null;
    x.args.forEach((arg,i) => pairs.push([arg,y.args[i]]));
  }
  return env;
}
function numeric(value, env, charge) {
  charge();
  const t = dereference(value,env);
  if (isVar(t)) throw Error('Arithmetic needs bound numeric inputs. Bind variables before using is or comparing numbers.');
  if (isNumber(t)) return t.name;
  if (!['neg','+','-','*','/','//','mod'].includes(t.name)) throw Error('Unsupported arithmetic term.');
  const [a,b] = t.args.map(item => numeric(item,env,charge));
  if (['/','//','mod'].includes(t.name) && b === 0) throw Error('Division by zero.');
  if (['//','mod'].includes(t.name) && (!Number.isInteger(a)||!Number.isInteger(b))) throw Error('Integer operands required.');
  const result = ({neg:()=>-a,'+':()=>a+b,'-':()=>a-b,'*':()=>a*b,'/':()=>a/b,'//':()=>Math.trunc(a/b),mod:()=>a-b*Math.floor(a/b)})[t.name]();
  if (!Number.isFinite(result)) throw Error('Arithmetic result is out of range.');
  return result;
}
function display(value,env,charge) {
  charge();
  const t = dereference(value,env);
  if (isVar(t)) return t.key.startsWith('q') ? t.name : '_' + t.name;
  if (t.name === '.' && t.args.length === 2) {
    let rest = t;
    const values = [];
    while (rest.name === '.' && rest.args?.length === 2) {
      values.push(display(rest.args[0],env,charge)); rest = dereference(rest.args[1],env);
    }
    return '[' + values.join(', ') + (rest.name === '[]' ? '' : ' | ' + display(rest,env,charge)) + ']';
  }
  const name = String(t.name);
  return t.args.length ? name + '(' + t.args.map(arg => display(arg,env,charge)).join(', ') + ')' : name;
}
export function prologSolutions(program, queryText, maxSteps = 18000) {
  const clauses = parser(program,'c').clauses();
  const {sequence,named} = parser(queryText,'q').query();
  const byPredicate = new Map();
  for (const clause of clauses) {
    const signature = clause.head.name + '/' + clause.head.args.length;
    if (!byPredicate.has(signature)) byPredicate.set(signature,[]);
    byPredicate.get(signature).push(clause);
  }
  let steps = 0, invocation = 0, work = 0;
  function charge(){if(++work > maxSteps * 16) throw Error('Search limit reached. Try a smaller term or query.');}
  function* call(goal,env,barrier,depth) {
    const g = dereference(goal,env);
    if (isVar(g)) throw Error('Bind the goal to a predicate before calling it.');
    if (!g.args.length && g.name === '!') { barrier.cuts++; yield env; return; }
    if (!g.args.length && g.name === 'true') { yield env; return; }
    if (!g.args.length && g.name === 'fail') return;
    if (g.args.length === 2 && precedence.get(g.name) === 1) {
      const [a,b] = g.args;
      if (g.name === '=') { const next = unify(a,b,env,charge); if (next) yield next; return; }
      if (g.name === '\\=') { if (!unify(a,b,env,charge)) yield env; return; }
      if (g.name === 'is') { const next = unify(a,term(numeric(b,env,charge)),env,charge); if (next) yield next; return; }
      const x = numeric(a,env,charge), y = numeric(b,env,charge);
      if (({'=:=':x===y,'=\\=':x!==y,'<':x<y,'>':x>y,'=<':x<=y,'>=':x>=y})[g.name]) yield env;
      return;
    }
    const signature = g.name + '/' + g.args.length, choices = byPredicate.get(signature), local = {cuts:0};
    if (!choices) throw Error('Unknown predicate ' + signature + '. Add a fact or rule for it.');
    for (const clause of choices) {
      const suffix = ':' + (++invocation);
      const fresh = v => isVar(v) ? variable(v.name, v.key + suffix) : term(v.name, v.args.map(fresh));
      const next = unify(g, fresh(clause.head), env, charge);
      if (next) yield* solve(clause.body.map(fresh),next,local,depth+1);
      if (local.cuts) return;
    }
  }
  function* solve(goals,env,barrier,depth) {
    if (++steps > maxSteps || depth > 100) throw Error('Search limit reached. Check recursion, goal order or use a smaller input.');
    if (!goals.length) { yield env; return; }
    for (const next of call(goals[0],env,barrier,depth)) {
      const before = barrier.cuts;
      yield* solve(goals.slice(1),next,barrier,depth+1);
      if (barrier.cuts !== before) return;
    }
  }
  return (function* () {
    for (const env of solve(sequence,new Map(),{cuts:0},0)) {
      yield Object.fromEntries([...named].map(([name,id]) => [name,display(id,env,charge)]));
    }
  })();
}
