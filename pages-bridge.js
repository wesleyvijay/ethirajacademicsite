// The two curriculum helpers are pure and only read the public, bundled course materials.
// The account and AI network handlers from the college application are never mounted here.
import { matchingNotes, studyContext } from './account-tutor.js';

const portalOrigin = 'https://ethirajacademicsite.wesleyvijay836.chatgpt.site';
const serverSections = new Set(['signin','assistant','faculty','review','misconceptions','papers','classroom','recorded']);
const tutors = new Set(['explain','debug','questions','notes','diagram','viva','lecture','paper']);
const signInPages = new Set(['login','register','forgot','resend','verify','reset','mfa']);
let installed = false;
let dialog;
let opener;

export function secureDestination(hash) {
  const [section, argument, id] = String(hash || '').slice(1).split('/');
  if (section === 'writing' && argument === 'faculty') return portalOrigin + '/#writing/faculty';
  if (!serverSections.has(section)) return null;
  const base = portalOrigin + '/#' + section;
  // Only transfer public route names or short opaque classroom/assessment identifiers.
  if (section === 'assistant' && tutors.has(argument)) return base + '/' + argument;
  if (section === 'signin' && signInPages.has(argument)) return base + '/' + argument;
  if (section === 'misconceptions' && ['classroom','assessment'].includes(argument) && /^[a-zA-Z0-9_-]{1,128}$/.test(id || '')) return base + '/' + argument + '/' + id;
  if (['classroom','recorded'].includes(section) && /^[a-zA-Z0-9_-]{1,128}$/.test(argument || '')) return base + '/' + argument;
  return base;
}

export function routeToCollegePortal(hash) {
  const target = secureDestination(hash);
  if (!target) return false;
  location.replace(target);
  return true;
}

function secureLink(anchor) {
  const raw = anchor.getAttribute('href');
  if (!raw?.startsWith('#')) return;
  const target = secureDestination(raw);
  if (!target) return;
  anchor.href = target;
  anchor.target = '_top';
}

export function installPortalNavigation() {
  if (installed) return;
  installed = true;
  window.addEventListener('hashchange', event => {
    if (secureDestination(location.hash)) {
      event.stopImmediatePropagation();
      routeToCollegePortal(location.hash);
    } else {
      closeTutor();
    }
  }, true);
  // Links added after a study page mounts, including search results and tool dialogs.
  function prepareLink(event) {
    const anchor = event.target.closest?.('a[href]');
    if (anchor) secureLink(anchor);
  }
  for (const type of ['pointerdown','contextmenu','click','auxclick']) {
    document.addEventListener(type, prepareLink, true);
  }
  window.addEventListener('ethiraj:explain-mistake', event => {
    if (location.hash.split('/')[0] !== '#aptitude') return;
    const result = event.detail || {};
    openTutor({question: result.question, explanation: result.explanation});
  });
}

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function portalAnchor(label, hash, className, target = '_top') {
  const anchor = node('a', label, className);
  anchor.href = portalOrigin + '/' + hash;
  anchor.target = target;
  if (target === '_blank') anchor.rel = 'noopener noreferrer';
  return anchor;
}

function closeTutor() {
  if (!dialog) return;
  const active = dialog;
  dialog = undefined;
  if (active.open) active.close();
  active.remove();
  if (opener?.isConnected) opener.focus({preventScroll: true});
  opener = undefined;
}

function contextLesson(hash) {
  return /^#(?:lab\/(?:[1-9]|1[0-5])|unit\/[1-5]\/[0-3])$/.test(hash) ? hash : null;
}

