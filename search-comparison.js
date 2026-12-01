import {algorithmSteps} from './learning.js';
import {recordings} from './video-traces.js';

const defaultExample = recordings.find(example => example.slug === 'binary-search');
const maxValues = 32;

function readInteger(text) {
  const value = text.trim();
  if (!/^[+-]?\d+$/.test(value)) return NaN;
  const number = Number(value);
  return Number.isSafeInteger(number) && Math.abs(number) <= 999 ? number : NaN;
}

export function readComparisonInput(rawList, rawTarget) {
  const values = rawList.split(',').map(readInteger);
  if (values.length > maxValues || values.some(value => !Number.isFinite(value))) {
    throw new Error('Enter 1 to 32 whole numbers from −999 to 999, separated by commas.');
  }
  if (values.some((value, index) => index > 0 && value < values[index - 1])) {
    throw new Error('Put the values in ascending order so both searches can use the same list.');
  }
  const target = readInteger(rawTarget);
  if (!Number.isFinite(target)) throw new Error('Enter a whole-number target from −999 to 999.');
  return {values, target};
}

function searchProbes(kind, values, target) {
  // Each search step with active cells and no result is one actual target inspection.
  // The trailing found/not-found events report a result without inspecting another cell.
  const binary = kind === 'Binary Search';
  return algorithmSteps(kind, values, target).filter(step => step.active.length && step.found < 0)
    .map(step => {
      const [lower, middle, upper] = step.active;
      const index = binary ? middle : lower;
      return {index, value: values[index], lower, upper: binary ? upper : values.length - 1};
    });
}

export function buildComparison(values, target) {
  const linear = searchProbes('Linear Search', values, target);
  const binary = searchProbes('Binary Search', values, target);
  return {values, target, linear, binary, steps: Math.max(linear.length, binary.length)};
}

export function comparisonAt(probes, step, target) {
  const count = Math.max(0, Math.min(step, probes.length));
  const last = count ? probes[count - 1] : null;
  return {
    count,
    last,
    finished: count === probes.length,
    match: last?.value === target ? last.index : null
  };
}

const plural = count => count === 1 ? 'comparison' : 'comparisons';
const range = (lower, upper) => lower === upper ? 'index ' + lower : 'indices ' + lower + '–' + upper;

function stepExplanation(name, view, comparison) {
  const probe = view.last;
  if (!probe) {
    return name === 'linear' ? 'Start with index 0 and move from left to right.' : 'Start with the midpoint of the full sorted list.';
  }
  if (view.match !== null) {
    return 'Index ' + view.match + ' holds ' + comparison.target + '. This search stops here.';
  }
  if (view.finished) {
    return 'Index ' + probe.index + ' holds ' + probe.value + '. No remaining value can match ' + comparison.target + '.';
  }
  if (name === 'linear') {
    return 'Index ' + probe.index + ' holds ' + probe.value + '. Check index ' + (probe.index + 1) + ' next.';
  }
  const next = comparison.binary[view.count];
  const direction = probe.value < comparison.target ? 'smaller than' : 'larger than';
  return 'Midpoint ' + probe.index + ' holds ' + probe.value + ', ' + direction + ' ' + comparison.target + '. Keep ' + range(next.lower, next.upper) + ' for the next step.';
}

function resultLine(view) {
  if (!view.finished) return view.count ? 'Searching' : 'Ready';
  return view.match !== null ? 'Found at index ' + view.match : 'Target absent';
}

function renderLane(name, comparison, step) {
  const view = comparisonAt(comparison[name], step, comparison.target);
  const probe = view.last;
  const lower = probe?.lower ?? 0;
  const upper = probe?.upper ?? (comparison.values.length - 1);
  const cells = comparison.values.map((value, index) => {
    const current = probe?.index === index;
    const classes = ['compare-cell'];
    if (current) classes.push('compare-current');
    if (index < lower || index > upper) classes.push('compare-excluded');
    return '<li class="' + classes.join(' ') + '" aria-label="Index ' + index + ', value ' + value +
      (current ? ', inspected now' : '') + '"><strong>' + value + '</strong><small>' + index + '</small></li>';
  }).join('');
  const label = name === 'linear' ? 'Linear search' : 'Binary search';
  return '<article class="compare-lane" aria-label="' + label + '">' +
    '<div class="compare-lane-head"><h2>' + label + '</h2><span class="compare-counter">' + view.count + ' ' + plural(view.count) + '</span></div>' +
    '<p class="compare-bounds">Search range for this step · ' + range(lower, upper) + '</p>' +
    '<ol class="compare-array" aria-label="' + label + ' values and zero-based indices">' + cells + '</ol>' +
    '<strong class="compare-status">' + resultLine(view) + '</strong>' +
    '<p class="compare-explain">' + stepExplanation(name, view, comparison) + '</p></article>';
}

