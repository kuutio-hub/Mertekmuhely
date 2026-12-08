import {topics, scenarios, proStories} from './conversion-data.mjs';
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
  if (family === 'triangle') {
    const first = integer(3, 11) * 5;
    const second = integer(4, 18) * 5;
    const result = 180 - first - second;
    return numeric('Egy háromszög két belső szöge ' + valueWithDegree(first) + ' és ' + valueWithDegree(second)
      + '. Mekkora a harmadik belső szög?', result, '°',
    'A három belső szög összege 180°. ' + valueWithDegree(180) + ' − ' + valueWithDegree(first)
      + ' − ' + valueWithDegree(second) + ' = ' + valueWithDegree(result) + '.', [90 - first, 180 - second, first + second]);
  }
  const [total, title] = family === 'rightAngle' ? [90, 'derékszöget'] : [180, 'egyenesszöget'];
  const first = level === 1 ? integer(1, 17) * 5 : integer(1, total - 1);
  const answer = total - first;
  return numeric('Két szög együtt ' + title + ' alkot. Az egyik ' + valueWithDegree(first) + '. Mekkora a másik?',
    answer, '°', 'A két szög összege ' + valueWithDegree(total) + '. ' + valueWithDegree(total) + ' − '
    + valueWithDegree(first) + ' = ' + valueWithDegree(answer) + '.', [first, total + first, answer + 10]);
}

const valueWithDegree = value => measure(value, '°');

// Intermediate units keep the arithmetic manageable while requiring two conversions.
const proUnits = {
  length: ['m', 'dm', 'cm'],
  mass: ['kg', 'dkg', 'g'],
  time: ['óra', 'perc', 'másodperc'],
  area: ['m²', 'dm²', 'cm²'],
  volume: ['dm³', 'cm³', 'mm³'],
  capacity: ['l', 'dl', 'ml'],
  bridge: ['dm³', 'dl', 'cm³']
};

const answerUnits = {
  m: 'méterben', cm: 'centiméterben', kg: 'kilogrammban', g: 'grammban',
  óra: 'órában', másodperc: 'másodpercben', 'm²': 'négyzetméterben', 'cm²': 'négyzetcentiméterben',
  'dm³': 'köbdeciméterben', 'cm³': 'köbcentiméterben', 'mm³': 'köbmilliméterben', l: 'literben', ml: 'milliliterben'
};

function storyText(templates, values) {
  return templates.join(' ').replace(/\{(\w+)\}/g, (_, key) => values[key]);
}

function conversionFor(topic) {
  const units = topics[topic][1];
  const factor = unit => units.find(([name]) => name === unit)[1];
  return (value, from, to) => neat(value * factor(from) / factor(to));
}

function proAnswer(prompt, result, unit, steps, mistakes) {
  const display = value => unit ? measure(neat(value), unit) : fmt(neat(value));
  const answer = display(result);
  const wrong = [...new Set(mistakes.filter(value => value > 0).map(display))]
    .filter(value => value !== answer);
  const choices = wrong.slice(0, 3);
  for (const candidate of closeNumeric(prompt, result, unit, steps).choices.map(choice => choice.trim())) {
    if (choices.length === 3) break;
    if (candidate !== answer && !choices.includes(candidate)) choices.push(candidate);
  }
  return {prompt, answer, explanation: steps, choices: shuffled([answer, ...choices])};
}

