import {topics, contexts, scenarios} from './conversion-data.mjs';
export {topics};

const format = new Intl.NumberFormat('hu-HU', {maximumSignificantDigits: 12});
const fmt = value => format.format(value);
const measure = (value, unit) => fmt(value) + (unit === '°' ? '' : ' ') + unit;
const neat = value => Number(value.toPrecision(12));
const integer = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const pick = list => list[integer(0, list.length - 1)];
const stepFor = value => 10 ** Math.max(0, Math.floor(Math.log10(value)) - 1);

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
  const step = stepFor(result);
  const alternatives = [...mistakes, result * 10, result / 10,
    result + step, result - step, result + 2 * step, result - 2 * step, result + 3 * step, result - 3 * step];
  const grid = Number.isInteger(result) ? 1 : 2;
  const wrong = [...new Set(alternatives
    .filter(value => value > 0 && value <= (unit === '°' ? 360 : 100000)
      && Math.abs(value * grid - Math.round(value * grid)) < 1e-8)
    .map(value => Math.round(value * grid) / grid)
    .map(value => measure(value, unit)))].filter(value => value !== answer);
  return {prompt, answer, explanation, choices: shuffled([answer, ...wrong.slice(0, 3)])};
}

function closeNumeric(prompt, result, unit, explanation, _mistakes, maximum = Infinity) {
  const answer = measure(result, unit);
  const grid = Number.isInteger(result) ? 1 : 0.5;
  const roundedStep = 10 ** Math.floor(Math.log10(result));
  const round = roundedStep >= 10 && result % roundedStep === 0;
  const wholeStep = round && result >= 4 * roundedStep;
  const step = wholeStep ? roundedStep : round ? roundedStep / 5 : Math.max(grid, stepFor(result));
  const offsets = wholeStep ? [-2, -1, 1, 2] : [-3, -2, -1, 1, 2, 3];
  const nearby = offsets.map(offset => neat(result + offset * step))
    .filter(value => value > 0 && value <= maximum);
  for (let offset = 1; nearby.length < 3; offset++) {
    for (const value of [neat(result - offset * grid), neat(result + offset * grid)]) {
      if (value > 0 && value <= maximum && !nearby.includes(value)) nearby.push(value);
    }
  }
  return {prompt, answer, explanation,
    choices: shuffled([answer, ...shuffled(nearby).slice(0, 3).map(value => measure(value, unit))])};
}

function angleQuestion(family, level) {
  const numericOptions = level === 3 ? closeNumeric : numeric;
  const value = level === 1 ? integer(1, 71) * 5 : integer(1, 89);
  if (family === 'angleType') {
    const angle = level === 1 ? value : pick([value, 90 + value, 180 + value, 360 - value]);
    const answer = angle < 90 ? 'hegyesszög' : angle === 90 ? 'derékszög'
      : angle < 180 ? 'tompaszög' : angle === 180 ? 'egyenesszög' : 'homorúszög';
    const explanation = {
      hegyesszög: 'A hegyesszög 0°-nál nagyobb és 90°-nál kisebb.',
      derékszög: 'A derékszög pontosan 90°.',
      tompaszög: 'A tompaszög 90°-nál nagyobb és 180°-nál kisebb.',
      egyenesszög: 'Az egyenesszög pontosan 180°.',
      homorúszög: 'A homorúszög 180°-nál nagyobb és 360°-nál kisebb.'
    };
    const wrong = Object.keys(explanation).filter(type => type !== answer);
    return {prompt: 'Milyen fajta az a szög, amelynek nagysága ' + valueWithDegree(angle) + '?', answer,
      choices: shuffled([answer, ...shuffled(wrong).slice(0, 3)]), explanation: explanation[answer]};
  }
  if (family === 'triangle') {
    const first = integer(3, 11) * 5;
    const second = integer(4, 18) * 5;
    const result = 180 - first - second;
    return numericOptions('Egy háromszög két belső szöge ' + valueWithDegree(first) + ' és ' + valueWithDegree(second)
      + '. Mekkora a harmadik belső szög?', result, '°',
    'A három belső szög összege 180°. ' + valueWithDegree(180) + ' − ' + valueWithDegree(first)
      + ' − ' + valueWithDegree(second) + ' = ' + valueWithDegree(result) + '.', [90 - first, 180 - second, first + second], 179);
  }
  const [total, title] = family === 'rightAngle' ? [90, 'derékszöget'] : [180, 'egyenesszöget'];
  const first = level === 1 ? integer(1, 17) * 5 : integer(1, total - 1);
  const answer = total - first;
  return numericOptions('Két szög együtt ' + title + ' alkot. Az egyik ' + valueWithDegree(first) + '. Mekkora a másik?',
    answer, '°', 'A két szög összege ' + valueWithDegree(total) + '. ' + valueWithDegree(total) + ' − '
    + valueWithDegree(first) + ' = ' + valueWithDegree(answer) + '.', [first, total + first, answer + 10], total - 1);
}

