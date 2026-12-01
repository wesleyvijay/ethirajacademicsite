const directionNames = ['North', 'East', 'South', 'West'];
const week = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const mod = (n, size) => (n % size + size) % size;

function choices(skill, question, correct, others, explanation) {
  return {skill, question, correct:String(correct), others:others.map(String), explanation};
}

function numberChoices(skill, question, correct, explanation) {
  return choices(skill, question, correct, [correct - 1, correct + 1, correct + 2], explanation);
}

function successiveChanges(n) {
  const first = [8, 10, 17, 22, 36][n];
  const jump = [2, 3, 5, 4, 6][n];
  const change = [2, 1, 3, 2, 4][n];
  const values = [first];
  for (let i = 0; i < 4; i++) values.push(values[i] + jump + i * change);
  return numberChoices('Number sequences',
    `The first value of a counter is ${first}. Add ${jump} to obtain its second value. Each subsequent addition is ${change} larger than the previous addition. What is the fifth value?`,
    values[4], `The four additions are ${Array.from({length:4}, (_, i) => jump + i * change).join(', ')}. The five values are ${values.join(', ')}.`);
}

const categories = [
  ['Every archive file is indexed. No indexed file is temporary.', 'No archive file is temporary.', ['Every indexed file is an archive file.', 'Every temporary file is indexed.', 'Every non-temporary file is an archive file.'], 'An archive file must be indexed, and membership in the indexed group excludes being temporary.'],
  ['All silver passes are reusable. Every reusable pass is numbered.', 'All silver passes are numbered.', ['All numbered passes are silver.', 'No reusable pass can be silver.', 'Every numbered pass is reusable.'], 'Follow the inclusions from silver to reusable to numbered. The rules give only that direction.'],
  ['Every night route is monitored. No monitored route uses Gate P.', 'No night route uses Gate P.', ['Every monitored route is a night route.', 'Every route avoiding Gate P is monitored.', 'All routes using Gate P are night routes.'], 'Each night route is covered by the rule that excludes monitored routes from Gate P.'],
  ['All tutors in Group R are trained assessors. Every trained assessor may use Studio T.', 'Every tutor in Group R may use Studio T.', ['Everybody who may use Studio T is a tutor in Group R.', 'All trained assessors belong to Group R.', 'No trained assessor may use Studio T.'], 'The permission applies to every trained assessor and therefore to the Group R tutors inside that set.'],
  ['Every square tile is blue. No blue tile is kept on Shelf B.', 'No square tile is kept on Shelf B.', ['All blue tiles are square.', 'Every tile off Shelf B is square.', 'All tiles on Shelf B are square.'], 'A square tile is necessarily blue. The storage rule excludes every blue tile from Shelf B.']
];

function categoryReasoning(n) {
  const [premises, correct, distractors, explanation] = categories[n];
  return choices('Class inclusion and exclusion', premises + ' Which conclusion necessarily follows?', correct, distractors, explanation);
}

function ordering(n) {
  const [a, b, c, d] = [
    ['Design', 'Code', 'Test', 'Demo'], ['Iris', 'Jade', 'Lily', 'Rose'], ['June', 'Asha', 'Uma', 'Vani'],
    ['Red', 'White', 'Blue', 'Gold'], ['M', 'K', 'R', 'T']
  ][n];
  const question = `Four events named ${[c, a, d, b].join(', ')} take place one at a time. ${c} immediately follows ${b}. ${a} comes earlier than ${b}, and ${d} comes later than ${c}. Which schedule fits?`;
  const schedule = (...items) => items.join(' → ');
  return choices('Ordering under constraints', question, schedule(a, b, c, d), [schedule(a, c, b, d), schedule(b, c, a, d), schedule(a, d, b, c)], `Keep ${b} and ${c} adjacent in that order. ${a} must go before this pair and ${d} after it.`);
}

