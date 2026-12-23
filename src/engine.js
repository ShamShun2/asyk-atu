/* Асық ату: rules, physics, levels and the opponent. No drawing here, so it also runs in node for tests.
   Units: the circle's centre is (0,0), y grows toward the player, an asyk is about 11 units long. */
(function (root) {
  "use strict";
  const LOBE = 3.7, ARM = 3.1;                       // a bone is two round lobes on a common axis
  const SURF = {
    felt:   { mu: 95,  sakaMu: 80,  e: .52 },
    steppe: { mu: 115, sakaMu: 92,  e: .50 },
    ice:    { mu: 62,  sakaMu: 48,  e: .56 },
    jailau: { mu: 104, sakaMu: 86,  e: .50 },
    sand:   { mu: 122, sakaMu: 98,  e: .47 },
    night:  { mu: 98,  sakaMu: 82,  e: .52 },
    charyn: { mu: 104, sakaMu: 80,  e: .54 },
    caspi:  { mu: 112, sakaMu: 90,  e: .50 },
    baikonur: { mu: 84, sakaMu: 66, e: .55 },
    altai:  { mu: 104, sakaMu: 82,  e: .52 },
    burkit: { mu: 110, sakaMu: 86,  e: .50 },
    nauryz: { mu: 98,  sakaMu: 80,  e: .52 },
  };
  const VMAX = 205, WIND = 11, CURL = 200, SEE = 3, SOFT = .72;     // CURL: how hard a full twist pulls sideways; SEE: seconds before the fog closes; SOFT: what is left of the speed when a lobbed сақа comes down

  /* Two phones and the server must get the very same throw from the same numbers. Browsers differ in the last digit of
     Math.sin and Math.hypot, and knocks blow that up, so the rules use only + - * / and sqrt, which are exact everywhere. */
  const PI = 3.141592653589793, PI2 = 6.283185307179586;
  function sin(a) {
    a -= Math.floor(a / PI2 + .5) * PI2; if (a > PI / 2) a = PI - a; else if (a < -PI / 2) a = -PI - a; const q = a * a;
    return a * (1 - q / 6 * (1 - q / 20 * (1 - q / 42 * (1 - q / 72 * (1 - q / 110 * (1 - q / 156 * (1 - q / 210)))))));
  }
  const cos = a => sin(a + PI / 2), len = (x, y) => Math.sqrt(x * x + y * y), fix = (v, k) => Math.round(v * k) / k;
  const EVENTS = ["fog", "eagle", "ring", "alshy"];      // what may happen in a duel, see mood()
  const LIMIT = 2160;                                // a throw is over after nine seconds at the latest

  const row = (n, dx, y = 0) => Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * dx, y]);
  const ring = (n, r, a0 = 0) => Array.from({ length: n }, (_, i) => [cos(a0 + i / n * 2 * PI) * r, sin(a0 + i / n * 2 * PI) * r]);

  /* goal: what a level asks for besides "knock out so many".
     one: a single throw has to do it, the hand does not shake, tries are free; sol is a throw that works, for the hint
     white: everybody goes, only the white asyk (2 in its place of the set) has to stay in the circle
     order: asyks with numbers (the fourth value) count only in turn, a wrong one comes back */
  const LEVELS = [
    { name: "Первый бросок", place: "felt", R: 28, line: 62, need: 2, throws: 5, set: [[-13, 10], [0, 6], [13, 10]],
      tip: "Выбейте 2 асыка за круг" },
    { name: "Линия", place: "felt", flat: true, R: 32, line: 70, need: 4, throws: 4, drag: 1.2, set: row(5, 11.5),
      tip: "Так асыки ставят на соревнованиях: в ряд по центру круга" },
    { name: "Один удар", place: "felt", goal: "one", R: 30, line: 72, need: 3, throws: 1, drag: .65, set: [[-10.5, 4], [0, 4], [10.5, 4], [-10.5, -10], [0, -10], [10.5, -10]], sol: [0, 0, 1],
      tip: "Выбейте троих одним броском. Рука не дрожит, попыток сколько угодно" },
    { name: "Айдос", place: "felt", R: 34, line: 74, duel: 4, sd: 5, tries: 2, drag: 1.8, set: row(7, 8.6),
      tip: "Дуэль. Кто первым выбьет 4 асыка, тот победил" },

    { name: "Камень", place: "steppe", R: 32, line: 74, need: 3, throws: 5, set: [[-15, -2], [-7.5, -11], [0, -4], [7.5, -11], [15, -2]],
      rocks: [[0, 21, 6]], tip: "Камень не сдвинуть. Отойдите вбок стрелками" },
    { name: "Хан", place: "steppe", R: 34, line: 76, need: 3, khan: true, throws: 7, drag: .62,
      set: [[0, -4, 1], [-11, 6], [0, 11], [11, 6], [-13, -9], [13, -9]],
      tip: "Золотой асык, хан, тяжелее. Выбейте его и ещё двух" },
    { name: "Белый асык", place: "steppe", goal: "white", R: 34, line: 76, need: 4, throws: 7, drag: .9, set: [[0, -20, 2], [-20, 0], [-12, 10], [12, 10], [20, 0]],
      tip: "Выбейте всех, а белый пусть останется в круге. Задеть его можно" },
    { name: "Айжан", place: "steppe", R: 36, line: 78, duel: 5, sd: 1.3, tries: 2, drag: 1.5, set: row(9, 7.6),
      tip: "Дуэль до 5 асыков. Айжан бросает точнее" },

    { name: "Гололёд", place: "ice", R: 34, line: 80, need: 8, throws: 4, drag: .79, set: [...ring(6, 15), [0, 0], [0, 25]],
      tip: "На льду всё скользит дальше. Хватит и слабого броска" },
    { name: "По порядку", place: "ice", goal: "order", R: 34, line: 80, need: 4, throws: 5, drag: 1.5, set: [[0, 8, 0, 1], [-16, -2, 0, 2], [16, -2, 0, 3], [0, -12, 0, 4]],
      tip: "Выбивайте по номерам: 1, 2, 3, 4. Чужой номер вернётся на место" },
    { name: "Лавина", place: "ice", goal: "one", R: 34, line: 82, need: 4, throws: 1, drag: .8, set: [[-15, -3.5], [-7.5, 2], [0, 7.5], [7.5, 2], [15, -3.5]], rocks: [[-15, 24, 5], [15, 24, 5]], sol: [-8, .11, 1],
      tip: "Один бросок, и четверо за кругом. На льду они разлетаются далеко" },
    { name: "Мерген-ата", place: "ice", R: 41, line: 87, duel: 8, sd: 5, tries: 4, m: 1.6, drag: 1.8, small: .68, set: row(15, 5.25),
      tip: "Полная партия: 15 асыков, побеждает тот, кто первым выбьет 8" },

    { name: "Склон", place: "jailau", R: 32, line: 72, need: 5, throws: 4, slope: 32, set: [[-14, 6], [-5, -4], [6, 4], [15, -5], [2, -14]],
      tip: "Поляна наклонена вправо: бросок уводит. Цельтесь левее" },
    { name: "Ягнёнок", place: "jailau", goal: "white", R: 34, line: 76, need: 4, throws: 7, slope: 18, drag: .8, set: [[-16, -14, 2], [16, -4], [10, 8], [-2, 12], [4, -4]],
      tip: "Белый стоит дальше всех, а поляна наклонена вправо. Бейте по ближним, но не слишком сильно" },
    { name: "Излом", place: "jailau", goal: "one", R: 34, line: 76, need: 3, throws: 1, slope: -22, drag: .6, set: [[-22, 0], [-16, -15], [-1.5, -22], [13.5, -17]], rocks: [[0, 21, 4.2]], sol: [-24, .169, .9],
      tip: "Один бросок на троих. Склон уводит влево, пусть он поможет" },
    { name: "Ерлан", place: "jailau", R: 36, line: 78, duel: 5, sd: 4.79, tries: 4, drag: 1.5, slope: 22, set: row(9, 7.6),
      tip: "Дуэль до 5 асыков на склоне" },

    { name: "Следы на песке", place: "sand", goal: "order", R: 32, line: 72, need: 4, throws: 4, drag: 1.15, set: [[13, 6, 0, 1], [-13, 6, 0, 2], [6, -9, 0, 3], [-6, -9, 0, 4]],
      tip: "В песке всё вязнет, бросайте сильнее. И по номерам: 1, 2, 3, 4" },
    { name: "Перекати-поле", place: "sand", R: 32, line: 76, need: 4, throws: 7, drag: .9, set: [[-13, 0], [-5, -9], [5, -9], [13, 0], [0, 2]],
      movers: [{ y: 23, r: 6, amp: 27, w: 1.35 }], tip: "Дождитесь, пока перекати-поле откатится" },
    { name: "Верблюжонок", place: "sand", goal: "white", R: 34, line: 78, need: 4, throws: 8, drag: .7, set: [[0, -20, 2], [-20, -2], [-11, 8], [11, 8], [20, -2]], movers: [{ y: 26, r: 5, amp: 28, w: 1.25 }],
      tip: "Поймайте просвет за перекати-полем. Белый стоит позади всех" },
    { name: "Дана", place: "sand", R: 36, line: 78, duel: 5, sd: 1.3, tries: 3, drag: 1.1, set: row(11, 6.3), small: .84,
      tip: "Дуэль до 5 асыков в глубоком песке" },

    { name: "Подкова", place: "night", goal: "one", R: 34, line: 78, need: 3, throws: 1, drag: .55, set: [[12, -6.5], [13.5, 3], [8.5, 11], [-.5, 13.5], [-9.5, 10], [-13.5, 1.5]], sol: [-24, .413, 1],
      tip: "Найдите место, откуда один бросок рассыплет подкову: нужны трое" },
    { name: "Лужи", place: "night", R: 34, line: 80, need: 5, throws: 6, drag: .74, set: [[-15, -6], [-5, -11], [5, -11], [15, -6], [-9, 4], [9, 4], [0, -1]],
      pools: [[0, 48, 11], [-17, 24, 7]], tip: "Лужа тормозит бросок. Сдвиньтесь или бейте сильнее" },
    { name: "Созвездие", place: "night", goal: "order", R: 36, line: 82, need: 5, throws: 14, slope: 14, drag: .5, set: [[-18, 5, 0, 1], [18, 5, 0, 2], [0, 12, 0, 3], [-10, -12, 0, 4], [10, -12, 0, 5]], rocks: [[0, 32, 4.2]], movers: [{ y: 50, r: 4.6, amp: 27, w: 1.2 }],
      tip: "Пять звёзд по номерам, а на пути склон, камень и перекати-поле" },
    { name: "Батыр", place: "night", R: 41, line: 87, duel: 8, sd: 3.4, tries: 3, m: 1.5, drag: 1.15, small: .68, set: row(15, 5.25),
      tip: "Главная партия: 15 асыков, до 8. Батыр сильнее всех" },

    { name: "Скала", place: "charyn", R: 32, line: 78, need: 3, throws: 6, drag: 1.17, set: [[-15, -3], [-7, 4], [0, -7], [7, 4], [15, -3]], rocks: [[0, 46, 9]], walls: [[-34, 62, -34, 18], [34, 62, 34, 18]],
      tip: "Прямой путь закрыт. Сақа отскакивает от скал, бейте в стену" },
    { name: "Эхо", place: "charyn", goal: "one", R: 32, line: 80, need: 3, throws: 1, drag: .75, set: [[-18, -7.5], [-12, -13], [18, -7.5], [12, -13], [0, -18.5]], rocks: [[-6.5, 41, 5.4], [6.5, 41, 5.4]], walls: [[-36, 66, -30, 20], [36, 66, 30, 20]], sol: [24, -.024, 1],
      tip: "Один бросок между скалами, и трое за кругом" },
    { name: "Долина замков", place: "charyn", R: 32, line: 80, need: 4, khan: true, throws: 7, drag: 1.01, set: [[0, -12, 1], [-10, 4], [10, 4], [-16, -6], [16, -6], [0, 3]], rocks: [[-14, 24, 2.6], [14, 24, 2.6]], walls: [[-37, 60, -37, 16], [37, 60, 37, 16], [-14, 56, -14, 49], [14, 56, 14, 49]],
      tip: "Три прохода между скалами. Нужны хан и ещё трое" },
    { name: "Сұңқар", place: "charyn", R: 36, line: 80, duel: 6, sd: 1.5, tries: 12, drag: 1.5, set: row(11, 6.3), small: .84, walls: [[-39, 62, -39, 16], [39, 62, 39, 16]], rocks: [[0, 47, 5]],
      tip: "Чемпион Чарына. Дуэль до 6 асыков между скал" },

    { name: "Прибой", place: "caspi", R: 34, line: 76, need: 4, throws: 7, drag: .63, set: [[-10, -6], [0, -6], [10, -6], [-5, 4], [5, 4], [0, 14]], wave: [[0, 0], [9, 0], [0, 0], [-9, 0]],
      tip: "После каждого броска волна сдвигает асыки вбок" },
    { name: "Прилив", place: "caspi", goal: "order", R: 34, line: 78, need: 5, throws: 9, drag: .81, set: [[-12, 8, 0, 1], [12, 8, 0, 2], [0, -2, 0, 3], [-14, -10, 0, 4], [14, -10, 0, 5]], wave: [[0, 0], [7, 0], [0, 3], [-7, 0]],
      tip: "Волна сдвигает асыки, а номера идут по порядку: от 1 до 5" },
    { name: "Лебедь", place: "caspi", goal: "white", R: 34, line: 78, need: 4, throws: 8, drag: 1.05, set: [[15, -15, 2], [-18, -12], [-18, 1], [-9, 11], [3, 12]], wave: [[0, 0], [-7, -3], [0, 0], [7, -3]],
      tip: "Белый качается на волнах вместе со всеми. Он должен остаться в круге" },
    { name: "Маржан", place: "caspi", R: 38, line: 82, duel: 6, sd: 5, tries: 7, drag: 1.3, set: row(11, 5.8), small: .76, wave: [[0, 0], [5, 7], [0, 0], [-5, -7]],
      tip: "Чемпионка Каспия. Дуэль до 6 асыков на волнах" },

    { name: "Старт", place: "baikonur", R: 32, line: 80, need: 5, throws: 3, drag: 1.39, set: [[-12, -3], [0, 5], [12, -3], [-6, -12], [6, -12]], rocks: [[-12, 34, 5], [-4, 36, 5], [4, 36, 5], [12, 34, 5]], hop: 58,
      tip: "Здесь сақа летит по воздуху. Чем сильнее бросок, тем дальше он сядет" },
    { name: "Спутник", place: "baikonur", goal: "white", R: 34, line: 82, need: 5, throws: 7, drag: 1.2, set: [[0, -2, 2], [-20, -6], [-15, 11], [15, 11], [20, -6], [0, -21]], rocks: [[-20, 34, 4.6], [0, 36, 4.6], [20, 34, 4.6]], hop: 62,
      tip: "Сақа летит по воздуху. Садитесь по краям, белый спутник остаётся в центре" },
    { name: "Стыковка", place: "baikonur", R: 34, line: 84, need: 5, khan: true, throws: 7, drag: 1.06, set: [[0, -12, 1], [-10, -10], [10, -10], [-14, 1], [14, 1], [0, 4]], rocks: [[-12.5, 20, 3.8], [12.5, 20, 3.8]], movers: [{ y: 52, r: 5, amp: 27, w: 1.3 }], hop: 66,
      tip: "Перелетайте преграды и выбейте хана и ещё четырёх" },
    { name: "Жұлдыз", place: "baikonur", R: 41, line: 88, duel: 8, sd: 3.5, tries: 6, m: 1.4, drag: 1.7, small: .68, set: row(15, 5.25), rocks: [[-13, 48, 4.6], [13, 48, 4.6]], hop: 46,
      tip: "Чемпионка Байконура. Большая партия: 15 асыков, до 8" },

    { name: "Дуга", place: "altai", curl: true, R: 28, line: 82, need: 3, throws: 7, drag: 1.2, set: [[-10, -4], [0, -10], [10, -4], [-5, 6], [5, 6]], rocks: [[-5.5, 53, 4.4], [0, 54, 4.4], [5.5, 53, 4.4]],
      tip: "Камни посередине. Отойдите вбок стрелками, закрутите сақа или бросьте навесом" },
    { name: "Туман", place: "altai", curl: true, fog: true, R: 34, line: 78, need: 5, throws: 6, drag: 1.16, set: [[-14, -3], [-5, -9], [5, -9], [14, -3], [-6, 6], [6, 6]], wave: [[0, 0], [9, 3], [-8, -3], [0, -8], [-10, 4], [8, -5]],
      tip: "Асыки видно три секунды, потом их закроет туман. Запомните, где они стоят" },
    { name: "Тропа архара", place: "altai", goal: "one", curl: true, R: 34, line: 80, need: 3, throws: 1, drag: .55, set: [[-5, -11], [4, -6.5], [13, -2.5]], rocks: [[-5.5, 50, 4.4], [0, 51, 4.4], [5.5, 50, 4.4]], sol: [24, -.186, 1],
      tip: "Обойдите камни и одним броском выбейте всех троих. Можно прямо, можно закруткой" },
    { name: "Алтынай", place: "altai", curl: true, fog: true, R: 37, line: 82, duel: 6, sd: 2.45, tries: 8, drag: 1.3, set: row(11, 6), small: .78, rocks: [[0, 63, 4.6]],
      tip: "Чемпионка Алтая. Дуэль до 6 асыков в тумане" },

    { name: "Беркут", place: "burkit", curl: true, eagle: true, R: 34, line: 78, need: 6, throws: 5, drag: 1.11, set: [[-21, 0], [-14, -9], [-7, 0], [0, -11], [7, 0], [14, -9], [21, 0]],
      tip: "Беркут унесёт асык, над которым кружит. Выбейте его раньше, и получите ещё бросок" },
    { name: "Сила алшы", place: "burkit", curl: true, side: true, R: 34, line: 78, need: 5, throws: 5, drag: .81, set: [[-12, 4], [0, 8], [12, 4], [-14, -8], [0, -6], [14, -8], [0, -17]],
      tip: "Как лёг сақа, таков следующий бросок: алшы бьёт сильнее, бүк точнее" },
    { name: "Добыча", place: "burkit", goal: "order", curl: true, eagle: true, R: 34, line: 80, need: 5, throws: 6, drag: 1.27, set: [[0, 10, 0, 1], [-17, 2, 0, 2], [17, 2, 0, 3], [-9, -13, 0, 4], [9, -13, 0, 5]],
      tip: "По номерам от 1 до 5. Беркут переносит асык, над которым кружит" },
    { name: "Бүркітші", place: "burkit", curl: true, eagle: true, R: 38, line: 82, duel: 6, sd: 5, tries: 9, drag: 1.1, set: row(11, 6), small: .78,
      tip: "Охотник с беркутом. За асык, который отметил беркут, даётся лишнее очко" },

    { name: "Тесный круг", place: "nauryz", curl: true, shrink: 4, R: 40, line: 84, need: 5, throws: 8, drag: 1.38, set: [[0, 3], [-10, -3], [10, -3], [-6, 13], [6, 13], [0, -12]],
      tip: "После каждого промаха круг сужается: выбить легче, но бросков меньше" },
    { name: "Белая юрта", place: "nauryz", goal: "white", curl: true, shrink: 3, R: 36, line: 84, need: 6, throws: 6, drag: .7, set: [[0, -20, 2], [-19, -6], [-16, 6], [-6, 13], [6, 13], [16, 6], [19, -6]],
      tip: "После промаха круг сужается, и белому всё ближе до края. Берегите его" },
    { name: "Наурыз-көже", place: "nauryz", curl: true, fog: true, eagle: true, side: true, shrink: 3, R: 37, line: 82, need: 7, khan: true, throws: 7, drag: 1.12, set: [[0, -11, 1], [-24, -2], [-16, -10], [-8, -1], [8, -1], [16, -10], [24, -2]], rocks: [[-15, 28, 4.2], [15, 28, 4.2]],
      tip: "Семь асыков, как семь частей наурыз-көже, и нужны все. Здесь туман, беркут, круг и сила стороны" },
    { name: "Наурызбек", place: "nauryz", curl: true, mix: true, R: 41, line: 88, duel: 8, sd: 4.23, tries: 10, m: 1.2, drag: 1.35, small: .68, set: row(15, 5.25),
      tip: "Последняя партия: 15 асыков, до 8. Каждый круг что-то случается, но одинаково для обоих" },
  ];

  /* Four сақа to choose from before a level or a duel. m: weight, v: how fast it flies, s: how far a throw may go astray, e and r: how much it bounces off asyks and off stones.
     Nobody wins more with one of them in the long run (tools/kinds.js), each is only better at something */
  const KINDS = { usual: { m: 1, v: 1, s: 1, e: 1, r: 1 }, heavy: { m: 1.22, v: .95, s: 2.2, e: 1, r: 1 }, light: { m: .92, v: 1.02, s: .35, e: 1, r: 1 }, lead: { m: 1.45, v: .95, s: 1.1, e: .62, r: .1 } };
  const kindOf = k => Object.prototype.hasOwnProperty.call(KINDS, k) ? KINDS[k] : KINDS.usual;

  function bone(x, y, a, o) { return Object.assign({ x, y, a, vx: 0, vy: 0, w: 0, m: 1, k: 1, out: false }, o); }

  /* One table: the standing asyks, the rocks and the сақа. */
  class Table {
    constructor(L) {
      this.L = L; this.S = SURF[L.place]; this.R = L.R;
      this.rocks = (L.rocks || []).map(r => ({ x: r[0], y: r[1], r: r[2] }));
      this.walls = (L.walls || []).map(w => ({ x: w[0], y: w[1], dx: w[2] - w[0], dy: w[3] - w[1], n: (w[2] - w[0]) * (w[2] - w[0]) + (w[3] - w[1]) * (w[3] - w[1]) }));
      this.pools = L.pools || []; this.clk = 0; this.gx = L.slope || 0; this.wind = 0;
      this.movers = (L.movers || []).map(m => Object.assign({ x: 0, ph: 0 }, m)); this.drift(0);
      this.bones = L.set.map((p, i) => bone(p[0], p[1], L.duel || L.flat ? PI / 2 : (i * 2.4) % 3.1, p[2] === 1 ? { khan: true, m: L.kingM || 1.6, k: L.kingK || 1.15 } : { k: L.small || 1, m: p[2] === 2 ? L.whiteM || 1.4 : L.m || 1, white: p[2] === 2, num: p[3] || 0 }));
      this.saka = null; this.events = []; this.t = 0; this.n = 0; this.boost = 1; this.kind = KINDS.usual; this.mark = -1; this.bones.forEach((b, i) => { b.id = i; });
      for (let i = 0; i < 90; i++) this.step(1 / 240);          // let bones that touch move apart, then remember the places
      this.events.length = 0;
      for (const b of this.bones) { b.vx = b.vy = b.w = 0; b.touched = false; b.hx = b.x; b.hy = b.y; b.ha = b.a; }
    }
    copy() {
      const t = Object.create(Table.prototype);
      t.L = this.L; t.S = this.S; t.R = this.R; t.rocks = this.rocks; t.events = [];
      t.walls = this.walls; t.pools = this.pools; t.clk = this.clk; t.gx = this.gx; t.wind = this.wind; t.boost = this.boost; t.kind = this.kind; t.mark = this.mark; t.movers = this.movers.map(m => Object.assign({}, m));
      t.bones = this.bones.map(b => Object.assign({}, b)); t.saka = null; return t;
    }
    drift(dt) { this.clk += dt; for (const m of this.movers) m.x = sin(this.clk * m.w + m.ph) * m.amp; }
    wet(b) { for (const p of this.pools) { const dx = b.x - p[0], dy = b.y - p[1]; if (dx * dx + dy * dy < p[2] * p[2]) return p[3] === 1 ? .3 : p[3] === 2 ? 2.2 : 2.6; } return 1; }      // the fourth number: 1 ice, 2 sand, nothing for a puddle
    lineY(near) { return near ? this.R + 9 : this.L.line; }
    launch(x, near, ang, pow, cur, lob) {            // ang 0 = straight up the field; cur -1..1 = the twist, to the left or to the right
      ang = fix(ang, 1e4); pow = fix(pow, 1e3); this.clk = fix(this.clk, 1e3); this.drift(0); lob = lob && this.high ? 1 : 0; cur = this.L.hop || lob ? 0 : fix(cur || 0, 100); this.last = { x, ang, pow, clk: this.clk, cur, lob }; this.n = 0; this.close = near;
      const v = this.speed(pow);
      this.saka = bone(x, this.lineY(near), ang * .6 + .5, { m: 2.3 * this.kind.m, k: 1.22, e: this.kind.e, r: this.kind.r, saka: true });
      this.saka.vx = sin(ang) * v; this.saka.vy = -cos(ang) * v; this.saka.w = cur ? 26 * cur : 9 * (x >= 0 ? 1 : -1); this.saka.curl = cur; this.saka.rol = this.lie || 0; this.saka.c = cos(this.saka.a) * ARM * 1.22; this.saka.s = sin(this.saka.a) * ARM * 1.22;
      if (this.L.hop) this.saka.fly = this.hop(near, pow);          // it lands only after this much way
      if (lob) { this.saka.fly = this.reach(near, pow); this.saka.lob = 1; }
      this.events.length = 0; this.t = 0;
    }
    speed(pow) { return VMAX * (.22 + .78 * pow) * this.boost * this.kind.v; }
    /* how far to the side a twisted throw has gone after d of its way; the aim on the screen and the opponent use it */
    bend(d, pow, cur) { const v = this.speed(pow), q = v * v - 2 * this.S.sakaMu * d, t = (v - Math.sqrt(q > 0 ? q : 0)) / this.S.sakaMu; return .5 * CURL * cur * t * t; }
    /* навес: over the stones by air. It comes down in front of the asyks at the farthest, hits softer and is less exact.
       Not between the cliffs of Charyn, where the way leads by way of the walls, and not on Baikonur, where everything flies anyway */
    get high() { return !this.L.hop && !this.L.walls; }
    reach(near, pow) { return near ? 12 + 22 * pow : 24 + 38 * pow; }
    hop(near, pow) { return this.L.hop ? (near ? .5 : 1) * this.L.hop * (.35 + .65 * pow) : 0; }
    all() { return this.saka ? this.bones.concat(this.saka) : this.bones; }
    step(dt) {
      const A = this.all(), S = this.S; this.t += dt; this.drift(dt);
      for (const b of A) {
        const v = len(b.vx, b.vy); if (b.fly > 0) { b.fly -= v * dt; if (b.fly <= 0) { b.fly = 0; if (b.lob) { b.vx *= SOFT; b.vy *= SOFT; } this.events.push({ t: "land", x: b.x, y: b.y }); } }
        if (v || b.w) {
          const push = b.saka ? this.gx + this.wind : this.gx;      // the wind carries only the сақа, asyks lie low
          if (push && v > 14) b.vx += push * dt;
          if (b.curl && v > 14 && !(b.fly > 0)) { const c = b.curl * CURL * dt / v, ox = b.vx; b.vx -= b.vy * c; b.vy += ox * c; }      // always across its own way
          if (b.saka) { if (b.fly > 0) b.rol -= v * dt * .5; else if (v > 26) b.rol -= (b.vy * b.c - b.vx * b.s) / (ARM * b.k) * dt / (4.4 * b.k) / .5236; }      // how it turns over: decides the side it comes to rest on
          const d = (b.fly > 0 ? 12 : (b.saka ? S.sakaMu : S.mu * (this.L.drag || 1)) * this.wet(b)) * dt, f = v > d ? 1 - d / v : 0;
          b.vx *= f; b.vy *= f; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt;
          const wd = (6 + Math.abs(b.w) * 1.2) * dt; b.w = Math.abs(b.w) > wd ? b.w - Math.sign(b.w) * wd : 0;
          if (!f) b.w *= .9;
        }
        b.c = cos(b.a) * ARM * b.k; b.s = sin(b.a) * ARM * b.k;
      }
      for (let i = 0; i < A.length; i++) {
        const p = A[i]; if (p.fly > 0) continue;
        for (const w of this.walls) for (let k = -1; k < 2; k += 2) {      // a rock face: the nearest point of it stands for a small round stone
          const x = p.x + p.c * k - w.x, y = p.y + p.s * k - w.y, q = Math.max(0, Math.min(1, (x * w.dx + y * w.dy) / w.n)); this.hit(p, null, { x: w.x + q * w.dx, y: w.y + q * w.dy, r: 2.2, e: .9 });
        }
        for (const r of this.rocks) this.hit(p, null, r);
        for (const r of this.movers) if (!this.close || r.y < this.R) this.hit(p, null, r);      // the bonus throw starts from the circle, whatever rolls outside it is behind
        for (let j = i + 1; j < A.length; j++) {
          const q = A[j]; if (q.fly > 0) continue; const dx = p.x - q.x, dy = p.y - q.y;
          if (dx * dx + dy * dy < 320) this.hit(p, q, null);
        }
      }
      for (const b of this.bones) if (!b.out && len(b.x, b.y) > this.R + 2.5) { b.out = true; this.events.push({ t: "out", b }); }
    }
    hit(p, q, rock) {
      let best = 0, bx = 0, by = 0, nx = 0, ny = 0;
      for (let i = -1; i < 2; i += 2) {
        const ax = p.x + p.c * i, ay = p.y + p.s * i, ar = LOBE * p.k;
        for (let j = rock ? 1 : -1; j < 2; j += 2) {
          const cx = rock ? rock.x : q.x + q.c * j, cy = rock ? rock.y : q.y + q.s * j, cr = rock ? rock.r : LOBE * q.k;
          const dx = ax - cx, dy = ay - cy, d = len(dx, dy), pen = ar + cr - d;
          if (pen > best && d > 1e-6) { best = pen; nx = dx / d; ny = dy / d; bx = cx + nx * cr; by = cy + ny * cr; }
        }
      }
      if (!best) return;
      const im = 1 / p.m, jm = q ? 1 / q.m : 0, I = b => 1 / (b.m * 19 * b.k * b.k);
      const push = Math.max(0, best - .02) * .7 / (im + jm);
      p.x += nx * push * im; p.y += ny * push * im; if (q) { q.x -= nx * push * jm; q.y -= ny * push * jm; }
      const rx = bx - p.x, ry = by - p.y, sx = q ? bx - q.x : 0, sy = q ? by - q.y : 0;
      const ii = I(p), jj = q ? I(q) : 0;
      let ux = p.vx - p.w * ry, uy = p.vy + p.w * rx; if (q) { ux -= q.vx - q.w * sy; uy -= q.vy + q.w * sx; }
      const vn = ux * nx + uy * ny; if (vn >= 0) return;
      const rn = rx * ny - ry * nx, sn = sx * ny - sy * nx;
      const e = -vn > 8 ? (rock && rock.e || this.S.e) * (rock ? p.saka ? p.r : 1 : p.saka ? p.e : q.saka ? q.e : 1) : 0, J = -(1 + e) * vn / (im + jm + rn * rn * ii + sn * sn * jj);
      const tx = -ny, ty = nx, vt = ux * tx + uy * ty, rt = rx * ty - ry * tx, st = sx * ty - sy * tx;
      const F = Math.max(-J * .22, Math.min(J * .22, -vt / (im + jm + rt * rt * ii + st * st * jj)));
      const px = nx * J + tx * F, py = ny * J + ty * F;
      p.vx += px * im; p.vy += py * im; p.w += (rx * py - ry * px) * ii;
      if (q) { q.vx -= px * jm; q.vy -= py * jm; q.w -= (sx * py - sy * px) * jj; q.touched = true; }
      p.touched = true; if (p.curl) p.curl *= .55; if (q && q.curl) q.curl *= .55;      // every knock takes some of the twist
      if (-vn > 6) this.events.push({ t: rock ? "rock" : "clack", v: -vn, x: bx, y: by });
    }
    /* one step of a throw; false when everything has stopped */
    tick() { if (this.n >= LIMIT || !this.moving()) return false; this.n++; this.step(1 / 240); return true; }
    moving() { return this.all().some(b => b.vx || b.vy || Math.abs(b.w) > .5); }
    /* After a throw: knocked-out bones are taken away, the rest go back to their places (federation rule). */
    settle() {
      const got = this.bones.filter(b => b.out);
      this.bones = this.bones.filter(b => !b.out); this.saka = null;
      for (const b of this.bones) { b.x = b.hx; b.y = b.hy; b.a = b.ha; b.vx = b.vy = b.w = 0; b.touched = false; }
      return got;
    }
    /* the side the сақа lies on: 9 алшы, 0 бүк, 3 and 6 the other two */
    pose() { return ((Math.round(this.saka.rol / 3) * 3) % 12 + 12) % 12; }
    simulate(x, near, ang, pow, cur, lob) {
      const t = this.copy(); t.launch(x, near, ang, pow, cur, lob);
      for (let i = 0; i < 900 && t.moving(); i++) t.step(1 / 150);
      return t.bones.filter(b => b.out);
    }
  }

  const gauss = rnd => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.28318 * rnd());
  /* A hard throw is less exact. The same number draws the cone on screen. */
  const spread = pow => (.25 + 1.15 * pow * pow) * PI / 180;

  /* Opponent: tries aims at the standing asyks, keeps the best, then its hand shakes by sd degrees. */
  function tryAim(T, near, rnd) {
    const b = T.bones[Math.floor(rnd() * T.bones.length)], x = (Math.floor(rnd() * 7) - 3) * 8;
    let to = b.x; if (T.walls.length && rnd() < .4) { const w = T.walls[Math.floor(rnd() * T.walls.length)]; to = 2 * (w.x + w.dx / 2) - to; }      // by way of a rock face
    const wide = (rnd() - .5) * 8, pow = .45 + rnd() * .5, lob = T.L.curl && T.high && rnd() < .2 ? 1 : 0, cur = !lob && T.L.curl && rnd() < .45 ? fix((rnd() < .5 ? -1 : 1) * (.35 + rnd() * .65), 100) : 0, far = T.lineY(near) - b.y;
    const ang = Math.atan2(to + wide - x - (cur ? T.bend(far, pow, cur) : 0), far), got = T.simulate(x, near, ang, pow, cur, lob);
    return { x, ang, pow, cur, lob, v: got.length + got.filter(g => g.khan).length * (T.L.worth ? T.L.worth - 1 : 3) + (got.some(g => g.id === T.mark) ? .8 : 0) + rnd() * .3 };
  }
  function shake(a, near, sd, rnd) {
    return { x: a.x, cur: a.cur, lob: a.lob, ang: a.ang + gauss(rnd) * sd * (near ? .6 : 1) * (a.lob ? 1.4 : 1) * Math.PI / 180, pow: Math.min(1, Math.max(.2, a.pow + gauss(rnd) * .05)) };
  }
  function think(T, near, sd, rnd, tries = 26) {
    let best = null;
    for (let i = 0; i < tries; i++) { const a = tryAim(T, near, rnd); if (!best || a.v > best.v) best = a; }
    return shake(best, near, sd, rnd);
  }

  /* The match around the table: whose turn, how many throws are left, who won. */
  class Match {
    constructor(i) {
      this.i = i; this.L = typeof i === "object" ? i : LEVELS[i]; this.T = new Table(this.L);
      this.throws = this.L.throws || 0; this.score = [0, 0]; this.turn = this.L.first || 0; this.near = false; this.khans = 0; this.points = 0; this.best = 0; this.over = null;
      this.seed = this.L.seed || 0; this.count = 0; this.miss = [0, 0]; this.leg = 0; this.ev = ""; this.side = [-1, -1]; this.rim = this.L.R; this.moved = {}; this.fair = false; this.last = 0; this.kinds = ["usual", "usual"]; if (this.L.wave) for (const q of this.T.bones) { q.x = q.hx += this.L.wave[0][0]; q.y = q.hy += this.L.wave[0][1]; }
      this.air();
    }
    lot(k) { let h = (this.seed % 2147483646 + 1 + k * 7919) % 2147483646 + 1; const rnd = () => (h = (h * 16807) % 2147483647) / 2147483647; rnd(); rnd(); rnd(); return rnd; }
    /* What is special about this throw. A level names it itself; in a duel with events (mix) one event is drawn for a pair of turns,
       so both players throw under the same one. The very first turn is calm, and the pair starts with the other player: who throws first has the better odds anyway. The answering turn is calm */
    mood() {
      const L = this.L, T = this.T; let far = 0; for (const b of T.bones) far = Math.max(far, len(b.hx, b.hy)); far += 4.5;
      if (this.last) this.ev = ""; else if (L.mix && (this.leg & 1 || !this.leg) && this.leg !== this.drawn) {
        const rnd = this.lot(this.leg), all = EVENTS.filter(e => e !== this.ev && (e !== "ring" || far < L.R - 3)); this.drawn = this.leg; this.ev = this.leg && rnd() < .8 ? all[Math.floor(rnd() * all.length)] : "";
      }
      const e = this.ev, p = L.side ? this.side[this.turn] : -1; this.fog = !!L.fog || e === "fog"; this.grip = p === 9 || e === "alshy" ? "alshy" : p === 0 ? "buk" : "";
      T.boost = this.grip === "alshy" ? 1.2 : 1; T.kind = kindOf(this.kinds[this.turn]); this.sharp = L.goal === "one" ? 0 : (this.grip === "buk" ? .3 : 1) * T.kind.s; T.lie = p > 0 ? p : 0; T.R = L.shrink ? this.rim : e === "ring" ? Math.max(far, L.R * .62) : L.R; T.mark = -1;
      if (L.eagle || e === "eagle") { const l = T.bones.filter(b => L.eagle === "khan" ? b.khan : !b.khan && !b.white); if (l.length) T.mark = l[Math.floor(this.lot(this.count * 2 + 1)() * l.length)].id; }
    }
    /* беркут: whatever it had marked and nobody knocked out is carried to a free place in the circle */
    carry() {
      const T = this.T, b = T.bones.find(q => q.id === T.mark); if (!b) return null; const rnd = this.lot(this.count * 2), k = b.k * (LOBE + ARM), from = [b.hx, b.hy];
      for (let i = 0; i < 60; i++) {
        const a = rnd() * PI2, q = Math.sqrt(rnd()) * (T.R - 8), x = fix(cos(a) * q, 100), y = fix(sin(a) * q, 100);
        if (len(x - b.hx, y - b.hy) < 12 || T.bones.some(o => o !== b && len(o.hx - x, o.hy - y) < k + o.k * (LOBE + ARM) + .6) || T.rocks.some(r => len(r.x - x, r.y - y) < r.r + k + 1) || T.movers.some(m => m.y < T.L.R && Math.abs(m.y - y) < m.r + k + 1)) continue;
        b.x = b.hx = x; b.y = b.hy = y; this.moved[b.id] = [x, y]; return { b, from };
      }
      return null;
    }
    /* a hard duel: the wind changes with every throw and grows from the seed, so both phones and the server feel the same one.
       -3..3, never twice in a row the same */
    air() {
      this.mood(); if (!this.L.wind) return; let h = this.seed % 2147483646 + 1, w = 3; const rnd = () => (h = (h * 16807) % 2147483647); rnd(); rnd();
      for (let i = 0; i <= this.count; i++) w = (w + 1 + Math.floor(rnd() / 64) % 6) % 7;
      this.breeze = w - 3; this.T.wind = this.breeze * WIND;
    }
    /* Caspian: after a throw the wave carries every standing asyk to its next place. The places come round again, so nothing gets lost */
    surge() { const W = this.L.wave; if (!W) return; const a = W[(this.count - 1) % W.length], b = W[this.count % W.length]; for (const q of this.T.bones) { q.x = q.hx += b[0] - a[0]; q.y = q.hy += b[1] - a[1]; } }
    get worth() { return this.L.worth || 1; }
    value(got) { return got.length + got.filter(b => b.khan).length * (this.worth - 1); }
    get khan() { return this.khans >= this.kings; }
    get kings() { return this.L.set.filter(p => p[2] === 1).length; }
    /* which of the knocked-out asyks count: with numbers only the next ones in turn, the white one never */
    count1(got) { if (this.L.goal !== "order") return got.filter(b => !b.white); let n = this.score[0]; return got.slice().sort((a, b) => a.num - b.num).filter(b => b.num === n + 1 && ++n); }
    /* how good a throw is, for hints, tests and the levels' yardstick */
    judge(got) { const n = this.count1(got).length, L = this.L; return got.some(b => b.white) ? -4 : L.goal === "one" ? (n >= L.need ? 9 : n / L.need) : n + (L.khan && !this.khan && got.some(b => b.khan) ? 1.5 : 0) + (got.some(b => b.id === this.T.mark) ? .4 : 0); }
    get need() { return this.L.duel || (this.L.attack ? this.L.set.length : this.L.need); }
    /* A duel between two people (fair). Whoever throws first and reaches the goal has to wait: eleven asyks are set up again and the other one answers
       with a last turn, bonus throw included. More points than the first one has win, a tie is not enough. leg is even while the one who began is throwing.
       Eleven and not fifteen, because on a full row the one who answers would win too often (tools/fair-sim.js) */
    after(w, n, near) {
      const answer = this.leg & 1, more = n && !near, lead = this.score[w] - this.score[1 - w]; this.near = false; let end = null;
      if (this.last ? lead > 0 : answer && this.score[w] >= this.need) end = w; else if (more && (this.last || this.score[w] < this.need)) this.near = true; else if (this.last) end = 1 - w;
      if (end !== null) { this.over = end ? "lose" : "win"; return false; } if (this.near) return false;
      this.turn = 1 - w; this.leg++; if (this.score[w] < this.need) return false;
      this.last = 1; const all = new Table(this.L).bones, cut = (all.length - 11) / 2; this.T.bones = all.filter((_, i) => i >= cut && i < all.length - cut); this.moved = {}; return true;
    }
    /* call when everything has stopped; returns what happened */
    finish() {
      if (this.T.saka) this.side[this.turn] = this.T.pose();
      let lost = false, wrong = 0; if (this.L.goal) { const out = this.T.bones.filter(b => b.out), good = this.count1(out); lost = out.some(b => b.white); for (const b of out) if (!b.white && !good.includes(b)) { b.out = false; wrong++; } }
      const got = this.T.settle(), n = got.length, wasNear = this.near, w = this.turn, prey = got.some(b => b.id === this.T.mark);
      this.score[w] += this.value(got) + (prey && this.L.duel ? 1 : 0); if (prey && !this.L.duel && !this.L.attack) { this.throws++; if (!w) this.points += 100; } this.khans += got.filter(b => b.khan).length;
      if (w === 0) { this.points += n * 100 + (n > 1 ? (n - 1) * 100 : 0) + (this.L.attack ? got.filter(b => b.khan).length * 100 : 0); this.best = Math.max(this.best, n); }
      if (!wasNear && !this.L.duel) this.throws--;
      const done = this.score[w] >= this.need && (this.L.attack || !this.L.khan || this.khan);
      let set = false;
      if (this.fair) set = this.after(w, n, wasNear);
      else if (done) this.over = w === 0 ? "win" : "lose";
      else if (this.L.duel) {
        if (n && !wasNear) this.near = true; else { this.near = false; this.turn = 1 - w; this.leg++; }
        if (!this.T.bones.length) this.over = this.score[0] > this.score[1] ? "win" : "lose";
      } else {
        this.near = !!n && !wasNear && this.L.goal !== "one";
        const left = this.T.bones.filter(b => !b.white).length, short = this.need - this.score[0] > left;
        if (short && !this.L.attack || (!this.near && this.throws <= 0)) this.over = "lose";
      }
      if (lost) { this.over = "lose"; this.near = false; this.fault = "white"; }
      if (this.over === "win" && !this.L.duel) this.points += this.throws * 150;
      const taken = this.over || set ? null : this.carry(); this.count++; this.miss[w] = 0; this.surge();
      if (this.L.shrink && !n) { let far = 0; for (const b of this.T.bones) far = Math.max(far, len(b.hx, b.hy)); this.rim = Math.min(this.rim, Math.max(far + 4.5, this.rim - this.L.shrink)); }
      this.air(); return { n, got, who: w, bonus: this.near && !this.over, prey, taken, set, wrong };
    }
    /* the time for a throw ran out: the turn goes over, the third time in a row the match is lost */
    pass() { const w = this.turn; if (this.fair) this.after(w, 0, true); else { this.near = false; this.turn = 1 - w; this.leg++; } this.count++; if (++this.miss[w] >= 3) this.over = w === 0 ? "lose" : "win"; this.air(); }
    /* the whole match in a few numbers, for the server and for coming back after a reload */
    dump() { return Object.assign(this.fair ? { fair: 1, last: this.last } : {}, this.kinds.some(k => k !== "usual") ? { kinds: this.kinds.slice() } : {}, this.L.shrink ? { rim: this.rim } : {}, this.L.side ? { side: this.side.slice() } : {}, { alive: this.T.bones.map(b => b.id), score: this.score.slice(), turn: this.turn, near: this.near, khans: this.khans, throws: this.throws, points: this.points, best: this.best, over: this.over, seed: this.seed, count: this.count, miss: this.miss.slice(), leg: this.leg, ev: this.ev, drawn: this.drawn, moved: Object.assign({}, this.moved) }); }
    load(d) { this.T.bones = this.T.bones.filter(b => d.alive.includes(b.id)); this.score = d.score.slice(); for (const k of ["turn", "near", "khans", "throws", "points", "best", "over"]) this[k] = d[k]; this.seed = d.seed || 0; this.count = d.count || 0; this.miss = (d.miss || [0, 0]).slice(); this.leg = d.leg || 0; this.fair = !!d.fair; this.last = d.last || 0; this.kinds = (d.kinds || ["usual", "usual"]).slice(); if (d.rim) this.rim = d.rim; if (d.side) this.side = d.side.slice(); this.ev = d.ev || ""; this.drawn = d.drawn; this.moved = Object.assign({}, d.moved); if (this.L.wave) { const n = this.count; for (this.count = 1; this.count <= n; this.count++) this.surge(); this.count = n; } for (const b of this.T.bones) { const p = this.moved[b.id]; if (p) { b.x = b.hx = p[0]; b.y = b.hy = p[1]; } } this.air(); return this; }
    /* plays one throw to the end at once: the server's way */
    play(s) { this.T.clk = s.clk; this.T.launch(s.x, this.near, s.ang, s.pow, s.cur, s.lob); while (this.T.tick()); return this.finish(); }
    stars() {
      if (this.over !== "win") return 0;
      if (this.L.duel) { const d = this.score[0] - this.score[1]; return d >= Math.ceil(this.need * .6) ? 3 : d >= 2 ? 2 : 1; }
      if (this.L.goal === "one") return this.tries > 8 ? 1 : this.tries > 3 ? 2 : 3;
      return this.throws >= 2 ? 3 : this.throws >= 1 ? 2 : 1;
    }
  }

  /* ---------- playing with friends ---------- */
  const full = o => Object.assign({ R: 41, line: 87, duel: 8, drag: 1.4, small: .68, set: row(15, 5.25) }, o);
  const ARENAS = {
    felt:   full({ name: "Войлок", place: "felt", tip: "Ровный войлок. Игра до 8 асыков" }),
    ice:    full({ name: "Лёд", place: "ice", drag: 2.5, tip: "Лёд: всё скользит дальше. Игра до 8 асыков" }),
    jailau: full({ name: "Склон", place: "jailau", drag: 1.3, slope: 24, tip: "Склон уводит бросок вправо. Игра до 8 асыков" }),
    sand:   full({ name: "Пески", place: "sand", drag: 1, movers: [{ y: 68, r: 5.2, amp: 30, w: 1.25 }], tip: "Дождитесь, пока перекати-поле откатится. Игра до 8 асыков" }),
    night:  full({ name: "Ночь", place: "night", pools: [[0, 64, 10], [-21, 26, 7.5], [21, 26, 7.5]], tip: "Лужи тормозят бросок. Игра до 8 асыков" }),
    live:   full({ name: "Живое поле", place: "burkit", wind: true, pools: [[-17, 61, 10.5, 1], [17, 61, 10.5, 2], [15, -17, 8, 1], [-15, -17, 8, 2]], movers: [{ y: 21, r: 5, amp: 62, w: .62, ram: 1 }], tip: "Лёд ускоряет, песок тормозит, ветер сносит, а через круг бегает баран. Игра до 8 асыков" }),
  };
  /* The hard duel: the same arenas with wind, 15 seconds for a throw and a heavy khan worth 3 in the middle of the row */
  const LINE = [...Array.from({ length: 7 }, (_, i) => [-37.5 + i * 5.25, 0]), [0, 0, 1], ...Array.from({ length: 7 }, (_, i) => [6 + i * 5.25, 0])];
  const hard = k => HARD[k] || (HARD[k] = Object.assign({}, ARENAS[k], { hard: true, wind: true, worth: 3, kingM: 1.8, kingK: .84, set: LINE, tip: "Хан в середине стоит 3 очка. Следите за ветром" })), HARD = {};
  /* a duel with events: the same arena, but from the second round on something happens every now and then. A twist is allowed everywhere */
  const mixed = (k, h) => MIXED[h ? "h" + k : k] || (MIXED[h ? "h" + k : k] = Object.assign({}, h ? hard(k) : ARENAS[k], { mix: true, curl: true })), MIXED = {};
  /* The level of the day grows from the date, so everybody gets the same one. day = "2026-12-23" */
  function daily(day) {
    let h = 7; for (const c of day) h = (h * 131 + c.charCodeAt(0)) % 2147483647; const rnd = () => (h = (h * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd();
    const num = Math.round(Date.parse(day + "T00:00:00Z") / 864e5), place = ["steppe", "jailau", "ice", "night", "sand", "felt"][((num % 6) + 6) % 6], R = 33 + Math.floor(rnd() * 4), n = 7 + Math.floor(rnd() * 3), set = [];
    const shape = Math.floor(rnd() * 4), turn = rnd() * PI2, free = (x, y, d) => set.every(p => len(p[0] - x, p[1] - y) >= d);
    if (shape === 0) for (const p of ring(n, 17 + rnd() * 3, turn)) set.push(p);
    if (shape === 1) { const k = Math.min(n, 7); for (const p of row(k, 8.4, -5)) set.push(p); for (let i = k; i < n; i++) set.push([(i - k - (n - k - 1) / 2) * 14, 9]); }
    if (shape === 2) for (let i = 0, rowN = 1, y = 9; set.length < n; rowN++, y -= 9.5) for (let k = 0; k < rowN && set.length < n; k++) set.push([(k - (rowN - 1) / 2) * 12.5, y]);
    for (let i = 0; i < 900 && set.length < n; i++) { const a = rnd() * PI2, q = Math.sqrt(rnd()) * (R - 12), x = cos(a) * q, y = sin(a) * q - 2; if (y < 13 && free(x, y, 10.5)) set.push([x, y]); }
    const L = { name: "Уровень дня", daily: true, attack: true, place, drag: { felt: .95, steppe: .6, ice: 1.2, jailau: .95, sand: .6, night: .9 }[place], R, line: 76 + Math.floor(rnd() * 5), throws: 5, set: set.map(p => [fix(p[0], 100), fix(p[1], 100)]) }, side = rnd() < .5 ? -1 : 1;
    if (rnd() < .6) { let far = 0; L.set.forEach((p, i) => { if (p[1] < L.set[far][1]) far = i; }); L.set[far].push(1); L.khan = true; }
    if (place === "steppe") L.rocks = rnd() < .5 ? [[side * 8, 23, 4.2]] : [[-15, 23, 4], [15, 23, 4]];
    if (place === "jailau") L.slope = side * (18 + Math.floor(rnd() * 14));
    if (place === "sand") L.movers = [{ y: R + 25, r: 5.4, amp: 28, w: fix(1.1 + rnd() * .4, 100) }];
    if (place === "night") L.pools = [[side * 7, R + 23, 9], [-side * 17, 24, 6.5]];
    if (place === "ice" && rnd() < .6) L.rocks = [[-15, 23, 5], [15, 23, 5]];
    L.tip = L.khan ? "5 бросков. Выбейте как можно больше, за хана двойные очки" : "5 бросков. Выбейте как можно больше"; return L;
  }

  /* ---------- Бесконечный поход ----------
     One field after another, each one new and a little harder, three lost fields end the march. A field grows from the run's seed: k is its number in the run
     (a lost one counts too, so the same field never comes twice), n is how many are already passed, that decides how hard it is.
     probe() tells how many asyks a plain throw takes there, HAND how much each trouble spoils a beginner's hand (measured by tools/trek-sim.js);
     what is asked for is that number times a share that grows with n */
  const LAND = [["felt", 1.1], ["steppe", .75], ["ice", 1.35], ["jailau", 1], ["sand", .7], ["night", 1], ["charyn", .95], ["caspi", .8], ["baikonur", 1.2], ["altai", .95], ["burkit", .85], ["nauryz", 1.05]];
  const WILD = { rocks: [2, "steppe ice jailau sand night charyn caspi baikonur altai burkit"], slope: [3, "jailau altai burkit sand ice charyn"], pools: [4, "night altai jailau caspi"], patch: [5, "steppe jailau sand night charyn caspi baikonur altai burkit nauryz"], weed: [6, "steppe sand burkit charyn"], eagle: [7, "burkit altai steppe jailau charyn"], wind: [8, ""], ram: [9, "felt jailau altai burkit nauryz steppe"], fog: [11, "altai night caspi ice charyn"], shrink: [13, ""] };
  const HAND = { rocks: .86, slope: 1.1, pools: .93, patch: 1.05, weed: .68, eagle: 1.6, wind: 1, ram: .83, fog: 1, shrink: 1.15, khan: .9, white: .6, order: .6 };
  /* tries the empty field with a few straight throws, two at every asyk: how many go out on the average. Only exact arithmetic, so everybody gets the same number */
  function probe(L) {
    const T = new Table(L), y = L.line, list = T.bones.filter(b => !b.white); T.movers = []; let sum = 0, all = 0;
    for (const b of list) {
      let x = 0; for (const c of [0, 8, -8, 16, -16]) { const l = len(b.x - c, b.y - y); if (!T.rocks.some(r => Math.abs((r.x - c) * (b.y - y) - (r.y - y) * (b.x - c)) / l < r.r + 6)) { x = c; break; } }
      const t = (b.x - x) / (y - b.y), a = t / (1 + .28 * t * t) - T.gx * .003;
      for (const d of [-.03, .03]) { const got = T.simulate(x, false, a + d, .8, 0, 0); all++; if (L.goal === "order") sum += got.some(q => q.id === b.id) ? 1 : 0; else if (!got.some(q => q.white)) sum += got.length; }
    }
    return sum / all;
  }
  function trek(seed, k, n) {
    let h = (seed % 2147483646 + 1 + k * 104729) % 2147483646 + 1; const rnd = () => (h = (h * 16807) % 2147483647) / 2147483647, pick = l => l[Math.floor(rnd() * l.length)]; for (let i = 0; i < 6; i++) rnd();
    const [place, drag] = n < 2 ? LAND[0] : LAND[(seed % 12 + k * 5) % 12], can = Object.keys(WILD).filter(w => WILD[w][0] <= n && (!WILD[w][1] || WILD[w][1].split(" ").includes(place))), has = [], most = n < 2 ? 0 : n < 8 ? 1 : n < 14 ? 1 + (rnd() < .5 ? 1 : 0) : n < 24 ? 2 : 2 + (rnd() < .6 ? 1 : 0);
    while (has.length < most && can.length) has.push(can.splice(Math.floor(rnd() * can.length), 1)[0]);
    const goal = n > 4 && rnd() < .36 ? pick(n > 7 ? ["khan", "white", "order"] : ["khan", "white"]) : "", on = w => has.includes(w), low = on("ram") ? 7 : 12, R = 33 + Math.floor(rnd() * 4) + (on("ram") ? 2 : 0), N = goal === "order" ? 5 : 6 + Math.min(3, Math.floor(n / 7)) + Math.floor(rnd() * 2), side = rnd() < .5 ? -1 : 1, set = [];
    const free = (x, y, d) => y <= low && len(x, y) < R - 8.5 && set.every(p => len(p[0] - x, p[1] - y) >= d), add = l => { for (const p of l) if (set.length < N && free(p[0], p[1], 9)) set.push([p[0], p[1]]); }, shape = goal === "order" ? 9 : Math.floor(rnd() * 7);
    if (shape === 0) add(ring(N, 15 + rnd() * 3, rnd() * PI2)); if (shape === 1) { const a = Math.ceil(N / 2); add(row(a, 9.6, 4)); add(row(N - a, 9.6, -8)); } if (shape === 2) for (let i = 1, y = low - 3; i < 5; i++, y -= 9.4) add(row(i, 11.5, y));
    if (shape === 3) for (let i = 0; i < N; i++) { const a = PI * (1.12 + .76 * i / (N - 1)); add([[cos(a) * 20, 12 + sin(a) * 20]]); } if (shape === 4) add([[0, 0], [0, -10], [0, 10], [-11, 0], [11, 0], [0, -20], [-22, 0], [22, 0]]); if (shape === 5) for (let i = 0; i < N; i++) add([[(i - (N - 1) / 2) * 7.4, i & 1 ? 3 : -7]]);
    for (let i = 0; i < 1500 && set.length < N; i++) { const a = rnd() * PI2, q = Math.sqrt(rnd()) * (R - 11); if (free(cos(a) * q, sin(a) * q - 2, i < 900 ? 11 : 9.2)) set.push([cos(a) * q, sin(a) * q - 2]); }
    const pts = set.map(p => [fix(p[0], 100), fix(p[1], 100)]), far = pts.reduce((b, p, i) => p[1] < pts[b][1] ? i : b, 0), L = { trek: true, place, R, line: 73 + Math.floor(rnd() * 8), drag: fix(drag * (.95 + rnd() * .1), 100), set: pts, has, seed: Math.floor(rnd() * 2e9) };
    if (goal === "khan") { L.khan = true; pts[far].push(1); } if (goal === "white") { L.goal = goal; pts[rnd() < .5 ? far : Math.floor(rnd() * pts.length)].push(2); } if (goal === "order") { L.goal = goal; pts.sort((a, b) => b[1] - a[1]).forEach((p, i) => p.push(0, i + 1)); }
    if (on("rocks")) L.rocks = [[[side * 7, 25, 4.4]], [[-15, 25, 4.6], [15, 25, 4.6]], [[0, 34, 5]], [[side * 14, 40, 5], [-side * 5, 27, 3.8]]][Math.floor(rnd() * 4)];
    if (on("slope")) L.slope = side * (14 + Math.min(16, Math.floor(n / 3)) + Math.floor(rnd() * 6)); if (on("pools")) L.pools = [[side * 6, R + 14, 9.5], [-side * 16, 24, 6.5]]; if (on("patch")) L.pools = (L.pools || []).concat([[side * 16, R + 21, 9.5, 1], [-side * 13, R + 23, 9.5, 2]], rnd() < .5 ? [[-side * 12, -14, 8, 1]] : []);
    if (on("weed")) L.movers = [{ y: R + 9, r: 5.2, amp: 27, w: fix(1.1 + rnd() * .4, 100) }]; if (on("ram")) L.movers = (L.movers || []).concat({ y: 22, r: 5, amp: 58, w: fix(.55 + rnd() * .2, 100), ram: 1 });
    if (on("wind")) L.wind = true; if (on("fog")) L.fog = true; if (on("eagle")) L.eagle = true; if (on("shrink")) L.shrink = 3;
    let y = probe(L); for (let i = 0; i < 2 && (y < .65 || y > 1.6); i++) { L.drag = fix(Math.max(.35, Math.min(2.6, L.drag * (y < .3 ? .5 : y < .65 ? .7 : 1.35))), 100); y = probe(L); }
    L.probe = y; y = .95 + y * .9; if (goal) y *= HAND[goal] || 1; for (const w of has) y *= HAND[w] || 1;
    const ask = .42 + .026 * n, top = N - (goal === "white" ? 1 : 0); let best = 9; for (let t = 7; t > 2; t--) { const need = Math.max(2, Math.min(top, Math.round(t * y * ask))), miss = Math.abs(need / t / y - ask) + Math.abs(t - 5) * .015; if (miss < best) { best = miss; L.throws = t; L.need = need; } }
    return L;
  }

  /* Three small tasks a day, the same for everybody: one about where to play, one about how much, one about skill.
     The numbers come from throws that the server repeats itself, so coins can't be made up. */
  const TASKS = [[["day", 1], ["duel", 1]], [["out", 20], ["win", 3], ["stars", 2]], [["pair", 2], ["khan", 1], ["chain", 1]]], COIN = 20;
  function quests(day) { const n = Math.round(Date.parse(day + "T00:00:00Z") / 864e5); return TASKS.map((l, i) => { const t = l[Math.floor(n / [1, 1, 2][i] + i) % l.length]; return { id: t[0], n: t[1] }; }); }
  const tally = () => ({ out: 0, pair: 0, khan: 0, chain: 0, run: 0 });
  function count(t, r) { t.out += r.n; if (r.n > 1) t.pair++; t.khan += r.got.filter(b => b.khan).length; t.run = r.n ? t.run + 1 : 0; if (t.run > 2) { t.chain++; t.run = 0; } }
  /* what coins open: сақа and sets of asyks with ornaments */
  const SHOP = { irek: 120, muiiz: 180, jailaus: 200, juldyz: 240, qyran: 320, hansaqa: 500, sirek: 150, smuiiz: 220, sjuldyz: 300, sqara: 380 };
  /* «Сандық», the chest: how many times out of a hundred each сақа comes out of it, and how rare it is, 0 to 3. They only look different */
  const BOX = { cost: 60, back: 20, items: { jusan: [12, 0], tobylgy: [12, 0], shyrganaq: [12, 0], boztorgai: [12, 0], kokjiek: [12, 0], muztau: [7, 1], qyzgaldaq: [7, 1], naizagai: [7, 1], tolqyn: [7, 1], jalyn: [5, 2], samuryq: [5, 2], altynadam: [2, 3] } };

  const VER = 1;                                     // goes up when a level or the physics change: a throw that was sent to a friend before would no longer be the same
  root.Asyk = { VER, KINDS, kindOf, quests, tally, count, SHOP, BOX, COIN, hard, mixed, EVENTS, SEE, WIND, ARENAS, daily, trek, HAND, WILD, LEVELS, Table, Match, SURF, LOBE, ARM, VMAX, spread, gauss, think, tryAim, shake };
})(typeof module !== "undefined" ? module.exports : globalThis);
