export const topics = {
  length: ['Hosszúság', [['km', 1000], ['m', 1], ['dm', .1], ['cm', .01], ['mm', .001]]],
  mass: ['Tömeg', [['t', 1000000], ['kg', 1000], ['dkg', 10], ['g', 1], ['mg', .001]]],
  time: ['Idő', [['hét', 604800], ['nap', 86400], ['óra', 3600], ['perc', 60], ['másodperc', 1]]],
  area: ['Terület', [['ha', 10000], ['m²', 1], ['dm²', .01], ['cm²', .0001], ['mm²', .000001]]],
  volume: ['Térfogat', [['m³', 1000000], ['dm³', 1000], ['cm³', 1], ['mm³', .001]]],
  capacity: ['Űrtartalom', [['hl', 100], ['l', 1], ['dl', .1], ['cl', .01], ['ml', .001]]],
  bridge: ['Térfogat ↔ űrtartalom', [['m³', 1000000], ['dm³', 1000], ['cm³', 1], ['l', 1000], ['dl', 100], ['cl', 10], ['ml', 1]]],
  angle: ['Szögek']
};

export const scenarios = {
  length: ['m', 'cm', 'A szalag', 'Levágunk belőle', 'Mennyi szalag marad centiméterben?'],
  mass: ['kg', 'dkg', 'A zacskóban ennyi liszt van', 'A sütéshez kiveszünk belőle', 'Mennyi liszt marad dekagrammban?'],
  time: ['óra', 'perc', 'Az utazásra ennyi idő áll rendelkezésre', 'Már eltelt', 'Hány perc van hátra?'],
  area: ['m²', 'dm²', 'A karton területe', 'Kivágunk belőle egy ekkora darabot', 'Mekkora terület marad négyzetdeciméterben?'],
  volume: ['dm³', 'cm³', 'Egy doboz belső térfogata', 'A benne lévő tömör test térfogata', 'Mekkora térfogat marad szabadon köbcentiméterben?'],
  capacity: ['l', 'dl', 'A kancsóban ennyi víz van', 'Kiöntünk belőle', 'Mennyi víz marad deciliterben?'],
  bridge: ['dm³', 'ml', 'Ennyi víz van a tartályban', 'Leengedünk belőle', 'Mennyi víz marad milliliterben?']
};

