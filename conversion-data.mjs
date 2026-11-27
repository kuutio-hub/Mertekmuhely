export const topics = {
  length: ['Hosszúság', [['km', 1000], ['m', 1], ['dm', .1], ['cm', .01], ['mm', .001]]],
  mass: ['Tömeg', [['t', 1000000], ['kg', 1000], ['dkg', 10], ['g', 1], ['mg', .001]]],
  time: ['Idő', [['nap', 86400], ['óra', 3600], ['perc', 60], ['másodperc', 1]]],
  area: ['Terület', [['ha', 10000], ['m²', 1], ['dm²', .01], ['cm²', .0001], ['mm²', .000001]]],
  volume: ['Térfogat', [['m³', 1000000], ['dm³', 1000], ['cm³', 1], ['mm³', .001]]],
  capacity: ['Űrtartalom', [['hl', 100], ['l', 1], ['dl', .1], ['cl', .01], ['ml', .001]]],
  bridge: ['Térfogat ↔ űrtartalom', [['m³', 1000000], ['dm³', 1000], ['cm³', 1], ['l', 1000], ['dl', 100], ['cl', 10], ['ml', 1]]],
  angle: ['Szögmérték', [['teljes fordulat', 360], ['fél fordulat', 180], ['negyed fordulat', 90], ['°', 1]]]
};

export const contexts = {
  length: ['egy szalag hossza', 'egy túraszakasz hossza', 'egy polc szélessége'],
  mass: ['egy csomag tömege', 'egy adag liszt tömege', 'a poggyász tömege'],
  time: ['az edzés időtartama', 'az utazás időtartama', 'egy javítás időtartama'],
  area: ['egy burkolólap területe', 'egy fólia területe', 'a kert területe'],
  volume: ['egy doboz térfogata', 'egy modell térfogata', 'egy tároló térfogata'],
  capacity: ['az üdítő mennyisége', 'a recepthez kimért tej mennyisége', 'a kiöntött víz mennyisége'],
  bridge: ['a kimért víz térfogata', 'a tartályban lévő folyadék térfogata'],
  angle: ['egy kerék elfordulása', 'egy nyíl elfordulása']
};
 
export const scenarios = {
  length: ['m', 'cm', 'A szalag', 'Levágunk belőle', 'Mennyi szalag marad centiméterben?'],
  mass: ['kg', 'dkg', 'A zacskóban ennyi liszt van', 'A sütéshez kiveszünk belőle', 'Mennyi liszt marad dekagrammban?'],
  time: ['óra', 'perc', 'Az utazásra ennyi idő áll rendelkezésre', 'Már eltelt', 'Hány perc van hátra?'],
  area: ['m²', 'dm²', 'A karton területe', 'Kivágunk belőle egy ekkora darabot', 'Mekkora terület marad négyzetdeciméterben?'],
  volume: ['dm³', 'cm³', 'Egy doboz belső térfogata', 'A benne lévő tömör test térfogata', 'Mekkora térfogat marad szabadon köbcentiméterben?'],
  capacity: ['l', 'dl', 'A kancsóban ennyi víz van', 'Kiöntünk belőle', 'Mennyi víz marad deciliterben?'],
  bridge: ['dm³', 'ml', 'A tartályban lévő víz térfogata', 'Leengedünk belőle', 'Mennyi víz marad milliliterben?'],
  angle: ['teljes fordulat', '°', 'A kerék ennyit tervez fordulni', 'Eddig ekkora szöggel fordult el', 'Hány fok van még hátra?']
};