const valueWithDegree = value => measure(value, '°');

function unitPair(topic, level) {
  const units = topics[topic][1];
  if (topic === 'bridge') {
    const pairs = units.slice(0, 3).flatMap(a => units.slice(3).map(b => [a, b]));
    const limit = level === 1 ? 10 : 1000;
    return shuffled(pick(pairs.filter(([a, b]) => Math.max(a[1] / b[1], b[1] / a[1]) <= limit)));
  }
  const limit = level === 1 ? 1 : level === 2 ? 2 : units.length - 1;
  const pairs = units.flatMap((a, index) => units.slice(index + 1, index + 1 + limit)
    .filter(b => neat(a[1] / b[1]) <= (level === 1 ? 1000 : 10000))
    .map(b => [a, b]));
  return shuffled(pick(pairs));
}

const families = {
  direct({x, a, b, y, equality, ratio}) {
    return numeric('Melyik érték hiányzik? ' + measure(x, a) + ' = … ' + b, y, b, equality, [x, x / ratio, x * Math.sqrt(ratio)]);
  },
  reverse({x, a, b, y, equality, ratio}) {
    return numeric('Melyik értékkel igaz az egyenlőség?  … ' + a + ' = ' + measure(y, b), x, a, equality, [y, y * ratio, y / Math.sqrt(ratio)]);
  },
  unit({x, a, b, y, equality, units}) {
    const others = units.filter(unit => unit[0] !== b && unit[1] !== units.find(unit => unit[0] === b)[1]);
    return {prompt: measure(x, a) + ' = ' + fmt(y) + ' …  Melyik egység hiányzik?', answer: b,
      explanation: equality, choices: shuffled([b, ...shuffled(others).slice(0, 3).map(unit => unit[0])])};
  },
  missingUnit({x, a, b, y, equality, units}) {
    const extra = pick([2, 3, 5, 7]) * stepFor(y);
    const total = neat(y + extra);
    const source = units.find(([unit]) => unit === a)[1];
    const otherUnits = shuffled(units.filter(([, factor]) => factor !== source))
      .sort(([, first], [, second]) => Math.abs(Math.log(first / source)) - Math.abs(Math.log(second / source)));
    const answer = measure(x, a);
    const choices = otherUnits.slice(0, 3).map(([unit]) => measure(x, unit));
    return {
      prompt: 'Melyik mennyiség kerül a hiányzó helyre? … + ' + measure(extra, b) + ' = ' + measure(total, b),
      answer,
      choices: shuffled([answer, ...choices]),
      explanation: measure(total, b) + ' − ' + measure(extra, b) + ' = ' + measure(y, b) + '. ' + equality
    };
  },
  compare({x, a, b, y, equality}) {
    const delta = pick(y > 1 ? [-1, 0, 1, 2] : [0, 1, 2]) * stepFor(y);
    const other = neat(y + delta);
    const first = measure(x, a), second = measure(other, b);
    return {prompt: 'Melyik mennyiség nagyobb?  ' + first + ' vagy ' + second + '?',
      answer: delta < 0 ? first : delta > 0 ? second : 'Egyenlők',
      choices: shuffled([first, second, 'Egyenlők']), explanation: equality + ' Ezt hasonlítsd össze a másik értékkel: ' + second + '.'};
  },
  mixed({x, a, b, y, equality}) {
    const extra = pick([1, 2, 5]) * stepFor(y);
    const result = neat(y + extra);
    return numeric('Mennyi a két mennyiség összege? ' + measure(x, a) + ' + ' + measure(extra, b) + ' = … ' + b, result, b,
      equality + ' ' + fmt(y) + ' + ' + fmt(extra) + ' = ' + measure(result, b) + '.', [y, x + extra, y - extra]);
  },
  missingPart({x, a, b, y, equality, level}) {
    const step = stepFor(y);
    const leading = pick([2, 3, 5, 8]);
    const tens = integer(1, 9);
    const ones = pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(digit => digit !== tens));
    const part = level === 3 ? neat((100 * leading + 10 * tens + ones) * step / 100) : leading * step;
    const total = neat(y + part);
    const prompt = 'Melyik mérőszám teszi igazzá az egyenlőséget? '
      + measure(x, a) + ' + … ' + b + ' = ' + measure(total, b);
    const answer = measure(part, b);
    const explanation = equality + ' ' + fmt(total) + ' − ' + fmt(y) + ' = ' + answer + '.';
    if (level !== 3) return numeric(prompt, part, b, explanation, [total, y, total - x]);
    // Keep the leading digit and vary the lower places through omissions or a transposition.
    const mistakes = [ones, 10 * tens, 10 * ones + tens];
    const choices = mistakes.map(suffix => measure(neat((100 * leading + suffix) * step / 100), b));
    return {prompt, answer, explanation, choices: shuffled([answer, ...choices])};
  },
  scenario({topic, units, numeric}) {
    const [a, b, opening, subtraction, prompt] = scenarios[topic];
    const factor = units.find(unit => unit[0] === a)[1] / units.find(unit => unit[0] === b)[1];
    const start = integer(2, 18) / 2;
    const total = neat(start * factor);
    const used = integer(1, 5) * stepFor(total);
    const remaining = neat(total - used);
    return numeric(opening + ': ' + measure(start, a) + '. ' + subtraction + ': ' + measure(used, b) + '. ' + prompt,
      remaining, b, measure(start, a) + ' = ' + measure(total, b) + '. ' + fmt(total) + ' − ' + fmt(used) + ' = ' + measure(remaining, b) + '.',
      [used, total, total + used]);
  },
  context({topic, x, a, b, y, equality, numeric}) {
    const count = integer(2, 6);
    const result = neat(y * count);
    const context = pick(contexts[topic]);
    return numeric('Adott ' + context + ': ' + measure(x, a) + '. Ennek ' + count + '-szorosát keresed. Mennyi ez ' + b + ' egységben?', result, b,
      equality + ' ' + fmt(y) + ' × ' + count + ' = ' + measure(result, b) + '.', [y, y / count, x * count]);
  },
  difference({x, a, b, y, equality, numeric}) {
    const part = pick(y > 5 ? [1, 2, 5] : [1]) * stepFor(y);
    const result = neat(y - part);
    return numeric('Melyik érték hiányzik? ' + measure(x, a) + ' − ' + measure(part, b) + ' = … ' + b, result, b,
      equality + ' ' + fmt(y) + ' − ' + fmt(part) + ' = ' + measure(result, b) + '.', [y + part, part, y]);
  }
};