function proAngle(family) {
  if (family === 'angleExterior') {
    const gap = integer(2, 19) * 2;
    const small = integer(24, 52);
    const large = small + gap;
    const exterior = small + large;
    return proAnswer(
      'A technikaórán háromszög alakú zászlót terveznek. Az egyik oldalt meghosszabbítva '
      + measure(exterior, '°') + '-os külső szöget mérnek. A két nem mellette fekvő belső szög közül az egyik '
      + measure(gap, '°') + '-kal nagyobb a másiknál. Mekkora a nagyobbik a két szög közül?',
      large, '°',
      'A két keresett szög összege a külső szög. A különbséget levonva két egyforma részt kapunk: ('
      + exterior + ' − ' + gap + ') : 2 = ' + small + '. A nagyobbik ' + small + ' + ' + gap + ' = ' + measure(large, '°') + '.',
      [small, exterior / 2, exterior / 2 + gap]);
  }
  const count = pick([2, 3, 4]);
  const small = integer(12, 24);
  const gap = integer(6, 25);
  const large = small * count;
  const middle = small + gap;
  const total = small + large + middle;
  return proAnswer(
    'Egy papírlegyező nyílását három színes sávra osztjuk. Az egyik sáv szöge egy másik sáv szögének a ' + count
    + '-szorosa. A harmadik sáv szöge ' + measure(gap, '°') + '-kal nagyobb a kisebbiknél. A legyező nyílásszöge '
    + measure(total, '°') + '. Mekkora annak a sávnak a szöge, amelyik a kisebbik ' + count + '-szorosa?',
    large, '°',
    'A különbséget elvéve ' + (count + 2) + ' egyforma rész marad: (' + total + ' − ' + gap + ') : '
    + (count + 2) + ' = ' + small + '. A keresett rész ' + count + ' × ' + small + ' = ' + measure(large, '°') + '.',
    [small, middle, total * count / (count + 2), (total - gap) * count / (count + 1)]);
}

function challengeAngle(family) {
  const top = integer(20, 75) * 2;
  const base = (180 - top) / 2;
  if (family === 'flagExterior') {
    const exterior = 180 - base;
    return proAnswer(
      'A technikaórán egyenlő szárú háromszög alakú zászlót vágnak ki. A két egyenlő oldal közötti szög '
      + measure(top, '°') + '. Mekkora az alap egyik végpontjánál a belső szög melletti külső szög?',
      exterior, '°', 'A két alapon fekvő belső szög egyenlő. Egyikük (180° − '
      + measure(top, '°') + ') : 2 = ' + measure(base, '°') + '. A mellette fekvő külső szög 180° − '
      + measure(base, '°') + ' = ' + measure(exterior, '°') + '.',
      [base, 180 - top, 180 - top / 2, exterior - 5]);
  }
  const opening = pick([120, 150, 180]);
  const small = integer(18, 35);
  const middle = opening - 2 * small;
  const piece = middle / 2;
  return proAnswer(
    'Egy papírlegyezőt szétnyitnak. A két széle ' + measure(opening, '°') + '-ot zár be. A két szélső színes sáv szöge egyenként '
    + measure(small, '°') + '. A középen maradó részt két egyforma sávra osztják. Mekkora az egyik középső sáv szöge?',
    piece, '°', 'A szélső sávok együtt ' + measure(2 * small, '°') + '-ot foglalnak el. A két középső sávra '
    + measure(middle, '°') + ' jut, ennek fele ' + measure(piece, '°') + '.',
    [(opening - small) / 2, middle, opening / 2, opening / 2 - 2 * small]);
}

function intermediateQuestion(topic, family) {
  const [large, middle, small] = proUnits[topic];
  const convert = conversionFor(topic);
  if (family === 'balancedEquation') {
    const wholeLarge = integer(2, 6);
    const middleCount = integer(2, Math.floor(convert(wholeLarge, large, middle) / 2));
    const smallPerMiddle = convert(1, middle, small);
    const smallCount = integer(1, smallPerMiddle - 1);
    const wholeSmall = convert(wholeLarge, large, small);
    const middleInSmall = convert(middleCount, middle, small);
    const value = wholeSmall - middleInSmall - smallCount;
    return proAnswer(
      'Melyik érték hiányzik? ' + measure(wholeLarge, large) + ' − … ' + small + ' = '
      + measure(middleCount, middle) + ' + ' + measure(smallCount, small),
      value, small,
      'A jobb oldal ' + measure(middleInSmall, small) + ' + ' + measure(smallCount, small) + ' = '
      + measure(middleInSmall + smallCount, small) + '. A hiányzó érték '
      + measure(wholeSmall, small) + ' − ' + measure(middleInSmall + smallCount, small) + ' = ' + measure(value, small) + '.',
      // Keep the remaining small-unit term in every option, so its ending alone cannot decide.
      [value - smallPerMiddle, value + smallPerMiddle, wholeSmall - smallCount]);
  }
  const story = pick(proStories[topic]);
  const count = integer(2, 7);
  const perPortion = integer(2, 6) * (topic === 'time' ? 3 : 1);
  const remaining = integer(2, 12) * (topic === 'time' ? 3 : 1);
  const used = perPortion * count;
  const whole = used + remaining;
  const areaStock = topic === 'area' ? 'A maradék anyag még {remaining} felületre elég.' : 'Ezután még {remaining} marad.';
  return proAnswer(
    storyText([story.first, areaStock, story.original + ' ' + answerUnits[large] + '?'],
      {count, each: measure(convert(perPortion, middle, small), small), remaining: measure(remaining, middle)}),
    convert(whole, middle, large), large,
    'Egy rész ' + measure(perPortion, middle) + ', a ' + count + ' rész együtt ' + measure(used, middle)
      + '. A maradékot hozzáadva ' + measure(whole, middle) + ' = ' + measure(convert(whole, middle, large), large) + '.',
    [whole - perPortion, whole + perPortion, used, perPortion + remaining].map(value => convert(value, middle, large)));
}

