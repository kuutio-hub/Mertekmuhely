import {makeSet, topics} from './conversions.mjs';

const main = document.querySelector('#main');
const topicIds = Object.keys(topics);
const levels = ['Alap', 'Haladó', 'Nehéz', 'Profi'];
const storageKey = 'mertekmuhely-review-v2';
const pages = ['gyakorlas', 'visszagyakorlas', 'nyomtatas'];
const settings = {
  gyakorlas: {topics: [...topicIds], level: 1},
  visszagyakorlas: {level: 1},
  nyomtatas: {topics: [...topicIds], level: 1, count: 12}
};
let session;
let worksheet;
let review = {};
try {
  review = JSON.parse(localStorage.getItem(storageKey)) ?? {};
} catch {
  // Practice also works when storage is unavailable.
}

function page() {
  const hash = location.hash.slice(1);
  return pages.includes(hash) ? hash : pages[0];
}

const escape = value => String(value).replace(/[&<>"']/g, character =>
  ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[character]);

function topicPicker(selected) {
  return '<fieldset><legend>Átváltások</legend><label class="all-topics"><input type="checkbox" id="all-topics"> Teljesen vegyes</label>'
    + '<div class="topics">' + topicIds.map(id =>
      '<label class="tile"><input type="checkbox" name="topic" value="' + id + '"' + (selected.includes(id) ? ' checked' : '') + '> ' + topics[id][0] + '</label>'
    ).join('') + '</div></fieldset>';
}

function levelPicker(level) {
  return '<fieldset><legend>Nehézség</legend><div class="levels">' + levels.map((label, index) =>
    '<label class="tile"><input type="radio" name="level" value="' + (index + 1) + '"' + (level === index + 1 ? ' checked' : '') + '> ' + label + '</label>'
  ).join('') + '</div></fieldset>';
}

function reviewTopics() {
  return topicIds.filter(id => review[id] > 0);
}

function setup(mode) {
  const current = settings[mode];
  const print = mode === 'nyomtatas';
  const repeat = mode === 'visszagyakorlas';
  const title = print ? 'Feladatsor nyomtatása' : repeat ? 'Visszagyakorlás' : 'Gyakorold az átváltásokat';
  const intro = print ? 'Állítsd össze a feladatlapot, majd nyomtasd ki vagy mentsd PDF-be.'
    : repeat ? 'Gyakorolj új kérdésekkel azokból az átváltásokból, amelyeknél hibáztál.'
      : 'Tíz választós feladat egy körben. Állítsd be, mit szeretnél gyakorolni.';
  const header = '<header class="page-heading"><h1>' + title + '</h1><p>' + intro + '</p></header>';
  if (repeat && !reviewTopics().length) {
    return header + '<div class="panel"><p>Még nincs visszagyakorlandó témaköröd.</p><a class="button primary" href="#gyakorlas">Gyakorlás</a></div>';
  }
  return header + '<form class="panel settings" id="setup">'
    + (repeat ? '<ul class="review-list">' + reviewTopics().map(id => '<li>' + topics[id][0] + '</li>').join('') + '</ul>' : topicPicker(current.topics))
    + levelPicker(current.level)
    + (print ? '<label class="count">Kérdések száma<input name="count" type="number" min="1" max="60" required value="' + current.count + '"></label>' : '')
    + '<p id="selection-error" class="error" role="alert"></p><button class="button primary" type="submit">'
    + (print ? 'Előnézet készítése' : repeat ? 'Visszagyakorlás indítása' : 'Gyakorlás indítása') + '</button></form>';
}

function practice() {
  const {items, index, correct, chosen, mode} = session;
  if (index === items.length) {
    return '<header class="page-heading"><h1>Eredmény</h1></header><section class="panel result">'
      + '<strong class="score">' + correct + ' / ' + items.length + '</strong><p>helyes válasz</p>'
      + '<div class="actions"><button class="button primary" data-action="restart">Új kör</button>'
      + '<button class="button" data-action="settings">Beállítások</button>'
      + (mode === 'gyakorlas' && reviewTopics().length ? '<a class="button" href="#visszagyakorlas">Visszagyakorlás</a>' : '')
      + '</div></section>';
  }
  const item = items[index];
  return '<section class="panel question"><div class="question-top"><span class="question-count">' + (index + 1) + ' / ' + items.length
    + '. kérdés</span><button class="button quiet" data-action="settings">Beállítások</button></div>'
    + '<progress max="' + items.length + '" value="' + (index + Number(chosen >= 0)) + '" aria-label="Haladás"></progress>'
    + '<h1 class="prompt" id="question-title">' + escape(item.prompt) + '</h1>'
    + '<div class="answers" role="group" aria-labelledby="question-title">' + item.choices.map((choice, i) => {
      const status = chosen < 0 ? '' : choice === item.answer ? ' right' : i === chosen ? ' wrong' : '';
      const marker = status === ' right' ? '<span class="badge">'
        + (item.family === 'exclude' ? 'A keresett hibás válasz' : 'Helyes válasz') + '</span>'
        : status === ' wrong' ? '<span class="badge">A válaszod</span>' : '';
      return '<button class="answer' + status + '" data-answer="' + i + '"' + (chosen >= 0 ? ' disabled' : '') + '>'
        + '<span class="letter">' + 'ABCD'[i] + '</span><span>' + escape(choice) + '</span>' + marker + '</button>';
    }).join('') + '</div>'
    + (chosen >= 0 ? '<div class="feedback" role="status">' + escape(item.explanation) + '</div><button class="button primary" data-action="next">'
      + (index + 1 === items.length ? 'Eredmény' : 'Következő kérdés') + '</button>' : '')
    + '</section>';
}

function preview() {
  return '<header class="page-heading screen-only"><h1>Feladatsor nyomtatása</h1><div class="actions">'
    + '<button class="button primary" data-action="print">Nyomtatás / mentés PDF-be</button>'
    + '<button class="button" data-action="regenerate">Új feladatsor</button>'
    + '<button class="button" data-action="settings">Beállítások</button></div></header>'
    + '<article class="panel worksheet"><h2>Mértékegység-átváltások</h2><p class="print-info">Név: ___________________________  Dátum: ______________</p>'
    + '<p>Feladatonként egy választ jelölj meg. A kérdés mutatja, hogy a helyes vagy a hibás választ keresed.</p><ol>'
    + worksheet.map(item => '<li><strong>' + escape(item.prompt) + '</strong><div class="print-options">'
      + item.choices.map((choice, i) => '<span>□ ' + 'ABCD'[i] + ') ' + escape(choice) + '</span>').join('') + '</div></li>').join('')
    + '</ol></article>';
}

function syncAll() {
  const all = main.querySelector('#all-topics');
  if (!all) return;
  const selected = main.querySelectorAll('[name=topic]:checked').length;
  all.checked = selected === topicIds.length;
  all.indeterminate = selected > 0 && selected < topicIds.length;
}

function render(focus = false) {
  const mode = page();
  document.querySelectorAll('nav a').forEach(link => {
    if (link.hash.slice(1) === mode) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  main.innerHTML = mode === 'nyomtatas' && worksheet ? preview() : session?.mode === mode ? practice() : setup(mode);
  syncAll();
  if (focus) main.focus();
}

function start(mode) {
  const current = settings[mode];
  const repeat = mode === 'visszagyakorlas';
  const selected = repeat ? reviewTopics() : current.topics;
  if (!selected.length) {
    session = undefined;
  } else if (mode === 'nyomtatas') {
    worksheet = makeSet(selected, current.level, current.count);
  } else {
    session = {mode, items: makeSet(selected, current.level, repeat ? 6 : 10), index: 0, correct: 0, chosen: -1};
  }
  render(true);
  window.scrollTo(0, 0);
}

main.addEventListener('change', event => {
  const input = event.target;
  if (input.id === 'all-topics') {
    for (const topic of main.querySelectorAll('[name=topic]')) topic.checked = input.checked;
  }
  if (input.id === 'all-topics' || input.name === 'topic') {
    syncAll();
    main.querySelector('#selection-error').textContent = '';
  }
});

main.addEventListener('submit', event => {
  event.preventDefault();
  const mode = page();
  const form = new FormData(event.target);
  const current = settings[mode];
  if (mode !== 'visszagyakorlas') {
    const selected = form.getAll('topic');
    if (!selected.length) {
      main.querySelector('#selection-error').textContent = 'Válassz legalább egy átváltást.';
      main.querySelector('[name=topic]').focus();
      return;
    }
    current.topics = selected;
  }
  current.level = Number(form.get('level'));
  if (mode === 'nyomtatas') current.count = Number(form.get('count'));
  start(mode);
});

main.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.answer !== undefined && session.chosen < 0) {
    const item = session.items[session.index];
    session.chosen = Number(button.dataset.answer);
    const correct = item.choices[session.chosen] === item.answer;
    if (correct) session.correct++;
    const previous = review[item.topic] ?? 0;
    review[item.topic] = correct ? Math.max(0, previous - 1) : previous + 1;
    try { localStorage.setItem(storageKey, JSON.stringify(review)); } catch { /* Optional storage. */ }
    render();
    main.querySelector('[data-action=next]').focus();
    return;
  }
  switch (button.dataset.action) {
    case 'next':
      session.index++;
      session.chosen = -1;
      render(true);
      window.scrollTo(0, 0);
      break;
    case 'settings':
      if (page() === 'nyomtatas') worksheet = undefined;
      else session = undefined;
      render(true);
      break;
    case 'restart':
    case 'regenerate':
      start(page());
      break;
    case 'print':
      window.print();
      break;
  }
});

document.querySelector('.brand').addEventListener('click', event => {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  history.replaceState(history.state, '', event.currentTarget.hash);
  window.location.reload();
});

window.addEventListener('hashchange', () => {
  render(true);
  window.scrollTo(0, 0);
});
render();