const byLevel = [
  ['direct', 'reverse', 'unit', 'compare'],
  ['direct', 'reverse', 'unit', 'compare', 'mixed', 'difference', 'missingPart'],
  ['compare', 'missingPart', 'missingUnit', 'difference', 'context', 'scenario']
];
const angleByLevel = [
  ['angleType', 'angleType', 'rightAngle', 'straightAngle'],
  ['angleType', 'rightAngle', 'straightAngle', 'triangle'],
  ['angleType', 'straightAngle', 'triangle']
];

function question(topic, level, family) {
  if (topic === 'angle') return {topic, family, ...angleQuestion(family, level)};
  const pair = unitPair(topic, level);
  if (['compare', 'mixed', 'context', 'difference', 'missingPart'].includes(family)) pair.sort((a, b) => b[1] - a[1]);
  const [[a, source], [b, target]] = pair;
  const ratio = source / target;
  const factor = neat(Math.max(source, target) / Math.min(source, target));
  const larger = factor === 10000 && family === 'context' ? pick([1, 1.5])
    : factor === 10000 ? integer(2, 8) : integer(2, 12) / (level === 1 || family === 'difference' ? 1 : pick([1, 2]));
  const smaller = neat(larger * factor);
  const [x, y] = ratio >= 1 ? [larger, smaller] : [smaller, larger];
  const equality = measure(x, a) + ' = ' + measure(y, b) + '.';
  return {topic, family, ...families[family]({topic, x, a, b, y, ratio, equality, level,
    numeric: level === 3 ? closeNumeric : numeric, units: topics[topic][1]})};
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
      queue = shuffled((topic === 'angle' ? angleByLevel : byLevel)[level - 1]);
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