function angleToRight() {
  const start = integer(20, 55);
  const turn = integer(10, 30);
  const gap = 90 - start - turn;
  return proAnswer(
    'Egy makett ajtaja ' + measure(start, '°') + '-ra van nyitva. Még '
    + measure(turn, '°') + '-kal kijjebb nyitjuk. Hány fok hiányzik a derékszögig?',
    gap, '°', 'Az ajtó szöge ' + start + '° + ' + turn + '° = '
    + measure(start + turn, '°') + '. A derékszögig ' + measure(gap, '°') + ' hiányzik.',
    [90 - start, 90 - turn, start + turn, gap + 5]);
}

function multiStepQuestion(topic, level, family) {
  if (topic === 'angle') return level === 3 ? challengeAngle(family) : proAngle(family);
  const [large, middle, small] = proUnits[topic];
  const story = pick(proStories[topic]);
  const convert = conversionFor(topic);
  const amount = integer(2, 9) * (topic === 'time' ? 3 : 1);
  const count = integer(2, 6);
  const [numerator, denominator] = pick(level === 3
    ? [[1, 2], [1, 3], [1, 4]]
    : [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]);
  const fraction = numerator + '/' + denominator;
  const used = amount * numerator;
  const remainder = amount * denominator;
  const fixed = integer(2, 8);

  if (family === 'minimumStock') {
    const each = fixed * (topic === 'time' ? 3 : 1);
    const perFinal = (denominator - numerator) * pick([3, 5, 6, 8]) * (topic === 'time' ? 3 : 1);
    const finalCount = integer(3, 8);
    const finalNeed = finalCount * perFinal;
    const afterFirst = finalNeed / (denominator - numerator) * denominator;
    const original = afterFirst + count * each;
    const inLarge = value => convert(value, middle, large);
    const finalUse = story.portions.split('. ')[0] + '.';
    return proAnswer(
      storyText([story.first, story.second, finalUse, 'A végén még {finalCount} ilyenre kell elégnek lennie a maradéknak.',
        'Legalább mennyi kellett eredetileg ' + answerUnits[large] + '?'],
      {count, each: measure(convert(each, middle, small), small), fraction, portion: measure(perFinal, middle), finalCount}),
    inLarge(original), large,
    'A végén legalább ' + finalCount + ' × ' + measure(perFinal, middle) + ' = ' + measure(finalNeed, middle)
      + ' kell. Ez az első felhasználás utáni készlet ' + (denominator - numerator) + '/' + denominator
      + ' része, így akkor legalább ' + measure(afterFirst, middle) + ' kellett legyen. Az elsőként felhasznált '
      + measure(count * each, middle) + ' visszaadásával az eredeti mennyiség legalább ' + measure(inLarge(original), large) + '.',
    [original - each, original + each, finalNeed + count * each, afterFirst].map(inLarge));
  }

  if (family === 'recover') {
    const perPortion = fixed / 2 * (topic === 'time' ? 3 : 1);
    const shownPortion = convert(perPortion, middle, small);
    const spent = perPortion * count;
    const result = convert(remainder + spent, middle, large);
    const observed = topic === 'area' ? 'A második munkához {used} felületre elegendő anyag fogy.'
      : topic === 'time' ? 'Ezzel {used} telik el.' : 'Erre összesen {used} fogy.';
    return proAnswer(
      storyText([story.first, story.second, observed, story.original + ' ' + answerUnits[large] + '?'],
        {count, each: measure(shownPortion, small), fraction, used: measure(used, middle)}),
      result, large,
      'Az első lépés utáni maradék ' + fmt(used) + ' : ' + numerator + ' × ' + denominator + ' = '
      + measure(remainder, middle) + '. Ehhez visszaadjuk az első ' + count + ' részt: '
      + measure(remainder, middle) + ' + ' + measure(spent, middle) + ' = ' + measure(result, large) + '.',
      [convert(remainder + perPortion, middle, large), convert(remainder - spent, middle, large),
        convert(remainder, middle, large), convert(used + spent, middle, large)]);
  }

  if (family === 'remaining') {
    const spent = fixed * pick([2, 4, 8]) * (topic === 'time' ? 3 : 1);
    const start = convert(remainder + spent, middle, large);
    const result = convert(remainder - used, middle, small);
    return proAnswer(
      storyText([story.stock, story.single, story.second, story.remaining + ' ' + answerUnits[small] + '?'],
        {start: measure(start, large), taken: measure(spent, middle), fraction}), result, small,
      'Az induló mennyiség ' + measure(convert(start, large, middle), middle) + '. Az első elvétel után '
      + measure(remainder, middle) + ' marad. Ebből ' + measure(used, middle) + '-t használunk fel, így végül '
      + measure(remainder - used, middle) + ' = ' + measure(result, small) + '.',
      [convert(used, middle, small), convert(remainder, middle, small),
        convert((remainder + spent) * (1 - numerator / denominator), middle, small)]);
  }

  const portion = topic === 'time' ? integer(5, 22) : amount * 3 + 1;
  const afterFirst = (count + integer(level === 4 ? 4 : 2, 8)) * portion + integer(1, portion - 1);
  const available = level === 4 ? neat(afterFirst * (denominator - numerator) / denominator) : afterFirst;
  const portions = Math.floor(available / portion);
  const leftover = neat(available - portions * portion);
  const removed = topic === 'time' ? 3 - afterFirst % 3 + 3 * integer(1, 2) : integer(2, 9);
  const start = convert(afterFirst + removed, middle, large);
  const stages = level === 4 ? [story.stock, story.single, story.second, story.portions] : [story.stock, story.single, story.portions];
  const explanation = level === 4
    ? 'Az első felhasználás után ' + measure(afterFirst, middle) + ' marad. Ennek ' + fraction
      + ' részét még felhasználják, így ' + measure(available, middle) + ' osztható szét. '
    : 'Átváltás és levonás után ' + measure(available, middle) + ' marad. ';
  return proAnswer(
    storyText(stages, {start: measure(start, large), taken: measure(convert(removed, middle, small), small),
      fraction, portion: measure(portion, middle)}),
    portions, '',
    explanation + 'Ebből ' + portions + ' × ' + measure(portion, middle) + ' osztható ki. '
      + (leftover ? measure(leftover, middle) + ' marad, ez már kevés egy újabb adaghoz.' : 'Ennél a felosztásnál nincs maradék.'),
    [portions + 1, Math.floor(afterFirst / portion), portions - 1, Math.floor((available + removed) / portion), portions + 2]);
}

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
  basicTarget({topic, x, a, b, y, equality}) {
    const step = stepFor(y);
    const needed = integer(2, 8) * step;
    const target = neat(y + needed);
    const stock = storyText([pick(proStories[topic]).stock], {start: measure(x, a)});
    const targetText = topic === 'area' ? 'A munkához összesen ' + measure(target, b) + ' felületre kell anyag.'
      : 'Az a cél, hogy összesen ' + measure(target, b) + ' álljon rendelkezésre.';
    return proAnswer(stock + ' ' + targetText + ' Mennyi hiányzik ' + b + ' egységben?', needed, b,
    equality + ' ' + measure(target, b) + ' − ' + measure(y, b) + ' = ' + measure(needed, b) + '.',
    [needed - step, needed + step, needed + 2 * step]);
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
    const step = y > 10 && y % 10 === 0 ? Math.max(10, stepFor(y)) : stepFor(y);
    return proAnswer('Mennyi a két mennyiség összege? ' + measure(x, a) + ' + ' + measure(extra, b) + ' = … ' + b, result, b,
      equality + ' ' + fmt(y) + ' + ' + fmt(extra) + ' = ' + measure(result, b) + '.',
      [result - step, result + step, result + 2 * step]);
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
  }
};

