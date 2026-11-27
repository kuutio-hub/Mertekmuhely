import {topics, contexts, scenarios} from './conversion-data.mjs';
export {topics};

const format = new Intl.NumberFormat('hu-HU', {maximumSignificantDigits: 12});
const fmt = value => format.format(value);
const measure = (value, unit) => fmt(value) + (unit === '°' ? '' : ' ') + unit;
const neat = value => Number(value.toPrecision(12));
const integer = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const pick = list => list[integer(0, list.length - 1)];

function shuffled(list) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const j = integer(0, i);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function numeric(prompt, result, unit, explanation, mistakes) {
  const answer = measure(result, unit);
  const alternatives = [...mistakes, result * 10, result / 10, result * 100, result / 100];
  const wrong = [...new Set(alternatives.filter(value => Number.isFinite(value) && value >= 0)
    .map(value => measure(value, unit)))].filter(value => value !== answer);
  return {prompt, answer, explanation, choices: shuffled([answer, ...wrong.slice(0, 3)])};
}

function unitPair(topic, level) {
  const units = topics[topic][1];
  if (topic === 'bridge') {
    const pairs = units.slice(0, 3).flatMap(a => units.slice(3).map(b => [a, b]));
    const nearby = pairs.filter(([a, b]) => Math.max(a[1] / b[1], b[1] / a[1]) <= 1000);
    return shuffled(pick(level === 1 ? nearby : pairs));
  }
  const limit = level === 1 ? 1 : level === 2 ? 2 : units.length - 1;
  const start = integer(0, units.length - 2);
  return shuffled([units[start], units[integer(start + 1, Math.min(start + limit, units.length - 1))]]);
}

const families = {
  direct({x, a, b, y, equality, ratio}) {
    return numeric('Mennyi ' + measure(x, a) + ' ' + b + ' egységben?', y, b, equality, [x, x / ratio, x * Math.sqrt(ratio)]);
  },
  reverse({x, a, b, y, equality, ratio}) {
    return numeric('Melyik értékkel igaz az egyenlőség?  … ' + a + ' = ' + measure(y, b), x, a, equality, [y, y * ratio, y / Math.sqrt(ratio)]);
  },
  unit({x, a, b, y, equality, units}) {
    const others = units.filter(unit => unit[0] !== b && unit[1] !== units.find(unit => unit[0] === b)[1]);
    return {prompt: measure(x, a) + ' = ' + fmt(y) + ' …  Melyik egység hiányzik?', answer: b,
      explanation: equality, choices: shuffled([b, ...shuffled(others).slice(0, 3).map(unit => unit[0])])};
  },
  compare({x, a, b, y, equality}) {
    const delta = pick([-.2, -.1, 0, .1, .2]);
    const other = neat(y * (1 + delta));
    const first = measure(x, a), second = measure(other, b);
    return {prompt: 'Melyik mennyiség nagyobb?  ' + first + ' vagy ' + second + '?',
      answer: delta < 0 ? first : delta > 0 ? second : 'Egyenlők',
      choices: shuffled([first, second, 'Egyenlők']), explanation: equality + ' Ezt hasonlítsd össze a másik értékkel: ' + second + '.'};
  },
  mixed({x, a, b, y, equality}) {
    const extra = neat(y * pick([.1, .2, .25, .5]));
    const result = neat(y + extra);
    return numeric('Mennyi együtt ' + measure(x, a) + ' és ' + measure(extra, b) + ' ' + b + ' egységben?', result, b,
      equality + ' ' + fmt(y) + ' + ' + fmt(extra) + ' = ' + measure(result, b) + '.', [y, x + extra, y - extra]);
  },
  scenario({topic, units}) {
    const [a, b, opening, subtraction, prompt] = scenarios[topic];
    const factor = units.find(unit => unit[0] === a)[1] / units.find(unit => unit[0] === b)[1];
    const start = integer(12, 95) / 10;
    const total = neat(start * factor);
    const used = neat(total * integer(1, 9) / 10);
    const remaining = neat(total - used);
    return numeric(opening + ': ' + measure(start, a) + '. ' + subtraction + ': ' + measure(used, b) + '. ' + prompt,
      remaining, b, measure(start, a) + ' = ' + measure(total, b) + '. ' + fmt(total) + ' − ' + fmt(used) + ' = ' + measure(remaining, b) + '.',
      [used, total, total + used]);
  },
  context({topic, x, a, b, y, equality}) {
    const count = integer(2, 6);
    const result = neat(y * count);
    const context = pick(contexts[topic]);
    return numeric('Adott ' + context + ': ' + measure(x, a) + '. Ennek ' + count + '-szorosát keresed. Mennyi ez ' + b + ' egységben?', result, b,
      equality + ' ' + fmt(y) + ' × ' + count + ' = ' + measure(result, b) + '.', [y, y / count, x * count]);
  },
  difference({x, a, b, y, equality}) {
    const part = neat(y * pick([.15, .25, .4, .6]));
    const result = neat(y - part);
    return numeric('Mennyivel több ' + measure(x, a) + ', mint ' + measure(part, b) + '? A különbséget ' + b + ' egységben add meg.', result, b,
      equality + ' ' + fmt(y) + ' − ' + fmt(part) + ' = ' + measure(result, b) + '.', [y + part, part, y]);
  }
};

const byLevel = [
  ['direct', 'reverse', 'unit', 'compare'],
  ['direct', 'reverse', 'unit', 'compare', 'mixed', 'difference'],
  ['compare', 'mixed', 'difference', 'context', 'scenario']
];

function question(topic, level, family) {
  const [[a, source], [b, target]] = unitPair(topic, level);
  const ratio = neat(source / target);
  const x = integer(2, 96) / pick(level === 1 ? [1, 1, 10] : [1, 10, 100]);
  const y = neat(x * ratio);
  const equality = measure(x, a) + ' = ' + measure(y, b) + '.';
  return {topic, family, ...families[family]({topic, x, a, b, y, ratio, equality, units: topics[topic][1]})};
}

export function makeSet(selected, level, count) {
  const result = [];
  const seen = new Set();
  let topicQueue = [];
  const familyQueues = new Map();
  while (result.length < count) {
    if (!topicQueue.length) topicQueue = shuffled(selected);
    const topic = topicQueue.pop();
    let queue = familyQueues.get(topic);
    if (!queue?.length) {
      queue = shuffled(byLevel[level - 1]);
      familyQueues.set(topic, queue);
    }
    const family = queue.pop();
    let item;
    do {
      item = question(topic, level, family);
    } while (seen.has(item.prompt));
    seen.add(item.prompt);
    result.push(item);
  }
  return result;
}