// Each setting names the material, the first use, the second use, and what can be made from one portion.
export const proStories = {
  length: [
    {stock: 'A rajzszakkörnek {start} színes szalagja van.', first: 'A rajzszakkörön {count} szalagdarabot vágnak a jelvényekhez. Mindegyik darab hossza {each}.',
      single: 'A jelvényekhez levágott szalag hossza {taken}.', second: 'A maradék {fraction} részét a faliújság szegélyéhez vágják le.',
      original: 'Milyen hosszú volt eredetileg a szalag', remaining: 'Milyen hosszú szalag marad',
      portions: 'Egy könyvjelzőhöz {portion} szalag kell. Legfeljebb hány könyvjelzőhöz elég a maradék?'},
    {stock: 'A kertészszakkörnek {start} zsineg áll rendelkezésére.', first: 'A kertészszakkörön {count} darab zsineget vágnak a palánták kikötéséhez. Mindegyik darab hossza {each}.',
      single: 'A palántákhoz levágott zsineg hossza {taken}.', second: 'A megmaradt zsineg {fraction} részével a paradicsomtöveket kötözik fel.',
      original: 'Milyen hosszú volt eredetileg a zsineg', remaining: 'Milyen hosszú zsineg marad',
      portions: 'Egy növény kikötéséhez {portion} zsineg kell. Legfeljebb hány növényt köthetnek még ki?'}
  ],
  mass: [
    {stock: 'A sütőszakkörnek {start} lisztje van.', first: 'A sütőszakkör először {count} kis palacsintát süt. Egy palacsintához {each} lisztet mérnek ki.',
      single: 'A palacsintához kimért liszt tömege {taken}.', second: 'A maradék liszt {fraction} részéből pogácsát sütnek.',
      original: 'Mennyi liszt volt eredetileg', remaining: 'Mennyi liszt marad',
      portions: 'Egy adag muffintésztához {portion} liszt kell. Legfeljebb hány teljes adag tésztát keverhetnek be a maradékból?'},
    {stock: 'A kerámiaszakkörnek {start} agyagja van.', first: 'Először {count} figurát készítenek, mindegyikhez {each} agyagot mérnek ki.',
      single: 'A figurákhoz kimért agyag tömege {taken}.', second: 'A maradék agyag {fraction} részét dísztálakhoz használják.',
      original: 'Mennyi agyag volt eredetileg', remaining: 'Mennyi agyag marad',
      portions: 'Egy kisebb tálhoz {portion} agyag kell. Legfeljebb hány teljes tálat készíthetnek a maradékból?'},
    {stock: 'Az osztály {start} diót kap az iskolai vásárra.', first: 'Először {count} kóstolótálat töltenek meg, mindegyikbe {each} dió kerül.',
      single: 'A kóstolótálakra összesen {taken} dió kerül.', second: 'A megmaradt dió {fraction} részét a süteményekhez használják.',
      original: 'Mennyi diót kapott eredetileg az osztály', remaining: 'Mennyi dió marad',
      portions: 'Egy eladásra szánt zacskóba {portion} diót mérnek. Legfeljebb hány zacskót tölthetnek meg a maradékból?'}
  ],
  time: [
    {stock: 'A napközis táborban {start} áll rendelkezésre a délutáni programra.', first: 'Az elején {count} csapat mutatkozik be, egyenként {each} alatt.',
      single: 'A csapatok bemutatkozása összesen {taken}.', second: 'A hátralévő idő {fraction} részében kincset keresnek.',
      original: 'Mennyi idő állt rendelkezésre eredetileg', remaining: 'Mennyi idő marad a kincskeresés után',
      portions: 'Egy társasjátékforduló {portion}. Legfeljebb hány teljes forduló fér még bele?'},
    {stock: 'A múzeumi programra {start} jut.', first: 'Először {count} rövid filmet vetítenek, egyenként {each} hosszúságúak.',
      single: 'A bevezető filmek hossza összesen {taken}.', second: 'A hátralévő idő {fraction} részében a diákok a régi játékokat nézik meg.',
      original: 'Mennyi idő jutott az egész programra', remaining: 'Mennyi idő marad a játékok megtekintése után',
      portions: 'Egy interaktív bemutató {portion}. Legfeljebb hány teljes bemutató fér bele a maradék időbe?'}
  ],
  area: [
    {stock: 'A rajzszakkörnek annyi festéke van, hogy {start} felületet tud vele lefesteni.', first: 'Először {count} táblát festenek le, mindegyik felülete {each}.',
      single: 'Először {taken} felületű díszletet festenek le.', second: 'A megmaradt festék {fraction} részét a színpad hátterére használják.',
      original: 'Mekkora felületre lett volna elég az összes festék', remaining: 'Mekkora felületre elég a végén megmaradt festék',
      portions: 'Egy plakát hátterének lefestéséhez {portion} felületre elegendő festék kell. Legfeljebb hány plakátra elég a maradék?'},
    {stock: 'Az iskola vízálló bevonatából {start} felületre elegendő adag van.', first: 'Először {count} növényjelölőt vonnak be, mindegyiken {each} felületet.',
      single: 'Először {taken} felületre visznek fel bevonatot a madáretetőkön.', second: 'A maradék bevonat {fraction} részét a virágládákra kenik.',
      original: 'Mekkora felületre lett volna elég az összes bevonat', remaining: 'Mekkora felületre elég a megmaradt bevonat',
      portions: 'Egy kerti tábla bevonásához {portion} felületre elegendő anyag kell. Legfeljebb hány táblát tudnak még bevonni?'}
  ],
  volume: [
    {stock: 'A barkácsszakkörnek {start} kevert gipsze van.', first: 'Először {count} kis öntőformát töltenek meg, egyenként {each} gipsz kerül beléjük.',
      single: 'Az első öntőformákba összesen {taken} gipsz kerül.', second: 'A megmaradt gipsz {fraction} részéből egy díszt öntenek.',
      original: 'Mennyi gipsz volt eredetileg', remaining: 'Mennyi gipsz marad',
      portions: 'Egy újabb öntőformába {portion} gipsz fér. Legfeljebb hány formát tölthetnek meg?'},
    {stock: 'A maketthez {start} térfogatú finom homokot készítenek elő.', first: 'Először {count} apró ládát töltenek meg, egyenként {each} homokkal.',
      single: 'A kis ládákba összesen {taken} homok kerül.', second: 'A megmaradt homok {fraction} részéből dombot építenek a maketten.',
      original: 'Mennyi homokot készítettek elő', remaining: 'Mennyi homok marad',
      portions: 'Egy újabb tartóba {portion} homok fér. Legfeljebb hány tartót tölthetnek meg a maradékból?'}
  ],
  capacity: [
    {stock: 'Az osztály kirándulására {start} limonádét készítenek.', first: 'Először {count} poharat töltenek meg, egyenként {each} limonádéval.',
      single: 'A poharakba összesen {taken} limonádé kerül.', second: 'A megmaradt limonádé {fraction} részét az egyik csapat kulacsába töltik.',
      original: 'Mennyi limonádét készítettek', remaining: 'Mennyi limonádé marad',
      portions: 'Egy palackba {portion} limonádé fér. Legfeljebb hány palackot tölthetnek meg a maradékból?'},
    {stock: 'A technikaórán {start} festéket osztanak szét a diákok.', first: 'Először {count} kis tégelyt töltenek meg, egyenként {each} festékkel.',
      single: 'A tégelyekbe összesen {taken} festék kerül.', second: 'A megmaradt festék {fraction} részét a közös fali képre használják.',
      original: 'Mennyi festék volt eredetileg', remaining: 'Mennyi festék marad',
      portions: 'Egy nagyobb tégelybe {portion} festék fér. Legfeljebb hány tégelyt tölthetnek meg a maradékból?'}
  ],
  bridge: [
    {stock: 'A kertészszakkör tartályában {start} víz van.', first: 'Először {count} kis locsolót töltenek meg, egyenként {each} vízzel.',
      single: 'A palánták locsolására {taken} víz fogy.', second: 'A megmaradt víz {fraction} részével megöntözik a fűszernövényeket.',
      original: 'Mennyi víz volt eredetileg a tartályban', remaining: 'Mennyi víz marad a tartályban',
      portions: 'Egy locsolókannába {portion} víz fér. Legfeljebb hány kannát tölthetnek meg a maradékból?'},
    {stock: 'A természetismeret-órán {start} vizet készítenek elő a kísérletekhez.', first: 'Először {count} mérőedényt töltenek meg, egyenként {each} vízzel.',
      single: 'A bemutatóhoz először {taken} vizet mérnek ki.', second: 'A megmaradt víz {fraction} részét a csoportkísérlethez használják fel.',
      original: 'Mennyi vizet készítettek elő', remaining: 'Mennyi víz marad',
      portions: 'Egy kísérleti edénybe {portion} víz kell. Legfeljebb hány edényhez elég a maradék?'}
  ]
};