const byLevel = [
  ['compare', 'mixed', 'basicTarget'],
  ['missingUnit', 'scenario', 'balancedEquation', 'equalGroups'],
  ['remaining', 'recover', 'completePortions'],
  ['recover', 'remaining', 'completePortions', 'minimumStock']
];
const angleByLevel = [
  ['rightAngle', 'straightAngle', 'angleToRight'],
  ['triangle', 'angleToRight', 'flagExterior'],
  ['flagExterior', 'fanMiddle'],
  ['angleExterior', 'angleParts']
];

function question(topic, level, family) {
  if (level >= 3) return {topic, family, ...multiStepQuestion(topic, level, family)};
  if (family === 'angleToRight') return {topic, family, ...angleToRight()};
  if (family === 'flagExterior') return {topic, family, ...challengeAngle(family)};
  if (topic === 'angle') return {topic, family, ...angleQuestion(family, level)};
  if (family === 'balancedEquation' || family === 'equalGroups') {
    return {topic, family, ...intermediateQuestion(topic, family)};
  }
  const pair = unitPair(topic, level);
  if (['compare', 'mixed', 'basicTarget'].includes(family)) pair.sort((a, b) => b[1] - a[1]);
  const [[a, source], [b, target]] = pair;
  const ratio = source / target;
  const factor = neat(Math.max(source, target) / Math.min(source, target));
  const larger = factor === 10000 ? integer(2, 8) : integer(2, 12) / (level === 1 ? 1 : pick([1, 2]));
  const smaller = neat(larger * factor);
  const [x, y] = ratio >= 1 ? [larger, smaller] : [smaller, larger];
  const equality = measure(x, a) + ' = ' + measure(y, b) + '.';
  return {topic, family, ...families[family]({topic, x, a, b, y, equality,
    numeric, units: topics[topic][1]})};
}