function letterShift(n) {
  const word = ['AXE', 'ZOO', 'BAY', 'JET', 'ZIP'][n], shift = [2, 3, -1, 2, -2][n];
  const move = (word, count) => [...word].map(ch => String.fromCharCode(65 + mod(ch.charCodeAt(0) - 65 + count, 26))).join('');
  const cipher = move(word, shift);
  return choices('Alphabet shifts', `Shift every letter of ${word} by ${Math.abs(shift)} position${Math.abs(shift)===1?'':'s'} ${shift>0?'forward':'backward'} in the English alphabet. Wrap around between Z and A. What is the resulting word?`, cipher,
    [move(word, shift - 1), move(word, shift + 1), move(word, shift + 3)],
    `Move each letter independently: ${[...word].map((letter, i) => letter + ' → ' + cipher[i]).join(', ')}. Preserve the original letter order to obtain ${cipher}.`);
}

function turns(n) {
  const start = [1, 2, 3, 0, 1][n];
  const sequence = [[1,1,-1],[-1,2,-1],[2,1,1],[1,-1,-1],[2,-1,2]][n];
  const labels = {'1':'a quarter-turn right','-1':'a quarter-turn left','2':'a half-turn'};
  let bearing = start;
  const trace = sequence.map(step => {
    bearing = mod(bearing + step, 4);
    return directionNames[bearing];
  });
  const answer = trace.at(-1);
  return choices('Tracking compass turns', `A robot starts facing ${directionNames[start].toLowerCase()}. In order, it makes ${sequence.map(s => labels[s]).join(', then ')}. Which direction is it facing at the end?`, answer, directionNames.filter(d => d !== answer), `Beginning at ${directionNames[start]}, the successive bearings are ${trace.join(' → ')}. Each quarter-turn changes the bearing by 90 degrees.`);
}

const conditionals = [
  ['Whenever a locker accepts a code, its green light comes on. The light did not come on for this entry.', 'The locker did not accept this code.', ['The green light never works.', 'The code will work next time.', 'Someone entered the same code yesterday.'], 'accepting the code', 'the green light to come on'],
  ['Every submitted survey creates a receipt. No receipt exists for survey S.', 'Survey S was not submitted.', ['No surveys have been submitted.', 'Survey S will be approved.', 'Survey S has a spelling error.'], 'submitting S', 'a receipt to exist'],
  ['Every checked-in crate receives a barcode. Crate D has received no barcode.', 'Crate D was not checked in.', ['All crates lack barcodes.', 'Crate D is empty.', 'Crate D must be heavy.'], 'checking in D', 'a barcode to be issued'],
  ['If the reserve pump starts during a cycle, a log entry is written for that cycle. No entry was written for cycle 8.', 'The reserve pump did not start during cycle 8.', ['The pump never starts.', 'Cycle 8 used no power.', 'A new pump is required.'], 'starting the reserve pump in cycle 8', 'a log entry to be written'],
  ['Whenever a revised timetable is released, a date is stamped on its front page. Timetable K has no date stamp.', 'Timetable K was not released as a revised timetable.', ['Timetable K contains no dates anywhere.', 'No timetable has ever been revised.', 'K will be stamped tomorrow.'], 'releasing K as a revised timetable', 'a date stamp on its front page']
];

function conditionalReasoning(n) {
  const [scenario, correct, others, cause, effect] = conditionals[n];
  return choices('Contrapositive reasoning', scenario + ' Assuming the rule always holds, what follows?', correct, others, `The rule says that ${cause} guarantees ${effect}. This consequence is absent, so the stated cause did not occur.`);
}

function ranks(n) {
  const size = [21, 29, 34, 43, 55][n], original = [6, 11, 17, 8, 23][n];
  const reverse = size - original + 1, from = n % 2 === 0 ? 'front' : 'back', opposite = from === 'front' ? 'back' : 'front';
  return numberChoices('Position from the opposite end', `A queue contains ${size} people. Janani is at position ${original} counting from the ${from}, where the person at that end has position 1. What is her position counting from the ${opposite}?`, reverse,
    `There are ${size} − ${original} = ${size-original} people between her and the ${opposite}. Counting her as well gives position ${reverse}.`);
}

