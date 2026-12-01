import {units, questions} from './content.js';
import {glossaryDrafts} from './workshop-content.js';

const revision = '2026-11-22';
const revisionLabel = '22 November 2026';
const roman = ['I','II','III','IV','V'];
const escape = text => String(text ?? '').replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const style = `
:root{color-scheme:light dark;--page:#faf9fc;--paper:#fff;--ink:#20192d;--sub:#544c62;--line:#dcd5e6;--tint:#f1ebfa;--purple:#593487}
@media(prefers-color-scheme:dark){:root{--page:#13101b;--paper:#201a2b;--ink:#f4edf9;--sub:#d1c7dd;--line:#484051;--tint:#30233d;--purple:#d7b6ff}}
*{box-sizing:border-box}body{margin:0 auto;max-width:55rem;padding:clamp(1rem,4vw,3rem);background:var(--page);color:var(--ink);font:1rem/1.65 system-ui,sans-serif}a,summary{color:var(--purple);font-weight:650}nav{display:flex;gap:1rem;flex-wrap:wrap}h1,h2,h3{line-height:1.25}h1{margin:.4em 0;font-size:clamp(1.8rem,5vw,3rem)}header{border-bottom:2px solid var(--purple);padding-bottom:1.3rem}section{margin:2rem 0}article{border:1px solid var(--line);background:var(--paper);border-radius:.8rem;padding:1rem 1.3rem;margin:.8rem 0}article h3{margin:.1rem 0 .6rem}p,li{overflow-wrap:anywhere}.example{white-space:pre-wrap;padding:.8rem;background:var(--tint);border-left:3px solid var(--purple)}summary{padding:.5rem 0;cursor:pointer}small{color:var(--sub)}@media print{body{color:#17121d;background:#fff;max-width:none;padding:0}nav{display:none}h2,h3{break-after:avoid}article{border:0;padding:0;break-inside:avoid}}
`;

export function makeUnitPack(unitId) {
  const unit = units.find(u=>u.id===Number(unitId));
  if (!unit) throw new RangeError('Unknown unit');
  const glossary=glossaryDrafts.filter(g=>g.subject==='intelligence' && g.unit===unit.id);
  const practice=questions.filter(q=>q.unit===unit.id);
  const title='Unit '+roman[unit.id-1]+' · '+unit.title;
  const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>${escape(title)} · Ethiraj offline study pack</title><style>${style}</style></head><body><header><p>Ethiraj College for Women (Autonomous), Chennai · Computer Science</p><small>Semester I · Intelligence System · Offline study pack</small><h1>${escape(title)}</h1><p>${escape(unit.subtitle)}</p><p><small>Pack updated <time datetime="${revision}">${revisionLabel}</time>. Original learning material · Faculty review pending.</small></p><nav aria-label="Pack contents"><a href="#notes">Study notes</a><a href="#glossary">Tamil–English glossary</a><a href="#practice">Practice questions</a></nav></header>
<section id="notes"><h2>Study notes</h2>${unit.lessons.map(([name,body,example,check])=>`<article><h3>${escape(name)}</h3><p>${escape(body)}</p><p class="example">${escape(example)}</p><p><strong>Check your understanding</strong><br>${escape(check)}</p></article>`).join('')}</section>
<section id="glossary"><h2>Tamil–English glossary</h2>${glossary.map(g=>`<article><h3>${escape(g.term)} · <span lang="ta">${escape(g.tamil)}</span></h3><p>${escape(g.definition)}</p><p lang="ta">${escape(g.tamil_definition)}</p><p class="example">${escape(g.example)}</p></article>`).join('')}</section>
<section id="practice"><h2>Practice questions</h2><p>Choose an answer, then open the explanation to check it.</p>${practice.map((q,i)=>`<article><h3>${i+1}. ${escape(q.q)}</h3><fieldset><legend>Answer choices</legend>${q.options.map((o,j)=>`<div><label><input type="radio" name="q${i}" value="${j}"> ${escape(o)}</label></div>`).join('')}</fieldset><details><summary>Check the answer</summary><p><strong>${escape(q.options[q.answer])}</strong></p><p>${escape(q.why)}</p></details></article>`).join('')}</section></body></html>`;
  return {html,title,unitId:unit.id,bytes:new TextEncoder().encode(html).length,notes:unit.lessons.length,terms:glossary.length,questions:practice.length,updated:revision};
}
const sizes=new Map();
function card(u){
  if(!sizes.has(u.id)){const {html,...meta}=makeUnitPack(u.id);sizes.set(u.id,meta);}
  const pack=sizes.get(u.id),path='./offline-packs/unit-'+u.id+'.html';
  return `<article class="pack-card"><div class="studio-kicker">Unit ${roman[u.id-1]}</div><h2>${escape(u.title)}</h2><p>${pack.notes} notes · ${pack.terms} glossary terms · ${pack.questions} practice questions</p><div class="portal-actions"><a class="btn" download="Ethiraj-Unit-${u.id}.html" href="${path}?download=1">Download unit ${roman[u.id-1]}</a><a class="btn secondary" href="${path}" target="_blank" rel="noopener">Preview</a></div><small>${(pack.bytes/1024).toFixed(1)} KiB · Updated ${revisionLabel}</small></article>`;
}
export function offlinePage(){
  const id=Number(location.hash.split('/')[1]);
  const shown=units.some(u=>u.id===id)?units.filter(u=>u.id===id):units;
  return `<div class="revision-page"><div class="page-head"><div><div class="eyebrow">Intelligence System · Semester I</div><h1>Offline unit packs</h1><p>Download a unit while connected. Open the saved HTML file in a browser to read, choose practice answers and check the explanations offline.</p></div></div>${shown.length===1?'<a class="back" href="#offline">All five unit packs</a>':''}<div class="pack-grid">${shown.map(card).join('')}</div></div>`;
}