export function openTutor(detail = {}) {
  closeTutor();
  const contextHash = contextLesson(detail.lessonHash) || location.hash;
  const context = studyContext(contextHash);
  opener = document.activeElement;
  dialog = node('dialog', '', 'ea-drawer');
  dialog.setAttribute('aria-labelledby', 'pages-tutor-title');

  const heading = node('h2', 'Ask a doubt');
  heading.id = 'pages-tutor-title';
  const title = node('div', '', 'ea-drawer-title');
  const identity = node('div');
  identity.append(heading, node('p', context.label));
  title.append(identity);
  const close = node('button', '×', 'ea-close');
  close.type = 'button';
  close.setAttribute('aria-label', 'Close tutor');
  close.addEventListener('click', closeTutor);
  const head = node('div', '', 'ea-drawer-head');
  head.append(title, close);

  const content = node('div', '', 'ea-drawer-scroll');
  content.append(node('p', 'Search study notes here. The college AI Tutor opens in a new tab so you can keep this page open.'));
  const actions = node('div', '', 'ea-choices');
  actions.append(portalAnchor('Open college AI Tutor', detail.task === 'debug' ? '#assistant/debug' : '#assistant', 'btn', '_blank'));
  const lesson = contextLesson(contextHash);
  if (lesson) actions.append(portalAnchor('Open this lesson on the college portal', lesson, 'btn secondary', '_blank'));
  content.append(actions);
  if (typeof detail.question === 'string' && typeof detail.explanation === 'string') {
    const review = node('details', '', 'ea-msg');
    review.append(node('summary', 'Review this practice question'), node('p', detail.question), node('p', detail.explanation));
    content.append(review);
  }
  const search = node('section', '', 'ea-notes');
  const label = node('label', 'Search study notes');
  const input = node('input', '', 'field');
  input.id = 'pages-tutor-search';
  input.type = 'search';
  input.placeholder = 'Try recursion or unification';
  label.htmlFor = input.id;
  const results = node('div');
  results.setAttribute('aria-live', 'polite');
  function refreshNotes() {
    const notes = matchingNotes(input.value, context);
    results.replaceChildren();
    if (!notes.length) results.append(node('p', 'No matching study notes. Try another term.'));
    for (const note of notes) {
      const link = node('a', '', 'ea-note-result');
      link.href = note.url;
      link.append(node('small', note.label), node('strong', note.title), node('span', note.text.slice(0, 180)));
      link.addEventListener('click', closeTutor);
      results.append(link);
    }
  }
  input.addEventListener('input', refreshNotes);
  search.append(label, input, results);
  content.append(search);
  refreshNotes();

  dialog.append(head, content);
  dialog.addEventListener('cancel', event => { event.preventDefault(); closeTutor(); });
  dialog.addEventListener('click', event => { if (event.target === dialog) closeTutor(); });
  document.body.append(dialog);
  dialog.showModal();
  input.focus();
}

// Direct private hashes are routed before the public app loads. Keep a safe static
// entry if the renderer is reused elsewhere, with a normal link and no credential form.
export function accountPage() {
  return '<section class="panel"><h1>College account</h1><p>Student demo and account sign-in are available on the college portal.</p><a class="btn" target="_top" href="' + portalOrigin + '/#signin">Open college sign-in or demo</a> <a class="btn secondary" href="#home">Explore as guest</a></section>';
}

export function mountAccountTutor() {
  installPortalNavigation();
  for (const anchor of document.querySelectorAll('a[href^="#"]')) secureLink(anchor);
  const profile = document.querySelector('.profile-chip');
  if (profile) {
    profile.href = portalOrigin + '/#signin';
    profile.target = '_top';
    profile.setAttribute('aria-label', 'College account sign in');
  }
  const hero = document.querySelector('.studio-hero-copy');
  if (hero && !hero.querySelector('[data-pages-demo]')) {
    const demo = portalAnchor('Student demo', '#signin', 'studio-hero-sub');
    demo.dataset.pagesDemo = '';
    hero.append(demo);
  }
  if (!document.getElementById('ea-ask-launcher')) {
    const launcher = node('button', 'Ask a doubt', 'ea-launcher');
    launcher.id = 'ea-ask-launcher';
    launcher.type = 'button';
    launcher.setAttribute('aria-haspopup', 'dialog');
    launcher.addEventListener('click', () => openTutor());
    document.body.append(launcher);
  }
}
