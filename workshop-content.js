import {labs} from './content.js';

export const prologExamples = [
  {name:'Family relationships', unit:4, lesson:2, query:'ancestor(meena, Who).', prompt:'Request each descendant of Meena. The second ancestor rule makes a recursive call.',
    program:`parent(meena, ravi).
parent(meena, dev).
parent(ravi, anu).

ancestor(X, Y) :- parent(X, Y).
ancestor(X, Y) :- parent(X, Z), ancestor(Z, Y).`},
  {name:'Backtracking and cut', unit:5, lesson:3, query:'pick(X).', prompt:'Try pick(X), then first_pick(X). Compare the answers and remove the cut to see the alternatives return.',
    program:`available(blue).
available(green).
available(gold).

pick(X) :- available(X).
first_pick(X) :- available(X), !.`},
  {name:'Recursive list search', unit:5, lesson:0, query:'member_of(Item, [pen, book, ruler]).', prompt:'The first rule selects the head. On backtracking, the second rule searches the tail.',
    program:`member_of(X, [X|_]).
member_of(X, [_|Tail]) :- member_of(X, Tail).`},
  {name:'Join two lists', unit:5, lesson:1, query:'join(Left, Right, [a,b]).', prompt:'Ask for every split of [a,b], then try joining two known lists with join([a],[b,c],Result).',
    program:`join([], L, L).
join([H|T], L, [H|R]) :- join(T, L, R).`},
  {name:'Arithmetic and unification', unit:4, lesson:1, query:'double(6, Result).', prompt:'Run the query, then compare X = 2 + 3 with X is 2 + 3. Arithmetic inputs must be bound.',
    program:`double(X, Y) :- Y is 2 * X.
eligible(Score) :- Score >= 40.`}
];
export const proofExamples = [
  {title:'Chain two implications',premises:['P -> Q','Q -> R','P'],goal:'R',hint:'First derive Q from lines 1 and 3 using modus ponens. Then use line 2 with the new line.'},
  {title:'Affirming the consequent',premises:['P -> Q','Q'],goal:'P',hint:'Check the argument. Look for values where Q is true even though P is false.'},
  {title:'Eliminate a disjunct',premises:['P | Q','!P'],goal:'Q',hint:'Try disjunctive syllogism using both premises.'},
  {title:'Resolve two clauses',premises:['P | Q','!P | R'],goal:'Q | R',hint:'P and !P are complementary. What remains when the clauses are resolved?'}
];
const specs = [
  [3,'An 80% average receives the wrong grade','Enter five marks, one per line. Check the exact 80% boundary.','percentage >= 80','percentage > 80',
    [{input:'80\n80\n80\n80\n80',expected:'Total: 400\nPercentage: 80%\nGrade: A'}, {input:'79\n79\n79\n79\n79',expected:'Total: 395\nPercentage: 79%\nGrade: B'}]],
  [6,'A recursive base case misses zero','Enter one non-negative integer. Compare the results for 0, 1 and 4.','if n <= 1:', 'if n == 1:',
    [{input:'0',expected:'1'}, {input:'4',expected:'24'}]],
  [7,'A counter skips zero','Enter N on the first line, followed by N integers, one per line. Test a list that contains 0.','number % 2 == 0','number != 0 and number % 2 == 0',
    [{input:'1\n0',expected:'Even: 1\nOdd: 0'},{input:'3\n1\n-2\n3',expected:'Even: 1\nOdd: 2'}]],
  [9,'Duplicate search terms are counted twice','Enter space-separated tuple items on the first line and search terms on the second. Each distinct term should be counted once.','in set(targets)','in targets',
    [{input:'a a b\na a',expected:'2'},{input:'x y x\nx y',expected:'3'}]]
];
export const debugChallenges = specs.map(([id,title,prompt,correct,bug,extra])=>{
  const lab = labs.find(x=>x.id===id), tests = [...new Map([...extra,...lab.tests].map(v=>[v.input,v])).values()];
  return {id,title,prompt,code:lab.code.replace(correct,bug),tests,lab:lab.title};
});