function weekdays(n) {
  const start = [1, 5, 0, 6, 3][n], delay = [18, 30, 48, 73, 81][n];
  const rest = delay % 7, answer = week[(start + delay) % 7];
  return choices('Calendar cycles', `A project starts on ${week[start]}. Which day of the week is it exactly ${delay} days after the start?`, answer,
    [1, 2, 3].map(i => week[(start + delay + i) % 7]),
    `Remove ${Math.floor(delay/7)} complete weeks from ${delay} days. Moving ${rest} more day${rest===1?'':'s'} forward from ${week[start]} lands on ${answer}.`);
}

function repeatingBlocks(n) {
  const pattern = [
    ['oak','ash','elm','fir'], ['star','ring','ring','bar','dot'], ['1','3','8','2'], ['G','T','A','T','C'], ['Clap','Tap','Pause','Stamp','Tap']
  ][n];
  const position = [27, 34, 49, 23, 41][n], index = (position - 1) % pattern.length, answer = pattern[index];
  const words = [...new Set(pattern)];
  return choices('Repeating patterns', `A display repeats this entire block indefinitely: ${pattern.join(' / ')}. The first entry is position 1. Which entry is at position ${position}?`, answer, words.filter(v => v !== answer),
    `There are ${pattern.length} entries per block. Skip ${Math.floor((position-1) / pattern.length)} complete blocks before position ${position}. It is entry ${index+1} of its block, which is ${answer}.`);
}

function inclusiveOr(n) {
  const [first, second, condition, correct, explanation] = [
    ['a door','a window','The OR of the two open signals is false.','Both closed','A false inclusive OR requires both inputs to be false, so neither opening can be open.'],
    ['a vent','a hatch','The OR of the two open signals is true and the vent is closed.','Second only','The vent supplies a false input, so the hatch must supply the true input.'],
    ['Gate J','Gate K','The OR of the two open signals is true and Gate K is closed.','First only','Gate K is closed. To make the inclusive OR true, Gate J must be open.'],
    ['a cupboard','a drawer','The cupboard is open and the drawer is closed.','true','One open signal is already enough for inclusive OR to be true.'],
    ['a valve','a gate','Both the valve and the gate are open.','true','Inclusive OR is also true when both inputs are true.']
  ][n];
  if (n < 3) {
    const states = ['Both closed','First only','Second only','Both open'];
    return choices('Inclusive OR', `Two open signals monitor ${first} (first) and ${second} (second). ${condition} Which openings are open? Use inclusive OR.`,
      correct, states.filter(x => x !== correct), explanation);
  }
  const options = ['true','false','undefined when inputs differ','undefined when inputs match'];
  return choices('Inclusive OR', `Two open signals monitor ${first} and ${second}. ${condition} What is the Boolean result of applying inclusive OR to the two open signals?`, correct, options.filter(x => x !== correct), explanation);
}

function concurrentTasks(n) {
  const first = [3, 6, 4, 7, 9][n], branches = [[5,8],[9,4],[6,12],[10,5],[7,11]][n];
  const answer = first + Math.max(...branches);
  const unit = x => x + ' minutes';
  return choices('Parallel task timing', `Setup takes ${first} minutes. Immediately afterward, Task X and Task Y start together on separate machines. X takes ${branches[0]} minutes, and Y takes ${branches[1]}. How long after setup starts are both tasks finished?`, unit(answer),
    [Math.max(...branches), Math.min(...branches), first + branches[0] + branches[1]].map(unit),
    `Both tasks wait for the ${first}-minute setup. Once they are running, the slower task determines the finish. Total time is ${first} + max(${branches.join(', ')}) = ${answer} minutes.`);
}