function exclusionQuestion(topic, level) {
  const available = (topic === 'angle' ? angleByLevel : byLevel)[level - 1];
  const statements = [];
  const prompts = new Set();
  for (const family of shuffled([...new Set(available), ...available]).slice(0, 4)) {
    let item;
    do {
      item = question(topic, level, family);
    } while (prompts.has(item.prompt));
    prompts.add(item.prompt);
    statements.push(item);
  }
  const incorrect = pick(statements);
  const wrongAnswer = pick(incorrect.choices.filter(value => value !== incorrect.answer));
  const statement = (item, value) => item.prompt + ' Javasolt válasz: ' + value + '.';
  return {
    topic, family: 'exclude',
    prompt: 'Melyik javasolt válasz hibás?',
    answer: statement(incorrect, wrongAnswer),
    explanation: 'A(z) ' + wrongAnswer + ' hibás. A helyes érték: ' + incorrect.answer + '. ' + incorrect.explanation,
    choices: shuffled(statements.map(item => statement(item, item === incorrect ? wrongAnswer : item.answer)))
  };
}

export function makeSet(selected, level, count) {
  const result = [];
  const seen = new Set();
  let topicQueue = [];
  const familyQueues = new Map();
  while (result.length < count) {
    if (!topicQueue.length) topicQueue = shuffled(selected);
    const topic = topicQueue.pop();
    if (result.length % 4 === 2) {
      result.push(exclusionQuestion(topic, level));
      continue;
    }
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