function progressSummary(comparison, step) {
  if (step < comparison.steps) return '';
  const linear = comparisonAt(comparison.linear, step, comparison.target);
  const binary = comparisonAt(comparison.binary, step, comparison.target);
  const countSummary = 'Linear search used ' + linear.count + ' ' + plural(linear.count) +
    '. Binary search used ' + binary.count + ' ' + plural(binary.count) + '.';
  const repeated = comparison.values.filter(value => value === comparison.target).length > 1;
  return repeated ? countSummary + ' With repeated values, linear search returns the first match. Binary search returns the matching midpoint it reaches.' : countSummary;
}

function renderLanes(comparison, step) {
  return renderLane('linear', comparison, step) + renderLane('binary', comparison, step);
}

export function renderComparison() {
  const values = defaultExample.input;
  const target = defaultExample.target;
  const comparison = buildComparison(values, target);
  return '<section class="video-hub compare-hub"><a href="#videos" class="back">All algorithm walkthroughs</a>' +
    '<div class="page-head"><div><div class="eyebrow">Interactive algorithm lab</div><h1>Linear vs binary search</h1>' +
    '<p>Search for one target in the same sorted list. Each inspected value counts as one comparison.</p></div></div>' +
    '<form class="compare-form" data-compare-form><label>Sorted list<input class="field" name="values" type="text" aria-describedby="compare-values-help" value="' + values.join(', ') + '" maxlength="250" required></label>' +
    '<label>Target<input class="field" name="target" type="text" value="' + target + '" maxlength="12" required></label>' +
    '<button class="btn secondary" type="submit">Apply input</button>' +
    '<p class="compare-help" id="compare-values-help">Enter up to 32 numbers, smallest first. Repeated values are allowed.</p><p class="compare-error" role="alert" data-compare-error></p></form>' +
    '<div class="compare-workbench"><div class="compare-tools"><h2 data-compare-title>Finding ' + target + '</h2><p data-compare-step>Step 0 of ' + comparison.steps + '</p></div>' +
    '<div class="compare-controls"><button type="button" class="btn secondary" data-compare-previous disabled>Previous step</button>' +
    '<button type="button" class="btn" data-compare-next>Next step</button><button type="button" class="btn secondary" data-compare-run>Run both</button>' +
    '<button type="button" class="btn ghost" data-compare-final>Show result</button><button type="button" class="btn ghost" data-compare-reset disabled>Restart</button></div>' +
    '<div class="compare-lanes" data-compare-lanes>' + renderLanes(comparison, 0) + '</div>' +
    '<p class="compare-summary" data-compare-summary></p><span class="compare-reader" role="status" aria-live="polite" data-compare-announcement></span></div></section>';
}

export function bindComparison(host) {
  const get = selector => host.querySelector(selector);
  const form = get('[data-compare-form]');
  const previous = get('[data-compare-previous]');
  const next = get('[data-compare-next]');
  const run = get('[data-compare-run]');
  const finish = get('[data-compare-final]');
  const restart = get('[data-compare-reset]');
  let comparison = buildComparison(defaultExample.input, defaultExample.target);
  let step = 0;
  let timer = null;

  function pause() {
    if (timer !== null) clearInterval(timer);
    timer = null;
    run.textContent = 'Run both';
  }
  function update() {
    get('[data-compare-lanes]').innerHTML = renderLanes(comparison, step);
    const progress = 'Step ' + step + ' of ' + comparison.steps;
    const summary = progressSummary(comparison, step);
    get('[data-compare-title]').textContent = 'Finding ' + comparison.target;
    get('[data-compare-step]').textContent = progress;
    get('[data-compare-summary]').textContent = summary;
    const linear = comparisonAt(comparison.linear, step, comparison.target);
    const binary = comparisonAt(comparison.binary, step, comparison.target);
    const state = (label, v) => label + ' ' + resultLine(v) + (v.last ? ', inspected index ' + v.last.index : '');
    get('[data-compare-announcement]').textContent = progress + '. ' + state('Linear.',linear) + '. ' + state('Binary.',binary) + '. ' + summary;
    previous.disabled = restart.disabled = step === 0;
    next.disabled = finish.disabled = run.disabled = step === comparison.steps;
  }
  function advance() {
    if (!host.isConnected) { pause(); return; }
    step = Math.min(step + 1, comparison.steps);
    if (step === comparison.steps) pause();
    update();
  }
  form.onsubmit = event => {
    event.preventDefault();
    pause();
    const error = get('[data-compare-error]');
    try {
      const {values, target} = readComparisonInput(form.elements.namedItem('values').value, form.elements.namedItem('target').value);
      comparison = buildComparison(values, target);
      step = 0;
      error.textContent = '';
      update();
    } catch (problem) {
      error.textContent = problem.message;
    }
  };
  previous.onclick = () => { pause(); step = Math.max(0, step - 1); update(); };
  next.onclick = () => { pause(); advance(); };
  restart.onclick = () => { pause(); step = 0; update(); };
  finish.onclick = () => { pause(); step = comparison.steps; update(); };
  run.onclick = () => {
    if (timer !== null) { pause(); return; }
    timer = setInterval(advance, 900);
    run.textContent = 'Pause';
    advance();
  };
}
