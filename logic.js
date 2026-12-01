export function truthTable(expression){
 const tokens=expression.match(/<->|->|[A-Za-z]+|[!~&|()^]|\S/g)||[];let pos=0;
 if(tokens.length>100)throw Error('Use at most 100 tokens.');
 const variables=[...new Set(tokens.filter(t=>/^[A-Za-z]$/.test(t)).map(t=>t.toUpperCase()))].sort();
 if(variables.length>5)throw Error('Use at most five single-letter variables.');
 function atom(){const t=tokens[pos++];if(t==='!'||t==='~'){const a=atom();return e=>!a(e)}if(t==='('){const a=iff();if(tokens[pos++]!==')')throw Error('Missing closing parenthesis.');return a}if(t&&/^[A-Za-z]$/.test(t))return e=>e[t.toUpperCase()];throw Error('Expected a single letter, !, or an opening parenthesis.');}
 function and(){let a=atom();while(tokens[pos]==='&'){pos++;const l=a,r=atom();a=e=>l(e)&&r(e)}return a}
 function xor(){let a=and();while(tokens[pos]==='^'){pos++;const l=a,r=and();a=e=>l(e)!==r(e)}return a}
 function or(){let a=xor();while(tokens[pos]==='|'){pos++;const l=a,r=xor();a=e=>l(e)||r(e)}return a}
 function impl(){const a=or();if(tokens[pos]==='->'){pos++;const b=impl();return e=>!a(e)||b(e)}return a}
 function iff(){let a=impl();while(tokens[pos]==='<->'){pos++;const l=a,r=impl();a=e=>l(e)===r(e)}return a}
 const evaluate=iff();if(pos!==tokens.length)throw Error('Unexpected token: '+tokens[pos]);
 const rows=Array.from({length:2**variables.length},(_,i)=>{const values=Object.fromEntries(variables.map((v,j)=>[v,Boolean((i>>(variables.length-j-1))&1)]));return{values,result:evaluate(values)}});
 return{variables,rows,classification:rows.every(r=>r.result)?'Tautology':rows.every(r=>!r.result)?'Contradiction':'Contingency'};
}