function constrainedValues(n) {
  const rows = [
    [[3,7,12], 'L is the largest and M is smaller than N.', 'N', 7, 'L takes 12. Of the remaining values, M takes 3, leaving 7 for N.'],
    [[1,6,9], 'N is the smallest and L is larger than M.', 'L', 9, 'N takes 1. L must be larger than M, so L takes 9 and M takes 6.'],
    [[8,11,16], 'M is the smallest and N is larger than L.', 'L', 11, 'M takes 8. N takes 16 to be larger than L, leaving 11 for L.'],
    [[4,15,20], 'L is the smallest and M is larger than N.', 'N', 15, 'L takes 4. M takes 20 and N takes 15 to satisfy M > N.'],
    [[10,13,21], 'N is the largest and L is smaller than M.', 'M', 13, 'N takes 21. The smaller remaining value, 10, must go to L, so M takes 13.']
  ];
  const [numbers, rules, slot, answer, reason] = rows[n];
  return choices('Eliminating values with constraints', `Assign ${numbers.join(', ')} to slots L, M and N, using each value exactly once. ${rules} What value belongs in slot ${slot}?`, answer,
    [...numbers.filter(x => x !== answer), 'Several values are possible'], reason);
}

function exclusiveOr(n) {
  const cases = [
    [false,true], [true,false], [true,true], [false,false], [true,true]
  ];
  const names = [['X','Y'],['H','J'],['North','South'],['Left','Right'],['P','Q']][n];
  const [a,b] = cases[n], alarm = a !== b, state = on => on ? 'on':'off';
  const correct = state(b);
  return choices('Exclusive OR', `A signal is on when exactly one of switches ${names.join(' and ')} is on. Otherwise the signal is off. The signal is ${state(alarm)} and switch ${names[0]} is ${state(a)}. What follows about switch ${names[1]}?`, `It must be ${correct}.`, [`It must be ${state(!b)}.`, 'Either state is possible.', 'No switch state fits the observations.'],
    `An ${state(alarm)} signal means the switches have ${alarm?'different':'matching'} states. Because ${names[0]} is ${state(a)}, ${names[1]} must be ${correct}.`);
}

function twoGroups(n) {
  const names = [['Art','Dance'],['Chess','Debate'],['Music','Drama'],['Coding','Design'],['Eco','Sports']][n];
  const a = [18, 26, 19, 31, 28][n], b = [21, 16, 24, 27, 23][n], overlap = [7, 9, 6, 13, 8][n];
  return numberChoices('Counting overlapping groups', `${a} students joined the ${names[0]} Club and ${b} joined the ${names[1]} Club. The two counts include ${overlap} students in both clubs. How many distinct students joined at least one of these clubs?`,
    a + b - overlap, `Adding the two counts gives ${a+b}, but the ${overlap} shared members were counted twice. Subtract the overlap once: ${a} + ${b} − ${overlap} = ${a+b-overlap}.`);
}

function truthPuzzles(n) {
  const names = [
    ['Green','Yellow','Violet'], ['D','F','H'], ['North','South','West'], ['Circle','Star','Moon'], ['Glass','Wood','Clay']
  ][n];
  const [first, second, third] = names;
  const needsTwo = n === 1 || n === 3;
  const correct = needsTwo ? second : 'Either ' + first + ' or ' + third;
  const possible = [first, second, third, 'Either ' + first + ' or ' + third];
  return choices('Counting true statements', `Exactly one of three lockers holds a token. Consider “The token is in ${first}”, “The token is in ${second}” and “The token is outside ${first}”. Exactly ${needsTwo?'two statements are':'one statement is'} true. Which option gives all possible locations?`,
    correct, possible.filter(x=>x !== correct), `The first and third claims are opposites, so together they contribute exactly one true statement. To reach ${needsTwo?'two true statements':'just one true statement'}, the second claim must be ${needsTwo?'true':'false'}. ${needsTwo?'Only '+second+' remains possible.':first+' and '+third+' are both possible.'}`);
}

const families = [successiveChanges, categoryReasoning, ordering, letterShift, turns, conditionalReasoning, ranks, weekdays, repeatingBlocks, inclusiveOr, concurrentTasks, constrainedValues, exclusiveOr, twoGroups, truthPuzzles];
export function logicalExercise(id, n) {
  const make = families[id - 16];
  if (!make) throw new RangeError('Unknown logical reasoning question ID');
  const variant = mod(n, 5);
  const {skill, question, correct, others, explanation} = make(variant);
  const answer = (Number(id) + variant) % 4;
  const options = others.slice();
  options.splice(answer, 0, correct);
  return {skill, question, options, answer, explanation};
}