// These are newly authored study drafts. The glossary view retrieves reviewed
// terms from the protected faculty publication workflow separately.
export const glossaryDrafts = [
  ['Agent','முகவர்','A system that observes its environment and acts to achieve a goal.','சூழலைக் கவனித்து ஒரு இலக்கை அடையச் செயல்படும் அமைப்பு.','A route planner reads traffic conditions and chooses a route.',1,0],
  ['Performance measure','செயல்திறன் அளவுகோல்','A standard used to judge how well an agent achieves its goal.','ஒரு முகவர் தனது இலக்கை எவ்வளவு நன்றாக அடைகிறது என்பதை மதிப்பிடும் அளவுகோல்.','Journey time is one possible performance measure for a route planner.',1,0],
  ['Fact','உண்மைக் கூற்று','A Prolog clause that states a relation directly, without a rule body.','விதியின் உடற்பகுதி இன்றி ஓர் உறவை நேரடியாகக் கூறும் புரோலாக் கூற்று.','parent(meena,ravi). declares a parent relation.',4,0],
  ['Query','வினா','A goal presented to Prolog to find out whether it succeeds and which variable values satisfy it.','இலக்கு நிறைவேறுமா, எந்த மாறி மதிப்புகள் அதனை நிறைவேற்றும் எனப் புரோலாகிடம் கேட்கும் வினா.','parent(meena,X) asks which values of X satisfy that relation.',4,0],
  ['Unification','ஒருமைப்படுத்தல்','Find substitutions that make two terms identical. A repeated variable must receive the same value throughout.','இரு உறுப்புகளையும் ஒரே வடிவமாக்கும் மாறி மதிப்பீடுகளைக் கண்டறிதல். ஒரே மாறி எல்லா இடங்களிலும் ஒரே மதிப்பைப் பெற வேண்டும்.','pair(X,X) = pair(a,a) gives X = a. pair(X,X) = pair(a,b) fails.',3,2],
  ['Predicate','பயனிலை','A statement about an object or a relationship whose truth can be considered when its arguments have values.','மதிப்புகள் கொடுக்கப்பட்ட பின் உண்மை அல்லது பொய் எனத் தீர்மானிக்கக்கூடிய ஒரு பண்பையோ உறவையோ குறிக்கும் அமைப்பு.','parent(meena,ravi) describes a relationship between two people.',3,0],
  ['Recursion','தற்சுழற்சி','A definition uses a simpler instance of itself and ends at a base case.','ஒரு வரையறை அதே சிக்கலின் சிறிய வடிவத்தைப் பயன்படுத்தி, அடிப்படை நிலையில் நிறைவடையும் முறை.','factorial(3) = 3 × factorial(2). The calculation stops at factorial(0) = 1.',5,0],
  ['Backtracking','பின்தடமிடல்','Return to a choice point and try another alternative when a goal fails or another solution is requested.','ஒரு இலக்கு தோல்வியடையும் போதோ அடுத்த தீர்வைக் கேட்கும் போதோ முந்தைய தேர்வு நிலைக்குத் திரும்பி வேறு வழியை முயல்வது.','After available(blue), Prolog can try available(green).',5,3],
  ['Cut','வெட்டு','The Prolog goal ! commits to the current clause and the choices already made since entering this invocation of its predicate.','புரோலாகில் ! என்பது தற்போதைய கூற்றையும், இப்பயனிலை அழைக்கப்பட்டதிலிருந்து அதுவரை எடுக்கப்பட்ட தேர்வுகளையும் உறுதிசெய்கிறது.','first(X) :- available(X), !. returns the first available value.',5,3],
  ['Implication','நிபந்தனைத் தொடர்பு','P implies Q is false precisely when P is true and Q is false.','P உண்மையாகவும் Q பொய்யாகவும் இருக்கும்போது மட்டும் P → Q என்பது பொய்.','If P means “multiple of 4” and Q means “even”, P → Q holds for integers.',2,1],
  ['Counterexample','எதிர் எடுத்துக்காட்டு','For an invalid argument, a truth assignment that makes all premises true and the conclusion false.','ஓர் அனுமானத்தின் அனைத்துக் கருதுகோள்களையும் உண்மையாக்கி அதன் முடிவைப் பொய்யாக்கும் மதிப்பீடு.','P=false, Q=true disproves the inference from P → Q and Q to P.',2,2],
  ['Quantifier','அளவையுருபு','A logical operator that says whether a statement applies to all members of a domain or at least one.','ஒரு கூற்று ஓர் அரங்கின் அனைத்து உறுப்புகளுக்கும் பொருந்துகிறதா அல்லது குறைந்தபட்சம் ஓர் உறுப்புக்காவது பொருந்துகிறதா எனக் குறிக்கும் குறியீடு.','∀x Student(x) says every member of the chosen domain is a student.',3,0],
  ['Conjunction','இணைப்பு','A conjunction is true when both component propositions are true.','இரு கூறுகளும் உண்மையாக இருந்தால் மட்டுமே அவற்றின் இணைப்பு உண்மையாகும்.','P & Q means both P and Q.',2,0],
  ['Accumulator','திரட்டும் மாறி','An argument or variable carries a partial result into the next step of a calculation.','ஒரு கணக்கீட்டின் இடைநிலை முடிவை அடுத்த படிக்கு எடுத்துச் செல்லும் மாறி.','When summing [2,3], a running total passes through 0, 2, then 5.',5,2]
].map(([term,tamil,definition,tamil_definition,example,unit,lesson])=>({term,tamil,definition,tamil_definition,example,unit,lesson,subject:'intelligence',status:'draft'}));
