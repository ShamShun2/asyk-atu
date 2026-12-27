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
    burabay: { mu: 106, sakaMu: 84, e: .50 }, otrar:  { mu: 112, sakaMu: 88, e: .48 }, ile:    { mu: 108, sakaMu: 84, e: .50 }, toi:    { mu: 96,  sakaMu: 78, e: .52 },
    tamgaly: { mu: 100, sakaMu: 80, e: .53 }, altyn:  { mu: 122, sakaMu: 96, e: .46 }, garysh: { mu: 70,  sakaMu: 46, e: .58 }, mangy:  { mu: 104, sakaMu: 82, e: .52 },
    balqash: { mu: 108, sakaMu: 84, e: .50 }, shym:   { mu: 84,  sakaMu: 64, e: .52 }, almaty: { mu: 104, sakaMu: 84, e: .50 }, astana: { mu: 80,  sakaMu: 62, e: .56 },
    uly:     { mu: 102, sakaMu: 82, e: .52 }, jana:   { mu: 86,  sakaMu: 66, e: .52 }, bazar:  { mu: 94,  sakaMu: 72, e: .52 }, aral:   { mu: 104, sakaMu: 80, e: .50 },
    dastar:  { mu: 100, sakaMu: 78, e: .50 }, qora:   { mu: 112, sakaMu: 84, e: .46 }, medeu:  { mu: 60,  sakaMu: 46, e: .58 }, jerasty: { mu: 100, sakaMu: 78, e: .52 },
    turki:   { mu: 108, sakaMu: 84, e: .50 }, asu:    { mu: 92,  sakaMu: 70, e: .44 }, balbal: { mu: 108, sakaMu: 84, e: .52 }, syrg:   { mu: 98,  sakaMu: 18, e: .50 },
    aldar:   { mu: 104, sakaMu: 82, e: .50 }, qumyr:  { mu: 104, sakaMu: 80, e: .50 },
    baiga:  { mu: 106, sakaMu: 82, e: .50 }, dop:     { mu: 96,  sakaMu: 80, e: .56 }, sagat:  { mu: 98,  sakaMu: 76, e: .54 }, jetigen: { mu: 102, sakaMu: 80, e: .52 }, samuryq: { mu: 102, sakaMu: 80, e: .50 }, aidahar: { mu: 106, sakaMu: 82, e: .50 },
    sirk:   { mu: 102, sakaMu: 80, e: .54 }, bult:    { mu: 100, sakaMu: 74, e: .50 }, suasty: { mu: 112, sakaMu: 88, e: .46 }, oiyn:   { mu: 98,  sakaMu: 78, e: .54 }, toguz:  { mu: 104, sakaMu: 80, e: .50 }, aspan:  { mu: 98,  sakaMu: 78, e: .52 }, auyl:   { mu: 104, sakaMu: 82, e: .50 },
    altyb:   { mu: 102, sakaMu: 80, e: .52 }, qoyan:  { mu: 104, sakaMu: 82, e: .50 },
    ara:     { mu: 106, sakaMu: 82, e: .48 }, sagym:  { mu: 112, sakaMu: 86, e: .50 }, ainakol: { mu: 98, sakaMu: 78, e: .52 }, tan:   { mu: 108, sakaMu: 84, e: .46 }, krater: { mu: 96, sakaMu: 74, e: .52 }, naizagai: { mu: 100, sakaMu: 80, e: .52 },
    mergen:  { mu: 108, sakaMu: 145, e: .46 }, sauran: { mu: 104, sakaMu: 80, e: .52 }, qobyz:  { mu: 102, sakaMu: 80, e: .52 }, keme:  { mu: 98,  sakaMu: 76, e: .52 }, togai:  { mu: 108, sakaMu: 84, e: .46 }, tarazy:  { mu: 100, sakaMu: 80, e: .50 },
    tengri:  { mu: 106, sakaMu: 80, e: .50 }, sen:    { mu: 66,  sakaMu: 52, e: .58 }, quiyn:  { mu: 104, sakaMu: 80, e: .50 }, sarbaz: { mu: 102, sakaMu: 80, e: .52 }, ayaldama: { mu: 100, sakaMu: 78, e: .54 }, kolenke: { mu: 104, sakaMu: 80, e: .52 },
    oyu:     { mu: 106, sakaMu: 82, e: .48 }, aitys:  { mu: 102, sakaMu: 80, e: .52 }, ai:     { mu: 92,  sakaMu: 72, e: .56 }, mektep: { mu: 98,  sakaMu: 76, e: .54 }, kosh:     { mu: 104, sakaMu: 80, e: .50 }, shanyraq: { mu: 104, sakaMu: 80, e: .52 }, amanat: { mu: 104, sakaMu: 80, e: .52 },
    ndvor:   { mu: 104, sakaMu: 80, e: .52 }, ngaraj: { mu: 102, sakaMu: 78, e: .56 }, narka:  { mu: 100, sakaMu: 80, e: .52 }, njol:   { mu: 102, sakaMu: 80, e: .52 }, nskeit:  { mu: 96,  sakaMu: 74, e: .54 }, ntobe:    { mu: 104, sakaMu: 84, e: .50 },
    nstudio: { mu: 102, sakaMu: 80, e: .52 }, nbas: { mu: 108, sakaMu: 80, e: .50 }, nproj: { mu: 102, sakaMu: 80, e: .52 }, nmagnit: { mu: 104, sakaMu: 80, e: .50 }, nvitrina: { mu: 96, sakaMu: 76, e: .54 }, nbashnya: { mu: 98, sakaMu: 78, e: .54 },
    nmetro: { mu: 106, sakaMu: 82, e: .48 }, nsvet: { mu: 104, sakaMu: 80, e: .50 }, nkanat: { mu: 104, sakaMu: 80, e: .52 }, nstroi: { mu: 106, sakaMu: 82, e: .48 }, nbazar: { mu: 102, sakaMu: 80, e: .50 }, nkone: { mu: 106, sakaMu: 82, e: .50 },
    nkomanda: { mu: 102, sakaMu: 80, e: .52 }, ntrek: { mu: 96, sakaMu: 74, e: .54 }, ntv: { mu: 102, sakaMu: 80, e: .52 }, ntonnel: { mu: 100, sakaMu: 78, e: .52 }, nkulisy: { mu: 102, sakaMu: 80, e: .52 }, narena: { mu: 102, sakaMu: 80, e: .52 }, nrassvet: { mu: 104, sakaMu: 82, e: .52 },
  };
  const HUGE = [1.4, 1.9], VMAX = 205, WIND = 11, CURL = 200, SEE = 3, SOFT = .72;     // CURL: how hard a full twist pulls sideways; SEE: seconds before the fog closes; SOFT: what is left of the speed when a lobbed сақа comes down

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
     order: asyks with numbers (the fourth value) count only in turn, a wrong one comes back
     twins: two of a kind (the fourth value) count only together, in one throw      pairs: a throw counts only if at least two go
     exact: so many and not one more      clean: a throw that knocks nobody out loses      kazan: only what falls into a pit counts
     rico: the golden one counts only when another asyk pushed it, not the сақа      hat: only the golden one counts, all of them hide under hats and change places
     Things that stand on a field: rocks with a fourth value 1 are drums that throw back harder; bricks break; pits swallow; gates are pairs of holes, in here, out there;
     flow is a river across the way; planets pull the сақа; ride makes asyks move by themselves; the third value 3 of an asyk is a cracker; bag gives another сақа for every throw
     gifts break like bricks and give something: 1 another throw, 2 a bigger сақа till the end of this throw, 3 a cracker; mills are turning stones that carry whatever rolls over them;
     bell: whoever hits it opens the doors for good; keep: none of the bricks may be broken
     The second hundred. saka: how large the сақа is; goal fold: the asyks stand outside and have to be driven into the circle and stay there, the white one must not get in;
     the third value 4 of an asyk is one frozen in a block of ice: the first strong knock breaks the ice, the second moves the asyk; 5 is a hare: it runs aside when the сақа comes close;
     a set kind 6 is a stone figure: heavy, can be pushed, is never counted; bars open and close by the clock: [x1, y1, x2, y2, how long one round takes, which part of it they stand open, where they start];
     grow: the сақа becomes a snowball, that much for every step of the way; climb: the field goes uphill, whatever has been knocked or thrown rolls back;
     a ball is set kind 7; goal gol: only a ball that leaves the circle at the far side between the posts (post: half of the width) counts;
     arms: the hands of a clock [x, y, length, turns, start], they push whatever they meet; pads: plates that have to be rolled over one after another, then the doors open;
     gust: a wing that blows by the clock [how long one round takes, which part of it, across, along]; a mover with snake [y, how far up and down, how fast, how long the way] creeps in waves;
     ride race: round the middle on an oval; a gift of kind 4 makes three out of one сақа; guns: a cannon [x, y, r, where it looks, how far it swings, how fast] shoots the сақа on; clams: shells [x, y, r, how long one round takes, which part of it they are open, start, the asyk inside];
     isles: several circles [x, y, r, how far it floats, how fast]; a set kind 8 is a doll with two smaller ones inside; once: every pit takes only one asyk; a mill with a fifth value draws in, a whirlpool; mirror: the hand is mirrored on the page, the rules don't know about it; ropes tie two asyks together: whoever flies off pulls the other one along; jumps throw whatever rolls over them into the air, so far as the fourth value says
     The third hundred. A set kind 9 is smeared with honey: it sticks to the сақа and goes on with it; kind 10 is there and not there by the clock (mist: [how long one round takes, which part of it it is solid], the fourth value: where it starts); kind 11 is a mirage: nobody is there at all, it melts when the сақа rolls through;
     twin: a second сақа starts together with the first, mirrored left and right, 2: from the far side; the two never touch each other; goal wake: an asyk counts when it was touched and stayed in the circle, whoever leaves it lies down again, the white one must not be touched;
     bowl: whatever rolls inside the circle is drawn to the middle, or away from it when the number is negative; spark: the first asyk that the сақа hits sends a lightning on to the nearest one, at most so far, and that one on to the next, as often as the second value says; rocks with a fourth value 2 are lightning rods;
     goal aim: nobody has to be knocked out, the сақа itself has to come to rest in every one of the marks [x, y, r]; rim: a wall round the circle with gaps [[where, half of the width]...], w: how fast it turns;
     beat: [how long one beat is, which part of it is right, how much stronger a throw on the beat is, how much weaker off it]; tilt: the deck of a ship leans to and fro [how hard, how fast], sway: the place of the throw goes from side to side by itself, only the page knows it; rocks with a fifth value are reeds, they grow that much with every throw, up to the sixth;
     goal even: the asyks belong to two pans of a scale (the fourth value), neither may get ahead by more than one, whoever is too many comes back;
     breath: so much strength for all throws from the line together, a throw costs as much as it is strong; floes [x, y, r]: the ice breaks where the сақа has gone and is water for the next throws (refreeze: how many) from then on;
     whirls [x, y, r, turn, amp, w, ph]: a twister lifts whatever comes in, turns its way by so much and lets it fly on; set kind 12 carries a shield (the fourth value: where it looks, guard: how fast it turns), a knock from there does nothing;
     leave: the fourth value of an asyk says after how many throws from the line it goes away; echo: a shadow repeats the last throw from the line together with the new one;
     goal sym: every asyk has a partner (the fourth value); whoever loses one has to fetch its partner next, nobody else counts before that; shout [how far, how hard]: when the сақа has stopped it calls out and pushes everybody near it away;
     moon: how large the сақа is, throw by throw, round and round; mate: Ерсін throws after every turn, for the same score, his throws cost nothing; goal kosh: an asyk counts only when it leaves on its own side, 1 the left one, 2 the right one
     The night city. goal style: points are asked for, an asyk is worth one, and two when the throw was a trick (навес, закрутка, by way of a wall) and not the same trick as the last time;
     goal bank: a knocked-out asyk counts only when the сақа had come off a stone or a wall before it touched the first of them; goal paint: nobody has to go, the circle is full of tiles and whatever rolls paints them, need is the number of tiles;
     with duel it is a game of so many throws each for the bigger part of the circle; stop [how long one round takes, which part of it is green]: whatever moves by itself goes on green and stands on red; pipe: the way is hollow, everything swings from side to side;
     goal stay: a throw counts only when the сақа itself has come to rest in the circle
     The second season. vote: for every throw something else is different, by turns: big, tiny (the сақа), fast, slick (the asyks slide further), left, right (wind), zap (lightning), still (the hand does not shake); crew: the same, but it is a friend who does it;
     bass {per, at: [[x, y, how far, how hard]...]}: on every beat the loudspeakers push whatever rolls away from them; beam [[where, half of the width, how fast]...] with goal lit: an asyk counts only when it crosses the line inside a ray of light;
     poles [how far, how hard]: every asyk has a pole, the fourth value, 1 or 2, and the сақа has 1 and 2 by turns; the same ones push each other, different ones pull; laser [[x, y, length, where, how far it swings, how fast, start]...]: when the сақа crosses one on its way to the asyks, the throw counts for nothing; a lobbed one goes over them;
     goal tower, cols [left, middle, right]: an asyk counts for the column on whose side it leaves, and only while that one is not full;
     The third. goal rails, rails [[y0, y1]...]: what has been moved and lies on the rails when all is quiet is taken by the train and counts like one that is out; black [how long one round takes, which part of it the light is on]: only the page knows it; a mover with hi hangs so high that only a lobbed сақа runs into it;
     goal ladder, steps [1, 2, 3]: every throw has to knock out at least so many, step by step, whoever is too many comes back; goal menu, orders [[1, 1, 2], ...]: the asyks have colours, the fourth value, and only those count that the guest wants who is next; echo 2 and more: so many last throws are repeated by shadows; refill: an empty circle is set up again;
     The fourth. turbo [[x, y, half of the width, half of the height, across, along]...]: strips that push whatever rolls over them; dishes [[x, y, r, to x, to y]...]: the сақа that rolls into one flies on to that point; trail: the way of the last throws, so many of them, stands as a wall of light, only a lobbed one gets over it */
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
    { name: "Первая партия", foe: "Ата", place: "ice", R: 41, line: 87, duel: 8, sd: 5, tries: 4, m: 1.6, drag: 1.8, small: .68, set: row(15, 5.25),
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
    { name: "Вторая партия", foe: "Ата", place: "night", R: 41, line: 87, duel: 8, sd: 3.4, tries: 3, m: 1.5, drag: 1.15, small: .68, set: row(15, 5.25),
      tip: "Ата играет сидя, но метко. 15 асыков, до 8" },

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
    { name: "Третья партия", foe: "Ата", place: "baikonur", R: 41, line: 88, duel: 8, sd: 3.5, tries: 6, m: 1.4, drag: 1.7, small: .68, set: row(15, 5.25), rocks: [[-13, 48, 4.6], [13, 48, 4.6]], hop: 46,
      tip: "Ата встал и больше не поддаётся. 15 асыков, до 8" },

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
    { name: "Четвёртая партия", foe: "Ата", place: "nauryz", curl: true, mix: true, R: 41, line: 88, duel: 8, sd: 4.23, tries: 10, m: 1.2, drag: 1.35, small: .68, set: row(15, 5.25),
      tip: "15 асыков, до 8. Каждый круг что-то случается, но одинаково для обоих" },

    { name: "Карусель", place: "burabay", curl: true, R: 34, line: 78, need: 4, throws: 7, drag: 1.15, set: ring(6, 17), ride: [[0, 5, "spin", .45]],
      tip: "Асыки едут по кругу. Цельтесь чуть вперёд, туда, куда асык приедет" },
    { name: "Качели", place: "burabay", curl: true, R: 35, line: 80, need: 5, throws: 7, drag: 1.15, set: [...row(4, 11, -11), ...row(3, 12, 5)], ride: [[0, 3, "sway", 9, 1], [4, 6, "sway", -9, 1.3]],
      tip: "Два ряда качаются навстречу друг другу. Ловите миг, когда асыки встанут на одной линии" },
    { name: "Хоровод", place: "burabay", goal: "white", curl: true, R: 35, line: 80, need: 5, throws: 5, drag: 1.05, set: [...ring(5, 20), [0, 0, 2]], ride: [[0, 4, "spin", -.4]],
      tip: "Все кружатся вокруг белого. Он должен остаться в круге" },
    { name: "Арман", place: "burabay", curl: true, R: 38, line: 82, duel: 6, sd: 3, tries: 8, drag: 0.39, small: .8, set: [...ring(8, 22), ...ring(4, 10, .4)], ride: [[0, 7, "spin", .3], [8, 11, "spin", -.45]],
      tip: "Дуэль на карусели до 6 асыков. Внешний круг едет в одну сторону, внутренний в другую" },

    { name: "Стена", place: "otrar", curl: true, R: 33, line: 80, need: 4, throws: 6, drag: .9, set: [[-14, -3], [-5, -10], [5, -10], [14, -3], [0, 1]], bricks: [...row(7, 8, 22), ...row(6, 8, 29)],
      tip: "Кирпичи ломаются от удара. Пробейте дорогу или бросьте навесом" },
    { name: "Ровно пять", place: "otrar", goal: "exact", curl: true, R: 34, line: 78, need: 5, throws: 6, drag: .54, set: [[-18, -6], [-11, 5], [-4, -13], [-3, -4], [5, -8], [5, 6], [13, -2], [19, -10]],
      tip: "Выбейте ровно пять асыков. Шестой лишний, с ним вы проиграете" },
    { name: "Осада", place: "otrar", curl: true, khan: true, R: 35, line: 82, need: 4, throws: 5, drag: 1.1, set: [[0, -8, 1], [-23, 3], [23, 3], [-13, -17], [13, -17]], bricks: [[-12, 5], [-4, 7], [4, 7], [12, 5], [-13, -3], [13, -3]],
      tip: "Хан сидит за стеной. Сломайте её, выбейте хана и ещё троих" },
    { name: "Отырар батыр", place: "otrar", boss: true, curl: true, R: 34, line: 80, need: 3, throws: 10, drag: 0.61, kingK: 1.5, kingM: 2.6, set: [[0, -6, 1], [-15, 4], [15, 4]], bricks: row(4, 8, 18),
      stages: [{ set: [[0, -12, 1], [-9, 4], [9, 4], [0, 6]], rocks: [[-20, 22, 4.4], [20, 22, 4.4]], bricks: row(3, 8, 24) }, { set: [[0, 0, 1]], movers: [{ orb: [0, 0, 19], w: .9, ph: 0, r: 4.4 }, { orb: [0, 0, 19], w: .9, ph: PI, r: 4.4 }] }],
      tip: "Великан. Чтобы победить, выбейте его три раза, и каждый раз он защищается по-новому" },

    { name: "Течение", place: "ile", curl: true, R: 34, line: 82, need: 4, throws: 6, drag: 1.3, set: [[-16, 9], [-8, 3], [0, -3], [8, -9], [16, -15]], flow: [[43, 63, 210]],
      tip: "Река сносит сақа вправо. Цельтесь левее" },
    { name: "Переправа", place: "ile", goal: "order", curl: true, R: 34, line: 82, need: 4, throws: 6, drag: .9, set: [[-14, 6, 0, 1], [14, 6, 0, 2], [-9, -9, 0, 3], [9, -9, 0, 4]], flow: [[44, 62, -230]],
      tip: "Теперь река течёт влево, а выбивать надо по номерам" },
    { name: "Водоворот", place: "ile", goal: "one", curl: true, R: 34, line: 84, need: 4, throws: 1, drag: .5, set: [[-12, 6], [-5, 1], [2, -4], [9, -9], [16, -14], [-19, 11]], flow: [[38, 52, 300], [56, 70, -300]], sol: [-8, .11, 1],
      tip: "Река течёт в две стороны. Один бросок должен выбить четверых" },
    { name: "Балықшы", place: "ile", curl: true, R: 38, line: 84, duel: 6, sd: 3.5, tries: 8, drag: 1.1, small: .78, set: row(11, 6), flow: [[46, 66, 170]],
      tip: "Рыбак с реки Иле. Дуэль до 6 асыков, течение сносит каждый бросок" },

    { name: "Шашу", place: "toi", curl: true, R: 34, line: 78, need: 8, throws: 7, drag: 1.43, set: [[-10, 0, 3], [10, 0, 3], [-18, -6], [-12, -12], [-3, -9], [4, -10], [12, -12], [19, -6], [0, 8]],
      tip: "Красный асык с фитилём взрывается от удара и раскидывает соседей" },
    { name: "По двое", place: "toi", goal: "pairs", curl: true, R: 34, line: 78, need: 6, throws: 7, drag: .77, set: [[-16, 2], [-12, -7], [-4, 7], [4, 0], [-2, -14], [6, -16], [15, 3], [18, -7]],
      tip: "Засчитаем бросок, если вылетели хотя бы двое. Одиночка вернётся в круг" },
    { name: "Фейерверк", place: "toi", goal: "one", curl: true, R: 35, line: 80, need: 9, throws: 1, drag: 1.3, set: [[0, 12, 3], [-10, 0, 3], [10, 0, 3], [0, -12, 3], [-20, 6], [20, 6], [-18, -10], [18, -10], [0, 0], [-8, -22], [8, -22]], sol: [0, -.167, 1],
      tip: "Один бросок поджигает всё. Девять асыков должны вылететь" },
    { name: "Пятая партия", foe: "Ата", place: "toi", curl: true, R: 41, line: 86, duel: 8, sd: 2.5, tries: 8, drag: 1.6, small: .68, set: row(15, 5.25).map((p, i) => i === 7 ? [p[0], p[1], 3] : p),
      tip: "15 асыков, до 8, а в середине ряда шашу" },

    { name: "Нора", place: "tamgaly", curl: true, R: 33, line: 80, need: 4, throws: 4, drag: 1.87, set: [[-7, -13], [7, -13], [0, -5], [-10, 2], [10, 2]], rocks: [[-12, 44, 5], [-4, 45, 5], [4, 45, 5], [12, 44, 5]], gates: [[-20, 58, 0, -26, 5.5, 1], [20, 58, 0, 14, 5.5]],
      tip: "Сақа ныряет в нору и выскакивает из другой того же цвета" },
    { name: "Близнецы", place: "tamgaly", goal: "twins", curl: true, R: 34, line: 80, need: 6, throws: 8, drag: .52, set: [[-16, 0, 0, 1], [-10, -6, 0, 1], [-3, 8, 0, 2], [3, 2, 0, 2], [10, -6, 0, 3], [16, 0, 0, 3], [-3, -14, 0, 4], [5, -17, 0, 4]],
      tip: "Пару одного цвета надо выбить одним броском. Если вылетит один, он вернётся" },
    { name: "Обходной путь", place: "tamgaly", goal: "white", curl: true, R: 35, line: 82, need: 4, throws: 7, drag: .88, set: [[0, 10, 2], [-10, -12], [10, -12], [0, -18], [0, -5]], gates: [[-17, 46, -20, -24, 5.5, 1], [17, 46, 20, -24, 5.5, 1]],
      tip: "Белый загородил дорогу. Ныряйте в нору и бейте сзади" },
    { name: "Күнбас", place: "tamgaly", boss: true, curl: true, R: 35, line: 82, need: 3, throws: 11, drag: 0.7, kingK: 1.5, kingM: 2.6, set: [[0, -4, 1], [-14, -10], [14, -10]], rocks: [[-13, 24, 5], [13, 24, 5]], gates: [[-20, 50, 0, -29, 5.5, 1]],
      stages: [{ set: [[0, -14, 1], [-12, 4], [0, 8], [12, 4]], gates: [[0, 50, 0, 20, 5.5]] }, { set: [[0, 0, 1], [-16, 0], [16, 0]], rocks: [[-9, 57, 4.8], [0, 58, 4.8], [9, 57, 4.8]], gates: [[-21, 66, 0, -28, 5.5, 1], [21, 66, 0, -28, 5.5, 1]] }],
      tip: "Солнцеголовый с наскальных рисунков. Выбейте его три раза, норы помогут" },

    { name: "Воронки", place: "altyn", curl: true, R: 35, line: 78, need: 5, throws: 5, drag: 1.08, set: [[-20, -11], [0, -14], [20, -11], [-20, 8], [0, 9], [20, 8]], pits: [[-10, -2, 6], [10, -2, 6]],
      tip: "Асык, который упал в воронку, тоже ваш. Но и сақа может туда провалиться" },
    { name: "В казан", place: "altyn", goal: "kazan", curl: true, R: 36, line: 78, need: 3, throws: 6, drag: 1.36, set: [[-14, 6], [0, 9], [14, 6], [-9, 0], [9, 0], [0, 1]], pits: [[0, -13, 9]],
      tip: "Считается только асык, который попал в казан. Бейте мягко" },
    { name: "Без промаха", place: "altyn", goal: "clean", curl: true, R: 34, line: 78, need: 4, throws: 6, drag: .55, set: [[-13, -13], [13, -13], [-13, 7], [13, 7], [0, -3], [0, -22]], movers: [{ y: 46, r: 4.4, amp: 28, w: 1.1 }],
      tip: "Каждый бросок с линии должен выбить хотя бы одного. Промах, и уровень сначала" },
    { name: "Құмбел", place: "altyn", curl: true, R: 38, line: 82, duel: 6, sd: 2.2, tries: 8, drag: 1, small: .78, set: row(11, 6), pits: [[-13, -14, 6.5], [13, -14, 6.5], [0, 16, 5]],
      tip: "Хозяин поющего бархана. Дуэль до 6 асыков, воронки глотают и асыки, и сақа" },

    { name: "Рикошет", place: "mangy", goal: "rico", curl: true, khan: true, R: 34, line: 80, need: 3, throws: 7, drag: 1.19, set: [[0, -10, 1], [0, 4], [-12, 2], [12, 2], [-15, -12], [15, -12]],
      tip: "Золотого нельзя бить самим. Толкните его другим асыком" },
    { name: "Великаны", place: "mangy", curl: true, R: 35, line: 80, need: 6, throws: 6, drag: .56, set: [[-12, -2, 0, 0, 1.6], [12, -2, 0, 0, 1.6], [0, -12, 0, 0, 1.6], [0, 8, 0, 0, .75], [-7, 11, 0, 0, .75], [7, 11, 0, 0, .75], [-20, 8, 0, 0, .75], [20, 8, 0, 0, .75]],
      tip: "Три великана и мелочь вокруг. Большой асык тяжёлый, зато толкает остальных" },
    { name: "Бозжыра", place: "mangy", goal: "one", curl: true, R: 34, line: 82, need: 4, throws: 1, drag: .5, set: [[-12, 3], [-5, -2], [1, -6], [8, -10], [14, -15], [20, -4], [-8, -21]], rocks: [[-6, 46, 4.6]], bricks: [[-12, 27]], sol: [16, -.192, 1],
      tip: "Один бросок мимо скалы, и четверо за кругом" },
    { name: "Шестая партия", foe: "Ата", place: "mangy", curl: true, R: 39, line: 84, duel: 7, sd: 2.6, tries: 9, drag: 1.1, set: row(11, 6.6).map((p, i) => [p[0], p[1], 0, 0, i === 5 ? 1.35 : .76]), rocks: [[-15, 50, 4.4], [15, 50, 4.4]],
      tip: "Дуэль до 7 асыков, в середине великан. Ата бросает, как лучший стрелок Маңғыстау" },

    { name: "Притяжение", place: "garysh", curl: true, R: 34, line: 82, need: 4, throws: 8, drag: 1.98, set: [[0, -15], [-6, -5], [6, -5], [-12, 5], [0, 5], [12, 5]], planets: [[-19, 48, 6, 190]],
      tip: "Планета притягивает сақа. Дайте ей завернуть бросок" },
    { name: "Орбита", place: "garysh", curl: true, R: 35, line: 82, need: 5, throws: 5, drag: 2.2, set: [...ring(5, 15), ...ring(3, 26, .5)], ride: [[0, 4, "spin", .55], [5, 7, "spin", -.3]], planets: [[0, 0, 5, 110]],
      tip: "Асыки летают вокруг планеты, а сама она притягивает сақа" },
    { name: "Метеориты", place: "garysh", goal: "twins", curl: true, R: 35, line: 82, need: 6, throws: 8, drag: 1.08, set: [[-16, 2, 0, 1], [-9, 8, 0, 1], [8, 7, 0, 2], [15, 1, 0, 2], [-5, -9, 0, 3], [4, -11, 0, 3]], movers: [{ run: 34, span: 110, ph: 0, y: 46, r: 4.6, rock: 1 }, { run: -26, span: 110, ph: 40, y: 58, r: 4, rock: 1 }],
      tip: "Пары одного цвета и метеориты на пути" },
    { name: "Темірқазық", place: "garysh", boss: true, curl: true, R: 36, line: 84, need: 3, throws: 7, drag: 1.49, kingK: 1.5, kingM: 2.6, set: [[0, -8, 1], [-14, 0], [14, 0]], planets: [[-20, 46, 5, 150], [20, 46, 5, 150]],
      stages: [{ set: [[0, 0, 1], [-18, 0], [18, 0], [0, -18]], ride: [[1, 3, "spin", .6]], planets: [[0, 50, 5.5, 130]] }, { set: [[0, -10, 1]], planets: [[-15, 12, 4.4, 90], [15, 12, 4.4, 90]], movers: [{ run: 30, span: 110, ph: 0, y: 48, r: 4.6, rock: 1 }] }],
      tip: "Полярная звезда. Планеты вокруг неё уводят сақа. Выбейте её три раза" },

    { name: "Мельница", place: "shym", curl: true, R: 33, line: 84, need: 4, throws: 4, drag: 0.7, set: [[-14, -10], [-7, -3], [0, 4], [7, -3], [14, -10]], movers: [0, PI].map(ph => ({ orb: [0, 57, 15], w: .7, ph, r: 3.6, mill: 1 })),
      tip: "Крылья мельницы крутятся перед кругом. Поймайте просвет" },
    { name: "Снежная крепость", place: "shym", goal: "white", curl: true, R: 35, line: 82, need: 5, throws: 6, drag: 1.1, set: [[0, 0, 2], [-23, -8], [23, -8], [-9, -22], [9, -22], [0, 25]], bricks: [...ring(9, 13.5, .35)],
      tip: "Белый сидит в крепости из снега. Не сломайте её вместе с ним" },
    { name: "Слалом", place: "shym", goal: "clean", curl: true, R: 34, line: 84, need: 4, throws: 7, drag: .9, slope: 16, set: [[-19, 7], [-9, -3], [0, 7], [9, -3], [19, 7], [0, -15]], rocks: [[-12, 50, 3.4], [12, 50, 3.4]],
      tip: "Склон, ворота, и ни одного промаха" },
    { name: "Аяз", place: "shym", curl: true, R: 39, line: 86, duel: 7, sd: 5, tries: 9, drag: .95, small: .74, set: row(13, 5.7), slope: -8, movers: [0, PI].map(ph => ({ orb: [0, 62, 15], w: .75, ph, r: 3.4, mill: 1 })),
      tip: "Дуэль до 7 асыков на снежном склоне, а посередине мельница" },

    { name: "Маяк", place: "balqash", curl: true, lamp: true, R: 34, line: 80, need: 5, throws: 7, drag: .8, set: [[-17, -6], [-10, 6], [-3, -13], [4, -2], [11, 8], [17, -9], [0, 14]],
      tip: "Темно, и только луч маяка пробегает по кругу. Запоминайте, кто где стоит" },
    { name: "Тақия", place: "balqash", goal: "hat", curl: true, khan: true, swaps: 5, R: 34, line: 78, need: 1, throws: 3, drag: .6, set: [[0, -2, 1], [-17, -2], [17, -2]],
      tip: "Золотой спрятался под одной из шапок. Следите, куда его унесут, и бейте" },
    { name: "Два берега", place: "balqash", goal: "exact", curl: true, R: 35, line: 82, need: 6, throws: 8, drag: .81, set: [[-19, -5], [-12, 6], [-9, -12], [-3, -1], [4, 9], [6, -9], [12, 1], [18, -11], [20, 4]], pools: [[-17, 48, 12, 1], [17, 48, 12, 2]],
      tip: "Слева лёд, справа песок. Нужно ровно шесть, седьмой лишний" },
    { name: "Седьмая партия", foe: "Ата", place: "balqash", curl: true, lamp: true, R: 39, line: 84, duel: 7, sd: 2.1, tries: 9, drag: 1.1, small: .74, set: row(13, 5.7), pools: [[-17, 60, 9, 1], [17, 60, 9, 2]],
      tip: "Дуэль до 7 асыков в темноте. Ата помнит этот ряд наизусть" },

    { name: "Поезд", place: "almaty", bag: ["heavy", "light", "lead", "usual"], curl: true, R: 34, line: 84, need: 5, throws: 6, drag: 1.58, set: row(6, 10.5, -5), movers: [0, 11, 22].map(p => ({ run: 32, span: 126, ph: p, y: 52, r: 5, wagon: 1 })),
      tip: "Мимо идёт поезд, а сақа каждый раз другая: тяжёлая, лёгкая, свинцовая, обычная" },
    { name: "Червоточина", place: "almaty", goal: "kazan", curl: true, R: 36, line: 80, need: 3, throws: 7, drag: 0.79, set: [[-12, 8], [-4, 12], [4, 12], [12, 8], [-8, 1], [8, 1]], pits: [[-15, -12, 7.5], [15, -12, 7.5]], gates: [[0, 48, 0, -29, 5.5, 1]],
      tip: "Соберите три асыка в корзины. Через нору можно ударить с другой стороны" },
    { name: "Пять шапок", place: "almaty", goal: "hat", curl: true, khan: true, swaps: 8, R: 35, line: 78, need: 1, throws: 3, drag: .6, set: [[0, 8, 1], [-19, 2], [19, 2], [-11, -14], [11, -14]],
      tip: "Шапок стало пять, и меняются они быстрее" },
    { name: "Алып", place: "almaty", boss: true, curl: true, R: 36, line: 84, need: 4, throws: 10, drag: 0.74, kingK: 1.8, kingM: 2.9, set: [[0, -6, 1], [-14, 8, 3], [14, 8, 3]],
      stages: [{ set: [[0, -10, 1], [-10, 6], [10, 6]], bricks: row(7, 8, 24) }, { set: [[0, 2, 1]], ride: [[0, 0, "sway", 14, 1]], rocks: [[0, 27, 5]] }, { set: [[0, -4, 1], [-17, -4], [17, -4]], ride: [[1, 2, "spin", .7]], movers: [{ y: 48, r: 5, amp: 26, w: 1.2 }] }],
      tip: "Садовник-великан. Его надо выбить четыре раза" },

    { name: "Дауылпаз", place: "astana", curl: true, R: 34, line: 82, need: 5, throws: 8, drag: 0.9, set: [...ring(6, 15, .52), [0, 0]], rocks: [[-15, 30, 5.5, 1], [15, 30, 5.5, 1], [0, -26, 4.4, 1]],
      tip: "Барабаны отбрасывают сақа сильнее, чем он прилетел" },
    { name: "Пинбол", place: "astana", goal: "rico", curl: true, khan: true, R: 34, line: 82, need: 4, throws: 8, drag: 1, set: [[0, -14, 1], [-7, 0], [7, 0], [-17, -4], [17, -4], [0, 10]], rocks: [[-15, 14, 4.4, 1], [15, 14, 4.4, 1]], walls: [[-37, 60, -37, 16], [37, 60, 37, 16]],
      tip: "Стены, барабаны, и золотого можно толкать только другим асыком" },
    { name: "На время", place: "astana", goal: "clock", clock: 35, curl: true, R: 35, line: 80, need: 8, throws: 14, drag: 1.05, set: [...ring(8, 21), ...ring(3, 9, .5)],
      tip: "35 секунд на всё. Часы идут, пока вы целитесь" },
    { name: "Алихан", place: "astana", curl: true, R: 41, line: 88, duel: 8, sd: 1.5, tries: 9, drag: 2.29, small: .68, set: row(15, 5.25), rocks: [[-20, 52, 5, 1], [20, 52, 5, 1]],
      tip: "Чемпион столицы. 15 асыков, до 8, и барабаны на пути" },

    { name: "Көкпар", place: "uly", goal: "kazan", curl: true, R: 37, line: 82, need: 4, throws: 9, drag: 1.07, set: [[-18, 2], [-10, 9], [0, 12], [10, 9], [18, 2], [-5, 1], [5, 1]], pits: [[0, -14, 10]], movers: [{ run: 40, span: 130, ph: 0, y: 48, r: 4.6, horse: 1 }, { run: -34, span: 130, ph: 60, y: 60, r: 4.6, horse: 1 }],
      tip: "Как в көкпаре: забейте четыре асыка в казан. Берегитесь всадников" },
    { name: "Жеті қазына", place: "uly", bag: ["usual", "heavy", "light"], curl: true, R: 37, line: 84, need: 7, throws: 7, drag: 1.44, set: [[0, 12], [-21, 2], [-13, -8], [-5, 0, 3], [6, 0], [13, -8], [21, 2], [0, -14]], ride: [[1, 1, "lift", 6, 1.1], [6, 6, "lift", -6, 1.1]], flow: [[50, 62, 170]], gates: [[-20, 40, -12, -28, 5.5, 1]], pits: [[12, -27, 5]],
      tip: "Семь сокровищ степи: река, нора, шашу, казан и живые асыки в одном поле" },
    { name: "Ұлы хан", place: "uly", boss: true, curl: true, R: 38, line: 86, need: 5, throws: 13, drag: 0.5, kingK: 1.8, kingM: 2.9, set: [[0, -6, 1], [-16, 4], [16, 4]], bricks: row(5, 8, 22),
      stages: [{ set: [[0, -4, 1], [-14, 10, 3], [14, 10, 3], [0, 14]], flow: [[50, 64, 180]] }, { set: [[0, 6, 1]], rocks: [[-9, 61, 5], [0, 62, 5], [9, 61, 5]], gates: [[-21, 70, 0, -31, 5.5, 1], [21, 70, 0, -31, 5.5, 1]] }, { set: [[0, 0, 1], [0, 21], [18, -10], [-18, -10]], ride: [[1, 3, "spin", .7]], movers: [{ orb: [0, 61, 15], w: .8, ph: 0, r: 3.6, mill: 1 }, { orb: [0, 61, 15], w: .8, ph: PI, r: 3.6, mill: 1 }] }, { set: [[0, -2, 1]], ride: [[0, 0, "sway", 15, 1.1]], bricks: row(7, 8, 24) }],
      tip: "Хан степи пять раз меняет защиту. Выбейте его пять раз" },
    { name: "Последняя партия", foe: "Ата", place: "uly", curl: true, mix: true, R: 41, line: 88, duel: 8, sd: 2.4, tries: 10, m: 1.2, drag: 0.94, small: .68, set: row(15, 5.25),
      tip: "Сотый урок. 15 асыков, до 8, и Ата играет в полную силу" },

    { name: "Подарки", place: "jana", curl: true, R: 33, line: 80, need: 5, throws: 4, set: [[-16, -6], [-6, 4], [6, 4], [16, -6], [0, -12], [0, 16]], gifts: [[-15, 46, 1], [15, 46, 1], [0, 33, 3]],
      tip: "В красных коробках лишний бросок, в жёлтой хлопушка. Просто заденьте их" },
    { name: "Снеговики", place: "jana", curl: true, R: 33, line: 82, need: 5, throws: 5, skin: "snowman", set: [[-18, -4], [-9, 5], [0, -2], [9, 5], [18, -4], [0, -18]], bricks: [...row(5, 13, 42), ...row(4, 13, 54)].map(p => [p[0], p[1], 4.6]),
      tip: "Снеговики рассыпаются от сильного удара. Или бросьте навесом" },
    { name: "Вокруг ёлки", place: "jana", curl: true, R: 34, line: 82, need: 6, throws: 5, set: ring(8, 20, -1.18), fir: [0, 0, 7], rocks: [[0, 0, 7]], gifts: [[-20, 44, 2], [20, 44, 2]],
      tip: "Хоровод вокруг ёлки. В синей коробке сақа вырастает до конца броска" },
    { name: "Аяз ата", foe: "Аяз ата", place: "jana", curl: true, R: 37, line: 84, duel: 6, sd: 2.4, tries: 10, drag: 1.4, small: .82, set: row(11, 6.3), gifts: [[-16, 47, 2], [16, 47, 2], [0, 25, 3]],
      tip: "Дуэль до 6. Подарок достаётся тому, кто первым его заденет" },

    { name: "Жернов", place: "bazar", curl: true, R: 33, line: 82, need: 5, throws: 5, set: [[-15, -8], [-8, 2], [0, 8], [8, 2], [15, -8], [0, -14]], mills: [[0, 50, 13, 3]],
      tip: "Жернов крутится и уносит сақа. Возьмите поправку или бросьте навесом" },
    { name: "Гончарный ряд", place: "bazar", curl: true, goal: "keep", skin: "jug", R: 34, line: 82, need: 4, throws: 7, set: [[-23, 0], [-15, 11], [15, 11], [23, 0], [-15, -14], [15, -14]], bricks: [[-27, 46, 3.6], [27, 46, 3.6], [0, 4, 3.6]],
      tip: "Кувшины чужие: ни один нельзя разбить. Выбейте четверых мимо них" },
    { name: "Два жернова", place: "bazar", curl: true, khan: true, R: 34, line: 84, need: 5, throws: 7, set: [[0, -4, 1], [-14, 4], [14, 4], [-8, -14], [8, -14], [0, 14]], mills: [[-17, 53, 12, 4], [17, 53, 12, -4]],
      tip: "Два жернова крутятся навстречу. Попадёте на край, он подбросит сақа к середине" },
    { name: "Мельник", foe: "Мельник", place: "bazar", curl: true, R: 39, line: 87, duel: 7, sd: 2.7, tries: 8, drag: 1.4, small: .74, set: row(13, 5.7), mills: [[0, 60, 11, 3.4]],
      tip: "Дуэль до 7. Посередине вертится жернов, соперник к нему привык" },

    { name: "Колокол", place: "aral", curl: true, R: 33, line: 84, need: 4, throws: 5, set: [[-12, -4], [-4, 6], [4, 6], [12, -4], [0, -14]], bell: [-22, 62], doors: [[-34, 40, 34, 40]],
      tip: "Дорогу закрыла якорная цепь. Ударьте в колокол, и она упадёт" },
    { name: "Якоря", place: "aral", curl: true, wind: true, R: 34, line: 84, need: 5, throws: 6, set: [[-16, 0], [-8, -10], [0, 4], [8, -10], [16, 0], [0, -20]], rocks: [[-19, 44, 5], [19, 44, 5]], anchors: 1, gifts: [[0, 56, 1]],
      tip: "Ветер с сухого моря каждый раз другой. Между якорями лежит лишний бросок" },
    { name: "Старый корабль", place: "aral", curl: true, khan: true, R: 34, line: 86, need: 5, throws: 7, set: [[0, -8, 1], [-13, 0], [13, 0], [-7, 10], [7, 10], [0, -22]], bell: [22, 60], doors: [[-34, 38, 34, 38]], mills: [[-14, 60, 10, 3.4]], gifts: [[-30, 50, 2]],
      tip: "Колокол справа откроет цепь, а на жернове сақа уносит. Хан ждёт внутри" },
    { name: "Капитан", foe: "Капитан", place: "aral", curl: true, wind: true, R: 41, line: 88, duel: 8, sd: 2.4, tries: 9, drag: 1.4, small: .68, set: row(15, 5.25), rocks: [[-24, 54, 5], [24, 54, 5]], anchors: 1, gifts: [[0, 48, 2], [-12, 30, 3], [12, 30, 3]],
      tip: "Последняя дуэль, до 8. Ветер, якоря и подарки" },

    /* 113-136: the table, the pen, the rink, the underworld, the swing, the hares */
    { name: "Алып сақа", place: "dastar", saka: 1.9, curl: true, R: 36, line: 84, need: 18, throws: 4, small: 0.56, set: [[25, 0], [21.7, 12.5], [12.5, 21.7], [0, 25], [-12.5, 21.7], [-21.7, 12.5], [-25, 0], [-21.7, -12.5], [-12.5, -21.7], [0, -25], [12.5, -21.7], [21.7, -12.5], [14.8, 4.6], [7.2, 13.7], [-4.6, 14.8], [-13.7, 7.2], [-14.8, -4.6], [-7.2, -13.7], [4.6, -14.8], [13.7, -7.2], [5, 3.4], [-3.4, 5], [-5, -3.4], [3.4, -5]],
      tip: "Сақа сегодня великанская, а асыки мелкие. Бейте в самую гущу" },
    { name: "Бауырсаки", place: "dastar", skin: "baursak", curl: true, R: 34, line: 82, need: 5, throws: 6, small: 0.85, set: [[-14, -6], [0, -14], [14, -6], [-7, 6], [7, 6], [0, -3]], bricks: [[-20, 2, 3.6], [-13, 16, 3.6], [-4, 19, 3.6], [5, 19, 3.6], [14, 16, 3.6], [21, 1, 3.6]],
      tip: "Бауырсаки рассыпаются от удара. Пробейте дорогу к асыкам" },
    { name: "Крошка", place: "dastar", saka: 0.75, curl: true, R: 25, line: 74, need: 5, throws: 7, small: 0.55, set: [[-14, -4], [-7, 5], [0, -6], [7, 5], [14, -4], [0, 13], [-6, -14], [6, -14]], rocks: [[-24, 38, 3.2], [-8, 38, 3.2], [8, 38, 3.2], [24, 38, 3.2]], drag: 0.5, rs: "kese",
      tip: "Сақа маленькая и лёгкая. Зато пройдёт между пиалами" },
    { name: "Әже", foe: "Әже", place: "dastar", saka: 1.3, curl: true, R: 40, line: 88, duel: 9, sd: 2.6, tries: 8, drag: 1.6, small: 0.62, set: [[-37.6, 0], [-32.9, 0], [-28.2, 0], [-23.5, 0], [-18.8, 0], [-14.1, 0], [-9.4, 0], [-4.7, 0], [0, 0], [4.7, 0], [9.4, 0], [14.1, 0], [18.8, 0], [23.5, 0], [28.2, 0], [32.9, 0], [37.6, 0]], rocks: [[-22, 54, 4.4], [22, 54, 4.4]], rs: "kese",
      tip: "Дуэль до 9. Сақа у обоих большая, а промахов әже не прощает" },

    { name: "Загон", place: "qora", goal: "fold", curl: true, R: 26, line: 84, need: 3, throws: 5, drag: 1.6, set: [[-22, 36], [-12, 42], [0, 38], [12, 42], [22, 36]], pools: [[0, 0, 22, 3]],
      tip: "Всё наоборот: асыки снаружи, их надо загнать в круг. На сене они сами остановятся" },
    { name: "Калитка", place: "qora", goal: "fold", curl: true, R: 27, line: 86, need: 4, throws: 8, drag: 1.3, set: [[-15, 44], [-5, 38], [5, 38], [15, 44], [0, 50]], walls: [[-28, 4, -24, -14], [28, 4, 24, -14], [-24, -14, -9, -28], [24, -14, 9, -28], [-9, -28, 9, -28], [-28, 4, -20, 24], [28, 4, 20, 24]], pools: [[0, 0, 23, 3]],
      tip: "Вокруг загона забор, вход один. Загоните через него четверых" },
    { name: "Волк", place: "qora", goal: "fold", curl: true, R: 27, line: 85, need: 3, throws: 8, drag: 1.6, set: [[-9, 35, 2], [4, 37], [14, 44], [24, 37], [-20, 45], [0, 50]], pools: [[0, 0, 24, 3]],
      tip: "Белый асык здесь волк. Загоните троих, но не пустите волка в круг" },
    { name: "До темноты", place: "qora", goal: "fold", clock: 55, curl: true, R: 26, line: 85, need: 5, throws: 14, drag: 1.5, set: [[-20, 38], [-10, 46], [0, 38], [10, 46], [20, 38], [0, 54]], pools: [[0, 0, 22, 3]],
      tip: "Загоните пятерых, пока не стемнело. Время идёт и во время броска" },

    { name: "Во льду", place: "medeu", curl: true, R: 34, line: 82, need: 4, throws: 6, drag: 2, set: [[-16, -6, 4], [-8, 8, 4], [0, -10, 4], [8, 8, 4], [16, -6, 4]],
      tip: "Асыки вмёрзли в лёд. Первый удар разбивает лёд, второй выбивает асык" },
    { name: "Ледяной щит", place: "medeu", curl: true, khan: true, R: 35, line: 84, need: 4, throws: 7, drag: 2, set: [[0, -6, 1], [-15, -12], [15, -12], [-10, 8, 4], [0, 14, 4], [10, 8, 4]],
      tip: "Хан спрятался за льдом. Разбейте щит или обойдите его закруткой" },
    { name: "Рикошет от льда", place: "medeu", goal: "one", curl: true, R: 32, line: 82, need: 3, throws: 1, drag: 1, set: [[-14, 6, 4], [14, 6, 4], [-5, -4], [5, -4], [0, -16], [-14, -14], [14, -14]], sol: [-8, 0.113, 1],
      tip: "Один бросок, трое наружу. Лёд не сдвинуть, зато от него можно отскочить" },
    { name: "Айсұлу", foe: "Айсұлу", place: "medeu", curl: true, R: 39, line: 86, duel: 6, sd: 2.6, tries: 8, drag: 3, small: 0.76, set: [[-32, 0], [-25.6, 0, 4], [-19.2, 0], [-12.8, 0, 4], [-6.4, 0], [0, 0, 4], [6.4, 0], [12.8, 0, 4], [19.2, 0], [25.6, 0, 4], [32, 0]],
      tip: "Дуэль до 6 на гладком льду. Половина асыков вмёрзла, разбивайте лёд с умом: дальше ход Айсұлу" },

    { name: "Связка", place: "jerasty", curl: true, R: 34, line: 82, need: 6, throws: 5, set: [[-20, 8], [-14, -12], [-5, 12], [-3, -6], [6, 3], [8, -16], [21, 6], [17, -9]], ropes: [[0, 1, 1.6], [2, 3, 1.7], [4, 5, 1.6], [6, 7, 1.9]],
      tip: "Асыки связаны по двое. Выбьете одного, верёвка утянет и второго" },
    { name: "Караван", place: "jerasty", curl: true, R: 35, line: 82, need: 7, throws: 4, drag: 1.1, set: [[-25, 8], [-18, -3], [-9, 2], [0, -6], [9, 3], [18, -3], [25, 8]], ropes: [[0, 1, 1.7], [1, 2, 1.8], [2, 3, 1.8], [3, 4, 1.8], [4, 5, 1.8], [5, 6, 1.7]],
      tip: "Весь караван на одной верёвке. Вылетевший уводит за собой соседей" },
    { name: "Цепи хана", place: "jerasty", curl: true, khan: true, R: 35, line: 84, need: 4, throws: 8, set: [[0, -4, 1], [-20, 8, 4], [20, 8, 4], [-12, -16], [12, -16], [0, 14]], ropes: [[0, 1, 1.5], [0, 2, 1.5]],
      tip: "Хан привязан к двум ледяным глыбам. Пока лёд цел, далеко он не улетит" },
    { name: "Бапы хан", place: "jerasty", boss: true, curl: true, R: 36, line: 84, need: 3, throws: 13, kingK: 1.45, kingM: 1.9, set: [[0, 4, 1], [-15, -4], [15, -4]], ropes: [[0, 1, 1.7], [0, 2, 1.7]], stages: [{ set: [[0, 4, 1], [-15, -2, 4], [15, -2, 4]], ropes: [[0, 1, 1.8], [0, 2, 1.8]], rocks: [[-22, 26, 4.4], [22, 26, 4.4]] }, { set: [[0, 4, 1], [-17, -8], [17, -8]], ropes: [[0, 1, 1.8], [0, 2, 1.8]], movers: [{ orb: [0, 56, 15], w: 0.8, ph: 0, r: 4.2 }] }],
      tip: "Хозяин подземелья, три части. У него каждый раз новая стража на верёвке" },

    { name: "Батут", place: "altyb", curl: true, R: 32, line: 84, need: 6, throws: 4, set: [[-15, 2], [-5, 8], [5, 8], [15, 2], [-8, -10], [8, -10]], rocks: [[-32, 41, 4.4], [-24, 41, 4.4], [-16, 41, 4.4], [-8, 41, 4.4], [0, 41, 4.4], [8, 41, 4.4], [16, 41, 4.4], [24, 41, 4.4], [32, 41, 4.4]], jumps: [[-16, 60, 6.5, 44], [0, 60, 6.5, 44], [16, 60, 6.5, 44]], rs: "stump",
      tip: "Каменный пояс не обойти. Прокатите сақа по батуту, и она перелетит" },
    { name: "Прыг-скок", place: "altyb", goal: "order", curl: true, R: 32, line: 86, need: 4, throws: 9, set: [[-12, 10, 0, 1], [12, 10, 0, 2], [-12, -10, 0, 3], [12, -10, 0, 4]], rocks: [[-32, 42, 4.4], [-24, 42, 4.4], [-16, 42, 4.4], [-8, 42, 4.4], [0, 42, 4.4], [8, 42, 4.4], [16, 42, 4.4], [24, 42, 4.4], [32, 42, 4.4]], jumps: [[-16, 60, 6.5, 44], [0, 60, 6.5, 44], [16, 60, 6.5, 44]], rs: "stump",
      tip: "Выбивайте по номерам. Батут выбирайте тот, что напротив нужного асыка" },
    { name: "Не разбуди белого", place: "altyb", goal: "white", curl: true, R: 35, line: 84, need: 4, throws: 5, set: [[0, 14, 2], [-11, -4], [11, -4], [0, -18], [-5, -12]], jumps: [[0, 36, 6, 26], [-20, 48, 5, 44], [20, 48, 5, 44]], rocks: [[-14, 27, 4], [14, 27, 4], [-24, 20, 4], [24, 20, 4]], rs: "stump",
      tip: "Белый спит у входа. Перелетите через него с батута и выбейте четверых" },
    { name: "Акробат", foe: "Акробат", place: "altyb", curl: true, R: 39, line: 88, duel: 7, sd: 2.4, tries: 9, drag: 1.3, small: 0.74, set: [[-34.2, 0], [-28.5, 0], [-22.8, 0], [-17.1, 0], [-11.4, 0], [-5.7, 0], [0, 0], [5.7, 0], [11.4, 0], [17.1, 0], [22.8, 0], [28.5, 0], [34.2, 0]], rocks: [[-9, 52, 4.6], [0, 52, 4.6], [9, 52, 4.6]], jumps: [[0, 67, 5.5, 34]], rs: "stump",
      tip: "Дуэль до 7. Акробат знает, как летать с батута. А вы?" },

    { name: "Зайцы", place: "qoyan", curl: true, R: 33, line: 80, need: 6, throws: 5, set: [[-19, 4, 5], [-10, -12, 5], [0, 4, 5], [10, -12, 5], [19, 4, 5], [0, -22, 5], [-9, 16, 5], [9, 16, 5]],
      tip: "Заяц отпрыгивает, когда сақа подкатывается. Прыгает он один раз за бросок" },
    { name: "Заячья семья", place: "qoyan", goal: "white", curl: true, R: 35, line: 82, need: 5, throws: 7, set: [[0, -6, 2], [-20, 4, 5], [20, 4, 5], [-10, 10, 5], [10, 10, 5], [0, -22, 5]],
      tip: "Белый зайчонок ещё мал, он не прыгает и должен остаться в круге" },
    { name: "Врассыпную", place: "qoyan", goal: "one", curl: true, R: 32, line: 82, need: 5, throws: 1, drag: 0.6, set: [[-9, 18, 5], [9, 14, 5], [-22, 8, 5], [-4, -4], [4, -8], [22, -4, 5], [-12, -16, 5], [12, -20, 5]], sol: [-16, 0.216, 1],
      tip: "Один бросок, пятеро наружу. Зайцы сами разбегутся, если их вспугнуть" },
    { name: "Лиса", foe: "Лиса", place: "qoyan", curl: true, R: 39, line: 86, duel: 7, sd: 2.3, tries: 9, drag: 1.2, small: 0.76, set: [[-34.8, 0], [-29, 0, 5], [-23.2, 0], [-17.4, 0], [-11.6, 0, 5], [-5.8, 0], [0, 0], [5.8, 0, 5], [11.6, 0], [17.4, 0], [23.2, 0, 5], [29, 0], [34.8, 0]],
      tip: "Дуэль до 7. Лиса охотится на зайцев и знает, куда они прыгают" },

    /* 137-160: the gates of Turkestan, the pass, the stone figures, the hill, Aldar Kose, the ants */
    { name: "Ворота города", place: "turki", curl: true, R: 33, line: 84, need: 5, throws: 6, set: [[-13, -6], [-5, -15], [5, -15], [13, -6], [0, -4], [-22, -12], [22, -12]], bars: [[-50, 40, -14, 40, 0, 0, 0], [14, 40, 50, 40, 0, 0, 0], [-14, 40, 14, 40, 3.4, 0.5, 0]], drag: 0.7, small: 0.85,
      tip: "Ворота открываются и закрываются. Дождитесь, когда створки разойдутся, и бросайте" },
    { name: "Двое ворот", place: "turki", goal: "order", curl: true, R: 33, line: 86, need: 4, throws: 9, set: [[-14, 6, 0, 1], [14, 6, 0, 2], [-14, -10, 0, 3], [14, -10, 0, 4]], bars: [[-50, 42, -28, 42, 0, 0, 0], [-28, 42, -3, 42, 3.4, 0.5, 0], [3, 42, 28, 42, 3.4, 0.5, 0.5], [28, 42, 50, 42, 0, 0, 0]], rocks: [[0, 42, 3.4]],
      tip: "Выбивайте по номерам. Ворота открываются по очереди, слева и справа" },
    { name: "Тайказан", place: "turki", goal: "kazan", curl: true, R: 36, line: 84, need: 3, throws: 9, drag: 1.1, set: [[-14, 8], [-5, 12], [5, 12], [14, 8], [-9, 2], [9, 2]], pits: [[0, -12, 11]], bars: [[-13, 46, 13, 46, 2.8, 0.55, 0]],
      tip: "Загоните троих в большой казан. Прямой путь то открыт, то закрыт" },
    { name: "Страж", foe: "Страж", place: "turki", curl: true, R: 39, line: 88, duel: 7, sd: 2.6, tries: 8, drag: 1.1, small: 0.74, set: [[-34.2, 0], [-28.5, 0], [-22.8, 0], [-17.1, 0], [-11.4, 0], [-5.7, 0], [0, 0], [5.7, 0], [11.4, 0], [17.1, 0], [22.8, 0], [28.5, 0], [34.2, 0]], bars: [[-50, 52, -17, 52, 0, 0, 0], [-17, 52, 17, 52, 3, 0.6, 0], [17, 52, 50, 52, 0, 0, 0]],
      tip: "Дуэль до 7. Страж знает, когда открываются его ворота" },

    { name: "Снежный ком", place: "asu", grow: 0.011, curl: true, R: 34, line: 88, need: 8, throws: 4, drag: 1.1, set: [[14, 7.7], [0.4, 16], [-13.7, 8.3], [-14, -7.7], [-0.4, -16], [13.7, -8.3], [7, 0], [0, 7], [-7, 0], [0, -7]],
      tip: "Сақа катится по снегу и растёт. Чем длиннее путь, тем тяжелее удар" },
    { name: "Обвал", place: "asu", grow: 0.012, curl: true, R: 35, line: 90, need: 7, throws: 4, skin: "snowman", set: [[12.9, 5.5], [5.3, 13], [-5.5, 12.9], [-13, 5.3], [-12.9, -5.5], [-5.3, -13], [5.5, -12.9], [13, -5.3]], bricks: [[-26, 44, 4.6], [-13, 46, 4.6], [0, 44, 4.6], [13, 46, 4.6], [26, 44, 4.6]],
      tip: "Снеговики на пути рассыпаются, а ком растёт дальше. Выбейте семерых за четыре броска" },
    { name: "Снежный великан", place: "asu", grow: 0.012, khan: true, kingK: 2, kingM: 6, curl: true, R: 35, line: 90, need: 4, throws: 6, set: [[0, 0, 1], [-17, -8], [17, -8], [-10, 14], [10, 14]], drag: 1.4,
      tip: "Великан тяжёлый, лёгкий удар его не сдвинет. Бейте с разгона" },
    { name: "Барыс", foe: "Барыс", place: "asu", grow: 0.008, curl: true, R: 41, line: 90, duel: 8, sd: 2.5, tries: 8, drag: 2, small: 0.68, set: [[-36.75, 0], [-31.5, 0], [-26.25, 0], [-21, 0], [-15.75, 0], [-10.5, 0], [-5.25, 0], [0, 0], [5.25, 0], [10.5, 0], [15.75, 0], [21, 0], [26.25, 0], [31.5, 0], [36.75, 0]], rocks: [[-16, 58, 4.6], [16, 58, 4.6]],
      tip: "Дуэль до 8. Снежный барыс охотится на перевале с рождения" },

    { name: "Каменная стража", place: "balbal", curl: true, R: 31, line: 82, need: 4, throws: 6, set: [[0, 0], [-7, -11], [7, -11], [-21, -4], [21, -4], [-12, 17, 6], [12, 17, 6]], drag: 0.7, small: 0.85,
      tip: "Балбалы тяжёлые: их можно подвинуть, но в счёт они не идут" },
    { name: "Хан и камни", place: "balbal", khan: true, curl: true, R: 33, line: 84, need: 3, throws: 6, set: [[0, 2, 1], [-20, -6], [20, -6], [-9, -14], [9, -14], [-13, 12, 6], [13, 12, 6]], drag: 0.7, small: 0.85, kingM: 2,
      tip: "Выбейте хана, а каменных стражей обойдите сбоку" },
    { name: "Толкни камень", place: "balbal", goal: "one", curl: true, R: 31, line: 82, need: 3, throws: 1, drag: 0.65, set: [[4, 9, 6], [-7, 5, 6], [-3, 18, 6], [8, -20], [-8, -11], [18, -10], [-20, 0], [6, -8], [18, 4]], sol: [16, 0.058, 1],
      tip: "Один бросок, трое наружу. Каменная фигура тоже может кого-нибудь толкнуть" },
    { name: "Балбал", foe: "Балбал", place: "balbal", curl: true, R: 39, line: 86, duel: 7, sd: 2.6, tries: 8, drag: 1, small: 0.68, set: [[-34.2, 0], [-28.5, 0], [-22.8, 0], [-17.1, 0], [-11.4, 0], [-5.7, 0], [0, 0], [5.7, 0], [11.4, 0], [17.1, 0], [22.8, 0], [28.5, 0], [34.2, 0], [-18, 20, 6], [18, 20, 6]], need: 7,
      tip: "Дуэль до 7. Два камня стоят перед кругом и мешают обоим" },

    { name: "Горка", place: "syrg", climb: 42, curl: true, R: 33, line: 82, need: 4, throws: 8, set: [[-14, -10], [0, -14], [14, -10], [-7, 0], [7, 0], [0, 10]], drag: 0.8,
      tip: "Поле идёт в гору, и всё, что не долетело, катится обратно. Бросайте сильнее" },
    { name: "Туда и обратно", place: "syrg", climb: 42, curl: true, R: 34, line: 80, need: 6, throws: 5, set: [[-14, -16], [0, -21], [14, -16], [-13, 21], [0, 25], [13, 21], [0, -6]], drag: 0.7, small: 0.85,
      tip: "Сақа докатится до верха и вернётся. По пути назад она тоже выбивает" },
    { name: "Ледяной жёлоб", place: "syrg", climb: 44, khan: true, curl: true, R: 33, line: 86, need: 4, throws: 7, set: [[0, -12, 1], [-10, -4], [10, -4], [-5, 8], [5, 8]], pools: [[0, 52, 11, 1]], rocks: [[-16, 40, 4.6], [16, 40, 4.6]],
      tip: "Разгонитесь по льду между камнями, и сақа долетит до хана на вершине" },
    { name: "Саночник", foe: "Саночник", place: "syrg", climb: 42, curl: true, R: 40, line: 86, duel: 7, sd: 2.6, tries: 8, drag: 1.2, small: 0.74, set: [[-34.8, 0], [-29, 0], [-23.2, 0], [-17.4, 0], [-11.6, 0], [-5.8, 0], [0, 0], [5.8, 0], [11.6, 0], [17.4, 0], [23.2, 0], [29, 0], [34.8, 0]],
      tip: "Дуэль до 7 на снежной горке. Слабый бросок вернётся к вам" },

    { name: "Всё наоборот", place: "aldar", mirror: 1, curl: true, R: 33, line: 80, need: 4, throws: 6, set: [[-15, -4], [-6, 4], [0, -10], [6, 4], [15, -4], [0, 14]], drag: 0.8,
      tip: "Алдар Көсе заколдовал прицел: право и лево поменялись местами" },
    { name: "Пять тақия", place: "aldar", goal: "hat", khan: true, swaps: 9, curl: true, R: 33, line: 78, need: 1, throws: 3, set: [[-20, 0], [-10, 5], [0, 0, 1], [10, 5], [20, 0]],
      tip: "Следите за золотым, пока Алдар переставляет тақия, и выбейте его одним из трёх бросков" },
    { name: "Хитрый мешок", place: "aldar", bag: ["heavy", "light", "lead", "usual"], mirror: 1, curl: true, khan: true, R: 34, line: 82, need: 4, throws: 7, set: [[0, -6, 1], [-14, 2], [14, 2], [-7, 12], [7, 12], [0, -18]], rocks: [[-14, 42, 4.4], [14, 42, 4.4]],
      tip: "Сақа достаётся из мешка каждый раз другая, и прицел снова наоборот" },
    { name: "Алдар Көсе", foe: "Алдар Көсе", place: "aldar", mirror: 1, curl: true, R: 40, line: 86, duel: 7, sd: 2.6, tries: 8, drag: 1.3, small: 0.74, set: [[-34.8, 0], [-29, 0], [-23.2, 0], [-17.4, 0], [-11.6, 0], [-5.8, 0], [0, 0], [5.8, 0], [11.6, 0], [17.4, 0], [23.2, 0], [29, 0], [34.8, 0]],
      tip: "Дуэль до 7 с перевёрнутым прицелом. Обхитрите хитреца" },

    { name: "Муравьиная тропа", place: "qumyr", curl: true, small: 0.72, saka: 0.85, R: 33, line: 80, need: 7, throws: 5, drag: 0.8, set: [[-25.6, 5], [-19.2, -5], [-12.8, 5], [-6.4, -5], [0, 5], [6.4, -5], [12.8, 5], [19.2, -5], [25.6, 5]], ride: [[0, 8, "sway", 7, 0.8]],
      tip: "Вы стали размером с муравья. Асыки качаются на спинах, ловите момент" },
    { name: "Живая река", place: "qumyr", curl: true, small: 0.72, saka: 0.85, R: 33, line: 86, need: 5, throws: 6, drag: 0.65, set: [[14, 0], [9.9, 9.9], [0, 14], [-9.9, 9.9], [-14, 0], [-9.9, -9.9], [0, -14], [9.9, -9.9]], flow: [[42, 52, 80], [58, 68, -80]],
      tip: "Две тропы несут сақа в разные стороны. Берите поправку" },
    { name: "Муравьиная царица", place: "qumyr", khan: true, curl: true, small: 0.72, saka: 1, kingK: 1.3, kingM: 1.4, R: 34, line: 84, need: 4, throws: 7, drag: 0.8, set: [[0, 0, 1], [15, 0], [10.6, 10.6], [0, 15], [-10.6, 10.6], [-15, 0], [-10.6, -10.6], [0, -15], [10.6, -10.6]], ride: [[1, 8, "spin", 0, 0.5]],
      tip: "Царица в середине, вокруг неё кружит свита. Выбейте царицу и ещё троих" },
    { name: "Богатырь муравьёв", foe: "Богатырь муравьёв", place: "qumyr", curl: true, small: 0.62, saka: 0.9, R: 39, line: 84, duel: 9, sd: 2.5, tries: 8, drag: 1.2, set: [[-36, 0], [-31.5, 0], [-27, 0], [-22.5, 0], [-18, 0], [-13.5, 0], [-9, 0], [-4.5, 0], [0, 0], [4.5, 0], [9, 0], [13.5, 0], [18, 0], [22.5, 0], [27, 0], [31.5, 0], [36, 0]], flow: [[50, 60, 80]],
      tip: "Дуэль до 9. Он поднимает груз тяжелее себя, а промахивается редко" },

    /* 161-184: the race, football, inside a clock, the seven strings, the bird and the dragon */
    { name: "Байга", place: "baiga", curl: true, R: 34, line: 82, need: 6, throws: 5, small: 0.85, drag: 0.8, set: [[18, 0], [11.2, 14.1], [-4, 17.5], [-16.2, 7.8], [-16.2, -7.8], [-4, -17.5], [11.2, -14.1]], ride: [[0, 6, "race", [23, 15], 0.55, 0.898]],
      tip: "Асыки скачут по кругу. Цельтесь туда, где они будут, а не туда, где они сейчас" },
    { name: "Три сақа", place: "baiga", curl: true, R: 34, line: 84, need: 7, throws: 4, small: 0.85, drag: 0.8, set: [[-22, -4], [-14, -10], [-5, -14], [5, -14], [14, -10], [22, -4], [0, 0], [-11, 3], [11, 3]], gifts: [[-16, 46, 4], [0, 50, 4], [16, 46, 4]],
      tip: "Фиолетовый подарок делает из одной сақа три. Заденьте его по дороге к кругу" },
    { name: "Лидер скачки", place: "baiga", khan: true, curl: true, R: 34, line: 84, need: 4, throws: 6, small: 0.85, drag: 0.8, set: [[0, 0, 1], [18, 0], [11.2, 14.1], [-4, 17.5], [-16.2, 7.8], [-16.2, -7.8], [-4, -17.5], [11.2, -14.1]], ride: [[0, 0, "race", [14, 9], -0.7, 0], [1, 7, "race", [24, 16], 0.5, 0.898]],
      tip: "Хан скачет навстречу всем. Подождите, пока он подойдёт ближе" },
    { name: "Тұлпар", foe: "Тұлпар", place: "baiga", curl: true, R: 40, line: 88, duel: 8, sd: 3, tries: 8, drag: 1.15, small: 0.68, set: [[-36.75, 0], [-31.5, 0], [-26.25, 0], [-21, 0], [-15.75, 0], [-10.5, 0], [-5.25, 0], [0, 0], [5.25, 0], [10.5, 0], [15.75, 0], [21, 0], [26.25, 0], [31.5, 0], [36.75, 0]], movers: [{ run: 46, span: 130, ph: 0, y: 56, r: 4.6, horse: 1 }, { run: 46, span: 130, ph: 65, y: 56, r: 4.6, horse: 1 }], gifts: [[-14, 46, 4], [14, 46, 4]],
      tip: "Дуэль до 8. Кони бегут через поле, а подарки делают из одной сақа три" },

    { name: "Пенальти", place: "dop", goal: "gol", post: 14, curl: true, R: 33, line: 80, need: 3, throws: 6, set: [[-12, 6, 7], [0, 2, 7], [12, 6, 7]], rocks: [[-17, -33, 2.6], [17, -33, 2.6]], rs: "post",
      tip: "Забейте три мяча. Мяч должен вылететь между штангами на дальней стороне круга" },
    { name: "Вратарь", place: "dop", goal: "gol", post: 15, curl: true, R: 33, line: 80, need: 3, throws: 8, set: [[-12, 6, 7], [0, 2, 7], [12, 6, 7]], rocks: [[-18, -33, 2.6], [18, -33, 2.6]], movers: [{ y: -28, r: 4.4, amp: 11, w: 1.5, ph: 0, keeper: 1 }], rs: "post",
      tip: "Вратарь бегает от штанги к штанге. Бейте в пустой угол" },
    { name: "Стенка", place: "dop", goal: "gol", post: 17, curl: true, R: 33, line: 82, need: 3, throws: 8, set: [[-12, -1, 7], [0, -9, 7], [12, -1, 7], [0, 17, 6]], rocks: [[-20, -32, 2.6], [20, -32, 2.6]], rs: "post",
      tip: "Перед мячами стоят каменные защитники. Обведите их закруткой" },
    { name: "Форвард", foe: "Форвард", place: "dop", curl: true, R: 40, line: 86, duel: 7, sd: 2.5, tries: 8, drag: 1.2, small: 0.74, set: [[-34.8, 0], [-29, 0], [-23.2, 0, 7], [-17.4, 0], [-11.6, 0], [-5.8, 0], [0, 0, 7], [5.8, 0], [11.6, 0], [17.4, 0], [23.2, 0, 7], [29, 0], [34.8, 0]],
      tip: "Дуэль до 7. Среди асыков лежат мячи, они катятся дальше всех" },

    { name: "Внутри часов", place: "sagat", curl: true, R: 33, line: 86, need: 5, throws: 7, small: 0.85, drag: 0.7, set: [[-14, -4], [-6, -12], [6, -12], [14, -4], [0, -2], [0, -22]], arms: [[0, 56, 10, 1.1, 0]],
      tip: "Стрелка крутится и толкает всё, что встретит. Поймайте миг, когда путь свободен" },
    { name: "Две стрелки", place: "sagat", curl: true, R: 34, line: 84, need: 6, throws: 6, small: 0.85, drag: 0.8, set: [[22, 6.8], [12.5, 19.3], [-2.9, 22.8], [-16.9, 15.6], [-23, 1.1], [-18.3, -13.9], [-5.1, -22.4], [10.5, -20.5], [21.2, -8.9]], arms: [[0, 0, 16, 1.6, 0], [0, 0, 11, -0.7, 1]], rocks: [[0, 0, 3.4]],
      tip: "Быстрая и медленная стрелки ходят внутри круга и подталкивают выбитых" },
    { name: "Маятник", place: "sagat", khan: true, curl: true, R: 34, line: 84, need: 5, throws: 6, small: 0.9, drag: 0.8, set: [[0, -4, 1], [-14, 2], [14, 2], [-8, -14], [8, -14], [0, -20]], movers: [{ y: 24, r: 5.4, amp: 20, w: 2, ph: 0, pend: 1 }],
      tip: "Маятник качается перед ханом. Проскочите у него за спиной" },
    { name: "Часовщик", foe: "Часовщик", place: "sagat", curl: true, R: 39, line: 88, duel: 8, sd: 2.4, tries: 8, drag: 1.3, small: 0.68, set: [[-35.7, 0], [-30.6, 0], [-25.5, 0], [-20.4, 0], [-15.3, 0], [-10.2, 0], [-5.1, 0], [0, 0], [5.1, 0], [10.2, 0], [15.3, 0], [20.4, 0], [25.5, 0], [30.6, 0], [35.7, 0]], arms: [[-17, 60, 10, 1.6, 0], [17, 60, 10, -1.6, 3.142]],
      tip: "Дуэль до 8. Две стрелки крутятся навстречу друг другу, между ними есть проход" },

    { name: "Три струны", place: "jetigen", curl: true, R: 33, line: 86, need: 5, throws: 10, small: 0.85, drag: 0.8, set: [[-12, -4], [-4, 6], [4, 6], [12, -4], [0, -12]], pads: [[-16, 62], [0, 56], [16, 62]], doors: [[-50, 40, 50, 40]],
      tip: "Прокатите сақа по трём пластинам слева направо, и дверь откроется. Они запоминают, что вы уже сыграли" },
    { name: "Мелодия", place: "jetigen", goal: "order", curl: true, R: 33, line: 84, need: 5, throws: 8, small: 0.9, drag: 0.8, set: [[-14, 6, 0, 1], [14, 6, 0, 2], [0, -2, 0, 3], [-14, -12, 0, 4], [14, -12, 0, 5]], rocks: [[-18, 40, 4.4], [18, 40, 4.4]],
      tip: "Пять нот по порядку. Выбивайте асыки по номерам, как будто играете кюй" },
    { name: "Тихая комната", place: "jetigen", goal: "exact", curl: true, R: 34, line: 84, need: 3, throws: 6, small: 0.9, drag: 0.8, set: [[-17, -6], [-6, -12], [6, -12], [17, -6], [-9, 4], [9, 4], [0, 16]],
      tip: "Кувшины звенят от любого удара. Выбейте четверых и не разбейте ни одного" },
    { name: "Күйші", foe: "Күйші", place: "jetigen", curl: true, R: 39, line: 86, duel: 7, sd: 2.5, tries: 8, drag: 1.2, small: 0.74, set: [[-34.2, 0], [-28.5, 0], [-22.8, 0], [-17.1, 0], [-11.4, 0], [-5.7, 0], [0, 0], [5.7, 0], [11.4, 0], [17.1, 0], [22.8, 0], [28.5, 0], [34.2, 0]], pools: [[-16, 60, 8.5, 1], [16, 60, 8.5, 2]],
      tip: "Дуэль до 7. Музыкант слышит, куда покатится сақа. Слева лёд, справа песок" },

    { name: "Взмах крыла", place: "samuryq", curl: true, R: 33, line: 84, need: 5, throws: 6, small: 0.85, drag: 0.8, set: [[-15, -4], [-6, 4], [0, -10], [6, 4], [15, -4], [0, 14]], gust: [3, 0.5, 150, 0],
      tip: "Большая птица машет крыльями и сносит сақа. Бросайте, когда крылья подняты и ветра нет" },
    { name: "Золотое яйцо", place: "samuryq", goal: "white", curl: true, R: 35, line: 84, need: 5, throws: 7, small: 0.9, drag: 0.8, set: [[0, -2, 2], [-17, 2], [17, 2], [-11, -14], [11, -14], [0, -22]], gust: [3.4, 0.45, -130, 0], egg: 1,
      tip: "Яйцо Самұрық должно остаться в гнезде. Выбейте остальных и берегитесь ветра" },
    { name: "Полёт", place: "samuryq", hop: 1, curl: true, R: 33, line: 84, need: 5, throws: 6, small: 0.9, drag: 0.8, set: [[-14, -2], [-5, 8], [5, 8], [14, -2], [0, -12], [0, 0]], pits: [[-14, 46, 8], [4, 48, 9], [20, 44, 7]],
      tip: "Сегодня сақа летит на спине птицы и садится, пролетев долгий путь. Сила решает, где" },
    { name: "Самұрық", boss: true, place: "samuryq", curl: true, R: 36, line: 86, need: 3, throws: 9, kingK: 1.4, kingM: 1.6, gust: [3, 0.45, 130, 0], set: [[0, -4, 1], [-15, 4], [15, 4], [-9, -15], [9, -15]], stages: [{ set: [[0, -4, 1], [-14, 8], [0, 13], [14, 8]], gust: [2.6, 0.5, -150, 0] }, { set: [[0, -10, 1], [-12, 0], [12, 0]], gust: [2.2, 0.5, 170, 0] }],
      tip: "Три части. С каждой ветер от крыльев сильнее и дует с другой стороны" },

    { name: "Хвост дракона", place: "aidahar", curl: true, R: 33, line: 88, need: 5, throws: 6, small: 0.85, drag: 0.8, set: [[-14, -4], [-6, 6], [0, -8], [6, 6], [14, -4], [0, -20]], movers: [{ snake: [52, 7, 30, 120], ph: 0, r: 4.4, coil: 1, head: 1 }, { snake: [52, 7, 30, 120], ph: -7.4, r: 4.05, coil: 1 }, { snake: [52, 7, 30, 120], ph: -14.8, r: 3.7, coil: 1 }, { snake: [52, 7, 30, 120], ph: -22.2, r: 3.35, coil: 1 }, { snake: [52, 7, 30, 120], ph: -29.6, r: 3, coil: 1 }, { snake: [52, 7, 30, 120], ph: -37, r: 2.65, coil: 1 }],
      tip: "Хвост ползёт поперёк дороги. Проскочите за ним или до него" },
    { name: "Огненное дыхание", place: "aidahar", curl: true, R: 34, line: 86, need: 5, throws: 6, small: 0.85, drag: 0.8, set: [[-16, -4], [-8, -12], [0, -3], [8, -12], [16, -4], [0, -20]], bars: [[-50, 44, -14, 44, 3.2, 0.6, 0], [-14, 44, 14, 44, 3.2, 0.6, 0.33], [14, 44, 50, 44, 3.2, 0.6, 0.66]],
      tip: "Три огненные стены гаснут по очереди. Бросайте туда, где погасло" },
    { name: "Семь голов", place: "aidahar", khan: true, curl: true, R: 36, line: 86, need: 7, throws: 4, small: 0.9, drag: 0.8, kingK: 1.05, kingM: 1.3, set: [[-24, 2, 1], [-17, -9, 1], [-9, -16, 1], [0, -19, 1], [9, -16, 1], [17, -9, 1], [24, 2, 1]],
      tip: "Семь золотых голов стоят дугой. Выбейте все семь" },
    { name: "Айдаһар", boss: true, place: "aidahar", curl: true, R: 37, line: 88, need: 3, throws: 12, kingK: 1.4, kingM: 1.6, set: [[0, -4, 1], [-16, 2], [16, 2]], movers: [{ snake: [55, 5, 24, 130], ph: 0, r: 4, coil: 1, head: 1 }, { snake: [55, 5, 24, 130], ph: -7.4, r: 3.65, coil: 1 }, { snake: [55, 5, 24, 130], ph: -14.8, r: 3.3, coil: 1 }, { snake: [55, 5, 24, 130], ph: -22.2, r: 2.95, coil: 1 }], stages: [{ set: [[0, -4, 1], [-15, 4], [15, 4]], movers: [{ snake: [55, 6, -30, 130], ph: 0, r: 4, coil: 1, head: 1 }, { snake: [55, 6, -30, 130], ph: 7.4, r: 3.7, coil: 1 }, { snake: [55, 6, -30, 130], ph: 14.8, r: 3.4, coil: 1 }, { snake: [55, 6, -30, 130], ph: 22.2, r: 3.1, coil: 1 }, { snake: [55, 6, -30, 130], ph: 29.6, r: 2.8, coil: 1 }] }, { set: [[0, 0, 1]], movers: [{ orb: [0, 0, 20], w: 0.8, ph: 0, r: 4, coil: 1, head: 1 }, { orb: [0, 0, 20], w: 0.8, ph: 0.42, r: 3.7, coil: 1 }, { orb: [0, 0, 20], w: 0.8, ph: 0.84, r: 3.4, coil: 1 }, { orb: [0, 0, 20], w: 0.8, ph: 1.26, r: 3.1, coil: 1 }] }], small: 0.85, drag: 0.8,
      tip: "Три части. Сначала дракон охраняет дорогу, а в конце обвивает своё сокровище" },

    /* 185-212: the circus, the clouds, under water, the shelf of toys, the nine hollows, the night sky and home */
    { name: "Пушка", place: "sirk", curl: true, R: 33, line: 88, need: 5, throws: 5, small: 0.95, drag: 0.8, rs: "podium", guns: [[0, 58, 6, 0, 0.42, 1.5]], rocks: [[-41, 58, 4.4], [-32.8, 58, 4.4], [-24.6, 58, 4.4], [-16.4, 58, 4.4], [16.4, 58, 4.4], [24.6, 58, 4.4], [32.8, 58, 4.4], [41, 58, 4.4]], set: [[-15, -2], [-8, 8], [0, -10], [8, 8], [15, -2], [0, 14]],
      tip: "Путь закрыт тумбами, зато есть пушка. Закатите в неё сақа, когда ствол смотрит на асык" },
    { name: "Две пушки", place: "sirk", goal: "order", curl: true, R: 33, line: 88, need: 4, throws: 9, small: 1, drag: 0.8, rs: "podium", guns: [[-16, 58, 6, 0.22, 0.4, 1.3], [16, 58, 6, -0.22, 0.4, -1.7]], rocks: [[-41, 58, 4.4], [-32.8, 58, 4.4], [0, 58, 4.4], [32.8, 58, 4.4], [41, 58, 4.4]], set: [[-13, 8, 0, 1], [13, 8, 0, 2], [-12, -10, 0, 3], [12, -10, 0, 4]],
      tip: "Выбивайте по номерам. Две пушки качаются в разные стороны, выбирайте нужную" },
    { name: "Жонглёр", place: "sirk", khan: true, curl: true, R: 34, line: 86, need: 4, throws: 7, small: 0.9, drag: 0.8, movers: [{ orb: [0, 48, 23], w: 0.85, ph: 0, r: 3.8, pic: "jball0" }, { orb: [0, 48, 23], w: 0.85, ph: 2.094, r: 3.8, pic: "jball1" }, { orb: [0, 48, 23], w: 0.85, ph: 4.188, r: 3.8, pic: "jball2" }], set: [[0, -4, 1], [-15, 4], [15, 4], [-9, -14], [9, -14]],
      tip: "Три мяча летают по кругу и отбивают сақа. Проскочите между ними к хану" },
    { name: "Клоун", foe: "Клоун", place: "sirk", curl: true, R: 39, line: 88, duel: 10, sd: 1.5, tries: 14, drag: 1.2, small: 0.68, guns: [[0, 58, 6, 0, 0.5, 1.4]], set: [[-35.7, 0], [-30.6, 0], [-25.5, 0], [-20.4, 0, 3], [-15.3, 0], [-10.2, 0], [-5.1, 0], [0, 0], [5.1, 0], [10.2, 0], [15.3, 0], [20.4, 0, 3], [25.5, 0], [30.6, 0], [35.7, 0]],
      tip: "Дуэль до 10. Посередине пушка, а в ряду две хлопушки" },

    { name: "Два облака", place: "bult", curl: true, R: 37, line: 86, need: 8, throws: 4, small: 0.85, drag: 0.8, isles: [[-18, -8, 17], [18, 6, 16]], set: [[-25, -8], [-18, -1], [-11, -8], [-18, -15], [11, 6], [18, 13], [25, 6], [18, -1]],
      tip: "Здесь два круга, и каждый лежит на своём облаке. Асык выбит, если он вне обоих" },
    { name: "Плывущее облако", place: "bult", curl: true, R: 36, line: 86, need: 7, throws: 4, small: 0.85, drag: 0.8, isles: [[0, 0, 21, 14, 1.1]], ride: [[0, 6, "sway", 14, 1.1]], set: [[0, 0], [12, 0], [6, 10.4], [-6, 10.4], [-12, 0], [-6, -10.4], [6, -10.4]],
      tip: "Круг плывёт из стороны в сторону вместе с асыками. Выбейте всех" },
    { name: "Три облака", place: "bult", goal: "white", curl: true, R: 38, line: 86, need: 5, throws: 8, small: 0.85, drag: 0.8, isles: [[0, -18, 15, 8, 1], [-19, 10, 14], [19, 10, 14]], ride: [[0, 1, "sway", 8, 1]], set: [[0, -18, 2], [-8, -18], [-24, 8], [-14, 12], [14, 12], [24, 8]],
      tip: "Белый стоит на дальнем облаке, и оно плывёт. Выбейте пятерых, а его не троньте" },
    { name: "Пастух облаков", foe: "Пастух облаков", place: "bult", curl: true, R: 39, line: 88, duel: 7, sd: 4.2, tries: 6, drag: 1.1, small: 0.7, isles: [[-17, 0, 18], [17, 0, 18]], set: [[-31, 0], [-25.4, 0], [-19.8, 0], [-14.2, 0], [-8.6, 0], [-3, 0], [3, 0], [8.6, 0], [14.2, 0], [19.8, 0], [25.4, 0], [31, 0], [-17, -10], [17, -10], [17, 10], [-17, 10]],
      tip: "Дуэль до 7 на двух облаках. От края до неба один шаг" },

    { name: "Раковины", place: "suasty", curl: true, R: 34, line: 84, need: 4, throws: 7, small: 0.8, drag: 0.8, clams: [[-18, -2, 6.4, 3, 0.6, 0, 0], [0, -14, 6.4, 3, 0.6, 0.37, 1], [18, -2, 6.4, 3, 0.6, 0.74, 2]], set: [[-18, -2], [0, -14], [18, -2], [-9, 8], [9, 8], [0, 0]],
      tip: "Раковины открываются и закрываются. Бросайте так, чтобы сақа пришла к открытой" },
    { name: "Омут", place: "suasty", curl: true, R: 33, line: 86, need: 4, throws: 6, small: 0.85, drag: 0.8, mills: [[-15, 50, 8, 2.4, 0.3], [15, 50, 8, -2.4, 0.3]], set: [[-14, -4], [-6, 6], [0, -10], [6, 6], [14, -4], [0, -1]],
      tip: "Два водоворота затягивают сақа и кружат её. Пройдите между ними или обогните закруткой" },
    { name: "Косяк рыб", place: "suasty", khan: true, curl: true, R: 34, line: 88, need: 4, throws: 7, small: 0.9, drag: 0.8, jumps: [[-16, 68, 6, 46], [16, 68, 6, 46]], movers: [{ run: 26, span: 112, ph: 0, y: 46, r: 3.8, pic: "fish" }, { run: 26, span: 112, ph: 28, y: 52, r: 3.8, pic: "fish" }, { run: 26, span: 112, ph: 56, y: 46, r: 3.8, pic: "fish" }, { run: 26, span: 112, ph: 84, y: 52, r: 3.8, pic: "fish" }], set: [[0, -6, 1], [-14, 4], [14, 4], [-8, -16], [8, -16]],
      tip: "Рыбы плывут поперёк дороги. Пузырь поднимет сақа, и она перелетит через них" },
    { name: "Су перісі", foe: "Су перісі", place: "suasty", curl: true, R: 39, line: 86, duel: 7, sd: 4.2, tries: 7, drag: 1.1, small: 0.72, mills: [[-17, 58, 9, 2.4, 0.8], [17, 58, 9, -2.4, 0.8]], clams: [[-29, 0, 5, 3, 0.6, 0, 1], [0, 0, 5, 3, 0.6, 0.33, 6], [29, 0, 5, 3, 0.6, 0.66, 11]], set: [[-34.8, 0], [-29, 0], [-23.2, 0], [-17.4, 0], [-11.6, 0], [-5.8, 0], [0, 0], [5.8, 0], [11.6, 0], [17.4, 0], [23.2, 0], [29, 0], [34.8, 0]],
      tip: "Дуэль до 7. Три асыка прячутся в раковинах, а по бокам кружат водовороты" },

    { name: "Матрёшки", place: "oiyn", curl: true, R: 33, line: 82, need: 9, throws: 7, small: 0.85, drag: 0.8, set: [[-15, -2, 8], [0, 8, 8], [15, -2, 8], [0, -14, 8]],
      tip: "В каждой кукле ещё две. Выбили большую, и на её месте стоит поменьше. Считаются все" },
    { name: "Паровозик", place: "oiyn", curl: true, R: 37, line: 88, need: 5, throws: 6, small: 0.85, drag: 0.8, movers: [{ orb: [0, 0, 27], w: 0.65, ph: 0, r: 4.6, pic: "tloco" }, { orb: [0, 0, 27], w: 0.65, ph: -0.36, r: 4.6, pic: "twagon1" }, { orb: [0, 0, 27], w: 0.65, ph: -0.72, r: 4.6, pic: "twagon2" }], set: [[0, 0], [12.3, 6.7], [0.3, 14], [-12, 7.3], [-12.3, -6.7], [-0.3, -14], [12, -7.3]],
      tip: "Паровозик едет вокруг асыков и отбивает сақа. Бросайте в просвет" },
    { name: "Считай кукол", place: "oiyn", goal: "exact", curl: true, R: 33, line: 82, need: 5, throws: 9, small: 0.85, drag: 0.8, rocks: [[-22, 34, 4.4], [22, 34, 4.4]], rs: "cube", set: [[-12, 0, 8], [12, 0, 8], [0, -10], [-20, -12], [20, -12], [0, 14]],
      tip: "Нужно выбить ровно пятерых. Помните, что внутри двух кукол прячутся другие" },
    { name: "Робот", foe: "Робот", place: "oiyn", curl: true, R: 39, line: 86, duel: 9, sd: 1.7, tries: 5, drag: 1.2, small: 0.66, set: [[-35, 0], [-28, 0, 8], [-21, 0], [-14, 0], [-7, 0], [0, 0, 8], [7, 0], [14, 0], [21, 0], [28, 0, 8], [35, 0]],
      tip: "Дуэль до 9. Робот бросает почти без ошибок, а куклы дают три очка вместо одного" },

    { name: "Девять лунок", place: "toguz", goal: "kazan", once: 1, curl: true, R: 37, line: 86, need: 3, throws: 8, small: 0.85, drag: 0.7, pits: [[0, 28, 6.6], [-18, 21.4, 6.6], [-27.6, 4.9, 6.6], [-24.2, -14, 6.6], [-9.6, -26.3, 6.6], [9.6, -26.3, 6.6], [24.2, -14, 6.6], [27.6, 4.9, 6.6], [18, 21.4, 6.6]], set: [[0, 0], [12, 5.1], [3.5, 12.5], [-7.6, 10.5], [-13, 0.6], [-8.6, -9.8], [2.3, -12.8], [11.4, -6.2]],
      tip: "Асык должен упасть в лунку, а каждая лунка берёт только одного. Сақа слишком большая и катится мимо" },
    { name: "Тұздық", place: "toguz", goal: "kazan", khan: true, once: 1, curl: true, R: 37, line: 86, need: 3, throws: 5, kingM: 1.4, small: 0.85, drag: 0.7, pits: [[0, -24, 10], [-23, -12, 7], [23, -12, 7], [-25, 12, 7], [25, 12, 7]], set: [[0, -8, 1], [-12, -4], [12, -4], [-10, 9], [10, 9]],
      tip: "Загоните в лунки троих, и среди них хана. Его ждёт большая лунка за спиной" },
    { name: "Круговорот", place: "toguz", goal: "kazan", once: 1, curl: true, R: 37, line: 86, need: 3, throws: 7, small: 0.85, drag: 0.7, pits: [[24.2, 14, 7.5], [0, 28, 7.5], [-24.2, 14, 7.5], [-24.2, -14, 7.5], [0, -28, 7.5], [24.2, -14, 7.5]], ride: [[0, 5, "race", [13, 13], 0.6, 1.047]], set: [[13, 0], [6.5, 11.3], [-6.5, 11.3], [-13, 0], [-6.5, -11.3], [6.5, -11.3]],
      tip: "Асыки кружат по доске. Выберите миг, когда асык окажется между вами и лункой" },
    { name: "Құмалақшы", foe: "Құмалақшы", place: "toguz", once: 1, curl: true, R: 39, line: 88, duel: 8, sd: 2.6, tries: 8, drag: 1.2, small: 0.68, pits: [[-21, 22, 7], [21, 22, 7], [0, -20, 8], [-21, -18, 7], [21, -18, 7]], set: [[-35.7, 0], [-30.6, 0], [-25.5, 0], [-20.4, 0], [-15.3, 0], [-10.2, 0], [-5.1, 0], [0, 0], [5.1, 0], [10.2, 0], [15.3, 0], [20.4, 0], [25.5, 0], [30.6, 0], [35.7, 0]],
      tip: "Дуэль до 8. Кто упал в лунку, тот тоже выбит, но в неё помещается только один" },

    { name: "Звездопад", place: "aspan", curl: true, R: 34, line: 88, need: 5, throws: 6, small: 0.85, drag: 0.8, movers: [{ run: 66, span: 150, ph: 0, y: 64, r: 4.2, pic: "meteor" }, { run: -88, span: 150, ph: 40, y: 50, r: 4.2, pic: "meteor" }, { run: 110, span: 150, ph: 20, y: 38, r: 4.2, pic: "meteor" }], set: [[-14, -4], [-6, 6], [6, 6], [14, -4], [0, -14], [0, -2]],
      tip: "Звёзды летят поперёк поля. Загадайте желание и поймайте просвет" },
    { name: "Лунный луч", place: "aspan", goal: "order", lamp: 1, curl: true, R: 35, line: 84, need: 5, throws: 9, small: 0.95, drag: 0.8, set: [[16, 2, 0, 1], [-16, 2, 0, 2], [0, 12, 0, 3], [-9, -14, 0, 4], [9, -14, 0, 5]],
      tip: "Пять асыков по номерам, а видно только то, что осветила луна. Запоминайте" },
    { name: "Ақсүйек", place: "aspan", goal: "white", lamp: 1, curl: true, R: 35, line: 84, need: 6, throws: 8, small: 0.85, drag: 0.8, set: [[8, -6, 2], [-18, 2], [-10, -10], [-8, 10], [0, -20], [10, 12], [21, 4]],
      tip: "В темноте стоит белая кость. Найдите её лучом и не троньте, а шестерых выбейте" },
    { name: "Семь небес", boss: true, place: "aspan", curl: true, R: 33, line: 88, need: 7, throws: 14, kingK: 1.5, kingM: 1.1, set: [[0, 0, 1]], stages: [{ set: [[0, -6, 1], [-10, 6], [10, 6]] }, { set: [[0, -4, 1]], rocks: [[0, 40, 4.4], [-20, 26, 4.4], [20, 26, 4.4]] }, { set: [[-14, -4, 1]], movers: [{ run: 80, span: 140, ph: 0, y: 44, r: 4.2, pic: "meteor" }] }, { set: [[0, 0, 1]], isles: [[0, 0, 20, 13, 1]], ride: [[0, 0, "sway", 13, 1]] }, { set: [[0, -6, 1]], guns: [[0, 60, 6, 0, 0.35, 1.6]], rocks: [[-41, 60, 4.4], [-32.8, 60, 4.4], [-24.6, 60, 4.4], [-16.4, 60, 4.4], [16.4, 60, 4.4], [24.6, 60, 4.4], [32.8, 60, 4.4], [41, 60, 4.4]] }, { set: [[0, 0, 1]], movers: [{ orb: [0, 0, 21], w: 0.9, ph: 0, r: 3.8, pic: "meteor" }, { orb: [0, 0, 21], w: 0.9, ph: 3.142, r: 3.8, pic: "meteor" }] }],
      tip: "Семь частей, семь ханов. На каждом небе своё испытание" },

    { name: "Старый круг", place: "auyl", goal: "one", curl: true, R: 28, line: 72, need: 3, throws: 1, drag: 0.7, set: [[-13, 10], [0, 6], [13, 10]], sol: [16, -0.215, 0.92],
      tip: "Те самые три асыка с первого дня. Тогда было пять бросков, сегодня один" },
    { name: "Всё, что было", place: "auyl", khan: true, curl: true, R: 37, line: 86, need: 9, throws: 8, small: 0.85, drag: 0.8, gifts: [[-18, 52, 4], [18, 52, 2]], set: [[0, -6, 1], [-16, 6, 4], [16, 6, 4], [-9, 14, 5], [9, 14, 5], [0, 12, 8], [-13, -14, 3], [13, -14, 7], [-25, -4], [25, -4]],
      tip: "Хан, льдины, зайцы, кукла, хлопушка и мяч в одном кругу. Выбейте девятерых" },
    { name: "Последний урок", boss: true, place: "auyl", curl: true, R: 36, line: 88, need: 4, throws: 8, kingK: 1.4, kingM: 1.6, set: [[0, -4, 1], [-14, 6], [14, 6]], stages: [{ set: [[0, -6, 1], [-12, 4], [12, 4]], arms: [[-15, 54, 11, 1.4, 0], [15, 54, 11, -1.4, 3.142]] }, { set: [[0, -4, 1], [-13, 8], [13, 8]], guns: [[0, 60, 6, 0, 0.38, 1.5]], rocks: [[-41, 60, 4.4], [-32.8, 60, 4.4], [-24.6, 60, 4.4], [-16.4, 60, 4.4], [16.4, 60, 4.4], [24.6, 60, 4.4], [32.8, 60, 4.4], [41, 60, 4.4]] }, { set: [[0, 0, 1]], isles: [[0, 0, 21, 12, 1]], ride: [[0, 0, "sway", 12, 1]], movers: [{ run: 46, span: 130, ph: 0, y: 52, r: 4.6, horse: 1 }] }],
      tip: "Четыре части: часы, пушка и облако вернулись. Покажите Ерсіну всё, что умеете" },
    { name: "Ерсін", foe: "Ерсін", place: "auyl", curl: true, R: 41, line: 87, duel: 8, sd: 2.2, tries: 12, drag: 1.3, small: 0.68, set: [[-36.75, 0], [-31.5, 0], [-26.25, 0], [-21, 0], [-15.75, 0], [-10.5, 0], [-5.25, 0], [0, 0], [5.25, 0], [10.5, 0], [15.75, 0], [21, 0], [26.25, 0], [31.5, 0], [36.75, 0]],
      tip: "Дуэль до 8. Пятнадцать асыков в ряд, никаких хитростей. Ерсін вырос и не поддаётся" },

    /* 213-236: the bees, the mirage, the lake that mirrors, the dawn, the crater, the storm */
    { name: "Липкий мёд", place: "ara", curl: true, R: 33, line: 82, need: 5, throws: 5, small: 0.85, drag: 0.8, set: [[-15, -6, 9], [-8, 5], [0, -13, 9], [8, 5], [15, -6, 9], [0, -1]],
      tip: "Асык в меду прилипает к сақа и едет вместе с ней. Вывезите его за круг" },
    { name: "Сладкая стража", place: "ara", khan: true, curl: true, R: 35, line: 86, need: 4, throws: 7, small: 0.85, drag: 0.5, movers: [{ orb: [0, 48, 12], w: 1.3, ph: 0, r: 3.6, pic: "bee" }], set: [[0, -10, 1], [-9, -2, 9], [9, -2, 9], [-17, -10], [17, -10]],
      tip: "Хана берегут двое в меду, а дорогу сторожит пчела. Бросайте, когда она отлетит" },
    { name: "Белый среди мёда", place: "ara", goal: "white", curl: true, R: 35, line: 84, need: 5, throws: 8, small: 0.85, drag: 0.6, set: [[0, -22, 2], [-17, 2, 9], [17, 2, 9], [-8, -6], [8, -6], [0, 8]],
      tip: "Кто прилип, того сақа тащит за собой. Белый должен остаться в круге" },
    { name: "Пасечник", foe: "Пасечник", place: "ara", curl: true, R: 39, line: 86, duel: 7, sd: 3.5, tries: 5, drag: 1, small: 0.72, set: [[-34.2, 0, 9], [-28.5, 0], [-22.8, 0], [-17.1, 0, 9], [-11.4, 0], [-5.7, 0], [0, 0, 9], [5.7, 0], [11.4, 0], [17.1, 0, 9], [22.8, 0], [28.5, 0], [34.2, 0, 9]],
      tip: "Дуэль до 7. Каждый третий асык в меду и липнет к сақа" },

    { name: "Дрожащий воздух", place: "sagym", curl: true, R: 33, line: 82, need: 5, throws: 5, small: 0.85, drag: 0.8, mist: [2.6, 0.55], set: [[-15, -4, 10, 0], [-6, 6, 10, 0.5], [0, -10, 10, 0], [6, 6, 10, 0.5], [15, -4, 10, 0], [0, -1, 10, 0.5]],
      tip: "Асыки то есть, то их нет. Сақа должна прийти, когда асык виден ясно" },
    { name: "Без тени", place: "sagym", curl: true, R: 35, line: 84, need: 5, throws: 5, small: 0.85, drag: 0.8, set: [[-20, 2], [-12, -8, 11], [-7, 8, 11], [-3, -17], [0, -2, 11], [6, -10], [8, 8], [14, -2, 11], [21, -6], [-16, -14, 11], [15, -15]],
      tip: "У миража нет тени. Настоящих здесь шестеро, выбейте пятерых" },
    { name: "Четыре колодца", place: "sagym", goal: "order", curl: true, R: 35, line: 84, need: 4, throws: 8, small: 0.9, drag: 0.8, set: [[-14, 8, 0, 1], [14, 8, 0, 2], [-9, -9, 0, 3], [9, -9, 0, 4], [0, 18, 11], [0, 0, 11], [-18, -4, 11], [18, -4, 11]],
      tip: "По номерам от 1 до 4. Миражи растают, если прокатиться сквозь них" },
    { name: "Хозяин миража", boss: true, place: "sagym", curl: true, R: 36, line: 86, need: 3, throws: 9, kingK: 1.4, kingM: 1.6, small: 0.85, drag: 0.8, mist: [2.8, 0.6], set: [[0, -6, 1], [-15, 2, 11], [15, 2, 11], [-8, -16, 10, 0], [8, -16, 10, 0.5]], stages: [{ set: [[0, -4, 1], [-14, 6, 10, 0], [0, 10, 10, 0.5], [14, 6, 10, 0]] }, { set: [[0, -8, 1], [-13, -8, 11], [13, -8, 11], [-7, 5, 10, 0], [7, 5, 10, 0.5]] }],
      tip: "Три части. Настоящий хан один, а стража вокруг него то есть, то её нет" },

    { name: "Отражение", place: "ainakol", twin: 1, curl: true, R: 34, line: 84, need: 10, throws: 4, small: 0.8, drag: 0.8, set: [[-20, -4], [-12, 4], [-12, -13], [-4, -6], [4, -6], [12, -13], [12, 4], [20, -4], [0, -20], [-22, 8], [22, 8]],
      tip: "В озере живёт вторая сақа. Она повторяет ваш бросок, как в зеркале" },
    { name: "Пары у берега", place: "ainakol", goal: "twins", twin: 1, curl: true, R: 35, line: 84, need: 6, throws: 4, small: 0.85, drag: 1, set: [[-18, -2, 0, 1], [18, -2, 0, 1], [-9, 8, 0, 2], [9, 8, 0, 2], [-8, -14, 0, 3], [8, -14, 0, 3]],
      tip: "Пару одного цвета надо выбить одним броском. Отражение поможет" },
    { name: "С того берега", place: "ainakol", twin: 2, curl: true, R: 34, line: 84, need: 6, throws: 5, small: 0.85, drag: 0.8, rs: "snag", rocks: [[-14, 34, 3.4], [14, 34, 3.4]], set: [[-14, -10], [-5, -16], [5, -16], [14, -10], [-9, 2], [9, 2], [0, -5]],
      tip: "Теперь отражение выходит навстречу, с дальнего берега. Бейте с двух сторон" },
    { name: "Хозяйка озера", foe: "Хозяйка озера", place: "ainakol", twin: 1, curl: true, R: 40, line: 87, duel: 9, sd: 4, tries: 5, drag: 1.4, small: 0.68, set: [[-36.75, 0], [-31.5, 0], [-26.25, 0], [-21, 0], [-15.75, 0], [-10.5, 0], [-5.25, 0], [0, 0], [5.25, 0], [10.5, 0], [15.75, 0], [21, 0], [26.25, 0], [31.5, 0], [36.75, 0]],
      tip: "Дуэль до 9. Отражение помогает обоим" },

    { name: "Подъём!", place: "tan", goal: "wake", curl: true, R: 34, line: 82, need: 6, throws: 5, small: 0.95, drag: 0.7, set: [[-15, -4], [-6, 6], [6, 6], [15, -4], [0, -12], [0, 20]],
      tip: "Все спят. Коснитесь каждого, но не выбейте: кто вылетит из круга, снова уснёт" },
    { name: "Малыш спит", place: "tan", goal: "wake", curl: true, R: 35, line: 84, need: 6, throws: 6, small: 0.95, drag: 3, set: [[0, -24, 2], [-16, 2], [16, 2], [-8, -10], [8, -10], [0, 8], [0, 22]],
      tip: "Разбудите шестерых, а белого малыша не троньте" },
    { name: "Колыбель", place: "tan", goal: "wake", curl: true, R: 33, line: 82, need: 7, throws: 5, small: 0.85, drag: 0.7, ride: [[0, 6, "sway", 7, 0.9]], set: [[-14, -10], [0, -14], [14, -10], [-14, 6], [0, 2], [14, 6], [0, -26]],
      tip: "Асыки качаются, как в колыбели. Разбудите всех семерых и никого не уроните" },
    { name: "Шолпан", foe: "Шолпан", place: "tan", goal: "wake", curl: true, R: 38, line: 84, duel: 8, sd: 4.5, tries: 4, drag: 1.2, small: 0.76, set: [[-24, 4], [-12, 4], [0, 4], [12, 4], [24, 4], [-18, -8], [-6, -8], [6, -8], [18, -8], [-12, 16], [0, 16], [12, 16], [-10, -20], [0, -20], [10, -20]],
      tip: "Дуэль до 8: кто больше разбудит. Кто вылетел из круга, тот не в счёт" },

    { name: "Чаша", place: "krater", bowl: 60, curl: true, R: 32, line: 82, need: 5, throws: 5, small: 0.85, drag: 0.6, set: [[-16, -2], [-8, -12], [8, -12], [16, -2], [-7, 8], [7, 8], [0, -3]],
      tip: "Земля здесь как чаша: всё катится к середине. Бросайте сильнее" },
    { name: "Бугор", place: "krater", bowl: -90, curl: true, R: 34, line: 84, need: 7, throws: 5, small: 0.85, drag: 0.9, set: [[0, 0], [-9, -4], [9, -4], [-5, 8], [5, 8], [0, -12], [-16, 6], [16, 6]],
      tip: "Теперь наоборот, бугор. Асыки скатываются к краю, но и сақа сносит в сторону" },
    { name: "Самое дно", place: "krater", goal: "white", bowl: 55, curl: true, R: 34, line: 84, need: 5, throws: 7, small: 0.85, drag: 0.6, set: [[0, 0, 2], [-20, 4], [20, 4], [-14, -15], [14, -15], [0, -23]],
      tip: "Белый лежит на дне, и всё катится к нему. Выбейте пятерых вокруг" },
    { name: "Геолог", foe: "Геолог", place: "krater", bowl: 45, curl: true, R: 38, line: 86, duel: 7, sd: 2.2, tries: 8, drag: 0.8, small: 0.7, rs: "tek", rocks: [[-20, 50, 4.4], [20, 50, 4.4]], set: [[-33.6, 0], [-28, 0], [-22.4, 0], [-16.8, 0], [-11.2, 0], [-5.6, 0], [0, 0], [5.6, 0], [11.2, 0], [16.8, 0], [22.4, 0], [28, 0], [33.6, 0]],
      tip: "Дуэль до 7 в чаше кратера. На дороге два куска тёмного стекла" },

    { name: "Гроза", place: "naizagai", spark: [20, 2, 78], curl: true, R: 34, line: 82, need: 9, throws: 4, small: 0.85, drag: 0.8, set: [[-22, 2], [-12, -6], [-3, 4], [7, -6], [17, 2], [-7, -20], [8, -20], [24, -10], [-22, -13], [-12, 14], [12, 14]],
      tip: "Кого задели первым, от того молния прыгнет к соседу и дальше. Выбирайте, с кого начать" },
    { name: "Громоотвод", place: "naizagai", khan: true, spark: [24, 3, 84], curl: true, R: 35, line: 84, need: 5, throws: 5, small: 0.85, drag: 0.8, rs: "rod", rocks: [[-13, 12, 2.6, 2], [13, 12, 2.6, 2]], set: [[0, -16, 1], [-10, -4], [10, -4], [-21, -8], [21, -8], [0, 6]],
      tip: "Медный столб забирает молнию себе. Начните с того, кто стоит от него подальше" },
    { name: "Одна искра", place: "naizagai", goal: "one", spark: [22, 5, 90], curl: true, R: 33, line: 82, need: 6, throws: 1, small: 0.85, drag: 0.5, set: [[-20, 8], [-14, -8], [0, -18], [13, -12], [21, 2], [3, 4], [-5, 16]], sol: [0, 0.072, 0.9],
      tip: "Один бросок. Молния прыгает до пяти раз, и шестеро должны вылететь" },
    { name: "Повелитель грозы", foe: "Повелитель грозы", place: "naizagai", spark: [17, 2, 80], curl: true, R: 40, line: 87, duel: 8, sd: 2.6, tries: 8, drag: 1.4, small: 0.68, set: [[-36, 0], [-30, 0], [-24, 0], [-18, 0], [-12, 0], [-6, 0], [0, 0], [6, 0], [12, 0], [18, 0], [24, 0], [30, 0], [36, 0]],
      tip: "Дуэль до 8. Молния прыгает от каждого, кого задели первым" },

    /* 237-260: the marks, the wall with gates, the beat, the leaning deck, the reeds, the scales */
    { name: "Точно в цель", place: "mergen", goal: "aim", curl: true, R: 36, line: 84, need: 3, throws: 5, small: 0.9, drag: 1.4, marks: [[-15, 4, 9.5], [15, 4, 9.5], [0, -16, 9.5]], set: [[-6, -28], [6, -28]],
      tip: "Никого выбивать не надо: сақа сама должна остановиться на мишени. Белое кольцо показывает, где она встанет" },
    { name: "Четыре мишени", place: "mergen", goal: "aim", curl: true, R: 36, line: 84, need: 4, throws: 8, small: 0.9, drag: 1.4, marks: [[-20, -2, 10], [20, -2, 10], [0, 12, 10], [0, -20, 10]], set: [[-12, -14], [12, -14]], rs: "stump", rocks: [[0, 46, 3.2]],
      tip: "Посреди дороги пень. Обойдите его сбоку, закруткой или навесом" },
    { name: "Поправка на склон", place: "mergen", goal: "aim", slope: 20, curl: true, R: 36, line: 84, need: 4, throws: 9, small: 0.9, drag: 1.4, marks: [[-18, 6, 9.5], [18, 6, 9.5], [-10, -16, 9.5], [12, -16, 9.5]], set: [[0, 14], [0, -4]],
      tip: "Поле наклонено, сақа сносит вправо. Цельтесь левее мишени" },
    { name: "Последняя стрела", place: "mergen", goal: "aim", curl: true, R: 37, line: 86, need: 4, throws: 13, small: 0.9, drag: 1.4, marks: [[0, 0, 9], [-22, 8, 10], [22, 8, 10], [-14, -20, 10], [14, -20, 10]], movers: [{ y: 36, r: 4.6, amp: 24, w: 1.1, ph: 0 }], set: [[-10, -6], [10, -6]],
      tip: "Закройте четыре мишени из пяти. Самая трудная в середине, а дорогу стережёт камень" },

    { name: "Ворота в стене", place: "sauran", rim: { gaps: [[1.571, 0.52], [0.4, 0.52], [2.742, 0.52], [-1.571, 0.52]], w: 0 }, curl: true, R: 34, line: 84, need: 4, throws: 8, small: 0.8, drag: 0.4, set: [[-14, -2], [-5, 8], [5, 8], [14, -2], [0, -6], [0, -18]],
      tip: "Вокруг круга глиняная стена. И сақа, и асыки проходят только через ворота" },
    { name: "Стена на колёсах", place: "sauran", rim: { gaps: [[0, 0.62], [2.094, 0.62], [4.189, 0.62]], w: 0.4 }, curl: true, R: 34, line: 84, need: 4, throws: 7, small: 0.8, drag: 0.4, set: [[-13, 0], [-5, 9], [5, 9], [13, 0], [0, -4], [-8, -14], [8, -14]],
      tip: "Стена кружится вместе с воротами. Дождитесь, когда ворота встанут перед вами" },
    { name: "Правитель Саурана", place: "sauran", khan: true, rim: { gaps: [[1.571, 0.36], [-1.571, 0.5]], w: 0 }, curl: true, R: 35, line: 85, need: 3, throws: 7, small: 0.85, drag: 0.6, kingM: 1.3, set: [[0, -6, 1], [-14, -2], [14, -2], [-8, -18], [8, -18]],
      tip: "Ворот двое: перед вами и за спиной у хана. Выбейте хана и ещё двоих" },
    { name: "Страж ворот", foe: "Страж ворот", place: "sauran", rim: { gaps: [[0, 0.62], [2.094, 0.62], [4.189, 0.62]], w: -0.3 }, curl: true, R: 39, line: 87, duel: 6, sd: 4.5, tries: 6, drag: 0.6, small: 0.68, set: [[-31.2, 0], [-26, 0], [-20.8, 0], [-15.6, 0], [-10.4, 0], [-5.2, 0], [0, 0], [5.2, 0], [10.4, 0], [15.6, 0], [20.8, 0], [26, 0], [31.2, 0]],
      tip: "Дуэль до 6. Стена медленно кружится, ворот трое" },

    { name: "В такт", place: "qobyz", beat: [1.6, 0.34, 1.12, 0.62], curl: true, R: 34, line: 83, need: 5, throws: 6, small: 0.85, drag: 0.95, set: [[-15, -4], [-6, 6], [6, 6], [15, -4], [0, -13], [0, -2]],
      tip: "Кольцо сходится к сақа в такт кобызу. Отпустите, когда оно загорится, и бросок будет сильнее" },
    { name: "Тихая струна", place: "qobyz", goal: "white", beat: [2.2, 0.3, 1.12, 0.6], curl: true, R: 35, line: 84, need: 5, throws: 7, small: 0.85, drag: 0.9, set: [[0, 14, 2], [-14, 6], [14, 6], [-10, -10], [10, -10], [0, -20]],
      tip: "Белый остаётся в круге. Мимо такта сақа летит вполсилы, и это иногда на руку" },
    { name: "Змея слушает", place: "qobyz", beat: [1.5, 0.36, 1.1, 0.6], curl: true, R: 33, line: 88, need: 5, throws: 7, small: 0.85, drag: 0.85, movers: [{ snake: [52, 6, -22, 130], ph: 0, r: 3.8, pic: "shead" }, { snake: [52, 6, -22, 130], ph: 7, r: 3.5, pic: "sjoint" }, { snake: [52, 6, -22, 130], ph: 14, r: 3.2, pic: "sjoint" }, { snake: [52, 6, -22, 130], ph: 21, r: 2.9, pic: "sjoint" }, { snake: [52, 6, -22, 130], ph: 28, r: 2.6, pic: "sjoint" }], set: [[-14, -4], [-6, 6], [0, -8], [6, 6], [14, -4], [0, -20]],
      tip: "На голос кобыза приползла змея. Ловите и такт, и просвет" },
    { name: "Кобызист", foe: "Кобызист", place: "qobyz", beat: [1.6, 0.36, 1.12, 0.62], curl: true, R: 39, line: 86, duel: 7, sd: 2.4, tries: 8, drag: 1.2, small: 0.72, set: [[-34.2, 0], [-28.5, 0], [-22.8, 0], [-17.1, 0], [-11.4, 0], [-5.7, 0], [0, 0], [5.7, 0], [11.4, 0], [17.1, 0], [22.8, 0], [28.5, 0], [34.2, 0]],
      tip: "Дуэль до 7. Он всегда слышит такт, слушайте и вы" },

    { name: "Качка", place: "keme", tilt: [70, 0.9], curl: true, R: 33, line: 83, need: 5, throws: 7, small: 0.85, drag: 0.8, set: [[-14, -4], [-5, 6], [5, 6], [14, -4], [0, -14], [0, -3]],
      tip: "Палуба кренится то влево, то вправо, и всё сносит за ней. Лучший миг, когда она ровная" },
    { name: "Бочки на палубе", place: "keme", tilt: [60, 0.8], curl: true, R: 34, line: 86, need: 5, throws: 5, small: 0.85, drag: 0.8, movers: [{ y: 52, r: 4.6, amp: 26, w: 0.8, ph: -0.6, pic: "barrel" }, { y: 44, r: 4.6, amp: -26, w: 0.8, ph: -0.6, pic: "barrel" }], set: [[-16, 0], [-7, -10], [7, -10], [16, 0], [0, 4], [0, -20]],
      tip: "Бочки катаются навстречу друг другу. Проскочите между ними" },
    { name: "Шаткая линия", place: "keme", khan: true, sway: [22, 0.9], curl: true, R: 34, line: 84, need: 4, throws: 5, small: 0.85, drag: 0.8, set: [[0, -10, 1], [-13, 2], [13, 2], [-7, 14], [7, 14]],
      tip: "Теперь качает вас самих: место броска ходит из стороны в сторону. Выбейте хана" },
    { name: "Капитан", foe: "Капитан", place: "keme", tilt: [48, 0.8], curl: true, R: 40, line: 87, duel: 8, sd: 3.4, tries: 6, drag: 1.3, small: 0.68, set: [[-36.75, 0], [-31.5, 0], [-26.25, 0], [-21, 0], [-15.75, 0], [-10.5, 0], [-5.25, 0], [0, 0], [5.25, 0], [10.5, 0], [15.75, 0], [21, 0], [26.25, 0], [31.5, 0], [36.75, 0]],
      tip: "Дуэль до 8 на качающейся палубе" },

    { name: "Камыш растёт", place: "togai", rs: "reed", curl: true, R: 33, line: 83, need: 5, throws: 7, small: 0.85, drag: 0.7, rocks: [[-13, 46, 1.4, 0, 0.5, 6], [13, 46, 1.4, 0, 0.5, 6]], set: [[-14, -4], [-5, 6], [5, 6], [14, -4], [0, -13], [0, -3]],
      tip: "После каждого броска камыш становится гуще. Не тяните, начните с самых трудных" },
    { name: "Пока видна тропа", place: "togai", goal: "order", rs: "reed", curl: true, R: 34, line: 85, need: 4, throws: 9, small: 0.95, drag: 0.8, rocks: [[-24, 42, 2, 0, 0.4, 6], [0, 44, 1.4, 0, 0.45, 6], [24, 42, 2, 0, 0.4, 6]], set: [[-14, 6, 0, 1], [14, 6, 0, 2], [-9, -10, 0, 3], [9, -10, 0, 4]],
      tip: "По номерам от 1 до 4, пока тропинки не заросли" },
    { name: "Гнездо в камышах", place: "togai", goal: "white", rs: "reed", curl: true, R: 35, line: 84, need: 5, throws: 8, small: 0.85, drag: 0.55, rocks: [[-14, 38, 1.4, 0, 0.3, 6], [14, 38, 1.4, 0, 0.3, 6]], set: [[0, -2, 2], [-19, 6], [19, 6], [-15, -11], [15, -11], [0, -24]],
      tip: "Белый сидит в гнезде и остаётся в круге. Выбейте пятерых вокруг" },
    { name: "Егерь", foe: "Егерь", place: "togai", rs: "reed", curl: true, R: 39, line: 86, duel: 7, sd: 4.5, tries: 6, drag: 1.2, small: 0.72, rocks: [[-22, 52, 2, 0, 0.2, 6], [0, 56, 1.4, 0, 0.2, 6], [22, 52, 2, 0, 0.2, 6]], set: [[-34.2, 0], [-28.5, 0], [-22.8, 0], [-17.1, 0], [-11.4, 0], [-5.7, 0], [0, 0], [5.7, 0], [11.4, 0], [17.1, 0], [22.8, 0], [28.5, 0], [34.2, 0]],
      tip: "Дуэль до 7. Камыш растёт после каждого броска" },

    { name: "Две чаши", place: "tarazy", goal: "even", curl: true, R: 34, line: 82, need: 6, throws: 8, small: 0.9, drag: 0.8, set: [[-18, -2, 0, 1], [-9, 8, 0, 1], [-8, -12, 0, 1], [-18, -14, 0, 1], [18, -2, 0, 2], [9, 8, 0, 2], [8, -12, 0, 2], [18, -14, 0, 2]],
      tip: "Голубые идут на одну чашу весов, зелёные на другую. Больше чем на один ни одна не перевесит: лишний вернётся" },
    { name: "Тяжёлый и лёгкий", place: "tarazy", goal: "even", curl: true, R: 35, line: 84, need: 6, throws: 8, small: 0.8, drag: 0.8, set: [[-20, 0, 0, 1, 1.35], [0, -6, 0, 1], [10, 8, 0, 1], [-9, -14, 0, 1], [20, 0, 0, 2, 1.35], [-10, 8, 0, 2], [9, -14, 0, 2], [0, 18, 0, 2]],
      tip: "У каждого цвета есть один тяжёлый асык. Держите чаши вровень" },
    { name: "Весы кружатся", place: "tarazy", goal: "even", curl: true, R: 35, line: 84, need: 6, throws: 7, small: 0.85, drag: 0.8, ride: [[0, 3, "spin", 0.5], [4, 7, "spin", -0.35]], set: [[12, 0, 0, 1], [0, 12, 0, 2], [-12, 0, 0, 1], [0, -12, 0, 2], [17, 17, 0, 2], [-17, 17, 0, 1], [-17, -17, 0, 2], [17, -17, 0, 1]],
      tip: "Асыки ходят по кругу навстречу друг другу. Следите за цветом" },
    { name: "Купец", foe: "Купец", place: "tarazy", goal: "even", curl: true, R: 39, line: 86, duel: 6, sd: 3.2, tries: 8, drag: 1.2, small: 0.72, set: [[-34.45, 0, 0, 1], [-29.15, 0, 0, 2], [-23.85, 0, 0, 1], [-18.55, 0, 0, 2], [-13.25, 0, 0, 1], [-7.95, 0, 0, 2], [-2.65, 0, 0, 1], [2.65, 0, 0, 2], [7.95, 0, 0, 1], [13.25, 0, 0, 2], [18.55, 0, 0, 1], [23.85, 0, 0, 2], [29.15, 0, 0, 1], [34.45, 0, 0, 2]],
      tip: "Дуэль до 6. У каждого свои весы, и у каждого чаши должны быть вровень" },

    /* 261-284: strength that has to last, ice that breaks, twisters, shields, whoever has to leave, the shadow */
    { name: "Дыхание горы", place: "tengri", curl: true, R: 34, line: 84, small: 0.85, drag: 0.8, breath: 3.6, need: 5, throws: 9, set: [[-14, -2], [-5, 7], [5, 7], [14, -2], [0, -6], [0, -18]],
      tip: "Сил на все броски ровно столько, сколько в полоске. Сильный бросок тратит больше, короткий с края круга бесплатный" },
    { name: "Снежные комья", place: "tengri", curl: true, R: 34, line: 84, small: 0.85, drag: 0.8, breath: 3.2, need: 5, throws: 8, movers: [{ run: -34, y: 46, r: 4.6, span: 120, ph: 0, pic: "snowball" }, { run: -34, y: 46, r: 4.6, span: 120, ph: 60, pic: "snowball" }], set: [[-15, 0], [-6, -9], [6, -9], [15, 0], [0, 3], [0, -20]],
      tip: "По склону катятся комья. Пропустите ком и берегите силы" },
    { name: "Последний лагерь", place: "tengri", khan: true, curl: true, R: 34, line: 84, small: 0.85, drag: 0.8, breath: 3, need: 4, throws: 7, kingM: 1.8, set: [[0, -14, 1], [-10, -4], [10, -4], [-16, 8], [16, 8], [0, 2]],
      tip: "Хан сидит высоко и тяжёл. Сначала расчистите дорогу, потом потратьтесь на него" },
    { name: "Вершина", boss: true, place: "tengri", curl: true, R: 36, line: 86, small: 0.85, drag: 0.8, breath: 7, need: 3, throws: 17, kingK: 1.4, kingM: 1.7, set: [[0, -4, 1], [-13, 5], [13, 5]], stages: [{ set: [[0, -6, 1], [-11, 6], [0, 9], [11, 6]] }, { set: [[0, -4, 1], [-12, 4], [12, 4]], movers: [{ y: 40, r: 4.4, amp: 24, w: 1, ph: 0, pic: "snowball" }] }],
      tip: "Три части, а силы одни на всех. Выбейте хана три раза" },

    { name: "Лёд тронулся", place: "sen", curl: true, R: 34, line: 84, small: 0.85, drag: 1.4, floes: [[-24, 58, 8.5], [-8, 58, 8.5], [8, 58, 8.5], [24, 58, 8.5], [-16, 44, 7], [0, 44, 7], [16, 44, 7]], need: 5, throws: 4, set: [[-14, -2], [-5, 7], [5, 7], [14, -2], [0, -6], [0, -18]],
      tip: "Где прошла сақа, лёд ломается, и там останется вода. Второй раз ищите другую дорогу" },
    { name: "Четыре льдины", place: "sen", goal: "order", curl: true, R: 34, line: 84, small: 0.95, drag: 1.3, floes: [[-24, 56, 8.5], [-8, 56, 8.5], [8, 56, 8.5], [24, 56, 8.5]], need: 4, throws: 5, set: [[-14, 4, 0, 1], [14, 4, 0, 2], [-8, -10, 0, 3], [8, -10, 0, 4]],
      tip: "По номерам от 1 до 4. На каждую льдину можно встать один раз" },
    { name: "Ночью прихватит", place: "sen", khan: true, curl: true, R: 34, line: 84, small: 0.85, drag: 1.3, refreeze: 3, floes: [[-20, 54, 8], [0, 54, 8.5], [20, 54, 8], [-14, 40, 6.5], [14, 40, 6.5]], need: 4, throws: 5, set: [[0, -8, 1], [-13, 2], [13, 2], [-7, 14], [7, 14]], kingM: 1.8,
      tip: "Вода снова замерзает через три броска. Выбейте хана и ещё троих" },
    { name: "Паромщик", foe: "Паромщик", place: "sen", curl: true, R: 39, line: 87, small: 0.72, drag: 1.9, refreeze: 3, duel: 7, sd: 3, tries: 7, floes: [[-26, 58, 7.5], [-9, 58, 7.5], [9, 58, 7.5], [26, 58, 7.5]], set: [[-34.2, 0], [-28.5, 0], [-22.8, 0], [-17.1, 0], [-11.4, 0], [-5.7, 0], [0, 0], [5.7, 0], [11.4, 0], [17.1, 0], [22.8, 0], [28.5, 0], [34.2, 0]],
      tip: "Дуэль до 7. Лёд ломаете вы оба, а замерзает он через три броска" },

    { name: "В обход", place: "quiyn", curl: true, R: 28, line: 80, small: 0.85, drag: 0.55, whirls: [[-36, -4, 8, 1.571]], need: 5, throws: 6, rocks: [[-14, 40, 4.5], [0, 40, 4.5], [14, 40, 4.5]], set: [[-15, -4], [-5, -4], [5, -4], [15, -4], [0, 6], [0, -15]],
      tip: "Прямо камни. Вихрь слева подхватит сақа и повернёт её вправо, стрелка показывает куда" },
    { name: "Вихрь гуляет", place: "quiyn", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, whirls: [[0, 44, 8, 0.7, 24, 0.9, 0]], need: 5, throws: 7, set: [[-14, -2], [-5, 7], [5, 7], [14, -2], [0, -6], [0, -18]],
      tip: "Вихрь ходит перед кругом. Пройдите мимо или бросьтесь прямо в него" },
    { name: "Два вихря", place: "quiyn", goal: "white", curl: true, R: 32, line: 84, small: 0.85, drag: 0.6, whirls: [[-34, 2, 7.5, 1.571], [34, 2, 7.5, -1.571]], need: 4, throws: 8, set: [[0, 14, 2], [-14, 2], [14, 2], [-6, -9], [6, -9]],
      tip: "Белый остаётся в круге. Вихри по бокам поворачивают сақа внутрь" },
    { name: "Лётчик", foe: "Лётчик", place: "quiyn", curl: true, R: 38, line: 87, small: 0.72, drag: 1.2, whirls: [[0, 50, 7.5, 0.6, 26, 0.8, 0]], duel: 7, sd: 3.2, tries: 7, set: [[-33, 0], [-27.5, 0], [-22, 0], [-16.5, 0], [-11, 0], [-5.5, 0], [0, 0], [5.5, 0], [11, 0], [16.5, 0], [22, 0], [27.5, 0], [33, 0]],
      tip: "Дуэль до 7. Вихрь ходит между вами и кругом" },

    { name: "Щит кружится", place: "sarbaz", curl: true, R: 34, line: 84, small: 0.85, drag: 0.8, guard: 1.1, need: 4, throws: 6, set: [[-13, 0, 12, 0], [13, 0, 12, 3.1], [0, -8, 12, 1.6], [-6, 10], [6, 10], [0, -20]],
      tip: "Удар в щит ничего не даёт. Дождитесь, когда щит отвернётся" },
    { name: "Сомкнутый строй", place: "sarbaz", curl: true, R: 34, line: 84, small: 0.85, drag: 0.6, need: 4, throws: 5, set: [[-5.5, 12, 12, 0], [5.5, 12, 12, 0], [-19, 2], [19, 2], [-15, -11], [15, -11], [0, -2], [0, -18]],
      tip: "Двое впереди закрылись щитами. Обойдите их или достаньте с края круга сбоку" },
    { name: "Телохранители", place: "sarbaz", khan: true, curl: true, R: 34, line: 84, small: 0.85, drag: 0.6, guard: -0.7, need: 4, throws: 5, kingM: 1.3, set: [[0, -10, 1], [-9, 2, 12, 0], [9, 2, 12, 2.1], [0, 5, 12, 4.2], [-18, -8], [18, -8]],
      tip: "Трое со щитами кружатся вокруг хана. Выбейте хана и ещё троих" },
    { name: "Дозорный", foe: "Дозорный", place: "sarbaz", curl: true, R: 39, line: 87, small: 0.72, drag: 1.1, guard: 0.6, duel: 6, sd: 3.2, tries: 7, set: [[-34.2, 0], [-28.5, 0, 12, 0.8], [-22.8, 0], [-17.1, 0], [-11.4, 0, 12, 3.2], [-5.7, 0], [0, 0], [5.7, 0, 12, 5.6], [11.4, 0], [17.1, 0], [22.8, 0, 12, 8], [28.5, 0], [34.2, 0]],
      tip: "Дуэль до 6. Каждый третий со щитом, и щиты поворачиваются" },

    { name: "Уедут по одному", place: "ayaldama", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, leave: 1, need: 4, throws: 5, set: [[-14, -2, 0, 1], [14, -2, 0, 2], [-5, 7, 0, 3], [5, 7, 0, 4], [0, -6, 0, 5], [0, -18, 0, 2]],
      tip: "Число показывает, сколько бросков асык ещё ждёт. Потом он уезжает" },
    { name: "Автобус отходит", place: "ayaldama", curl: true, R: 34, line: 84, small: 0.85, drag: 0.5, leave: 1, need: 5, throws: 5, rs: "post", rocks: [[-10, 44, 2.6], [10, 44, 2.6]], set: [[-16, 4, 0, 1], [16, 4, 0, 1], [-9, -8, 0, 2], [9, -8, 0, 2], [0, 6, 0, 3], [0, -4, 0, 3], [-20, -10, 0, 4], [20, -10, 0, 4]],
      tip: "Каждый раз уезжают по двое. Успейте выбить пятерых" },
    { name: "Место для белого", place: "ayaldama", goal: "white", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, leave: 1, need: 4, throws: 6, set: [[0, -2, 2], [-15, 6, 0, 2], [15, 6, 0, 3], [-12, -12, 0, 4], [12, -12, 0, 5], [0, -20, 0, 6], [0, 16, 0, 2]],
      tip: "Белый никуда не едет, он остаётся в круге. Остальные ждут недолго" },
    { name: "Водитель автобуса", foe: "Водитель автобуса", place: "ayaldama", curl: true, R: 39, line: 87, small: 0.72, drag: 1.1, leave: 1, duel: 5, sd: 3.4, tries: 7, set: [[-34.2, 0, 0, 4], [-28.5, 0, 0, 9], [-22.8, 0, 0, 6], [-17.1, 0, 0, 12], [-11.4, 0, 0, 8], [-5.7, 0, 0, 14], [0, 0, 0, 16], [5.7, 0, 0, 13], [11.4, 0, 0, 7], [17.1, 0, 0, 11], [22.8, 0, 0, 5], [28.5, 0, 0, 10], [34.2, 0, 0, 3]],
      tip: "Дуэль до 5. Асыки уезжают по числам, и считаются броски обоих" },

    { name: "Тень повторяет", place: "kolenke", curl: true, R: 34, line: 84, small: 0.85, drag: 0.8, echo: 1, need: 7, throws: 4, set: [[-16, -2], [-8, 6], [0, -2], [8, 6], [16, -2], [-8, -12], [8, -12], [0, -20]],
      tip: "Тень делает ваш прошлый бросок ещё раз, вместе с новым. Подумайте, что она повторит" },
    { name: "Вдвоём с тенью", place: "kolenke", goal: "twins", curl: true, R: 34, line: 84, small: 0.9, drag: 0.7, echo: 1, need: 4, throws: 5, set: [[-14, 2, 0, 1], [14, 2, 0, 1], [-6, -12, 0, 2], [6, -12, 0, 2]],
      tip: "Пара считается только вместе. Одного выбивает тень, другого вы" },
    { name: "Тень и белый", place: "kolenke", goal: "white", curl: true, R: 34, line: 84, small: 0.85, drag: 0.8, echo: 1, need: 5, throws: 6, set: [[0, 0, 2], [-16, 4], [16, 4], [-12, -12], [12, -12], [0, -20]],
      tip: "Белый остаётся в круге. Тень не думает, она повторяет и ошибки" },
    { name: "Кукольник", foe: "Кукольник", place: "kolenke", curl: true, R: 39, line: 87, small: 0.72, drag: 1.2, echo: 1, duel: 8, sd: 3.2, tries: 7, set: [[-34.2, 0], [-28.5, 0], [-22.8, 0], [-17.1, 0], [-11.4, 0], [-5.7, 0], [0, 0], [5.7, 0], [11.4, 0], [17.1, 0], [22.8, 0], [28.5, 0], [34.2, 0]],
      tip: "Дуэль до 8. Тень повторяет прошлый бросок, чей бы он ни был" },

    /* 285-312: patterns, the voice, the moon, Ersin throws along, everybody his own way, all of it together, home */
    { name: "Обе стороны", place: "oyu", goal: "sym", curl: true, R: 34, line: 84, small: 0.95, drag: 0.8, need: 6, throws: 8, set: [[-14, 2, 0, 1], [14, 2, 0, 1], [-7, -8, 0, 2], [7, -8, 0, 2], [-12, -19, 0, 3], [12, -19, 0, 3]],
      tip: "Узор одинаков слева и справа. Выбили асык, значит, следующей должна уйти его пара, другие пока не считаются" },
    { name: "Узел посередине", place: "oyu", goal: "sym", curl: true, R: 34, line: 84, small: 0.85, drag: 0.8, need: 6, throws: 9, rocks: [[0, 46, 4.4]], set: [[-18, 4, 0, 1], [18, 4, 0, 1], [-8, 6, 0, 2], [8, 6, 0, 2], [-7, -8, 0, 3], [7, -8, 0, 3], [-16, -12, 0, 4], [16, -12, 0, 4]],
      tip: "Посреди дороги камень. Выбирайте пару, до которой достанете с двух сторон" },
    { name: "Живой узор", place: "oyu", goal: "sym", curl: true, R: 34, line: 84, small: 0.85, drag: 0.8, need: 6, throws: 8, ride: [[0, 3, "spin", 0.35]], set: [[-10, 0, 0, 1], [10, 0, 0, 1], [0, -10, 0, 2], [0, 10, 0, 2], [-17, 14, 0, 3], [17, 14, 0, 3], [-15, -16, 0, 4], [15, -16, 0, 4]],
      tip: "Середина узора кружится, края стоят" },
    { name: "Мастерица", place: "oyu", goal: "sym", curl: true, R: 37, line: 86, small: 0.8, drag: 0.8, need: 8, throws: 12, set: [[-24, 2, 0, 1], [24, 2, 0, 1], [-14, 8, 0, 2], [14, 8, 0, 2], [-7, -3, 0, 3], [7, -3, 0, 3], [-16, -10, 0, 4], [16, -10, 0, 4], [-6, -20, 0, 5], [6, -20, 0, 5]],
      tip: "Пять пар, четыре должны уйти. Одного потерял, второго догоняй" },

    { name: "Голос", place: "aitys", curl: true, R: 34, line: 84, small: 0.85, drag: 0.8, shout: [19, 95], need: 6, throws: 4, set: [[-10, 0], [10, 0], [0, -10], [-7, 10], [7, 10], [-20, -8], [20, -8]],
      tip: "Когда сақа остановится, она подаст голос и растолкает всех рядом. Остановите её в самой гуще" },
    { name: "Не перебивай", place: "aitys", goal: "white", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, shout: [18, 95], need: 6, throws: 7, set: [[0, -14, 2], [-15, 6], [15, 6], [-6, 12], [6, 12], [-22, -4], [22, -4]],
      tip: "Белый остаётся в круге. Не останавливайте сақа рядом с ним" },
    { name: "Два ответа", place: "aitys", goal: "pairs", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, shout: [20, 100], need: 6, throws: 5, set: [[-9, 2], [9, 2], [0, -8], [-17, -6], [17, -6], [-8, -18], [8, -18], [0, 12]],
      tip: "Засчитывают не меньше двух сразу. Голос поможет" },
    { name: "Акын", foe: "Акын", place: "aitys", curl: true, R: 39, line: 87, small: 0.72, drag: 1.2, shout: [17, 85], duel: 8, sd: 3.4, tries: 7, set: [[-34.2, 0], [-28.5, 0], [-22.8, 0], [-17.1, 0], [-11.4, 0], [-5.7, 0], [0, 0], [5.7, 0], [11.4, 0], [17.1, 0], [22.8, 0], [28.5, 0], [34.2, 0]],
      tip: "Дуэль до 8. Последнее слово за тем, чья сақа остановилась в круге" },

    { name: "Луна растёт", place: "ai", curl: true, R: 34, line: 84, small: 0.85, drag: 0.8, moon: [0.7, 1, 1.5], need: 6, throws: 5, set: [[-16, 0], [-8, -9], [0, 0], [8, -9], [16, 0], [-8, 9], [8, 9], [0, -18]],
      tip: "Сақа растёт вместе с луной: маленькая, обычная, большая, и снова маленькая" },
    { name: "По лунному счёту", place: "ai", goal: "order", curl: true, R: 34, line: 84, small: 0.95, drag: 0.8, moon: [1.5, 0.7, 1], need: 4, throws: 5, set: [[0, 8, 0, 1], [-13, -2, 0, 2], [13, -2, 0, 3], [0, -14, 0, 4]],
      tip: "По номерам от 1 до 4. Первой идёт большая сақа, второй маленькая" },
    { name: "Полнолуние", place: "ai", khan: true, curl: true, R: 34, line: 84, small: 0.85, drag: 0.8, moon: [0.7, 1, 1.6], need: 4, throws: 4, kingM: 3, kingK: 1.35, set: [[0, -6, 1], [-14, 2], [14, 2], [-8, 13], [8, 13]],
      tip: "Хан тяжёлый. Маленькая сақа его не сдвинет, дождитесь большой" },
    { name: "Звездочёт", foe: "Звездочёт", place: "ai", curl: true, R: 39, line: 87, small: 0.72, drag: 1.2, moon: [0.75, 0.75, 1.15, 1.15, 1.5, 1.5], duel: 7, sd: 3.2, tries: 7, set: [[-34.2, 0], [-28.5, 0], [-22.8, 0], [-17.1, 0], [-11.4, 0], [-5.7, 0], [0, 0], [5.7, 0], [11.4, 0], [17.1, 0], [22.8, 0], [28.5, 0], [34.2, 0]],
      tip: "Дуэль до 7. Луна растёт для обоих одинаково" },

    { name: "Ерсін помогает", place: "mektep", curl: true, R: 34, line: 84, small: 0.85, drag: 0.8, mate: 1, sd: 4, tries: 5, need: 7, throws: 3, set: [[-18, 0], [-9, 8], [0, 0], [9, 8], [18, 0], [-9, -10], [9, -10], [0, -20]],
      tip: "После вас бросает Ерсін, и его асыки тоже ваши. Броски тратятся только на вас" },
    { name: "Соседи по парте", place: "mektep", curl: true, R: 34, line: 84, small: 0.85, drag: 0.8, mate: 1, sd: 3, tries: 7, need: 6, throws: 4, rocks: [[-9, 46, 4.2], [9, 46, 4.2]], set: [[-16, 2], [-6, 8], [6, 8], [16, 2], [0, -3], [-10, -12], [10, -12]],
      tip: "Оставьте Ерсіну то, что легче. Трудное возьмите сами" },
    { name: "Перемена", place: "mektep", khan: true, curl: true, R: 34, line: 84, small: 0.85, drag: 0.8, mate: 1, sd: 3, tries: 7, need: 5, throws: 3, kingM: 2.2, movers: [{ y: 46, r: 4.4, amp: 26, w: 1, ph: 0, pic: "jball2" }], set: [[0, -8, 1], [-13, 0], [13, 0], [-7, 11], [7, 11], [0, -22]],
      tip: "По двору катается мяч. Выбейте хана и ещё четверых, вдвоём успеете" },
    { name: "Учитель", boss: true, place: "mektep", curl: true, R: 36, line: 86, small: 0.85, drag: 0.8, mate: 1, sd: 3, tries: 7, need: 3, throws: 5, kingK: 1.4, kingM: 1.7, set: [[0, -4, 1], [-13, 5], [13, 5]], stages: [{ set: [[0, -6, 1], [-11, 6], [0, 9], [11, 6]] }, { set: [[0, -4, 1], [-12, 4], [12, 4], [0, 12]], rocks: [[0, 46, 4.4]] }],
      tip: "Три части на двоих. Хана выбивает тот, кому удобнее" },

    { name: "Каждый своей дорогой", place: "kosh", goal: "kosh", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, need: 5, throws: 6, set: [[-15, 2, 0, 1], [15, 2, 0, 2], [-7, -8, 0, 1], [7, -8, 0, 2], [-6, 10, 0, 1], [6, 10, 0, 2], [-12, -18, 0, 1], [12, -18, 0, 2]],
      tip: "Оранжевые уходят влево, голубые вправо. Кто вылетел не туда, вернётся" },
    { name: "Встречные", place: "kosh", goal: "kosh", curl: true, R: 34, line: 84, small: 0.85, drag: 0.6, need: 5, throws: 9, set: [[-15, 2, 0, 2], [15, 2, 0, 1], [-7, -8, 0, 1], [7, -8, 0, 2], [-6, 10, 0, 1], [6, 10, 0, 2], [-12, -18, 0, 1], [12, -18, 0, 2]],
      tip: "Двое стоят не на своей стороне. Проведите их через весь круг или бейте сбоку" },
    { name: "Кош тронулся", place: "kosh", goal: "kosh", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, need: 6, throws: 6, ride: [[0, 7, "sway", 7, 0.8]], set: [[-14, 4, 0, 1], [14, 4, 0, 2], [-7, -6, 0, 1], [7, -6, 0, 2], [0, 12, 0, 1], [0, -16, 0, 2], [-16, -14, 0, 1], [16, -14, 0, 2]],
      tip: "Все идут, качаясь, как поклажа на верблюде. Каждого в свою сторону" },
    { name: "Вожак коша", foe: "Вожак коша", place: "kosh", goal: "kosh", curl: true, R: 39, line: 87, small: 0.72, drag: 1, duel: 6, sd: 3.4, tries: 7, set: [[-34.45, 0, 0, 1], [-29.15, 0, 0, 2], [-23.85, 0, 0, 1], [-18.55, 0, 0, 1], [-13.25, 0, 0, 2], [-7.95, 0, 0, 1], [-2.65, 0, 0, 1], [2.65, 0, 0, 1], [7.95, 0, 0, 2], [13.25, 0, 0, 2], [18.55, 0, 0, 1], [23.85, 0, 0, 2], [29.15, 0, 0, 2], [34.45, 0, 0, 1]],
      tip: "Дуэль до 6. Каждый асык уходит на свою сторону" },

    { name: "Четыре двери", place: "shanyraq", curl: true, R: 34, line: 84, small: 0.85, drag: 0.5, spark: [22, 3, 80], rim: { gaps: [[0, 0.6], [1.571, 0.6], [3.142, 0.6], [4.712, 0.6]], w: 0.25 }, need: 6, throws: 4, set: [[-14, 0], [-7, 9], [7, 9], [14, 0], [-7, -9], [7, -9], [0, 0], [0, -20]],
      tip: "Стена кружится, ворот четверо, и молния прыгает от того, кого задели первым" },
    { name: "Весна и ветер", place: "shanyraq", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, floes: [[-20, 56, 8.5], [0, 58, 8.5], [20, 56, 8.5]], whirls: [[0, 40, 6.5, 0.75, 22, 0.9, 0]], refreeze: 3, need: 5, throws: 6, set: [[-14, -2], [-5, 7], [5, 7], [14, -2], [0, -6], [0, -18]],
      tip: "Лёд ломается там, где вы прошли, а над ним гуляет вихрь" },
    { name: "Щиты и тень", place: "shanyraq", curl: true, R: 34, line: 84, small: 0.85, drag: 0.6, echo: 1, guard: 0.8, need: 5, throws: 5, set: [[-9, 6, 12, 0], [9, 6, 12, 3.1], [-18, -2], [18, -2], [0, -4], [-10, -14], [10, -14], [0, 16]],
      tip: "Щиты кружатся, а тень повторяет ваш прошлый бросок" },
    { name: "Мастер шанырака", foe: "Мастер шанырака", place: "shanyraq", curl: true, R: 39, line: 87, small: 0.72, drag: 1.2, moon: [1, 1, 1.4, 1.4], beat: [1.7, 0.38, 1.1, 0.7], duel: 8, sd: 2.3, tries: 8, set: [[-34.2, 0], [-28.5, 0], [-22.8, 0], [-17.1, 0], [-11.4, 0], [-5.7, 0], [0, 0], [5.7, 0], [11.4, 0], [17.1, 0], [22.8, 0], [28.5, 0], [34.2, 0]],
      tip: "Дуэль до 8. И такт кобыза, и лунная сақа, всё вместе" },

    { name: "Один на всех", place: "amanat", goal: "one", curl: true, R: 34, line: 84, small: 0.9, drag: 0.35, need: 5, throws: 1, set: [[0, 14], [-6, 4], [6, 4], [-12, -6], [0, -6], [12, -6]], sol: [-8, 0.07, 1],
      tip: "Один бросок, и пятеро должны вылететь. Найдите, откуда бросить" },
    { name: "Береги силы", place: "amanat", goal: "white", curl: true, R: 34, line: 84, small: 0.85, drag: 0.6, breath: 3.8, need: 7, throws: 9, set: [[0, 0, 2], [-18, 2], [18, 2], [-11, -13], [11, -13], [0, -22], [-10, 13], [10, 13]],
      tip: "Белый остаётся в круге, а сил на все броски ровно столько, сколько в полоске" },
    { name: "Все дороги", boss: true, place: "amanat", curl: true, R: 37, line: 87, small: 0.85, drag: 0.8, need: 4, throws: 14, kingK: 1.45, kingM: 1.5, set: [[0, -4, 1], [-13, 6], [13, 6]], stages: [{ set: [[0, -6, 1], [-11, 4, 12, 0], [11, 4, 12, 0]] }, { set: [[0, -4, 1], [-12, 4], [12, 4]], rim: { gaps: [[1.571, 0.6], [-1.571, 0.6]], w: 0.35 } }, { set: [[0, -5, 1], [-10, 7], [0, 11], [10, 7]], shout: [18, 90] }],
      tip: "Четыре части: щиты, стена с воротами и голос. Выбейте хана четыре раза" },
    { name: "Возвращение аманата", foe: "Ата", place: "amanat", curl: true, R: 41, line: 88, small: 0.68, drag: 1.3, duel: 9, sd: 2.9, tries: 10, set: [[-36.75, -5.1], [-31.5, -2.95], [-26.25, -1.13], [-21.0, 0.35], [-15.75, 1.51], [-10.5, 2.34], [-5.25, 2.83], [0.0, 3.0], [5.25, 2.83], [10.5, 2.34], [15.75, 1.51], [21.0, 0.35], [26.25, -1.13], [31.5, -2.95], [36.75, -5.1]],
      tip: "Дуэль до 9 с аташкой. Без камней, без ветра, без хитростей" },

    /* the night city, first season: 313-336 */
    { name: "Со стилем", place: "ndvor", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, goal: "style", need: 6, throws: 6, set: [[-15, 0], [-7, 8], [0, -2], [7, 8], [15, 0], [-8, -12], [8, -12]],
      tip: "Асык даёт очко, а с трюком два: навес, закрутка или от стены. Один и тот же трюк подряд не считается" },
    { name: "Через вазоны", place: "ndvor", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, goal: "style", need: 8, throws: 7, rocks: [[-9, 44, 4.4], [9, 44, 4.4]], set: [[-16, 2], [-7, 8], [7, 8], [16, 2], [0, 0], [-9, -10], [9, -10], [0, -20]],
      tip: "Вазоны закрывают прямой путь. Навесом через них или закруткой вокруг" },
    { name: "Кот Пиксель", place: "ndvor", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, goal: "style", khan: true, need: 8, throws: 7, kingM: 1.8, movers: [{ y: 48, r: 3.8, run: 20, span: 112, ph: 0, pic: "~cat" }], set: [[0, -6, 1], [-14, 2], [14, 2], [-7, 10], [7, 10], [-10, -14], [10, -14]],
      tip: "Нужен хан и ещё очки за стиль. Дождитесь, пока пройдёт кот" },
    { name: "Ток", foe: "Ток", place: "ndvor", curl: true, R: 39, line: 87, small: 0.72, drag: 1.1, goal: "style", duel: 10, sd: 3.2, tries: 7, set: [[-34.2, 0], [-28.5, 0], [-22.8, 0], [-17.1, 0], [-11.4, 0], [-5.7, 0], [0, 0], [5.7, 0], [11.4, 0], [17.1, 0], [22.8, 0], [28.5, 0], [34.2, 0]],
      tip: "Дуэль до 10 очков. Трюк даёт вдвое больше, но не два раза подряд один и тот же" },

    { name: "Сначала стена", place: "ngaraj", curl: true, R: 34, line: 84, small: 0.85, drag: 0.55, goal: "bank", need: 3, throws: 7, walls: [[-36, 72, -36, 14], [36, 72, 36, 14]], set: [[-16, 0], [-8, -8], [0, 4], [8, -8], [16, 0]],
      tip: "Асык засчитают, только если сақа сперва ударилась о стену" },
    { name: "Старые шины", place: "ngaraj", curl: true, R: 34, line: 84, small: 0.85, drag: 0.55, goal: "bank", need: 4, throws: 8, walls: [[-36, 72, -36, 14], [36, 72, 36, 14]], rocks: [[0, 50, 5]], set: [[-18, -2], [-10, 8], [0, -6], [10, 8], [18, -2], [0, -18]],
      tip: "Шины тоже годятся для отскока. Главное, не сразу в асык" },
    { name: "Беглое колесо", place: "ngaraj", curl: true, R: 34, line: 84, small: 0.85, drag: 0.5, goal: "bank", need: 4, throws: 8, walls: [[-36, 72, -36, 14], [36, 72, 36, 14]], movers: [{ y: 46, r: 4.2, amp: 13, w: 1, ph: 0, pic: "~tyre" }], set: [[-16, -4], [-6, 4], [6, 4], [16, -4], [-10, -15], [10, -15]],
      tip: "По дороге катается колесо. От него тоже можно отскочить" },
    { name: "Шеге", foe: "Шеге", place: "ngaraj", curl: true, R: 36, line: 86, small: 0.78, drag: 0.8, goal: "bank", walls: [[-38, 74, -38, 14], [38, 74, 38, 14]], duel: 5, sd: 3.6, tries: 14, set: [[-31, 0], [-24.8, 0], [-18.6, 0], [-12.4, 0], [-6.2, 0], [0, 0], [6.2, 0], [12.4, 0], [18.6, 0], [24.8, 0], [31, 0]],
      tip: "Дуэль до 5. Каждый бросок сначала в стену" },

    { name: "Первый слой", place: "narka", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, goal: "paint", need: 58, throws: 5, set: [[-14, 0], [0, 8], [14, 0], [0, -14]],
      tip: "Выбивать не нужно. Закрасьте круг: красит всё, что катится" },
    { name: "Банки с краской", place: "narka", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, goal: "paint", need: 50, throws: 7, rocks: [[-13, 44, 4.6], [13, 44, 4.6]], set: [[-18, 4], [-6, -4], [6, -4], [18, 4], [0, 14], [0, -20]],
      tip: "Две банки на пути. Красьте края из крайних положений" },
    { name: "Карусель", place: "narka", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, goal: "paint", need: 64, throws: 5, ride: [[0, 5, "spin", 0.5]], set: [[16, 0], [8, 13.9], [-8, 13.9], [-16, 0], [-8, -13.9], [8, -13.9]],
      tip: "Асыки кружатся. Попадите в них, и они разнесут краску сами" },
    { name: "Бит", foe: "Бит", place: "narka", curl: true, R: 37, line: 86, small: 0.85, drag: 0.7, goal: "paint", duel: 6, sd: 3.2, tries: 3, set: [[-20, 0], [-10, 8], [10, 8], [20, 0], [-10, -14], [10, -14], [0, -2]],
      tip: "По шесть бросков. Чья краска займёт больше круга, тот и победил. Чужую можно перекрасить" },

    { name: "Красный свет", place: "njol", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, stop: [4.2, 0.58], need: 5, throws: 6, ride: [[0, 6, "sway", 13, 1.6, 0.9]], set: [[-14, 2], [-7, -8], [0, 6], [7, -8], [14, 2], [-4, -18], [4, -18]],
      tip: "На зелёный асыки едут, на красный замирают. Бросайте на красный" },
    { name: "Без прав", place: "njol", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, stop: [4.4, 0.55], need: 6, throws: 7, movers: [{ y: 50, r: 4.6, run: 34, span: 116, ph: 0, pic: "~kart" }, { y: 50, r: 4.6, run: 34, span: 116, ph: 58, pic: "~kart" }], set: [[-16, 0], [-8, 8], [0, -2], [8, 8], [16, 0], [-9, -12], [9, -12]],
      tip: "Машинки тоже слушаются светофора. На красный дорога свободна, если они не встали прямо перед вами" },
    { name: "Кольцевая", place: "njol", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, stop: [4, 0.6], khan: true, need: 4, throws: 7, kingM: 1.7, ride: [[1, 5, "race", [17, 12], 1.5, 1.257]], movers: [{ y: 48, r: 4.4, run: -38, span: 116, ph: 20, pic: "~kart" }], set: [[0, 0, 1], [17, 0], [5, 11], [-14, 7], [-14, -7], [5, -11]],
      tip: "Хан стоит в середине, остальные ездят вокруг него. Выбейте хана и ещё троих" },
    { name: "Реванш Ток", foe: "Ток", place: "njol", curl: true, R: 39, line: 87, small: 0.74, drag: 1.1, stop: [4, 0.55], duel: 7, sd: 4.4, tries: 5, ride: [[0, 12, "sway", 7, 1.3]], set: [[-33, 0], [-27.5, 0], [-22, 0], [-16.5, 0], [-11, 0], [-5.5, 0], [0, 0], [5.5, 0], [11, 0], [16.5, 0], [22, 0], [27.5, 0], [33, 0]],
      tip: "Дуэль до 7. Весь ряд ездит, пока горит зелёный" },

    { name: "Змейка", place: "nskeit", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, pipe: 18, need: 5, throws: 6, set: [[-15, 0], [-7, 8], [0, 0], [7, 8], [15, 0], [-8, -11], [8, -11]],
      tip: "Горка качает сақа из стороны в сторону. Линия показывает, куда она придёт" },
    { name: "Блок на пути", place: "nskeit", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, pipe: 22, need: 5, throws: 7, rocks: [[0, 46, 5]], set: [[-14, 4], [-5, -4], [5, -4], [14, 4], [0, 12], [-10, -14], [10, -14]],
      tip: "Посередине бетонный блок. Горка сама обведёт вокруг него" },
    { name: "По трассе", place: "nskeit", curl: true, R: 34, line: 84, small: 0.95, drag: 0.7, pipe: 20, goal: "order", need: 4, throws: 9, set: [[-14, 6, 0, 1], [14, 2, 0, 2], [-7, -10, 0, 3], [6, -16, 0, 4]],
      tip: "По номерам от 1 до 4. Для каждого своя змейка" },
    { name: "Рампа", foe: "Рампа", place: "nskeit", curl: true, R: 39, line: 87, small: 0.74, drag: 1.1, pipe: 18, duel: 7, sd: 4.6, tries: 5, set: [[-33.6, 0], [-28, 0], [-22.4, 0], [-16.8, 0], [-11.2, 0], [-5.6, 0], [0, 0], [5.6, 0], [11.2, 0], [16.8, 0], [22.4, 0], [28, 0], [33.6, 0]],
      tip: "Дуэль до 7 на кривом полу" },

    { name: "Не улети", place: "ntobe", curl: true, R: 34, line: 84, small: 0.85, drag: 0.5, goal: "stay", need: 4, throws: 7, set: [[-14, 4], [-5, 10], [5, 10], [14, 4], [0, 0], [-9, -10], [9, -10]],
      tip: "Выбитые засчитают, если сама сақа останется в круге. Бросайте мягче" },
    { name: "Вентиляция", place: "ntobe", curl: true, R: 34, line: 84, small: 0.85, drag: 0.42, goal: "stay", need: 3, throws: 8, rocks: [[-10, 46, 4.4], [10, 46, 4.4]], set: [[-18, -4], [-9, 6], [0, 12], [9, 6], [18, -4], [0, -8]],
      tip: "Две вентиляции закрывают прямой путь. И снова сақа остаётся в круге" },
    { name: "Ветер с гор", place: "ntobe", curl: true, R: 34, line: 84, small: 0.85, drag: 0.45, goal: "stay", khan: true, need: 3, throws: 9, kingM: 1.3, gust: [3.4, 0.45, 55, 0], set: [[0, -2, 1], [-14, 4], [14, 4], [-6, 13], [6, 13], [-9, -13], [9, -13]],
      tip: "Выбейте хана и ещё двоих. Ветер дует порывами, а сақа должна остаться" },
    { name: "Неон", foe: "Неон", place: "ntobe", curl: true, R: 40, line: 88, small: 0.72, drag: 0.8, goal: "stay", duel: 6, sd: 4.6, tries: 6, set: [[-34.2, 0], [-28.5, 0], [-22.8, 0], [-17.1, 0], [-11.4, 0], [-5.7, 0], [0, 0], [5.7, 0], [11.4, 0], [17.1, 0], [22.8, 0], [28.5, 0], [34.2, 0]],
      tip: "Дуэль до 6. Улетела сақа за край, и весь бросок пропал" },

    /* The night city, the second season, 337-360: everything here is somebody's show */
    { name: "Голос зала", place: "nstudio", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, vote: ["big", "left", "slick", "tiny", "right", "fast"], need: 5, throws: 6, set: [[-15, 0], [-7, 8], [0, -2], [7, 8], [15, 0], [-8, -12], [8, -12]],
      tip: "Зрители голосуют, какой будет сақа: большой, маленькой, быстрой. Следите за надписью под счётом" },
    { name: "Крупный план", place: "nstudio", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, vote: ["tiny", "fast", "right", "big", "slick", "left"], need: 6, throws: 7, rocks: [[0, 48, 4.6]], set: [[-16, 2], [-7, 9], [7, 9], [16, 2], [0, 0], [-9, -10], [9, -10], [0, -20]],
      tip: "Посередине стоит ящик, а чат каждый раз выбирает новое" },
    { name: "Камера едет", place: "nstudio", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, vote: ["zap", "tiny", "left", "big", "zap", "right"], khan: true, need: 6, throws: 7, kingM: 1.8, movers: [{ y: 50, r: 4.4, amp: 22, w: 1, ph: 0, pic: "~cam" }], set: [[0, -4, 1], [-14, 3], [14, 3], [-7, 12], [7, 12], [-10, -14], [10, -14], [0, -20]],
      tip: "Нужен хан и ещё пятеро. Дождитесь, пока камера отъедет" },
    { name: "Линза", foe: "Линза", place: "nstudio", curl: true, R: 39, line: 87, small: 0.74, drag: 1.1, vote: ["big", "left", "zap", "tiny", "slick", "right"], duel: 7, sd: 3.6, tries: 7, set: [[-34.2, 0], [-28.5, 0], [-22.8, 0], [-17.1, 0], [-11.4, 0], [-5.7, 0], [0, 0], [5.7, 0], [11.4, 0], [17.1, 0], [22.8, 0], [28.5, 0], [34.2, 0]],
      tip: "Дуэль до 7. Чат выбирает одинаково для обоих" },

    { name: "Поймай удар", place: "nbas", curl: true, R: 34, line: 84, small: 0.85, drag: 1.3, bass: { per: 0.8, at: [[0, 0, 48, 62]] }, need: 5, throws: 6, set: [[-13, 0], [-6, 8], [0, -3], [6, 8], [13, 0], [-7, -11], [7, -11]],
      tip: "Колонка в круге толкает всё, что катится. Бросьте так, чтобы удар пришёлся на разлёт" },
    { name: "Между колонками", place: "nbas", curl: true, R: 34, line: 84, small: 0.85, drag: 1.2, bass: { per: 0.8, at: [[0, 0, 50, 66]] }, need: 5, throws: 7, rocks: [[-11, 52, 4.2], [11, 52, 4.2]], set: [[-14, 2], [-5, 9], [5, 9], [14, 2], [0, -2], [-9, -13], [9, -13]],
      tip: "Пройдите между двумя колонками и поймайте удар баса" },
    { name: "Тихий белый", place: "nbas", curl: true, R: 34, line: 84, small: 0.85, drag: 1.2, bass: { per: 0.8, at: [[0, 0, 48, 60]] }, goal: "white", need: 5, throws: 7, set: [[0, 0, 2], [-14, 3], [-6, 12], [6, 12], [14, 3], [0, -14]],
      tip: "Белый стоит прямо на колонке. Пусть он там и останется" },
    { name: "Бит на сцене", foe: "Бит", place: "nbas", curl: true, R: 38, line: 86, small: 0.74, drag: 1.8, bass: { per: 0.75, at: [[0, 0, 50, 58]] }, duel: 7, sd: 3.6, tries: 7, set: [[-33, 0], [-27.5, 0], [-22, 0], [-16.5, 0], [-11, 0], [-5.5, 0], [0, 0], [5.5, 0], [11, 0], [16.5, 0], [22, 0], [27.5, 0], [33, 0]],
      tip: "Дуэль до 7. Бас слышат оба, но поймать его надо уметь" },

    { name: "Луч", place: "nproj", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, goal: "lit", beam: [[-1.571, 0.8, 0]], need: 4, throws: 7, set: [[-14, 2], [-6, 8], [0, -2], [6, 8], [14, 2], [-8, -12], [8, -12]],
      tip: "Засчитают только тех, кто вылетит из круга там, где светит прожектор" },
    { name: "Луч гуляет", place: "nproj", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, goal: "lit", beam: [[-1.571, 0.62, 0.55]], need: 4, throws: 8, set: [[-15, 0], [-7, 9], [0, 0], [7, 9], [15, 0], [-8, -12], [8, -12]],
      tip: "Луч идёт по кругу. Бросайте, когда он встанет за асыком" },
    { name: "Два прожектора", place: "nproj", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, goal: "lit", beam: [[-2.5, 0.5, 0.4], [-0.64, 0.5, -0.4]], need: 5, throws: 9, rocks: [[0, 46, 4.6]], set: [[-16, 2], [-7, 8], [7, 8], [16, 2], [0, 0], [-9, -10], [9, -10], [0, -18]],
      tip: "Лучи идут навстречу друг другу. Там, где они сходятся, светлее всего" },
    { name: "Рампа на арене", foe: "Рампа", place: "nproj", curl: true, R: 38, line: 86, small: 0.74, drag: 1, goal: "lit", beam: [[-1.571, 0.95, 0.5]], duel: 6, sd: 3.4, tries: 9, set: [[-33.6, 0], [-28, 0], [-22.4, 0], [-16.8, 0], [-11.2, 0], [-5.6, 0], [0, 0], [5.6, 0], [11.2, 0], [16.8, 0], [22.4, 0], [28, 0], [33.6, 0]],
      tip: "Дуэль до 6. Мимо луча значит мимо счёта" },

    { name: "Полюса", place: "nmagnit", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, poles: [17, 420], need: 5, throws: 6, set: [[-14, 2, 0, 1], [-5, 8, 0, 2], [5, 8, 0, 1], [14, 2, 0, 2], [0, -4, 0, 1], [-9, -12, 0, 2], [9, -12, 0, 1]],
      tip: "Красная сақа тянет синих и толкает красных. После броска цвет меняется" },
    { name: "Две катушки", place: "nmagnit", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, poles: [19, 480], need: 7, throws: 7, rocks: [[-12, 48, 4.4], [12, 48, 4.4]], set: [[-15, -2, 0, 1], [-15, 8, 0, 2], [0, 10, 0, 1], [15, 8, 0, 2], [15, -2, 0, 1], [0, -6, 0, 2], [0, -18, 0, 1], [-9, -14, 0, 2], [9, -14, 0, 2]],
      tip: "Одинаковые цвета разлетаются, даже если их не задеть. Нужны семеро" },
    { name: "Ротор", place: "nmagnit", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, poles: [18, 460], khan: true, need: 6, throws: 6, kingM: 1.9, ride: [[1, 6, "spin", 0.45]], set: [[0, 0, 1, 1], [16, 0, 0, 1], [8, 13.9, 0, 2], [-8, 13.9, 0, 1], [-16, 0, 0, 2], [-8, -13.9, 0, 1], [8, -13.9, 0, 2]],
      tip: "Хан в центре красный, остальные кружатся. Выбейте хана и ещё пятерых" },
    { name: "Шеге в лаборатории", foe: "Шеге", place: "nmagnit", curl: true, R: 38, line: 86, small: 0.74, drag: 1.1, poles: [13, 420], duel: 7, sd: 4, tries: 6, set: [[-33.6, 0, 0, 1], [-28, 0, 0, 2], [-22.4, 0, 0, 1], [-16.8, 0, 0, 2], [-11.2, 0, 0, 1], [-5.6, 0, 0, 2], [0, 0, 0, 1], [5.6, 0, 0, 2], [11.2, 0, 0, 1], [16.8, 0, 0, 2], [22.4, 0, 0, 1], [28, 0, 0, 2], [33.6, 0, 0, 1]],
      tip: "Дуэль до 7. Полюс меняется у обоих сразу" },

    { name: "Первый луч", place: "nvitrina", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, laser: [[-40, 56, 50, 0, 0.75, 1.5, 0]], need: 5, throws: 6, set: [[-15, 0], [-7, 8], [0, -2], [7, 8], [15, 0], [-8, -12], [8, -12]],
      tip: "Красный луч ходит вверх и вниз. Заденете, и бросок пропал. Навес пролетает над ним" },
    { name: "Просвет", place: "nvitrina", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, laser: [[-40, 56, 40, 0, 0.8, 1.3, 0], [40, 44, 40, 3.142, 0.8, 1.3, 0]], need: 5, throws: 7, set: [[-14, 4], [-5, -4], [5, -4], [14, 4], [0, 10], [-10, -14], [10, -14]],
      tip: "Два луча, один за другим. Ищите просвет или бросайте навесом" },
    { name: "Ворота из света", place: "nvitrina", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, laser: [[-40, 54, 44, 0, 0.8, 1.4, 0], [40, 54, 44, 3.142, 0.8, 1.4, 0]], khan: true, need: 4, throws: 8, kingM: 1.7, set: [[0, -5, 1], [-14, 3], [14, 3], [-7, 11], [7, 11], [-9, -14], [9, -14]],
      tip: "Лучи то сходятся, то расходятся. Выбейте хана и ещё троих" },
    { name: "Страж", foe: "Страж", place: "nvitrina", curl: true, R: 38, line: 86, small: 0.74, drag: 1.1, laser: [[-42, 60, 46, 0, 0.7, 1.3, 0], [42, 60, 46, 3.142, 0.7, 1.3, 1.2]], duel: 6, sd: 3.6, tries: 7, set: [[-33.6, 0], [-28, 0], [-22.4, 0], [-16.8, 0], [-11.2, 0], [-5.6, 0], [0, 0], [5.6, 0], [11.2, 0], [16.8, 0], [22.4, 0], [28, 0], [33.6, 0]],
      tip: "Дуэль до 6 против робота музея. Он луч тоже задевает" },

    { name: "Три стороны", place: "nbashnya", curl: true, R: 34, line: 84, small: 0.85, drag: 0.65, goal: "tower", cols: [1, 2, 1], need: 4, throws: 5, set: [[-16, 2], [-8, 9], [0, -2], [8, 9], [16, 2], [-9, -11], [9, -11]],
      tip: "Асыки строят башню: один слева, двое посередине, один справа. Цифры на круге показывают, сколько ещё нужно" },
    { name: "Крылья", place: "nbashnya", curl: true, R: 34, line: 84, small: 0.85, drag: 0.6, goal: "tower", cols: [2, 1, 2], need: 5, throws: 6, set: [[-17, 0], [-9, 8], [0, 0], [9, 8], [17, 0], [-9, -10], [9, -10], [0, -18]],
      tip: "Теперь по двое по бокам и только один посередине" },
    { name: "Ровная башня", place: "nbashnya", curl: true, R: 34, line: 84, small: 0.85, drag: 0.55, goal: "tower", cols: [2, 2, 2], need: 6, throws: 7, rocks: [[0, 48, 4.6]], set: [[-18, 2], [-10, 10], [-3, -4], [3, -4], [10, 10], [18, 2], [-10, -13], [10, -13], [0, -20]],
      tip: "По двое с каждой стороны, а посередине кадка с цветком" },
    { name: "Двойник", foe: "Двойник", place: "nbashnya", curl: true, R: 39, line: 87, small: 0.74, drag: 0.8, goal: "tower", cols: [2, 3, 2], duel: 7, sd: 2.8, tries: 10, set: [[-35, 0], [-30, 0], [-25, 0], [-20, 0], [-15, 0], [-10, 0], [-5, 0], [0, 0], [5, 0], [10, 0], [15, 0], [20, 0], [25, 0], [30, 0], [35, 0]],
      tip: "Дуэль: кто раньше достроит башню, два, три и два" },

    /* The night city, the third season, 361-384: under the town and back to the yard where the game of the streets began */
    { name: "Вагонетка", place: "nmetro", curl: true, R: 34, line: 84, small: 0.85, drag: 1.25, goal: "rails", rails: [[-27, -17]], need: 4, throws: 7, set: [[-14, 2], [-7, 9], [0, -2], [7, 9], [14, 2], [-7, -8], [7, -8]],
      tip: "Выбивать за круг не обязательно. Асык, который остался на рельсах, увезёт вагонетка" },
    { name: "Два пути", place: "nmetro", curl: true, R: 34, line: 84, small: 0.85, drag: 1.4, goal: "rails", rails: [[-28, -19], [19, 28]], need: 4, throws: 7, rocks: [[0, 50, 4.6]], set: [[-13, 0], [-5, 8], [5, 8], [13, 0], [0, -4], [-9, -9], [9, -9]],
      tip: "Рельсы сверху и снизу круга. Бросайте мягче или бейте в край" },
    { name: "Груз потяжелее", place: "nmetro", curl: true, R: 34, line: 84, small: 0.85, drag: 1.3, goal: "rails", rails: [[-26, -16]], khan: true, need: 4, throws: 7, kingM: 1.7, rocks: [[-14, 46, 4.4], [14, 46, 4.4]], set: [[0, 2, 1], [-13, 4], [13, 4], [-6, 12], [6, 12], [-8, -8], [8, -8]],
      tip: "Хан тяжёлый, его тоже можно закатить на рельсы. И ещё троих" },
    { name: "Думан", foe: "Думан", place: "nmetro", curl: true, R: 39, line: 87, small: 0.74, drag: 1.7, goal: "rails", rails: [[-29, -19], [17, 27]], duel: 7, sd: 3.4, tries: 7, set: [[-34.2, 0], [-28.5, 0], [-22.8, 0], [-17.1, 0], [-11.4, 0], [-5.7, 0], [0, 0], [5.7, 0], [11.4, 0], [17.1, 0], [22.8, 0], [28.5, 0], [34.2, 0]],
      tip: "Дуэль до 7. Вагонетка возит обоим" },

    { name: "Мигает лампа", place: "nsvet", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, black: [3.6, 0.36], need: 5, throws: 6, set: [[-15, 2], [-6, 9], [3, -4], [9, 8], [16, -1], [-9, -12], [7, -14]],
      tip: "Пока горит свет, запоминайте. Погас, бросайте по памяти" },
    { name: "Шаги в темноте", place: "nsvet", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, black: [3.8, 0.32], need: 5, throws: 7, ride: [[0, 3, "sway", 11, 0.9], [4, 6, "sway", -9, 1.1]], set: [[-10, 7], [-2, 7], [7, 7], [15, 7], [-8, -9], [2, -9], [12, -9]],
      tip: "Асыки ходят туда и сюда, даже когда их не видно" },
    { name: "Белый в темноте", place: "nsvet", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, black: [4, 0.32], goal: "white", need: 5, throws: 7, rocks: [[-14, 48, 4.4], [13, 45, 4.4]], set: [[0, -4, 2], [-15, 3], [-8, 12], [9, 12], [16, 0], [11, -14]],
      tip: "Запомните, где стоит белый. Его трогать нельзя" },
    { name: "Рампа без фонаря", foe: "Рампа", place: "nsvet", curl: true, R: 39, line: 87, small: 0.74, drag: 1.1, black: [3.4, 0.34], duel: 7, sd: 4.6, tries: 6, ride: [[0, 12, "sway", 6, 1.1]], set: [[-33.6, 0], [-28, 0], [-22.4, 0], [-16.8, 0], [-11.2, 0], [-5.6, 0], [0, 0], [5.6, 0], [11.2, 0], [16.8, 0], [22.4, 0], [28, 0], [33.6, 0]],
      tip: "Дуэль до 7 в темноте. Рампа тоже ничего не видит" },

    { name: "Под кабинкой", place: "nkanat", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, rocks: [[-20, 50, 5], [-7, 50, 5], [7, 50, 5], [20, 50, 5]], movers: [{ y: 66, r: 4.6, amp: 26, w: 0.9, ph: 0, hi: 1, pic: "~cabin" }], need: 5, throws: 7, set: [[-14, 2], [-6, 9], [0, -2], [6, 9], [14, 2], [-8, -12], [8, -12]],
      tip: "Понизу не пройти, там ящики. Бросайте навесом, когда кабинка отъедет" },
    { name: "Час пик", place: "nkanat", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, rocks: [[-24, 46, 5], [-12, 46, 5], [0, 46, 5], [12, 46, 5], [24, 46, 5]], movers: [{ y: 62, r: 4.6, run: 20, span: 96, ph: 0, hi: 1, pic: "~cabin" }, { y: 62, r: 4.6, run: 20, span: 96, ph: 48, hi: 1, pic: "~cabin" }], need: 5, throws: 8, set: [[-15, 2], [-5, 9], [5, 9], [15, 2], [0, -4], [-9, -13], [9, -13]],
      tip: "Кабинки идут одна за другой. Успейте между ними" },
    { name: "Две дороги", place: "nkanat", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, rocks: [[-24, 46, 5], [-12, 46, 5], [0, 46, 5], [12, 46, 5], [24, 46, 5]], movers: [{ y: 67, r: 4.4, amp: 24, w: 0.8, ph: 0, hi: 1, pic: "~cabin" }, { y: 57, r: 4.4, amp: 24, w: 0.8, ph: 3.1, hi: 1, pic: "~cabin" }], khan: true, need: 4, throws: 9, kingM: 1.6, set: [[0, 0, 1], [-13, 5], [13, 5], [-6, 13], [6, 13], [-9, -13], [9, -13]],
      tip: "Кабинки едут навстречу. Выбейте хана и ещё троих" },
    { name: "Линза на горе", foe: "Линза", place: "nkanat", curl: true, R: 38, line: 88, small: 0.74, drag: 1, rocks: [[-20, 54, 4.6], [0, 54, 4.6], [20, 54, 4.6]], movers: [{ y: 67, r: 4.4, run: 18, span: 96, ph: 0, hi: 1, pic: "~cabin" }], duel: 6, sd: 3.4, tries: 9, set: [[-33.6, 0], [-28, 0], [-22.4, 0], [-16.8, 0], [-11.2, 0], [-5.6, 0], [0, 0], [5.6, 0], [11.2, 0], [16.8, 0], [22.4, 0], [28, 0], [33.6, 0]],
      tip: "Дуэль до 6. Между ящиками можно пройти и понизу" },

    { name: "Первый этаж", place: "nstroi", curl: true, R: 34, line: 84, small: 0.85, drag: 0.5, goal: "ladder", steps: [1, 2, 2], need: 3, throws: 7, set: [[-14, 2], [-6, 8], [0, -2], [6, 8], [14, 2], [-8, -11], [8, -11]],
      tip: "Первый этаж: один асык. Второй и третий: сразу по два за один бросок" },
    { name: "Третий этаж", place: "nstroi", curl: true, R: 34, line: 84, small: 0.85, drag: 0.45, goal: "ladder", steps: [1, 2, 3], need: 3, throws: 8, rocks: [[0, 48, 4.6]], set: [[-14, 2], [-8, 9], [-2, 2], [4, 9], [11, 3], [-8, -9], [1, -9], [9, -9]],
      tip: "Один, потом два, потом сразу три. Меньше не считается" },
    { name: "Под крышу", place: "nstroi", curl: true, R: 34, line: 84, small: 0.85, drag: 0.4, goal: "ladder", steps: [1, 2, 2, 3], need: 4, throws: 10, refill: 2, rocks: [[-13, 47, 4.4], [13, 47, 4.4]], set: [[-13, 0], [-7, 8], [0, 0], [7, 8], [13, 0], [-7, -9], [7, -9], [0, -17]],
      tip: "Четыре этажа. Когда асыков мало, их расставят заново" },
    { name: "Шеге на стройке", foe: "Шеге", place: "nstroi", curl: true, R: 39, line: 87, small: 0.74, drag: 0.6, goal: "ladder", steps: [1, 1, 2, 2, 3], duel: 5, sd: 3, tries: 9, refill: 2, set: [[-33, 0], [-27.5, 0], [-22, 0], [-16.5, 0], [-11, 0], [-5.5, 0], [0, 0], [5.5, 0], [11, 0], [16.5, 0], [22, 0], [27.5, 0], [33, 0]],
      tip: "Кто раньше построит пять этажей: один, один, два, два и три" },

    { name: "Первый заказ", place: "nbazar", curl: true, R: 34, line: 84, small: 0.85, drag: 0.6, goal: "menu", orders: [[1, 1], [2, 2], [3]], need: 5, throws: 7, set: [[-14, 3, 0, 1], [-5, 9, 0, 2], [5, 9, 0, 3], [14, 3, 0, 2], [0, -3, 0, 1], [-8, -12, 0, 3], [8, -12, 0, 1]],
      tip: "Гость ждёт свой цвет. Выбейте то, что показано под счётом" },
    { name: "Очередь растёт", place: "nbazar", curl: true, R: 34, line: 84, small: 0.85, drag: 0.55, goal: "menu", orders: [[1, 2], [3, 3], [1, 2]], need: 6, throws: 9, rocks: [[0, 48, 4.6]], set: [[-15, 2, 0, 3], [-7, 9, 0, 1], [7, 9, 0, 2], [15, 2, 0, 3], [-3, -4, 0, 2], [5, -5, 0, 1], [-10, -12, 0, 1], [10, -13, 0, 2]],
      tip: "Три гостя подряд. Чужой цвет вернётся в круг" },
    { name: "Тележка", place: "nbazar", curl: true, R: 34, line: 84, small: 0.85, drag: 0.5, goal: "menu", orders: [[1, 2, 3], [1, 1], [2, 3]], need: 7, throws: 10, movers: [{ y: 48, r: 4.4, amp: 20, w: 0.9, ph: 0, pic: "~cart" }], set: [[-16, 0, 0, 1], [-9, 8, 0, 2], [0, 12, 0, 3], [9, 8, 0, 1], [16, 0, 0, 2], [0, 0, 0, 1], [-9, -10, 0, 3], [9, -10, 0, 1], [0, -19, 0, 2]],
      tip: "Мимо едет тележка, а гости ждут. Семь порций" },
    { name: "Сәуле-апа", foe: "Сәуле-апа", place: "nbazar", curl: true, R: 39, line: 87, small: 0.74, drag: 0.9, goal: "menu", orders: [[1, 2], [3], [2, 1], [3]], duel: 6, sd: 3.4, tries: 9, refill: 3, set: [[-35, 0, 0, 1], [-30, 0, 0, 2], [-25, 0, 0, 3], [-20, 0, 0, 1], [-15, 0, 0, 2], [-10, 0, 0, 3], [-5, 0, 0, 1], [0, 0, 0, 2], [5, 0, 0, 3], [10, 0, 0, 1], [15, 0, 0, 2], [20, 0, 0, 3], [25, 0, 0, 1], [30, 0, 0, 2], [35, 0, 0, 3]],
      tip: "Дуэль: кто раньше подаст шесть порций" },

    { name: "Двор помнит", place: "nkone", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, echo: 2, need: 7, throws: 4, set: [[-15, 0], [-8, 8], [0, 0], [8, 8], [15, 0], [-8, -11], [8, -11], [0, -19]],
      tip: "Два ваших последних броска повторятся вместе с новым" },
    { name: "Три тени", place: "nkone", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, echo: 3, need: 7, throws: 6, rocks: [[-14, 50, 4.2], [14, 50, 4.2]], set: [[-16, 2], [-9, 9], [0, 3], [9, 9], [16, 2], [-6, -7], [6, -7], [-10, -16], [10, -16]],
      tip: "Теперь повторятся три последних. Готовьте их заранее" },
    { name: "Вместе с аташкой", place: "nkone", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, echo: 2, khan: true, need: 8, throws: 4, kingM: 1.9, mate: 2, sd: 2.6, tries: 8, set: [[0, -4, 1], [-16, 2], [-9, 9], [9, 9], [16, 2], [0, 12], [-10, -13], [10, -13], [0, -20]],
      tip: "Аташка бросает после вас, счёт общий. Нужен хан и ещё семеро" },
    { name: "Шырақ", foe: "Шырақ", place: "nkone", curl: true, R: 40, line: 88, small: 0.72, drag: 1.2, echo: 2, duel: 8, sd: 3.2, tries: 9, set: [[-35.7, 0], [-30.6, 0], [-25.5, 0], [-20.4, 0], [-15.3, 0], [-10.2, 0], [-5.1, 0], [0, 0], [5.1, 0], [10.2, 0], [15.3, 0], [20.4, 0], [25.5, 0], [30.6, 0], [35.7, 0]],
      tip: "Дуэль до 8 с самой легендой. Двор повторяет броски обоих" },

    /* The night city, the last season, 385-412: together, up to the arena and back to the yard at daybreak */
    { name: "Команда", place: "nkomanda", curl: true, R: 34, line: 84, small: 0.85, drag: 0.9, crew: ["fast", "big", "zap", "still", "slick"], need: 6, throws: 4, set: [[-15, 0], [-7, 8], [0, -2], [7, 8], [15, 0], [-8, -12], [8, -12]],
      tip: "Каждый бросок усиливает новый друг. Кто сейчас рядом, написано под счётом" },
    { name: "Плечом к плечу", place: "nkomanda", curl: true, R: 34, line: 84, small: 0.85, drag: 0.95, crew: ["zap", "still", "big", "fast", "slick"], need: 7, throws: 6, rocks: [[-11, 48, 4.4], [11, 48, 4.4]], set: [[-16, 2], [-7, 9], [7, 9], [16, 2], [0, 0], [-9, -10], [9, -10], [0, -20]],
      tip: "Те же друзья, только в другом порядке. Большую сақа берегите для кучки" },
    { name: "Хан против всех", place: "nkomanda", curl: true, R: 34, line: 84, small: 0.85, drag: 1, crew: ["big", "zap", "fast", "slick", "still"], khan: true, need: 7, throws: 5, kingM: 2, set: [[0, -4, 1], [-15, 3], [15, 3], [-7, 12], [7, 12], [-10, -13], [10, -13], [0, -20]],
      tip: "Нужен хан и ещё шестеро. Шеге с его тяжёлой сақа поможет первым" },
    { name: "Проверка в штабе", foe: "Ерсін", place: "nkomanda", curl: true, R: 39, line: 87, small: 0.74, drag: 1.2, crew: ["still", "big", "fast", "zap", "slick"], duel: 8, sd: 3.4, tries: 8, set: [[-35.7, 0], [-30.6, 0], [-25.5, 0], [-20.4, 0], [-15.3, 0], [-10.2, 0], [-5.1, 0], [0, 0], [5.1, 0], [10.2, 0], [15.3, 0], [20.4, 0], [25.5, 0], [30.6, 0], [35.7, 0]],
      tip: "Дуэль до 8 с Ерсіном. Друзья помогают обоим одинаково" },

    { name: "Полоса", place: "ntrek", curl: true, R: 34, line: 84, small: 0.85, drag: 1.35, turbo: [[0, 56, 8, 9, 0, -260]], need: 5, throws: 6, set: [[-14, 2], [-6, 9], [0, -2], [6, 9], [14, 2], [-8, -12], [8, -12]],
      tip: "Голубая полоса разгоняет сақа. Проедьте прямо по ней" },
    { name: "Повороты", place: "ntrek", curl: true, R: 34, line: 84, small: 0.85, drag: 1.15, turbo: [[-17, 54, 7, 9, 120, -230], [17, 54, 7, 9, -120, -230]], need: 5, throws: 7, rocks: [[0, 50, 4.6]], set: [[-13, 2], [-5, 8], [5, 8], [13, 2], [0, -3], [-8, -12], [8, -12]],
      tip: "Две полосы ведут к середине. Не спорьте с ними, пусть довезут" },
    { name: "Финишная прямая", place: "ntrek", curl: true, R: 34, line: 84, small: 0.85, drag: 1.1, turbo: [[0, 0, 30, 5, 170, 0]], need: 6, throws: 7, movers: [{ y: 52, r: 4.6, run: 46, span: 116, ph: 0, pic: "~bolid" }], set: [[-20, 0], [-10, 0], [0, 0], [10, 0], [-14, 11], [14, 11], [-8, -13], [8, -13]],
      tip: "Полоса прямо в круге несёт асыки вправо. Дождитесь, пока пройдёт болид" },
    { name: "Гонка с Рампой", foe: "Рампа", place: "ntrek", curl: true, R: 39, line: 87, small: 0.74, drag: 1.7, turbo: [[-22, 54, 7, 9, 0, -240], [22, 54, 7, 9, 0, -240]], duel: 7, sd: 3.8, tries: 7, set: [[-34.2, 0], [-28.5, 0], [-22.8, 0], [-17.1, 0], [-11.4, 0], [-5.7, 0], [0, 0], [5.7, 0], [11.4, 0], [17.1, 0], [22.8, 0], [28.5, 0], [34.2, 0]],
      tip: "Дуэль до 7. Полосы по бокам для обоих" },

    { name: "Приём", place: "ntv", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, dishes: [[-20, 52, 5.4, 0, 0], [20, 52, 5.4, 0, 0]], need: 5, throws: 6, rocks: [[0, 48, 5.2]], set: [[-14, 0], [-6, 8], [0, -3], [6, 8], [14, 0], [-7, -12], [7, -12]],
      tip: "Закатите сақа в тарелку, и она отправит её в середину круга" },
    { name: "Сигнал хану", place: "ntv", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, dishes: [[-24, 44, 5.4, 10, -6], [24, 44, 5.4, -10, -6]], khan: true, need: 4, throws: 7, kingM: 1.7, rocks: [[-8, 46, 4.8], [8, 46, 4.8]], set: [[0, -6, 1], [-13, 4], [13, 4], [-6, 13], [6, 13], [-10, -14], [10, -14]],
      tip: "Тарелки бьют крест-накрест. Выбейте хана и ещё троих" },
    { name: "Только через эфир", place: "ntv", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, goal: "bank", dishes: [[-22, 50, 5.2, 6, 0], [0, 62, 5, 0, 0], [22, 50, 5.2, -6, 0]], need: 6, throws: 6, set: [[-15, 0], [-7, 9], [0, 2], [7, 9], [15, 0], [-7, -10], [7, -10], [0, -19]],
      tip: "Асык засчитают, только если сақа прошла через тарелку" },
    { name: "Думан на высоте", foe: "Думан", place: "ntv", curl: true, R: 38, line: 86, small: 0.74, drag: 1.1, dishes: [[-23, 52, 5.2, 12, 0], [23, 52, 5.2, -12, 0]], rocks: [[0, 50, 4.8]], duel: 7, sd: 3.8, tries: 8, set: [[-33.6, 0], [-28, 0], [-22.4, 0], [-16.8, 0], [-11.2, 0], [-5.6, 0], [0, 0], [5.6, 0], [11.2, 0], [16.8, 0], [22.4, 0], [28, 0], [33.6, 0]],
      tip: "Дуэль до 7. Тарелки помогают обоим" },

    { name: "След", place: "ntonnel", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, trail: 2, need: 6, throws: 6, set: [[-15, 0], [-7, 8], [0, -2], [7, 8], [15, 0], [-8, -12], [8, -12]],
      tip: "Путь сақа станет стеной из света. Стоят два последних следа" },
    { name: "Лабиринт", place: "ntonnel", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, trail: 3, need: 7, throws: 8, set: [[-16, 2], [-7, 9], [7, 9], [16, 2], [0, 0], [-9, -10], [9, -10], [0, -20]],
      tip: "Теперь стоят три следа. Начинайте с края или бросайте навесом" },
    { name: "Белый свет", place: "ntonnel", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, trail: 2, goal: "white", need: 5, throws: 7, set: [[0, -4, 2], [-15, 2], [-8, 11], [8, 11], [15, 2], [-11, -14]],
      tip: "Белый остаётся в круге, а следы мешают вам самим" },
    { name: "Бит в тоннеле", foe: "Бит", place: "ntonnel", curl: true, R: 39, line: 87, small: 0.74, drag: 1.1, trail: 3, duel: 7, sd: 3.6, tries: 8, set: [[-33.6, 0], [-28, 0], [-22.4, 0], [-16.8, 0], [-11.2, 0], [-5.6, 0], [0, 0], [5.6, 0], [11.2, 0], [16.8, 0], [22.4, 0], [28, 0], [33.6, 0]],
      tip: "Дуэль до 7. Стены остаются и от чужих бросков" },

    { name: "Реквизит", place: "nkulisy", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, laser: [[-40, 58, 42, 0, 0.8, 1.2, 0]], vote: ["tiny", "slick", "left", "fast"], need: 7, throws: 6, set: [[-15, 0], [-7, 8], [0, -2], [7, 8], [15, 0], [-8, -12], [8, -12]],
      tip: "Луч и голоса зала сразу. Нужны все семеро" },
    { name: "Репетиция в темноте", place: "nkulisy", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, black: [4, 0.36], stop: [4, 0.5], need: 5, throws: 7, ride: [[0, 6, "sway", 10, 1.2]], set: [[-13, 3], [-5, 10], [5, 10], [13, 3], [0, -3], [-8, -13], [8, -13]],
      tip: "Темно, асыки ходят, но на красный замирают" },
    { name: "Генеральный прогон", place: "nkulisy", curl: true, R: 34, line: 84, small: 0.85, drag: 0.95, goal: "lit", beam: [[-1.571, 0.6, 0.5]], bass: { per: 0.8, at: [[0, 0, 46, 40]] }, need: 5, throws: 8, set: [[-14, 2], [-6, 9], [0, -2], [6, 9], [14, 2], [-8, -12], [8, -12]],
      tip: "Засчитают только в луче, а бас поможет вылететь" },
    { name: "Двойник хочет играть", foe: "Двойник", place: "nkulisy", curl: true, R: 38, line: 86, small: 0.74, drag: 1.2, poles: [13, 400], crew: ["still", "big", "fast", "slick"], duel: 7, sd: 4.4, tries: 7, set: [[-33.6, 0, 0, 1], [-28, 0, 0, 2], [-22.4, 0, 0, 1], [-16.8, 0, 0, 2], [-11.2, 0, 0, 1], [-5.6, 0, 0, 2], [0, 0, 0, 1], [5.6, 0, 0, 2], [11.2, 0, 0, 1], [16.8, 0, 0, 2], [22.4, 0, 0, 1], [28, 0, 0, 2], [33.6, 0, 0, 1]],
      tip: "Дуэль до 7. Полюса и помощь друзей, всё для обоих" },

    { name: "Первое испытание", place: "narena", curl: true, R: 34, line: 84, small: 0.85, drag: 0.5, goal: "tower", cols: [2, 2, 2], beam: undefined, movers: [{ y: 48, r: 4.6, amp: 24, w: 1.1, ph: 0, pic: "~cam" }], need: 6, throws: 8, set: [[-17, 1], [-9, 9], [0, 0], [9, 9], [17, 1], [-9, -10], [9, -10], [0, -19]],
      tip: "Башня на арене: по двое с каждой стороны, и камера катается туда-сюда" },
    { name: "Второе испытание", place: "narena", curl: true, R: 34, line: 84, small: 0.85, drag: 0.5, goal: "menu", orders: [[1, 2], [3, 3], [1, 2, 3]], laser: [[40, 58, 40, 3.142, 0.8, 1.2, 0]], need: 7, throws: 10, set: [[-16, 0, 0, 1], [-9, 9, 0, 2], [0, 12, 0, 3], [9, 9, 0, 1], [16, 0, 0, 2], [0, 0, 0, 3], [-9, -10, 0, 2], [9, -10, 0, 1], [0, -19, 0, 3]],
      tip: "Заказы гостей, а дорогу стережёт луч" },
    { name: "Третье испытание", place: "narena", curl: true, R: 34, line: 84, small: 0.85, drag: 1.4, goal: "rails", rails: [[-27, -17], [17, 26]], bass: { per: 0.8, at: [[0, 0, 44, 44]] }, khan: true, need: 6, throws: 6, kingM: 1.8, set: [[0, 0, 1], [-13, 3], [13, 3], [-6, 11], [6, 11], [-8, -9], [8, -9]],
      tip: "Рельсы и бас вместе. Выбейте хана и ещё пятерых" },
    { name: "Механический хан", place: "narena", curl: true, R: 34, line: 84, small: 0.85, drag: 0.5, boss: true, need: 3, throws: 12, kingM: 1.5, kingK: 1.3, set: [[0, -4, 1], [-13, 4], [13, 4], [-7, -14], [7, -14]], laser: [[-40, 56, 42, 0, 0.8, 1.2, 0]], stages: [{ set: [[0, 0, 1], [-12, 8], [12, 8], [-10, -12], [10, -12]], trail: 3, rocks: [[-12, 48, 4.4], [12, 48, 4.4]] }, { set: [[0, -6, 1], [-12, 4], [12, 4], [0, 10]], dishes: [[-22, 50, 5.4, 0, -6], [22, 50, 5.4, 0, -6]], rocks: [[-8, 46, 4.6], [8, 46, 4.6]] }],
      tip: "Три защиты: луч, следы и тарелки. Попадите в хана трижды" },

    { name: "Утренняя разминка", place: "nrassvet", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, goal: "style", need: 9, throws: 7, set: [[-16, 2], [-7, 8], [7, 8], [16, 2], [0, 0], [-9, -10], [9, -10], [0, -20]],
      tip: "Девять очков за стиль. Трюки не повторяйте" },
    { name: "Все вместе", place: "nrassvet", curl: true, R: 34, line: 84, small: 0.85, drag: 0.7, echo: 2, crew: ["still", "big", "fast", "zap", "slick"], need: 9, throws: 5, rocks: [[-12, 48, 4.4], [12, 48, 4.4]], set: [[-16, 2], [-9, 9], [0, 3], [9, 9], [16, 2], [-6, -7], [6, -7], [-10, -16], [10, -16], [0, -22]],
      tip: "Друзья помогают, а двор повторяет два последних броска. Нужны девять" },
    { name: "Новый дом", place: "nrassvet", curl: true, R: 34, line: 84, small: 0.85, drag: 0.4, goal: "ladder", steps: [1, 2, 3, 3], need: 4, throws: 11, refill: 4, set: [[-14, 2], [-8, 9], [-2, 3], [4, 9], [11, 3], [-8, -8], [1, -8], [9, -8]],
      tip: "Четыре этажа: один, два, три и снова три" },
    { name: "Марат", foe: "Марат", place: "nrassvet", curl: true, R: 41, line: 88, small: 0.72, drag: 1.2, crew: ["still", "big", "fast", "zap", "slick"], duel: 10, sd: 2.9, tries: 12, set: [[-36.75, 0], [-31.5, 0], [-26.25, 0], [-21, 0], [-15.75, 0], [-10.5, 0], [-5.25, 0], [0, 0], [5.25, 0], [10.5, 0], [15.75, 0], [21, 0], [26.25, 0], [31.5, 0], [36.75, 0]],
      tip: "Последняя игра, до 10. Без маски и без хитростей, а друзья рядом у обоих" },
  ];

  /* a hundred levels open one after another; the places after them are open from the start */
  const WAY = 100;

  /* Four сақа to choose from before a level or a duel. m: weight, v: how fast it flies, s: how far a throw may go astray, e and r: how much it bounces off asyks and off stones.
     Nobody wins more with one of them in the long run (tools/kinds.js), each is only better at something */
  const KINDS = { usual: { m: 1, v: 1, s: 1, e: 1, r: 1 }, heavy: { m: 1.22, v: .95, s: 2.2, e: 1, r: 1 }, light: { m: .92, v: 1.02, s: .35, e: 1, r: 1 }, lead: { m: 1.45, v: .95, s: 1.1, e: .62, r: .1 } };
  /* Приёмы. eki: a miss is thrown again; jel: a strong wind for the rival's next turn; dau: a giant сақа; dal: a sure hand, the throw goes exactly along the line; tas: three stones in the rival's way; qar: whoever knocks something out takes a point from the rival as well */
  const TRICKS = ["eki", "jel", "dau", "dal", "tas", "qar"], STONES = [[-14.5, 60, 4.5], [0, 60, 4.5], [14.5, 60, 4.5]], GOLD = 3, GALE = 4, picked = l => { const o = []; for (const k of Array.isArray(l) ? l : []) if (TRICKS.includes(k) && !o.includes(k) && o.length < 2) o.push(k); for (const k of TRICKS) if (o.length < 2 && !o.includes(k)) o.push(k); return o; };
  const kindOf = k => Object.prototype.hasOwnProperty.call(KINDS, k) ? KINDS[k] : KINDS.usual;

  function bone(x, y, a, o) { return Object.assign({ x, y, a, vx: 0, vy: 0, w: 0, m: 1, k: 1, out: false }, o); }

  /* to which side of the circle: 0 left, 1 up or down, 2 right */
  const side3 = b => { const x = b.x / (len(b.x, b.y) || 1); return x < -.5 ? 0 : x > .5 ? 2 : 1; };
  /* columns that still need so many: who finds a place */
  const build = (got, left) => { const l = left.slice(); return got.filter(b => b.col !== undefined && l[b.col] > 0 && l[b.col]--); };
  /* guests one after another, what each of them wants: who is taken, and what is left to bring then */
  const serve = (got, orders, i, left) => { const l = got.slice(), o = []; let r = left.slice(); for (let go = true; go && i < orders.length; ) { go = false; for (const b of l) { const k = r.indexOf(b.num); if (k >= 0) { r.splice(k, 1); l.splice(l.indexOf(b), 1); o.push(b); go = true; break; } } if (!r.length) { i++; r = (orders[i] || []).slice(); go = true; } } return { o, i, r }; };
  /* One table: the standing asyks, the rocks and the сақа. */
  /* Жеті қазына: seven treasures of the steppe lie beside the circle on seven levels. [name, level, x, y]: where a сақа on the ground touches one, it is found.
     They change nothing in how anything rolls and nothing in the result */
  const GEMS = [["qyran", 40, 31, 32], ["suluaiel", 60, -31, 33], ["tazy", 133, -31, -29], ["juirik", 162, 30, 37], ["aqyl", 200, -31, 34], ["beren", 237, 31, 33], ["erjigit", 272, -30, -30]], GRAB = 7;
  for (const [id, i, x, y] of GEMS) LEVELS[i].gem = [x, y, id];
  class Table {
    constructor(L) {
      this.L = L; this.S = SURF[L.place]; this.R = L.R;
      this.rocks = (L.rocks || []).map(r => r[3] === 1 ? { x: r[0], y: r[1], r: r[2], e: 1.5, drum: 1 } : r[3] === 2 ? { x: r[0], y: r[1], r: r[2], rod: 1 } : r[4] ? { x: r[0], y: r[1], r: r[2], r0: r[2], up: r[4], top: r[5] || 9 } : { x: r[0], y: r[1], r: r[2] });
      if (L.planets) this.rocks = this.rocks.concat(L.planets.map(r => ({ x: r[0], y: r[1], r: r[2], g: r[3] }))); this.bricks = (L.bricks || []).map((r, i) => ({ id: i, x: r[0], y: r[1], r: r[2] || 3.6, e: .2 })); this.pits = L.pits || []; this.gates = L.gates || []; this.flow = L.flow || [];
      this.walls = (L.walls || []).map(w => ({ x: w[0], y: w[1], dx: w[2] - w[0], dy: w[3] - w[1], n: (w[2] - w[0]) * (w[2] - w[0]) + (w[3] - w[1]) * (w[3] - w[1]) }));
      this.gifts = (L.gifts || []).map((g, i) => ({ id: i, x: g[0], y: g[1], r: 4.4, kind: g[2] })); this.mills = L.mills || []; this.rung = false; this.plus = 0; if (L.bell) { this.free = this.walls; this.rocks = this.rocks.concat({ x: L.bell[0], y: L.bell[1], r: 5, bell: 1 }); this.walls = this.walls.concat(L.doors.map(w => ({ x: w[0], y: w[1], dx: w[2] - w[0], dy: w[3] - w[1], n: (w[2] - w[0]) * (w[2] - w[0]) + (w[3] - w[1]) * (w[3] - w[1]) }))); }
      this.pools = L.pools || []; this.clk = 0; this.gx = L.slope || 0; this.wind = 0;
      this.movers = (L.movers || []).map(m => Object.assign({ x: 0, ph: 0 }, m)); this.drift(0);
      this.bones = L.set.map((p, i) => bone(p[0], p[1], L.duel || L.flat ? PI / 2 : (i * 2.4) % 3.1, p[2] === 1 ? { khan: true, m: L.kingM || 1.6, k: L.kingK || 1.15 } : { k: L.small || 1, m: p[2] === 2 ? L.whiteM || 1.4 : L.m || 1, white: p[2] === 2, num: p[3] || 0 }));
      L.set.forEach((p, i) => { const b = this.bones[i]; if (p[2] === 3) b.boom = true; if (p[2] === 4) b.ice = true; if (p[2] === 5) b.shy = true; if (p[2] === 7) { b.ball = true; b.k = L.ballK || 1.35; b.m = L.ballM || 1.1; } if (p[2] === 8) { b.nest = 2; b.k *= 1.3; b.m *= 1.25; } if (p[2] === 6) { b.dumb = true; b.m = 2.8; b.k = Math.max(b.k, .95); } if (p[2] === 9 || p[5] === 9) b.glue = true; if (p[2] === 10 || p[5] === 10) { b.mist = p[3] || 0; b.num = 0; } if (p[2] === 11) { b.dumb = b.mirage = true; b.num = 0; } if (p[4]) { b.k *= p[4]; b.m *= p[4] * p[4]; } });
      this.bars = (L.bars || []).map(w => ({ x: w[0], y: w[1], dx: w[2] - w[0], dy: w[3] - w[1], n: (w[2] - w[0]) * (w[2] - w[0]) + (w[3] - w[1]) * (w[3] - w[1]), per: w[4], part: w[5], ph: w[6] || 0 })); this.arms = L.arms || []; this.pads = L.pads || []; this.lit = 0; if (L.pads) { this.free = this.walls; this.walls = this.walls.concat((L.doors || []).map(w => ({ x: w[0], y: w[1], dx: w[2] - w[0], dy: w[3] - w[1], n: (w[2] - w[0]) * (w[2] - w[0]) + (w[3] - w[1]) * (w[3] - w[1]) }))); } this.jumps = L.jumps || []; this.guns = L.guns || []; this.clams = L.clams || []; this.isles = L.isles || null; this.odd = !!L.twin || !!L.echo || L.set.some(p => p[2] > 8 && p[2] < 12 || p[5]); this.floes = (L.floes || []).map((q, i) => ({ id: i, x: q[0], y: q[1], r: q[2], at: -1 })); this.whirls = L.whirls || []; this.prev = null; this.most = 1; L.set.forEach((p, i) => { if (p[2] === 12) { this.bones[i].guard = p[3] || 0; this.bones[i].num = 0; } }); this.marks = (L.marks || []).map((q, i) => ({ id: i, x: q[0], y: q[1], r: q[2] })); this.rim = L.rim || null; this.ropes = (L.ropes || []).map(([i, j, k]) => [i, j, fix(len(this.bones[i].x - this.bones[j].x, this.bones[i].y - this.bones[j].y) * (k || 1.06), 100)]);
      this.tiles = null; if (L.goal === "paint") { this.tiles = []; const r = L.R - 2.6; for (let j = -7; j < 8; j++) for (let i = -8; i < 9; i++) { const x = fix((i + (j & 1 ? .5 : 0)) * 6.6, 100), y = fix(j * 5.7, 100); if (len(x, y) < r) this.tiles.push({ x, y, own: 0, was: 0 }); } } this.hue = 1; this.banked = this.met = false; this.alarm = false; this.pole = 1; this.puff = 0; this.slick = 1; this.sparks = null; this.prevs = []; this.trails = []; this.path = null; this.high0 = this.movers.some(m => m.hi); L.set.forEach((p, i) => { if (L.poles) { this.bones[i].pole = p[3] || 1; this.bones[i].num = 0; } });
      this.saka = null; this.events = []; this.t = 0; this.n = 0; this.boost = 1; this.kind = KINDS.usual; this.mark = -1; this.bones.forEach((b, i) => { b.id = i; });
      for (let i = 0; i < 90; i++) this.step(1 / 240);          // let bones that touch move apart, then remember the places
      this.events.length = 0;
      for (const b of this.bones) { b.vx = b.vy = b.w = 0; b.touched = false; b.hx = b.x; b.hy = b.y; b.ha = b.a; }
      if (L.ride) { L.ride.forEach(([from, to, ...how]) => { for (const b of this.bones) if (b.id >= from && b.id <= to) { b.ride = how; b.bx = b.x; b.by = b.y; b.ba = b.a; } }); this.drift(0); }
    }
    copy() {
      const t = Object.create(Object.getPrototypeOf(this));
      t.L = this.L; t.S = this.S; t.R = this.R; t.rocks = this.rocks; t.events = [];
      t.walls = this.walls; t.pools = this.pools; t.clk = this.clk; t.gx = this.gx; t.wind = this.wind; t.boost = this.boost; t.kind = this.kind; t.mark = this.mark; t.movers = this.movers.map(m => Object.assign({}, m)); t.bricks = this.bricks; t.pits = this.pits; t.gates = this.gates; t.flow = this.flow; t.gifts = this.gifts; t.mills = this.mills; t.rung = this.rung; t.free = this.free; t.plus = 0; t.huge = this.huge; t.jumps = this.jumps; t.bars = this.bars; t.arms = this.arms; t.pads = this.pads; t.lit = this.lit; t.ropes = this.ropes; t.guns = this.guns; t.clams = this.clams; t.isles = this.isles; t.marks = this.marks; t.odd = this.odd; t.rim = this.rim; t.floes = this.floes.length ? this.floes.map(q => Object.assign({}, q)) : this.floes; t.whirls = this.whirls; t.prev = this.prev; t.most = this.most; t.moon = this.moon; t.tiles = this.tiles && this.tiles.map(q => Object.assign({}, q)); t.hue = this.hue; t.banked = t.met = t.alarm = false; t.pole = this.pole; t.puff = this.puff; t.slick = this.slick; t.sparks = this.sparks; t.prevs = this.prevs; t.trails = this.trails; t.path = null; t.high0 = this.high0; t.duty = this.duty;
      t.bones = this.bones.map(b => Object.assign({}, b)); t.saka = null; if (this.at) { t.clk = this.at; t.drift(0); } return t;
    }
    drift(dt) { this.clk += dt; for (const m of this.movers) this.go(m); if (this.L.ride && this.bones) for (const b of this.bones) if (b.ride) this.carried(b); }
    /* what moves outside: to and fro by itself; in a ring round a point (orb); or always the same way, coming in again on the other side (run) */
    go(m) {
      if (m.orb) { const a = this.pace * m.w + m.ph; m.x = m.orb[0] + cos(a) * m.orb[2]; m.y = m.orb[1] + sin(a) * m.orb[2]; }
      else if (m.snake) { const s = m.snake, q = (this.pace * s[2] + m.ph) / s[3]; m.x = (q - Math.floor(q) - .5) * s[3]; m.y = s[0] + sin(m.x * .085) * s[1]; }
      else if (m.run) { const q = (this.pace * m.run + m.ph) / m.span; m.x = (q - Math.floor(q) - .5) * m.span; } else m.x = sin(this.pace * m.w + m.ph) * m.amp;
    }
    /* an asyk that moves by itself until something hits it. how: ["spin", turns], ["sway", how far, how fast, begins at], ["lift", the same up and down] */
    carried(b) {
      if (b.ride[0] === "race") { const [, p, w, ph] = b.ride, a = this.pace * w + (ph || 0) * b.id; b.hx = cos(a) * p[0]; b.hy = sin(a) * p[1]; b.ha = a * (w > 0 ? 1 : 1) + PI / 2; if (!b.touched && !b.out) { b.x = b.hx; b.y = b.hy; b.a = b.ha; } return; }
      const [k, p, w, ph] = b.ride; if (k === "spin") { const a = this.pace * p, c = cos(a), s = sin(a); b.hx = b.bx * c - b.by * s; b.hy = b.bx * s + b.by * c; b.ha = b.ba + a; } else { const d = sin(this.pace * w + (ph || 0)) * p; if (k === "sway") b.hx = b.bx + d; else b.hy = b.by + d; }
      if (!b.touched && !b.out) { b.x = b.hx; b.y = b.hy; b.a = b.ha; }
    }
    wet(b) { if (this.floes.length) for (const q of this.floes) { const dx = b.x - q.x, dy = b.y - q.y; if (dx * dx + dy * dy < q.r * q.r) { if (q.at >= 0) return 3.4; if (b.saka) q.on = 1; } } for (const p of this.pools) { const dx = b.x - p[0], dy = b.y - p[1]; if (dx * dx + dy * dy < p[2] * p[2]) return p[3] === 1 ? .3 : p[3] === 2 || p[3] === 3 ? 2.2 : 2.6; } return 1; }      // the fourth number: 1 ice, 2 sand, 3 hay, nothing for a puddle
    /* the time of what moves by itself: with a traffic light it stands still on red */
    get pace() { const S = this.L.stop; if (!S) return this.clk; const t = this.clk / S[0], n = Math.floor(t); return (n * S[1] + Math.min(t - n, S[1])) * S[0]; }
    lineY(near) { return near ? this.R + 9 : this.L.line; }
    launch(x, near, ang, pow, cur, lob) {            // ang 0 = straight up the field; cur -1..1 = the twist, to the left or to the right
      ang = fix(ang, 1e4); pow = fix(near ? pow : Math.min(pow, this.most), 1e3); this.clk = fix(this.clk, 1e3); this.drift(0); lob = lob && this.high ? 1 : 0; cur = this.L.hop || lob ? 0 : fix(cur || 0, 100); this.last = { x, ang, pow, clk: this.clk, cur, lob }; this.n = 0; this.close = near;
      const B = this.L.beat, on = B && !near && this.clk / B[0] - Math.floor(this.clk / B[0]) < B[1]; this.pulse = B && !near ? on ? B[2] : B[3] : 1;
      const v = this.speed(pow);
      this.saka = bone(x, this.lineY(near), ang * .6 + .5, { m: 2.3 * this.kind.m * (this.L.saka ? this.L.saka * this.L.saka : 1) * (this.moon ? this.moon * this.moon : 1), k: 1.22 * (this.L.saka || 1) * (this.moon || 1), e: this.kind.e, r: this.kind.r, saka: true });
      if (this.huge) { this.saka.big = 1; this.saka.k *= HUGE[0]; this.saka.m *= HUGE[1]; } this.saka.vx = sin(ang) * v; this.saka.vy = -cos(ang) * v; this.saka.w = cur ? 26 * cur : 9 * (x >= 0 ? 1 : -1); this.saka.curl = cur; this.saka.rol = this.lie || 0; this.saka.c = cos(this.saka.a) * ARM * this.saka.k; this.saka.s = sin(this.saka.a) * ARM * this.saka.k;
      this.banked = this.met = false; if (this.tiles) for (const q of this.tiles) q.was = q.own; this.alarm = false; this.path = this.L.trail && !near ? [] : null; this.zaps = this.L.spark || this.sparks ? 0 : -1; this.bolts = []; this.held = false; this.said = !this.L.shout;
      if (this.L.twin) { const far = this.L.twin === 2, a = this.saka, q = far ? this.far(x, ang, pow) : null, b = bone(far ? q[0] : -x, far ? -this.R - 9 : a.y, a.a, { m: a.m, k: a.k, e: a.e, r: a.r, twin: true, dumb: true, help: true, touched: true, fly: 0 }); b.id = 94; b.hx = b.x; b.hy = b.y; b.ha = b.a; b.vx = far ? sin(ang) * q[1] : -a.vx; b.vy = far ? cos(ang) * q[1] : a.vy; b.w = -a.w; b.curl = -a.curl; b.c = cos(b.a) * ARM * b.k; b.s = sin(b.a) * ARM * b.k; if (lob) { b.fly = this.reach(near, pow); b.lob = 1; } this.bones.push(b); }
      if (this.L.echo && !near) (this.L.echo > 1 ? this.prevs : this.prev ? [this.prev] : []).forEach((s0, i) => { const v0 = this.speed(s0.pow), a = this.saka, b = bone(s0.x, a.y, s0.ang * .6 + .5, { m: a.m, k: a.k, e: a.e, r: a.r, twin: true, dumb: true, help: true, touched: true, fly: 0 }); b.id = 94 - i; b.hx = b.x; b.hy = b.y; b.ha = b.a; b.vx = sin(s0.ang) * v0; b.vy = -cos(s0.ang) * v0; b.w = s0.cur ? 26 * s0.cur : 9 * (s0.x >= 0 ? 1 : -1); b.curl = s0.cur || 0; b.c = cos(b.a) * ARM * b.k; b.s = sin(b.a) * ARM * b.k; if (s0.lob) { b.fly = this.reach(false, s0.pow); b.lob = 1; } this.bones.push(b); });
      if (this.L.hop) this.saka.fly = this.hop(near, pow);          // it lands only after this much way
      if (lob) { this.saka.fly = this.reach(near, pow); this.saka.lob = 1; }
      this.events.length = 0; this.t = 0;
    }
    /* the reflection from the far side comes out of the water behind the circle: where, and how fast it still is there */
    far(x, ang, pow) { const d = Math.max(0, this.lineY(this.close) - this.R - 9), v = this.speed(pow); return [Math.max(-30, Math.min(30, x + sin(ang) * d)), Math.sqrt(Math.max(900, v * v - 2 * this.S.sakaMu * d))]; }
    speed(pow) { return VMAX * (.22 + .78 * pow) * this.boost * this.kind.v * (this.pulse || 1); }
    /* how far to the side a twisted throw has gone after d of its way; the aim on the screen and the opponent use it */
    bend(d, pow, cur) { const v = this.speed(pow), q = v * v - 2 * this.S.sakaMu * d, t = (v - Math.sqrt(q > 0 ? q : 0)) / this.S.sakaMu; return .5 * CURL * cur * t * t; }
    /* навес: over the stones by air. It comes down in front of the asyks at the farthest, hits softer and is less exact.
       Not between the cliffs of Charyn, where the way leads by way of the walls, and not on Baikonur, where everything flies anyway */
    get high() { return !this.L.hop && !this.L.guns && !this.L.walls && !this.L.doors && !this.L.jumps && !this.L.bars; }
    reach(near, pow) { return near ? 12 + 22 * pow : 24 + 38 * pow; }
    /* how far the сақа rolls when it meets nobody */
    stops(near, pow, lob) { const v = this.speed(pow), d = lob ? this.reach(near, pow) : 0, w = lob ? Math.sqrt(Math.max(0, v * v - 24 * d)) * SOFT : v; return d + w * w / (2 * this.S.sakaMu); }
    hop(near, pow) { return this.L.hop ? (near ? .5 : 1) * this.L.hop * (.35 + .65 * pow) : 0; }
    all() { return this.saka ? this.bones.concat(this.saka) : this.bones; }
    step(dt) {
      const A = this.all(), S = this.S; this.t += dt; this.drift(dt); if (this.L.bass) this.thump(dt); const J = this.L.poles, slick = this.slick || 1; if (J && this.saka && !(this.saka.fly > 0) && !this.saka.sunk) this.attract(dt);
      for (const b of A) {
        if (b.sunk) continue; if (b.fuse > 0) { b.fuse -= dt; if (b.fuse <= 0) { this.burst(b); continue; } }
        const v = len(b.vx, b.vy); if (b.fly > 0) { b.fly -= v * dt; if (b.fly <= 0) { b.fly = 0; if (b.lob) { b.vx *= SOFT; b.vy *= SOFT; } this.events.push({ t: "land", x: b.x, y: b.y }); } }
        if (v || b.w) {
          const push = b.saka ? this.gx + this.wind + (this.puff || 0) : this.gx;      // the wind carries only the сақа, asyks lie low
          if (push && v > 14) b.vx += push * dt;
          if (v > 14 && !(b.fly > 0)) for (const f of this.flow) if (b.y > f[0] && b.y < f[1]) { b.vx += f[2] * dt; b.vy += (f[3] || 0) * dt; }
          if (this.L.gust && b.saka && v > 14) { const G = this.L.gust, t = this.clk / G[0]; if (t - Math.floor(t) < G[1]) { b.vx += G[2] * dt; b.vy += (G[3] || 0) * dt; } }
          if (b.saka && v > 14) for (const q of this.rocks) if (q.g) { const dx = q.x - b.x, dy = q.y - b.y, d2 = dx * dx + dy * dy, d = Math.sqrt(d2), a = q.g * Math.min(1, 9 * q.r * q.r / d2) * dt / d; b.vx += dx * a; b.vy += dy * a; }
          if (this.L.tilt && v > 14) b.vx += sin(this.clk * this.L.tilt[1]) * this.L.tilt[0] * dt;
          if (this.L.bowl && v > 14 && !(b.fly > 0) && b.x * b.x + b.y * b.y < (this.R + 8) * (this.R + 8)) { const c = this.L.bowl * dt / this.R; b.vx -= b.x * c; b.vy -= b.y * c; }
          if (this.L.turbo && v > 14 && !(b.fly > 0)) for (const q of this.L.turbo) if (Math.abs(b.x - q[0]) < q[2] && Math.abs(b.y - q[1]) < q[3]) { b.vx += q[4] * dt; b.vy += q[5] * dt; if (b.saka && b.fast !== q) { b.fast = q; this.events.push({ t: "turbo", x: b.x, y: b.y, b }); } }
          if (this.L.pipe && v > 14 && !(b.fly > 0)) b.vx -= b.x * this.L.pipe * dt;
          if (this.L.climb && !(b.fly > 0)) { b.vy += this.L.climb * dt; if (b.saka && b.vy < 0 && b.y < -this.R - 12) { b.vy = 2; b.vx *= .3; } if (b.saka && b.vy > 0 && b.y > this.lineY(this.close) + 5) { b.vx = b.vy = b.w = 0; continue; } }      // a snowdrift on the top, and then all the way back
          if (this.L.grow && b.saka && v > 14) { const g = b.big1 || 1, n = Math.min(2.2, g + this.L.grow * v * dt), r = n / g; b.big1 = n; b.k *= r; b.m *= r * r; }
          if (this.mills.length && !(b.fly > 0)) for (const q of this.mills) { const dx = b.x - q[0], dy = b.y - q[1]; if (dx * dx + dy * dy < q[2] * q[2]) { const a = 2.6 * dt; b.vx += (-dy * q[3] - b.vx * .2) * a; b.vy += (dx * q[3] - b.vy * .2) * a; b.w += (q[3] - b.w) * a; if (q[4]) { b.vx -= dx * q[4] * dt; b.vy -= dy * q[4] * dt; } } }
          if (b.curl && v > 14 && !(b.fly > 0)) { const c = b.curl * CURL * dt / v, ox = b.vx; b.vx -= b.vy * c; b.vy += ox * c; }      // always across its own way
          if (b.saka) { if (b.fly > 0) b.rol -= v * dt * .5; else if (v > 26) b.rol -= (b.vy * b.c - b.vx * b.s) / (ARM * b.k) * dt / (4.4 * b.k) / .5236; }      // how it turns over: decides the side it comes to rest on
          const d = (b.fly > 0 ? 12 : (b.saka || b.twin ? S.sakaMu : S.mu * (this.L.drag || 1) * slick) * this.wet(b)) * dt, u = this.L.climb ? len(b.vx, b.vy) : v, f = u > d ? 1 - d / u : 0;
          b.vx *= f; b.vy *= f; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt;
          const wd = (6 + Math.abs(b.w) * 1.2) * dt; b.w = Math.abs(b.w) > wd ? b.w - Math.sign(b.w) * wd : 0;
          if (!f) b.w *= .9;
          if (!(b.fly > 0)) { if (this.jumps.length && v > 24) for (const q of this.jumps) { const dx = b.x - q[0], dy = b.y - q[1]; if (dx * dx + dy * dy < q[2] * q[2]) { b.fly = b.way = q[3] * (.45 + .55 * Math.min(1, v / 150)); this.events.push({ t: "jump", x: q[0], y: q[1], b }); break; } } if (this.gates.length) this.through(b); if (this.guns.length && b.saka) this.fire(b); if (b.saka) { if (this.L.dishes) this.dish(b); if (this.L.laser && !this.alarm && !this.met) this.watch(b); if (this.path && !this.met) this.draw(b); } if (this.pits.length && (b.saka ? !this.L.once : b.touched)) for (const q of this.pits) { const dx = b.x - q[0], dy = b.y - q[1]; if (dx * dx + dy * dy < q[2] * q[2] * .72 && b.vx * b.vx + b.vy * b.vy < 19600) { b.sunk = true; b.pit = [q[0], q[1]]; b.vx = b.vy = b.w = 0; this.events.push({ t: "pit", b, x: q[0], y: q[1] }); if (this.L.once && !b.saka) this.pits = this.pits.filter(o => o !== q); if (!b.saka && !b.out) { b.out = true; this.events.push({ t: "out", b }); } break; } } }
        }
        if (this.whirls.length && (b.saka || b.twin || b.touched) && !b.sunk) this.lift(b);
        if (b.guard !== undefined && this.L.guard && !b.touched) b.guard0 = this.look(b);
        if (b.ball) b.c = b.s = 0; else { b.c = cos(b.a) * ARM * b.k; b.s = sin(b.a) * ARM * b.k; }
      }
      if (this.tiles) for (const b of A) if (!b.sunk && !(b.fly > 0) && (b.saka || b.touched) && (b.vx || b.vy)) this.dab(b);
      if (this.held) this.stuck(); if (this.bolts && this.bolts.length) this.strike(dt);
      if (this.pads.length && this.saka && !(this.saka.fly > 0)) this.tune(this.saka);
      if (this.ropes.length) for (const r of this.ropes) this.pull(r); if (this.saka && !(this.saka.fly > 0)) for (const b of this.bones) if (b.shy && !b.touched && !b.out) this.scare(b);
      const odd = this.odd; for (let i = 0; i < A.length; i++) {
        const p = A[i]; if (p.fly > 0 && p.saka && this.high0) this.hang(p); if (p.fly > 0 || p.sunk) continue;
        if (this.trails.length && (p.saka || p.touched)) for (const l of this.trails) for (const w of l) if (!this.close || w.y < this.R) for (let k = -1; k < 2; k += 2) { const x = p.x + p.c * k - w.x, y = p.y + p.s * k - w.y, q = Math.max(0, Math.min(1, (x * w.dx + y * w.dy) / w.n)); this.hit(p, null, { x: w.x + q * w.dx, y: w.y + q * w.dy, r: 1.2, e: .8 }); }
        for (const w of this.walls) for (let k = -1; k < 2; k += 2) {      // a rock face: the nearest point of it stands for a small round stone
          const x = p.x + p.c * k - w.x, y = p.y + p.s * k - w.y, q = Math.max(0, Math.min(1, (x * w.dx + y * w.dy) / w.n)); this.hit(p, null, { x: w.x + q * w.dx, y: w.y + q * w.dy, r: 2.2, e: .9 });
        }
        if (this.bars.length) for (const w of this.bars) if (!(this.close && w.y > this.R) && !this.ajar(w)) for (let k = -1; k < 2; k += 2) { const x = p.x + p.c * k - w.x, y = p.y + p.s * k - w.y, q = Math.max(0, Math.min(1, (x * w.dx + y * w.dy) / w.n)); this.hit(p, null, { x: w.x + q * w.dx, y: w.y + q * w.dy, r: 2.2, e: .6 }); }
        if (this.arms.length && (p.saka || p.touched)) for (const w of this.arms) {      // the hand of a clock: the nearest point of it stands for a small round stone that moves
          const a = this.clk * w[3] + w[4], ux = cos(a), uy = sin(a); for (let k = -1; k < 2; k += 2) { const x = p.x + p.c * k - w[0], y = p.y + p.s * k - w[1], q = Math.max(0, Math.min(w[2], x * ux + y * uy)); this.hit(p, null, { x: w[0] + q * ux, y: w[1] + q * uy, r: 1.9, e: .5, ux: -uy * w[3] * q, uy: ux * w[3] * q }); }
        }
        if (this.rim && !(this.close && p.saka)) this.ringed(p);
        for (const q of this.clams) if (p.id !== q[6] && (p.saka || p.touched) && !this.agape(q)) this.hit(p, null, { x: q[0], y: q[1], r: q[2], e: .5 });
        for (const r of this.rocks) this.hit(p, null, r);
        for (const r of this.movers) if (!r.hi && (!this.close || r.y < this.R)) this.hit(p, null, r);
        if (this.gifts.length) for (const r of this.gifts) this.unwrap(p, r);
        if (this.bricks.length) for (const r of this.bricks) this.smash(p, r);      // the bonus throw starts from the circle, whatever rolls outside it is behind
        for (let j = i + 1; j < A.length; j++) {
          const q = A[j]; if (q.fly > 0 || q.sunk || odd && this.apart(p, q)) continue; const dx = p.x - q.x, dy = p.y - q.y;
          if (dx * dx + dy * dy < 320) this.hit(p, q, null);
        }
      }
      if (!this.said && this.saka && !this.saka.vx && !this.saka.vy && this.n > 30) this.shout();
      if (this.L.goal !== "fold") for (const b of this.bones) if (!b.out && !b.dumb && this.away(b)) { b.out = true; if (this.L.beam) b.lit = this.shone(b); if (this.L.cols) b.col = side3(b); if (this.L.post) b.goal = !!b.ball && b.y < 0 && Math.abs(b.x) < this.L.post; this.events.push({ t: "out", b }); if (this.ropes.length) this.tow(b); }
    }
    /* the loudspeakers: did a beat fall into this step? Then whatever rolls is pushed away from them, the nearer the harder */
    thump(dt) {
      const B = this.L.bass, n = Math.floor(this.clk / B.per); if (n === Math.floor((this.clk - dt) / B.per)) return; this.events.push({ t: "bass", x: 0, y: 0 });
      for (const b of this.all()) { if (b.sunk || b.fly > 0 || !(b.vx || b.vy) || !(b.saka || b.touched)) continue; for (const q of B.at) { const dx = b.x - q[0], dy = b.y - q[1], d = len(dx, dy); if (d > q[2] || d < .01) continue; const v = q[3] * (1.15 - d / q[2]) / (b.saka ? 1.6 : b.m); b.vx += dx / d * v; b.vy += dy / d * v; b.w += b.id & 1 ? 4 : -4; } }
    }
    /* poles: the сақа and an asyk pull or push each other, both feel it, the light one more. Whoever stands still needs a pull stronger than his friction */
    attract(dt) {
      const s = this.saka, [D, V] = this.L.poles, hold = this.S.mu * (this.L.drag || 1); for (const b of this.bones) {
        if (!b.pole || b.sunk || b.out) continue; const dx = b.x - s.x, dy = b.y - s.y, d = len(dx, dy); if (d > D || d < 3) continue; const a = V * (1 - d / D) * (b.pole === this.pole ? 1 : -1), f = Math.abs(a) / b.m;
        if (b.vx || b.vy || f > hold * 1.05) { b.vx += dx / d * a / b.m * dt; b.vy += dy / d * a / b.m * dt; if (!b.touched) this.events.push({ t: "pole", x: b.x, y: b.y, b }); b.touched = true; } if (s.vx * s.vx + s.vy * s.vy > 200) { s.vx -= dx / d * a / s.m * dt; s.vy -= dy / d * a / s.m * dt; }
      }
    }
    /* a ray of light over the circle: is this one in it just now? */
    ray(q) { return q[0] + this.pace * (q[2] || 0); }
    shone(b) { const d = len(b.x, b.y) || 1; return this.L.beam.some(q => { const a = this.ray(q); return (b.x * cos(a) + b.y * sin(a)) / d > cos(q[1]); }); }
    /* the lasers of a museum */
    glare(q) { return q[3] + (q[4] ? sin(this.pace * q[5] + (q[6] || 0)) * q[4] : this.pace * (q[5] || 0)); }
    watch(b) { for (const q of this.L.laser) { if (this.close && q[1] > this.R) continue; const a = this.glare(q), ux = cos(a), uy = sin(a), dx = b.x - q[0], dy = b.y - q[1], k = Math.max(0, Math.min(q[2], dx * ux + dy * uy)), x = dx - k * ux, y = dy - k * uy; if (x * x + y * y < 11 * b.k) { this.alarm = true; this.events.push({ t: "alarm", x: b.x, y: b.y }); return; } } }
    /* a dish of an aerial: whoever rolls into it is sent on to its point */
    dish(b) {
      if (b.dish) { if (len(b.x - b.dish[0], b.y - b.dish[1]) < b.dish[2] + 3) return; b.dish = null; }
      for (const q of this.L.dishes) if (len(b.x - q[0], b.y - q[1]) < q[2]) { const dx = q[3] - q[0], dy = q[4] - q[1], d = len(dx, dy), v = Math.max(120, len(b.vx, b.vy) * 1.05); b.x = q[0]; b.y = q[1]; b.vx = dx / d * v; b.vy = dy / d * v; b.curl = 0; b.dish = q; this.banked = true; this.events.push({ t: "dish", x: q[0], y: q[1], to: [q[3], q[4]], b }); return; }
    }
    /* the way of the сақа from the line to the circle, a point every eight steps */
    draw(b) { const P = this.path, y = b.y; if (y > this.L.line - 15 || y < this.R + 5) return; const l = P[P.length - 1]; if (!l || len(b.x - l[0], b.y - l[1]) > 8) P.push([fix(b.x, 100), fix(b.y, 100)]); }
    wall(P) { const l = []; for (let i = 1; i < P.length; i++) { const [x, y] = P[i - 1], dx = P[i][0] - x, dy = P[i][1] - y; l.push({ x, y, dx, dy, n: dx * dx + dy * dy }); } l.pts = P; return l; }
    /* cabins that hang over the field: a lobbed сақа that meets one falls down right there */
    hang(p) { for (const m of this.movers) if (m.hi && !(this.close && m.y > this.R) && len(p.x - m.x, p.y - m.y) < m.r + 3.4 && p.lob) { p.fly = 0; p.lob = 0; p.vx *= .22; p.vy *= .22; this.events.push({ t: "cabin", x: p.x, y: p.y, m }); return; } }
    /* over the line; with several circles, isles, whoever is outside all of them. An isle may float from side to side */
    away(b) { if (!this.isles) return len(b.x, b.y) > this.R + 2.5; for (const q of this.isles) if (len(b.x - this.isle(q), b.y - q[1]) <= q[2] + 2.5) return false; return true; }
    isle(q) { return q[0] + (q[3] ? sin(this.clk * q[4] + (q[5] || 0)) * q[3] : 0); }
    /* the wall round the circle: its nearest point stands for a small stone, only the gaps are free; the ends of the wall are stones of their own */
    ringed(p) {
      const M = this.rim, R0 = this.R + 1.5, k0 = LOBE * p.k + 2.4; for (let k = -1; k < 2; k += 2) {
        const x = p.x + p.c * k, y = p.y + p.s * k, d = len(x, y); if (d < R0 - k0 || d > R0 + k0) continue; const ux = x / d, uy = y / d; let open = false;
        for (const [a0, h] of M.gaps) { const a = a0 + this.clk * (M.w || 0); if (ux * cos(a) + uy * sin(a) > cos(h)) { open = true; for (const s of [-1, 1]) { const b = a + h * s, ex = cos(b) * R0, ey = sin(b) * R0; this.hit(p, null, { x: ex, y: ey, r: 2.4, e: .5, ux: -ey * (M.w || 0), uy: ex * (M.w || 0) }); } break; } }
        if (!open) this.hit(p, null, { x: ux * R0, y: uy * R0, r: 2.4, e: .5, ux: -uy * R0 * (M.w || 0), uy: ux * R0 * (M.w || 0) });
      }
    }
    /* paint: every tile whose middle a rolling one goes over takes the colour of whoever throws */
    dab(b) { const r = b.saka ? 3.7 * b.k : 3.6 * b.k, q2 = r * r; for (const q of this.tiles) if (q.own !== this.hue) { const dx = q.x - b.x, dy = q.y - b.y; if (dx * dx + dy * dy < q2) q.own = this.hue; } }
    get fresh() { return this.tiles ? this.tiles.filter(q => q.own === this.hue && q.was !== this.hue).length : 0; }
    get stays() { const s = this.saka; return !!s && !s.sunk && len(s.x, s.y) <= this.R + 2.5; }
    /* what was special about this throw */
    get tricks() { const s = this.last, l = []; if (!s) return l; if (this.banked) l.push("bank"); if (s.lob) l.push("lob"); if (s.cur > .29 || s.cur < -.29) l.push("curl"); return l; }
    /* where the сақа lies now: in one of the marks? */
    rest() { const s = this.saka; if (!s || s.sunk) return []; return this.marks.filter(m => len(s.x - m.x, s.y - m.y) < m.r).slice(0, 1).map(m => ({ id: 200 + m.id, mark: m, x: m.x, y: m.y, a: 0, k: 1, out: true })); }
    /* two that never touch: one stuck to the сақа and the сақа, the сақа and its reflection, a mirage and anybody */
    apart(p, q) { return !!(p.stick && (q.stick || q.saka) || q.stick && p.saka || p.twin && q.saka || p.saka && q.twin || (p.mist !== undefined || q.mist !== undefined || p.mirage || q.mirage) && !this.real(p, q)); }
    /* the сақа has come to rest and calls out: everybody near it is pushed away from it, the nearer the harder */
    shout() {
      const s = this.saka, [D, V] = this.L.shout; this.said = true; if (s.sunk || len(s.x, s.y) > this.R + D) return; this.events.push({ t: "shout", x: s.x, y: s.y });
      for (const b of this.bones) if (!b.sunk && !b.help) { const dx = b.x - s.x, dy = b.y - s.y, d = len(dx, dy); if (d > D || d < .01) continue; const v = V * (1.25 - d / D) / b.m; b.vx += dx / d * v; b.vy += dy / d * v; b.w += b.id & 1 ? 5 : -5; b.touched = true; }
    }
    /* a twister: whoever comes in goes round in it once, and it lets him fly on, his way turned by so much */
    eye(q) { return q[0] + (q[4] ? sin(this.clk * q[5] + (q[6] || 0)) * q[4] : 0); }
    lift(b) {
      if (b.eye) { if (len(b.x - this.eye(b.eye), b.y - b.eye[1]) > b.eye[2] + 4) b.eye = null; return; } if (b.fly > 0) return;
      for (const q of this.whirls) { const x = this.eye(q); if (len(b.x - x, b.y - q[1]) < q[2] && len(b.vx, b.vy) > 24) { const c = cos(q[3]), s = sin(q[3]), v = Math.max(1, 96 / len(b.vx, b.vy)), vx = b.vx * v, vy = b.vy * v; b.x = x; b.y = q[1]; b.vx = vx * c - vy * s; b.vy = vx * s + vy * c; b.curl = 0; b.w = q[3] > 0 ? 14 : -14; b.fly = b.way = 17; b.eye = q; this.events.push({ t: "whirl", x, y: q[1], b }); return; } }
    }
    /* where the shield of an asyk looks: 0 is down, to the one who throws */
    look(b) { return b.guard + (this.L.guard ? this.clk * this.L.guard : 0); }
    held1(b, nx, ny) { if (b.guard === undefined || b.out) return false; const a = this.look(b); return nx * sin(a) + ny * cos(a) > (this.L.wide || .62); }
    /* honey: whoever sticks to the сақа goes where it goes, both as heavy as they are together */
    stuck() { const s = this.saka; if (!s) return; for (const b of this.bones) if (b.stick && !b.sunk) { const m = s.m + b.m, vx = (s.vx * s.m + b.vx * b.m) / m, vy = (s.vy * s.m + b.vy * b.m) / m; s.vx = b.vx = vx; s.vy = b.vy = vy; b.w = 0; b.x = s.x + b.stick[0]; b.y = s.y + b.stick[1]; } }
    /* fog over the hot steppe: is this one here just now? A mirage never is, and the сақа that goes through it makes it melt */
    solid(b) { if (b.mirage) return false; if (b.mist === undefined || b.touched) return true; const M = this.L.mist || [3, .5], t = this.clk / M[0] + b.mist; return t - Math.floor(t) < M[1]; }
    real(p, q) { for (const [b, o] of [[p, q], [q, p]]) if (b.mirage && !b.sunk && (o.saka || o.twin) && len(b.x - o.x, b.y - o.y) < 6) { b.sunk = true; this.events.push({ t: "melt", x: b.x, y: b.y, b }); } return this.solid(p) && this.solid(q); }
    /* lightning: from the one that was hit to the nearest one, and on. A rod draws it off when it is nearer */
    zap(b, k) {
      const [D, most, V] = this.L.spark || this.sparks; let to = null, best = D, rod = null; for (const q of this.rocks) if (q.rod) { const d = len(q.x - b.x, q.y - b.y); if (d < best) { best = d; rod = q; } }
      for (const o of this.bones) if (o !== b && !o.sunk && !o.out && !o.zapped && !o.help) { const d = len(o.x - b.x, o.y - b.y); if (d < best) { best = d; to = o; rod = null; } }
      b.zapped = true; if (rod) { this.events.push({ t: "zap", x: b.x, y: b.y, to: [rod.x, rod.y], rod: 1 }); return; } if (!to) return;
      const d = best || 1, v = (V || 74) / to.m; to.vx += (to.x - b.x) / d * v; to.vy += (to.y - b.y) / d * v; to.w += to.id & 1 ? 7 : -7; to.touched = to.zapped = true; this.events.push({ t: "zap", x: b.x, y: b.y, to: [to.x, to.y], b: to }); if (k < most) this.bolts.push({ b: to, k: k + 1, t: .12 });
    }
    strike(dt) { for (const q of this.bolts) q.t -= dt; const l = this.bolts.filter(q => q.t <= 0); if (!l.length) return; this.bolts = this.bolts.filter(q => q.t > 0); for (const q of l) this.zap(q.b, q.k); }
    /* a cannon that swings: whoever rolls into it flies out at once, that way and at full speed */
    aimed(q) { return q[3] + sin(this.clk * q[5] + (q[6] || 0)) * q[4]; }
    fire(b) {
      if (b.gun) { if (len(b.x - b.gun[0], b.y - b.gun[1]) < b.gun[2] + 3) return; b.gun = null; }
      for (const q of this.guns) if (len(b.x - q[0], b.y - q[1]) < q[2]) { const a = this.aimed(q); b.x = q[0]; b.y = q[1]; b.vx = sin(a) * 190; b.vy = -cos(a) * 190; b.curl = 0; b.gun = q; this.events.push({ t: "gun", x: q[0], y: q[1], a, b }); return; }
    }
    /* a shell opens and closes by the clock; shut, it is a stone for everybody but the asyk inside */
    agape(q) { const t = this.clk / q[3] + (q[5] || 0); return t - Math.floor(t) < q[4]; }
    /* a doll in a doll: when one is knocked out, the next, smaller one stands in its place */
    inner(b) { return Object.assign({}, b, { nest: b.nest - 1, k: b.k * .8, m: b.m * .72, out: false, sunk: false, pit: null, fade: 0, z: 0, x: b.hx, y: b.hy, a: b.ha }); }
    /* plates that sound: the next one lights up when the сақа rolls over it, after the last one the doors are open */
    tune(s) { const q = this.pads[this.lit]; if (!q || this.close) return; const dx = s.x - q[0], dy = s.y - q[1]; if (dx * dx + dy * dy < 49) { this.lit++; this.events.push({ t: "note", x: q[0], y: q[1], n: this.lit, all: this.lit === this.pads.length }); if (this.lit === this.pads.length) { this.walls = this.free; this.rung = true; } } }
    /* a gate that opens and closes by the clock */
    ajar(w) { if (!w.per) return false; const t = this.clk / w.per + w.ph; return t - Math.floor(t) < w.part; }
    /* a rope between two asyks: loose until it is stretched, then both go on together, the heavier one more slowly */
    pull([i, j, l]) {
      const p = this.bones.find(b => b.id === i), q = this.bones.find(b => b.id === j); if (!p || !q || p.sunk || q.sunk) return;
      const dx = q.x - p.x, dy = q.y - p.y, d = len(dx, dy); if (d <= l) return; const nx = dx / d, ny = dy / d, im = p.ice ? 0 : 1 / p.m, jm = q.ice ? 0 : 1 / q.m; if (!(im + jm)) return;
      const o = (d - l) * .5 / (im + jm), v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny; p.x += nx * o * im; p.y += ny * o * im; q.x -= nx * o * jm; q.y -= ny * o * jm;
      if (v > 0) { const J = v / (im + jm); p.vx += nx * J * im; p.vy += ny * J * im; q.vx -= nx * J * jm; q.vy -= ny * J * jm; p.w += (i & 1 ? 1 : -1) * J * .02; q.w += (j & 1 ? 1 : -1) * J * .02; p.touched = q.touched = true; }
    }
    /* whoever is over the line pulls the one tied to it out as well, if that one is not frozen. It goes no further along a string of them */
    tow(p) { for (const [i, j] of this.ropes) { const k = i === p.id ? j : j === p.id ? i : -1, q = k < 0 ? null : this.bones.find(b => b.id === k); if (q && !q.out && !q.ice && !q.sunk) { q.out = q.towed = q.touched = true; const d = len(p.x - q.x, p.y - q.y) || 1; q.vx += (p.x - q.x) / d * 130; q.vy += (p.y - q.y) / d * 130; this.events.push({ t: "out", b: q }); } } }
    /* a hare looks at the сақа that rolls towards it and jumps aside, away from its way. One jump a throw */
    scare(b) {
      const s = this.saka, dx = b.x - s.x, dy = b.y - s.y, d = len(dx, dy), v = len(s.vx, s.vy); if (d > 19 || v < 30 || dx * s.vx + dy * s.vy <= 0) return;
      const side = s.vx * dy - s.vy * dx >= 0 ? 1 : -1, nx = -s.vy / v * side, ny = s.vx / v * side; b.touched = true; b.vx += nx * 54; b.vy += ny * 54; this.events.push({ t: "hare", x: b.x, y: b.y, b });
    }
    /* a hole in the ground: whatever comes in here goes on from the other end, straight on or, with the last value 1, back the way it came */
    through(b) {
      if (b.via) { if (len(b.x - b.via[0], b.y - b.via[1]) < b.via[2]) return; b.via = null; }
      for (let i = 0; i < this.gates.length; i++) {
        const [x1, y1, x2, y2, r, back] = this.gates[i], a = len(b.x - x1, b.y - y1), c = len(b.x - x2, b.y - y2);
        if (a > r * .85 && c > r * .85 || !b.saka && !b.touched) continue;
        const [x, y] = a < c ? [x2, y2] : [x1, y1]; this.events.push({ t: "gate", x: b.x, y: b.y, to: [x, y] }); b.x = x; b.y = y; if (back) { b.vx = -b.vx; b.vy = -b.vy; } b.via = [x, y, r + 1.5]; return;
      }
    }
    /* a brick: a fast сақа goes through it and loses some of its way, a slow one bounces off */
    smash(p, r) {
      const q = LOBE * p.k + r.r; let on = false; for (let k = -1; k < 2; k += 2) { const x = p.x + p.c * k - r.x, y = p.y + p.s * k - r.y; if (x * x + y * y < q * q) on = true; }
      if (!on) return; const v = len(p.vx, p.vy); if (v < (p.saka ? 30 : 55)) return this.hit(p, null, r);
      this.bricks = this.bricks.filter(b => b !== r); p.vx *= .8; p.vy *= .8; p.touched = true; this.events.push({ t: "brick", v, x: r.x, y: r.y, r: r.r });
    }
    /* a present: it falls open at any touch and its surprise works at once */
    unwrap(p, r) {
      const q = LOBE * p.k + r.r; let on = false; for (let k = -1; k < 2; k += 2) { const x = p.x + p.c * k - r.x, y = p.y + p.s * k - r.y; if (x * x + y * y < q * q) on = true; }
      if (!on || len(p.vx, p.vy) < 8) return; this.gifts = this.gifts.filter(b => b !== r); p.vx *= .92; p.vy *= .92; this.events.push({ t: "gift", kind: r.kind, x: r.x, y: r.y, b: p });
      if (r.kind === 1) this.plus++; else if (r.kind === 4) { if (p.saka) for (const m of [-1, 1]) { const a = .24 * m, c = cos(a), s = sin(a), b = bone(p.x + c * 7 * m, p.y + 2, p.a + m, { m: 1.6, k: 1.05 }); b.id = 95 + m; b.dumb = b.help = b.touched = true; b.hx = b.x; b.hy = b.y; b.ha = b.a; b.vx = p.vx * c - p.vy * s; b.vy = p.vx * s + p.vy * c; b.w = 9 * m; b.c = cos(b.a) * ARM * b.k; b.s = sin(b.a) * ARM * b.k; this.bones.push(b); } } else if (r.kind === 2) { if (p.saka && !p.big) { p.big = 1; p.k *= 1.45; p.m *= 2; p.vx *= 1.15; p.vy *= 1.15; } } else for (const o of this.all()) { if (o.sunk || o.fly > 0 || o === p) continue; const dx = o.x - r.x, dy = o.y - r.y, d = len(dx, dy); if (d > 26 || d < .01) continue; const v = 78 * (1.2 - d / 30) / o.m; o.vx += dx / d * v; o.vy += dy / d * v; o.w += o.id & 1 ? 5 : -5; o.touched = true; }
    }
    /* шашу, the cracker: it goes off when it is hit, throws everybody round it away and sets other crackers off */
    burst(b) {
      b.fuse = 0; b.sunk = true; b.vx = b.vy = b.w = 0; this.events.push({ t: "boom", x: b.x, y: b.y }); if (!b.out) { b.out = true; this.events.push({ t: "out", b }); }
      for (const o of this.all()) { if (o === b || o.sunk || o.fly > 0) continue; const dx = o.x - b.x, dy = o.y - b.y, d = len(dx, dy); if (d > 18 || d < .01) continue; const v = 72 * (1.2 - d / 21) / o.m; o.vx += dx / d * v; o.vy += dy / d * v; o.w += (o.id & 1 ? 5 : -5); o.touched = true; if (o.boom && !(o.fuse > 0)) o.fuse = .14; }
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
      const ph = p.guard !== undefined && this.held1(p, -nx, -ny), qh = q && q.guard !== undefined && this.held1(q, nx, ny), im = p.ice || ph ? .02 : 1 / p.m, jm = q ? q.ice || qh ? .02 : 1 / q.m : 0, was = ph ? p.w : qh ? q.w : 0, I = b => b.ice ? .0004 : 1 / (b.m * 19 * b.k * b.k);
      const push = Math.max(0, best - .02) * .7 / (im + jm);
      p.x += nx * push * im; p.y += ny * push * im; if (q) { q.x -= nx * push * jm; q.y -= ny * push * jm; }
      const rx = bx - p.x, ry = by - p.y, sx = q ? bx - q.x : 0, sy = q ? by - q.y : 0;
      const ii = I(p), jj = q ? I(q) : 0;
      let ux = p.vx - p.w * ry, uy = p.vy + p.w * rx; if (q) { ux -= q.vx - q.w * sy; uy -= q.vy + q.w * sx; }
      if (rock && rock.ux !== undefined) { ux -= rock.ux; uy -= rock.uy; }
      const vn = ux * nx + uy * ny; if (vn >= 0) return;
      const rn = rx * ny - ry * nx, sn = sx * ny - sy * nx;
      const e = -vn > 8 ? (rock && rock.e || this.S.e) * (rock ? p.saka ? p.r : 1 : p.saka ? p.e : q.saka ? q.e : 1) : 0, J = -(1 + e) * vn / (im + jm + rn * rn * ii + sn * sn * jj);
      const tx = -ny, ty = nx, vt = ux * tx + uy * ty, rt = rx * ty - ry * tx, st = sx * ty - sy * tx;
      if (-vn > 34 && (p.ice || q && q.ice)) for (const b of [p, q]) if (b && b.ice) { b.ice = false; b.cold = 1; this.events.push({ t: "crack", x: b.x, y: b.y, b }); }
      const F = Math.max(-J * .22, Math.min(J * .22, -vt / (im + jm + rt * rt * ii + st * st * jj)));
      const px = nx * J + tx * F, py = ny * J + ty * F;
      p.vx += px * im; p.vy += py * im; p.w += (rx * py - ry * px) * ii;
      if (q) { q.vx -= px * jm; q.vy -= py * jm; q.w -= (sx * py - sy * px) * jj; q.touched = true; if (p.saka) q.direct = true; else if (q.saka) p.direct = true; if (-vn > 14) { if (p.boom && !(p.fuse > 0)) p.fuse = .05; if (q.boom && !(q.fuse > 0)) q.fuse = .05; } }
      if (q && this.saka && (this.odd || this.zaps === 0)) { const s = p.saka ? p : q.saka ? q : null, o = s === p ? q : p; if (s && o.glue && !o.stick && !o.ice) { o.stick = [fix(o.x - s.x, 1e4), fix(o.y - s.y, 1e4)]; this.held = true; this.events.push({ t: "stick", x: o.x, y: o.y, b: o }); } if (s && this.zaps === 0 && !o.help && -vn > 10) { this.zaps = 1; this.bolts.push({ b: o, k: 1, t: .05 }); } }
      if (ph || qh) { const b = ph ? p : q; b.w = was; if (!(b.vx * b.vx + b.vy * b.vy > 100)) b.vx = b.vy = 0; if (-vn > 10) this.events.push({ t: "shield", x: bx, y: by, v: -vn }); }
      p.touched = true; if (p.saka && rock && !this.met) this.banked = true; if (q && (p.saka || q.saka)) this.met = true; if (p.curl) p.curl *= .55; if (q && q.curl) q.curl *= .55;      // every knock takes some of the twist
      if (rock && rock.bell && !this.rung && -vn > 6) { this.rung = true; this.walls = this.free; this.events.push({ t: "bell", x: rock.x, y: rock.y }); }
      if (-vn > 6) this.events.push({ t: rock ? rock.drum ? "drum" : "rock" : "clack", v: -vn, x: bx, y: by });
    }
    /* one step of a throw; false when everything has stopped */
    tick() { if (this.n >= LIMIT || !this.moving()) return false; this.n++; this.step(1 / 240); if (this.L.gem && !this.gem) this.dig(); return true; }
    dig() { const s = this.saka, G = this.L.gem; if (s && !s.sunk && !(s.fly > 0) && (s.x - G[0]) * (s.x - G[0]) + (s.y - G[1]) * (s.y - G[1]) < GRAB * GRAB) { this.gem = true; this.events.push({ t: "gem", x: G[0], y: G[1] }); } }
    moving() { return this.all().some(b => b.vx || b.vy || Math.abs(b.w) > .5 || b.fuse > 0) || !!(this.bolts && this.bolts.length); }
    /* After a throw: knocked-out bones are taken away, the rest go back to their places (federation rule). */
    settle() {
      const got = this.bones.filter(b => b.out);
      this.bones = this.bones.filter(b => !b.out && !b.help && !(b.mirage && b.sunk) || b.nest).map(b => b.out ? this.inner(b) : b); this.saka = null;
      for (const b of this.bones) { b.x = b.hx; b.y = b.hy; b.a = b.ha; b.vx = b.vy = b.w = 0; b.touched = b.direct = b.sunk = b.zapped = b.woke = b.rail = b.lit = false; b.stick = b.eye = null; b.fuse = 0; b.via = null; b.pit = null; }
      return got;
    }
    /* the pen: whoever stopped inside is home */
    fold() { if (this.L.rails) for (const b of this.bones) if (b.touched && !b.out && !b.sunk && !b.dumb && this.L.rails.some(q => b.y > q[0] && b.y < q[1])) b.out = b.rail = true; if (this.L.goal === "wake") for (const b of this.bones) { b.woke = b.touched && !b.out && !b.sunk && !b.dumb; if (b.woke || b.white && b.touched) b.out = true; } if (this.L.goal === "fold") for (const b of this.bones) if (!b.sunk && len(b.x, b.y) < this.R - 1) b.out = true; }
    /* the side the сақа lies on: 9 алшы, 0 бүк, 3 and 6 the other two */
    pose() { return ((Math.round(this.saka.rol / 3) * 3) % 12 + 12) % 12; }
    simulate(x, near, ang, pow, cur, lob) {
      const t = this.copy(); t.launch(x, near, ang, pow, cur, lob);
      for (let i = 0; i < 900 && t.moving(); i++) { t.n++; t.step(1 / 150); }
      t.fold(); const got = this.L.goal === "aim" ? t.rest() : t.bones.filter(b => b.out && (this.L.goal !== "wake" || b.woke || b.white)); got.tricks = t.tricks; got.stay = t.stays; got.bank = t.banked; got.alarm = t.alarm; got.paint = t.fresh; got.broke = this.bricks.length - t.bricks.length; got.rung = t.rung && !this.rung; got.push = t.bones.slice(0, this.bones.length).reduce((q, b, i) => q + Math.max(0, Math.hypot(b.x, b.y) - Math.hypot(this.bones[i].x, this.bones[i].y)), 0) / this.L.R; return got;
    }
  }

  const gauss = rnd => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.28318 * rnd());
  /* A hard throw is less exact. The same number draws the cone on screen. */
  const spread = pow => (.25 + 1.15 * pow * pow) * PI / 180;

  /* Opponent: tries aims at the standing asyks, keeps the best, then its hand shakes by sd degrees. */
  function tryAim(T, near, rnd) {
    if (T.G) return root.Asyk.idea(T, rnd);
    if (T.at) T = T.copy();                          // asyks that move: aim at where they will be when the hand lets go
    let b = T.bones[Math.floor(rnd() * T.bones.length)]; for (let i = 0; i < 9 && b.dumb; i++) b = T.bones[Math.floor(rnd() * T.bones.length)]; const x = (Math.floor(rnd() * 7) - 3) * 8; if (T.L.rule === "ret" && !b.gold && rnd() < .85) for (const q of T.bones) if (q.num && q.num < b.num) b = q;
    let to = b.x; if (T.walls.length && rnd() < .4) { const w = T.walls[Math.floor(rnd() * T.walls.length)]; to = 2 * (w.x + w.dx / 2) - to; }      // by way of a rock face
    const wide = (rnd() - .5) * 8, pow = .45 + rnd() * .5, lob = T.L.curl && T.high && rnd() < .2 ? 1 : 0, cur = !lob && T.L.curl && rnd() < .45 ? fix((rnd() < .5 ? -1 : 1) * (.35 + rnd() * .65), 100) : 0, far = T.lineY(near) - b.y;
    const ang = Math.atan2(to + wide - x - (cur ? T.bend(far, pow, cur) : 0), far), got = T.simulate(x, near, ang, pow, cur, lob);
    return { x, ang, pow, cur, lob, v: fruit(T, got) + got.filter(g => g.khan).length * (T.L.worth ? T.L.worth - 1 : 3) + got.filter(g => g.gold).length * (GOLD - 1) + (got.some(g => g.id === T.mark) ? .8 : 0) + rnd() * .3 };
  }
  /* how many of them count by the rule of the game */
  function fruit(T, got) {
    const R = T.L.rule, G = T.L.goal; if (got.alarm) return 0; const Q = T.duty; if (Q && G === "tower") return build(got, Q.left).length; if (Q && G === "ladder") return got.length >= Q.step ? 2 + got.length * .01 : got.length * .3; if (Q && G === "menu") return serve(got, T.L.orders, Q.i, Q.r).o.length; if (G === "lit") return got.filter(b => b.lit).length; if (G === "stay" && !got.stay || G === "bank" && !got.bank) return 0; if (G === "paint") return got.paint; if (R === "aq" && got.some(g => g.white)) return -4; if (R !== "ret") return got.length;
    let v = got.filter(g => !g.num).length; for (const b of T.bones.filter(q => q.num).sort((x, y) => x.num - y.num)) { if (!got.some(g => g.id === b.id)) break; v++; } return v;
  }
  function shake(a, near, sd, rnd, T) {
    if (a.tap) return root.Asyk.waver(T, a, sd, rnd);
    return { x: a.x, cur: a.cur, lob: a.lob, ang: a.ang + gauss(rnd) * sd * (near ? .6 : 1) * (a.lob ? 1.4 : 1) * Math.PI / 180, pow: Math.min(1, Math.max(.2, a.pow + gauss(rnd) * .05)) };
  }
  function think(T, near, sd, rnd, tries = 26) {
    let best = null;
    for (let i = 0; i < tries; i++) { const a = tryAim(T, near, rnd); if (!best || a.v > best.v) best = a; }
    return shake(best, near, sd, rnd, T);
  }

  /* The match around the table: whose turn, how many throws are left, who won. */
  class Match {
    constructor(i) {
      if ((typeof i === "object" ? i : LEVELS[i]).game && !(this instanceof Match.Game)) return new Match.Game(i);      // the land of games: play.js
      this.i = i; this.L = typeof i === "object" ? i : LEVELS[i]; this.stage = 0; this.L0 = this.L; this.T = this.table();
      this.throws = this.L.throws || 0; this.score = [0, 0]; this.turn = this.L.first || 0; this.near = false; this.khans = 0; this.points = 0; this.best = 0; this.over = null;
      this.seed = this.L.seed || 0; this.count = 0; this.miss = [0, 0]; this.leg = 0; this.ev = ""; this.side = [-1, -1]; this.rim = this.L.R; this.moved = {}; this.fair = false; this.last = 0; this.kinds = ["usual", "usual"]; this.used = [[], []]; this.tk = ""; this.curse = null; this.gold = 0; this.base = this.T.rocks; if (this.L.wave) for (const q of this.T.bones) { q.x = q.hx += this.L.wave[0][0]; q.y = q.hy += this.L.wave[0][1]; }
      this.pan = [[0, 0], [0, 0]]; this.breath = this.L.breath || 0; this.shots = 0; this.pair = 0; this.flair = ""; this.cols = this.L.cols ? [this.L.cols.slice(), this.L.cols.slice()] : null; this.menu = this.L.orders ? [0, 1].map(() => ({ i: 0, r: this.L.orders[0].slice() })) : null; this.air();
    }
    table() { return new Table(this.L); }
    lot(k) { let h = (this.seed % 2147483646 + 1 + k * 7919) % 2147483646 + 1; const rnd = () => (h = (h * 16807) % 2147483647) / 2147483647; rnd(); rnd(); rnd(); return rnd; }
    /* A game of a series has a rule of its own (L.rule). In «по порядку» the numbers of the asyks grow from the seed, in «белый асык» the white one walks to a new place before every throw */
    lay() {
      const R = this.L.rule; if (R === "ret") { const B = this.T.bones.filter(b => b.id < 90), rnd = this.lot(4001), o = this.L.set.map((_, i) => i + 1); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } for (const b of B) b.num = o[b.id]; }
      if (R === "aq") { const b = this.T.bones.find(q => q.white), W = this.L.walk; if (b) { const free = W.filter(w => !this.T.bones.some(o => o !== b && !o.gold && len(o.hx - w[0], o.hy - w[1]) < 7.5)), l = free.length ? free : W, w = l[Math.floor(this.lot(this.count * 3 + 5003)() * l.length)]; b.x = b.hx = w[0]; b.y = b.hy = w[1]; } }
    }
    /* the number that counts now in «по порядку»: always the smallest one still standing, for both players */
    get next() { let n = 99; for (const b of this.T.bones) if (b.num && b.num < n) n = b.num; return n; }
    /* the golden asyk: comes once in a game, when one of the two is close to the goal and it is the other one's turn. It never stays where it was: after every throw it is somewhere else */
    shine(first) {
      const T = this.T, k = LOBE + ARM, rnd = this.lot(this.count * 5 + 7001); let b = T.bones.find(q => q.gold);
      for (let i = 0; i < 80; i++) {
        const x = fix((rnd() - .5) * 48, 100), y = fix(5 + rnd() * 20, 100); if (len(x, y) > this.L.R * .6 || b && len(x - b.hx, y - b.hy) < 9 || T.bones.some(o => o !== b && len(o.hx - x, o.hy - y) < (o.white ? 12 : k + o.k * k + .6)) || this.base.some(r => len(r.x - x, r.y - y) < r.r + k + 1)) continue;
        if (!b) { b = this.nugget(x, y); T.bones.push(b); } b.x = b.hx = x; b.y = b.hy = y; this.gold = [x, y]; return true;
      }
      return false;
    }
    nugget(x, y) { const b = bone(x, y, PI / 2, { m: 1, k: this.L.small || 1, gold: true, id: 90 }); b.hx = x; b.hy = y; b.ha = b.a; return b; }
    /* Приёмы: a player brings two of the six and may use each once a game. Four help his own throw, two wait for the rival's next turn */
    trick(k) { const u = this.used[this.turn]; if (this.over || !TRICKS.includes(k) || u.includes(k) || u.length > 1) return false; this.arm(k); return true; }
    arm(k) { this.tk = k || ""; this.T.huge = k === "dau"; this.air(); }
    /* What is special about this throw. A level names it itself; in a duel with events (mix) one event is drawn for a pair of turns,
       so both players throw under the same one. The very first turn is calm, and the pair starts with the other player: who throws first has the better odds anyway. The answering turn is calm */
    mood() {
      const L = this.L, T = this.T, H = L.vote || L.crew; T.hue = this.turn + 1; const tag = this.tag = H ? H[(L.duel ? this.leg >> 1 : Math.max(0, this.shots - (this.near ? 1 : 0))) % H.length] : "";
      if (H) { T.moon = tag === "big" ? 1.32 : tag === "tiny" ? .78 : 1; T.puff = tag === "left" ? -34 : tag === "right" ? 34 : 0; T.slick = tag === "slick" ? .5 : 1; T.sparks = tag === "zap" ? [22, 2, 80] : null; } if (L.poles) T.pole = 1 + ((L.duel ? this.leg >> 1 : Math.max(0, this.shots - (this.near ? 1 : 0))) & 1);
      T.duty = L.goal === "tower" ? { left: this.cols[this.turn] } : L.goal === "ladder" ? { step: this.step } : L.goal === "menu" ? this.menu[this.turn] : null; if (L.moon) T.moon = L.moon[Math.max(0, this.shots - (this.near ? 1 : 0)) % L.moon.length]; if (L.breath) T.most = Math.max(.1, Math.min(1, fix(this.breath, 1e3))); for (const r of this.base) if (r.up) r.r = fix(Math.min(r.top, r.r0 + r.up * this.count), 100); let far = 0; for (const b of T.bones) far = Math.max(far, len(b.hx, b.hy)); far += 4.5;
      if (this.last) this.ev = ""; else if (L.mix && (this.leg & 1 || !this.leg) && this.leg !== this.drawn) {
        const rnd = this.lot(this.leg), all = EVENTS.filter(e => e !== this.ev && (e !== "ring" || far < L.R - 3)); this.drawn = this.leg; this.ev = this.leg && rnd() < .8 ? all[Math.floor(rnd() * all.length)] : "";
      }
      const e = this.ev, p = L.side ? this.side[this.turn] : -1; this.fog = !!L.fog || e === "fog"; this.grip = p === 9 || e === "alshy" ? "alshy" : p === 0 ? "buk" : "";
      T.boost = this.grip === "alshy" || tag === "fast" ? 1.2 : 1; T.kind = kindOf(L.bag ? L.bag[this.count % L.bag.length] : this.kinds[this.turn]); this.sharp = L.goal === "one" || tag === "still" ? 0 : (this.grip === "buk" ? .3 : 1) * T.kind.s; T.lie = p > 0 ? p : 0; if (this.tk === "dal") this.sharp = 0; const c = this.curse; T.rocks = c && c.tas && c.w === this.turn && !this.near ? this.base.concat(STONES.map(q => ({ x: q[0], y: q[1], r: q[2], put: 1 }))) : this.base; T.R = L.shrink ? this.rim : e === "ring" ? Math.max(far, L.R * .62) : L.R; T.mark = -1;
      if (L.eagle || e === "eagle") { const l = T.bones.filter(b => L.eagle === "khan" ? b.khan : !b.khan && !b.white && !b.gold); if (l.length) T.mark = l[Math.floor(this.lot(this.count * 2 + 1)() * l.length)].id; }
    }
    /* the next part of a level with a giant: another defence, the same circle */
    part(n) { this.stage = n; if (n) this.L = Object.assign({}, this.L0, { rocks: undefined, movers: undefined, bricks: undefined, ride: undefined, pits: undefined, gates: undefined, ropes: undefined, jumps: undefined, bars: undefined, arms: undefined, pads: undefined, doors: undefined, gust: undefined, post: undefined, guns: undefined, clams: undefined, isles: undefined, mills: undefined, spark: undefined, bowl: undefined, twin: undefined, rim: undefined, tilt: undefined, beat: undefined, whirls: undefined, floes: undefined, guard: undefined, shout: undefined, stop: undefined, pipe: undefined, vote: undefined, crew: undefined, bass: undefined, beam: undefined, poles: undefined, laser: undefined, rails: undefined, black: undefined, echo: undefined, turbo: undefined, dishes: undefined, trail: undefined, slope: 0 }, this.L0.stages[n - 1]); const clk = this.T.clk; this.T = new Table(this.L); this.base = this.T.rocks; this.T.clk = clk; this.T.drift(0); }
    /* hats: who stands where after so many throws. Worked out anew from the beginning each time, so nothing has to be remembered; swaps are what the eye has to follow */
    juggle() {
      const B = this.T.bones, home = this.homes || (this.homes = B.map(b => [b.hx, b.hy])), at = B.map((_, i) => i); let l = [];
      for (let n = 0; n <= this.count; n++) { this.before = at.slice(); const rnd = this.lot(n * 3 + 1); l = []; for (let k = 0; k < this.L.swaps + Math.min(2, n); k++) { const a = Math.floor(rnd() * at.length), b = (a + 1 + Math.floor(rnd() * (at.length - 1))) % at.length; l.push([a, b]); [at[a], at[b]] = [at[b], at[a]]; } }
      this.swaps = l; at.forEach((who, spot) => { const b = B[who]; b.x = b.hx = home[spot][0]; b.y = b.hy = home[spot][1]; });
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
      if (this.L.goal === "hat") this.juggle(); if (this.L.rule) this.lay(); this.mood(); const c = this.curse, gale = c && c.jel && c.w === this.turn && !this.near ? c.jel : 0; if (!this.L.wind) { this.breeze = gale; this.T.wind = gale * WIND; return; } let h = this.seed % 2147483646 + 1, w = 3; const rnd = () => (h = (h * 16807) % 2147483647); rnd(); rnd();
      for (let i = 0; i <= this.count; i++) w = (w + 1 + Math.floor(rnd() / 64) % 6) % 7;
      this.breeze = gale || w - 3; this.T.wind = this.breeze * WIND;
    }
    /* Caspian: after a throw the wave carries every standing asyk to its next place. The places come round again, so nothing gets lost */
    surge() { const W = this.L.wave; if (!W) return; const a = W[(this.count - 1) % W.length], b = W[this.count % W.length]; for (const q of this.T.bones) { q.x = q.hx += b[0] - a[0]; q.y = q.hy += b[1] - a[1]; } }
    /* the trick of the throw that has just ended, when it is not the one from the last time */
    get trick1() { return this.T.tricks.find(k => k !== this.flair) || ""; }
    /* how many the next throw has to knock out in «этажи» */
    get step() { const s = this.L.steps || [1, 2, 3]; return s[Math.min(s.length - 1, this.score[this.turn])]; }
    get worth() { return this.L.worth || 1; }
    value(got) { if (this.L.goal === "ladder") return got.length ? 1 : 0; if (this.L.goal === "style") return got.length * (this.trick1 ? 2 : 1); return this.L.boss ? got.filter(b => b.khan).length : got.length + got.filter(b => b.khan).length * (this.worth - 1) + got.filter(b => b.gold).length * (GOLD - 1); }
    get khan() { return this.khans >= this.kings; }
    get kings() { return this.L.set.filter(p => p[2] === 1).length; }
    /* which of the knocked-out asyks count: with numbers only the next ones in turn, the white one never */
    count1(got) {
      const k = this.L.goal; if (this.L.laser && (got.alarm !== undefined ? got.alarm : this.T.alarm)) return []; if (k === "lit") return got.filter(b => b.lit); if (k === "tower") return build(got, this.cols[this.turn]); if (k === "ladder") return got.length >= this.step ? got.slice(0, this.step) : []; if (k === "menu") return serve(got, this.L.orders, this.menu[this.turn].i, this.menu[this.turn].r).o; if (k === "stay") return (got.stay !== undefined ? got.stay : this.T.stays) ? got : []; if (k === "bank") return (got.bank !== undefined ? got.bank : this.T.banked) ? got : []; if (k === "aim") return got.filter(b => b.mark); if (k === "even") return this.weigh(got, this.pan[this.turn].slice()); if (k === "sym") return this.match(got); if (k === "kosh") return got.filter(b => b.num === 1 ? b.x < 0 : b.x > 0); if (k === "wake") return got.filter(b => b.woke && !b.white); if (k === "gol") return got.filter(b => b.goal); if (k === "twins") return got.filter(b => got.some(o => o !== b && o.num === b.num)); if (k === "pairs") return got.length > 1 ? got : []; if (k === "kazan") return got.filter(b => b.sunk && b.pit); if (k === "rico") return got.filter(b => !b.khan || !b.direct); if (k === "hat") return got.filter(b => b.khan);
      if (k !== "order") return got.filter(b => !b.white); let n = this.score[0]; return got.slice().sort((a, b) => a.num - b.num).filter(b => b.num === n + 1 && ++n);
    }
    /* a pattern that has to stay the same on both sides: first the partner of the one that is missing, then whole pairs, then one more */
    match(got) { let p = this.pair; const l = got.filter(b => b.num), o = []; if (p) { const i = l.findIndex(b => b.num === p); if (i < 0) return o; o.push(l.splice(i, 1)[0]); p = 0; } for (const b of l.slice()) { const q = l.find(c => c !== b && c.num === b.num); if (q && !o.includes(b)) o.push(b, q); } const r = l.find(b => !o.includes(b)); if (r) o.push(r); return o; }
    /* a pair of scales: from the pan that is lighter first, and never more than one ahead */
    weigh(got, p) { const l = got.filter(b => b.num), o = []; for (;;) { const s = p[0] <= p[1] ? 0 : 1, i = l.findIndex(b => b.num === s + 1), j = i >= 0 ? i : p[0] === p[1] || p[1 - s] < p[s] + 1 ? l.findIndex(b => b.num === 2 - s) : -1; if (j < 0) return o; const b = l.splice(j, 1)[0]; p[b.num - 1]++; o.push(b); } }
    /* how good a throw is, for hints, tests and the levels' yardstick */
    judge(got) { if (this.L.goal === "paint") return got.paint / 4; const n = this.count1(got).length * (this.L.goal === "style" && got.tricks && got.tricks.some(k => k !== this.flair) ? 2 : 1), L = this.L; return got.some(b => b.white) || L.goal === "keep" && got.broke || L.goal === "exact" && this.score[0] + n > this.need ? -4 : L.boss ? (got.some(b => b.khan) ? 4 : 0) + n * .3 : L.goal === "one" ? (n >= L.need ? 9 : n / L.need) : n + (L.khan && !this.khan && got.some(b => b.khan) ? 1.5 : 0) + (got.some(b => b.id === this.T.mark) ? .4 : 0); }
    get need() { return this.L.duel || (this.L.attack ? this.L.set.length : this.L.need); }
    /* A duel between two people (fair). Whoever throws first and reaches the goal has to wait: eleven asyks are set up again and the other one answers
       with a last turn, bonus throw included. More points than the first one has win, a tie is not enough. leg is even while the one who began is throwing.
       Eleven and not fifteen, because on a full row the one who answers would win too often (tools/fair-sim.js) */
    after(w, n, near) {
      if (this.tk === "eki" && !n) return false;      // the second throw: from the same place
      const answer = this.leg & 1, more = n && !near, lead = this.score[w] - this.score[1 - w]; this.near = false; let end = null;
      if (this.last ? lead > 0 : answer && this.score[w] >= this.need) end = w; else if (more && (this.last || this.score[w] < this.need)) this.near = true; else if (this.last) end = 1 - w;
      if (end !== null) { this.over = end ? "lose" : "win"; return false; } if (this.near) return false;
      this.turn = 1 - w; this.leg++; if (this.score[w] < this.need) return false;
      this.last = 1; const all = new Table(this.L).bones, line = all.filter(b => !b.white), cut = Math.max(0, (line.length - (this.L.back || 11)) / 2); this.T.bones = line.filter((_, i) => i >= cut && i < line.length - cut).concat(all.filter(b => b.white)); this.moved = {}; if (this.gold) this.gold = -1; return true;
    }
    /* paint has dried: nobody leaves the circle, only the tiles count */
    dry() {
      const T = this.T, w = this.turn, n = T.fresh, L = this.L; for (const b of T.bones) b.out = b.sunk = false; T.settle(); this.score = [1, 2].map(k => T.tiles.filter(q => q.own === k).length); this.shots++; if (!w) { this.points += n * 20; this.best = Math.max(this.best, n); }
      if (L.duel) { this.turn = 1 - w; this.leg++; if (this.shots >= 2 * L.duel) this.over = this.score[0] > this.score[1] ? "win" : "lose"; } else { this.throws--; if (this.score[0] >= this.need) { this.over = "win"; this.points += this.throws * 150; } else if (this.throws <= 0) this.over = "lose"; }
      this.count++; this.miss[w] = 0; this.air(); return { n: 0, got: [], who: w, paint: n, bonus: false, prey: false, taken: null, set: false, gone: [], wrong: 0, spoilt: false, steal: 0, again: false };
    }
    /* call when everything has stopped; returns what happened */
    finish() {
      if (this.T.saka) this.side[this.turn] = this.T.pose(); if (this.L.goal === "paint") return this.dry();
      this.T.fold(); let lost = false, wrong = 0; const alarm = this.T.alarm, P = this.T.path; if (this.L.goal || this.L.laser) { const out = this.T.bones.filter(b => b.out), good = this.count1(out); lost = out.some(b => b.white); for (const b of out) if (!b.white && !good.includes(b)) { b.out = b.sunk = false; wrong++; } }
      const spoilt = this.L.rule === "aq" && this.T.bones.some(b => b.out && b.white); if (spoilt) for (const b of this.T.bones) b.out = b.sunk = false;      // the white one is out: nothing of this throw counts, everybody goes back
      if (this.L.rule === "ret") { let q = this.next; const good = this.T.bones.filter(b => b.out && b.num).sort((x, y) => x.num - y.num).filter(b => b.num === q && (q = Math.min(99, ...this.T.bones.filter(o => o.num > b.num).map(o => o.num)), true)); for (const b of this.T.bones) if (b.out && b.num && !good.includes(b)) { b.out = b.sunk = false; wrong++; } }
      const extra = this.T.plus; this.T.plus = 0; if (extra && !this.L.duel) this.throws += extra; const rest = this.L.goal === "aim" ? this.T.rest() : null, all = this.T.settle(), got = rest || all, n = got.length, wasNear = this.near, who = this.turn, w = this.L.mate ? 0 : who, prey = got.some(b => b.id === this.T.mark);
      if (rest) this.T.marks = this.T.marks.filter(m => !got.some(b => b.mark === m)); if (this.L.goal === "even") for (const b of got) this.pan[w][b.num - 1]++; if (this.L.goal === "sym" && n) { const odd = got.filter(b => got.filter(c => c.num === b.num).length === 1).map(b => b.num).filter(q => q !== this.pair); this.pair = odd.length ? odd[0] : 0; }
      if (this.L.goal === "tower") for (const b of got) this.cols[w][b.col]--; if (this.L.goal === "menu" && n) { const q = serve(got, this.L.orders, this.menu[w].i, this.menu[w].r); this.menu[w] = { i: q.i, r: q.r }; }
      const style = this.L.goal === "style" && n ? this.trick1 : ""; this.score[w] += this.value(got) + (prey && this.L.duel ? 1 : 0); const steal = this.tk === "qar" && n && this.score[1 - w] > 0 ? 1 : 0; if (steal) { this.score[w]++; this.score[1 - w]--; } if (this.L.goal === "style" && n) this.flair = style || this.T.tricks[0] || ""; if (got.some(b => b.gold)) this.gold = -1; if (prey && !this.L.duel && !this.L.attack) { this.throws++; if (!w) this.points += 100; } this.khans += got.filter(b => b.khan).length;
      if (w === 0) { this.points += n * 100 + (n > 1 ? (n - 1) * 100 : 0) + (this.L.attack ? got.filter(b => b.khan).length * 100 : 0); this.best = Math.max(this.best, n); }
      if (!wasNear && !this.L.duel && !who) this.throws--; const S0 = this.T.last; if (!wasNear) { this.shots++; if (this.L.echo && S0) { this.T.prev = { x: S0.x, ang: S0.ang, pow: S0.pow, cur: S0.cur, lob: S0.lob }; if (this.L.echo > 1) this.T.prevs = [this.T.prev].concat(this.T.prevs).slice(0, this.L.echo); } if (this.L.trail && P && P.length > 1) this.T.trails = this.T.trails.concat([this.T.wall(P)]).slice(-this.L.trail); if (this.L.breath && S0) { this.breath = fix(Math.max(0, this.breath - S0.pow), 1e3); this.throws = Math.floor(this.breath / .4 + 1e-9); } } for (const q of this.T.floes) { if (q.on) { q.on = 0; q.at = this.shots; } else if (q.at >= 0 && this.L.refreeze && this.shots - q.at >= this.L.refreeze) q.at = -1; }
      const done = this.score[w] >= this.need && (this.L.attack || !this.L.khan || this.khan);
      const gone = []; let set = false; if (this.L.boss && !done && got.some(b => b.khan)) { this.part(this.stage + 1); set = true; }
      if (this.fair) set = this.after(w, n, wasNear);
      else if (done) this.over = w === 0 ? "win" : "lose";
      else if (this.L.duel) {
        if (n && !wasNear && this.L.goal !== "wake" && this.L.goal !== "bank") this.near = true; else { this.near = false; this.turn = 1 - w; this.leg++; }
        if (!this.L.refill && this.T.bones.every(b => b.dumb)) this.over = this.score[0] > this.score[1] ? "win" : "lose";
      } else {
        this.near = !!n && !wasNear && !set && this.L.goal !== "one" && this.L.goal !== "fold" && this.L.goal !== "wake" && this.L.goal !== "bank" && !rest;
        if (this.L.leave && !wasNear) { const g = this.T.bones.filter(b => b.num && b.num <= this.shots); if (g.length) { gone.push(...g); this.T.bones = this.T.bones.filter(b => !g.includes(b)); if (!this.T.bones.some(b => !b.white && !b.dumb)) this.near = false; } }
        const left = rest ? this.T.marks.length : this.T.bones.reduce((q, b) => q + (b.white || b.dumb ? 0 : 1 + (b.nest || 0)), 0), short = !this.L.refill && (this.L.goal === "ladder" ? !this.over && this.step > left : this.need - this.score[0] > left * (this.L.goal === "style" ? 2 : 1));
        if (short && !this.L.attack && !this.L.boss || (!this.near && this.throws <= 0 && !(this.L.mate && !who))) this.over = "lose"; if (this.L.mate && !this.near) this.turn = 1 - who;
      }
      if (lost) { this.over = "lose"; this.near = false; this.fault = this.L.goal === "wake" ? "baby" : "white"; } if (this.L.goal === "keep" && this.T.bricks.length < this.L.bricks.length) { this.over = "lose"; this.near = false; this.fault = "jug"; }
      if (this.L.goal === "exact" && this.score[0] > this.need) { this.over = "lose"; this.fault = "many"; } if (this.L.goal === "clean" && !n && !wasNear && !this.over) { this.over = "lose"; this.fault = "miss"; }
      if (this.over === "win" && !this.L.duel) this.points += this.throws * 150;
      const again = this.tk === "eki" && !n; if (this.tk) this.spend(w); if ((this.L.gold || this.L.refill) && !this.over && !set) set = this.fill();
      const taken = this.over || set ? null : this.carry(); this.count++; this.next1(); this.miss[who] = 0; this.surge();
      if (this.L.shrink && !n) { let far = 0; for (const b of this.T.bones) far = Math.max(far, len(b.hx, b.hy)); this.rim = Math.min(this.rim, Math.max(far + 4.5, this.rim - this.L.shrink)); }
      this.air(); return { n, got, who, style, alarm, bonus: this.near && !this.over, prey, taken, set, gone, wrong, spoilt, steal, again };
    }
    /* the field is almost empty and nobody has won: everybody is set up again */
    fill() { const B = this.T.bones; if (B.filter(b => !b.white && !b.gold && !b.dumb).length > (this.L.refill || 1)) return false; const g = B.filter(b => b.gold); this.T.bones = new Table(this.L).bones.filter(b => !g.some(o => len(o.hx - b.hx, o.hy - b.hy) < 6)).concat(g); this.moved = {}; return true; }
    spend(w) { const k = this.tk; this.used[w].push(k); this.tk = ""; this.T.huge = false; if (k !== "jel" && k !== "tas") return; const c = this.curse && this.curse.w === 1 - w ? this.curse : { w: 1 - w }; c[k] = k === "tas" ? 1 : this.lot(this.count * 7 + 11)() < .5 ? -GALE : GALE; this.curse = c; }
    /* what happens on the field between two throws of such a game */
    next1() { const c = this.curse; if (c && c.on) this.curse = null; if (this.curse && !this.near && this.curse.w === this.turn) this.curse.on = 1; if (this.L.rule) this.lay(); if (this.L.gold && !this.over && this.gold !== -1 && !this.last) { const t = this.turn, d = Math.max(this.need - GOLD, Math.ceil(this.need * .6)); if (this.gold ? true : !this.near && this.score[1 - t] >= d && this.score[1 - t] >= this.score[t]) this.shine(); } }
    /* the time for a throw ran out: the turn goes over, the third time in a row the match is lost */
    pass() { const w = this.turn; this.tk = ""; this.T.huge = false; if (this.fair) this.after(w, 0, true); else { this.near = false; this.turn = 1 - w; this.leg++; } this.count++; this.next1(); if (++this.miss[w] >= 3) this.over = w === 0 ? "lose" : "win"; this.air(); }
    /* the whole match in a few numbers, for the server and for coming back after a reload */
    dump() { return Object.assign((this.L.vote || this.L.crew || this.L.poles) && this.shots ? { shots: this.shots } : {}, this.cols ? { cols: this.cols.map(c => c.slice()) } : {}, this.menu ? { menu: this.menu.map(m => ({ i: m.i, r: m.r.slice() })) } : {}, this.T.prevs.length ? { prevs: this.T.prevs.map(q => Object.assign({}, q)) } : {}, this.T.trails.length ? { trails: this.T.trails.map(l => l.pts) } : {}, this.flair ? { flair: this.flair } : {}, this.T.tiles ? { tiles: this.T.tiles.map(q => q.own).join("") } : {}, this.pair ? { pair: this.pair } : {}, this.shots && (this.L.moon || this.L.breath || this.L.floes || this.L.leave || this.L.echo) ? { shots: this.shots } : {}, this.L.breath ? { breath: this.breath } : {}, this.L.floes ? { floes: this.T.floes.map(q => q.at) } : {}, this.T.prev ? { prev: Object.assign({}, this.T.prev) } : {}, this.L.marks ? { marks: this.T.marks.map(m => m.id) } : {}, this.L.goal === "even" ? { pan: this.pan.map(p => p.slice()) } : {}, this.fair ? { fair: 1, last: this.last } : {}, this.kinds.some(k => k !== "usual") ? { kinds: this.kinds.slice() } : {}, this.stage ? { stage: this.stage } : {}, this.L.bricks ? { bricks: this.T.bricks.map(b => b.id) } : {}, this.L.gifts ? { gifts: this.T.gifts.map(b => b.id) } : {}, this.T.rung && !this.L.pads ? { rung: 1 } : {}, this.L.pads && this.T.lit ? { lit: this.T.lit } : {}, this.L.shrink ? { rim: this.rim } : {}, this.L.set.some(p => p[2] === 8) ? { nest: this.T.bones.filter(b => b.nest !== undefined).map(b => [b.id, b.nest]) } : {}, this.L.once ? { pits: this.L.pits.map((_, i) => i).filter(i => this.T.pits.includes(this.L.pits[i])) } : {}, this.L.set.some(p => p[2] === 4) ? { ice: this.T.bones.filter(b => b.ice).map(b => b.id) } : {}, this.L.side ? { side: this.side.slice() } : {}, this.used[0].length + this.used[1].length ? { used: this.used.map(u => u.slice()) } : {}, this.curse ? { curse: Object.assign({}, this.curse) } : {}, this.gold ? { gold: this.gold } : {}, { alive: this.T.bones.map(b => b.id), score: this.score.slice(), turn: this.turn, near: this.near, khans: this.khans, throws: this.throws, points: this.points, best: this.best, over: this.over, seed: this.seed, count: this.count, miss: this.miss.slice(), leg: this.leg, ev: this.ev, drawn: this.drawn, moved: Object.assign({}, this.moved) }); }
    load(d) { const old = d; if (d.cols && this.cols) this.cols = d.cols.map(c => c.slice()); if (d.menu && this.menu) this.menu = d.menu.map(m => ({ i: m.i, r: m.r.slice() })); if (d.prevs) this.T.prevs = d.prevs.map(q => Object.assign({}, q)); if (d.trails) this.T.trails = d.trails.map(p => this.T.wall(p)); if (d.tiles && this.T.tiles) this.T.tiles.forEach((q, i) => { q.own = q.was = +d.tiles[i] || 0; }); if (d.marks) this.T.marks = this.T.marks.filter(m => d.marks.includes(m.id)); if (d.pan) this.pan = d.pan.map(p => p.slice()); if (d.stage && this.L0.stages && d.stage <= this.L0.stages.length) this.part(d.stage); if (d.gifts) this.T.gifts = this.T.gifts.filter(b => d.gifts.includes(b.id)); if (d.rung) { this.T.rung = true; this.T.walls = this.T.free; } if (d.lit) { this.T.lit = d.lit; if (d.lit === this.T.pads.length) { this.T.walls = this.T.free; this.T.rung = true; } } if (d.bricks) this.T.bricks = this.T.bricks.filter(b => d.bricks.includes(b.id)); if (Array.isArray(d.gold) && d.alive.includes(90)) this.T.bones.push(this.nugget(d.gold[0], d.gold[1])); this.T.bones = this.T.bones.filter(b => d.alive.includes(b.id)); if (d.nest) this.T.bones = this.T.bones.map(b => { const n = d.nest.find(q => q[0] === b.id); while (n && b.nest > n[1]) b = this.T.inner(b); return b; }); if (d.pits && this.L.once) this.T.pits = this.L.pits.filter((_, i) => d.pits.includes(i)); if (d.ice) for (const b of this.T.bones) b.ice = d.ice.includes(b.id); this.score = d.score.slice(); for (const k of ["turn", "near", "khans", "throws", "points", "best", "over"]) this[k] = d[k]; this.seed = d.seed || 0; this.count = d.count || 0; this.miss = (d.miss || [0, 0]).slice(); this.leg = d.leg || 0; this.fair = !!d.fair; this.last = d.last || 0; this.kinds = (d.kinds || ["usual", "usual"]).slice(); if (d.rim) this.rim = d.rim; if (d.side) this.side = d.side.slice(); this.ev = d.ev || ""; this.drawn = d.drawn; this.moved = Object.assign({}, d.moved); this.used = d.used ? d.used.map(u => u.slice()) : [[], []]; this.curse = d.curse ? Object.assign({}, d.curse) : null; this.gold = d.gold || 0; this.shots = old.shots || 0; this.pair = old.pair || 0; this.flair = old.flair || ""; if (old.breath !== undefined && this.L.breath) this.breath = old.breath; if (old.floes) this.T.floes.forEach((q, i) => { q.at = old.floes[i] === undefined ? -1 : old.floes[i]; }); this.T.prev = old.prev ? Object.assign({}, old.prev) : null; if (this.L.wave) { const n = this.count; for (this.count = 1; this.count <= n; this.count++) this.surge(); this.count = n; } for (const b of this.T.bones) { const p = this.moved[b.id]; if (p) { b.x = b.hx = p[0]; b.y = b.hy = p[1]; } } this.air(); return this; }
    /* plays one throw to the end at once: the server's way */
    play(s) { if (s.tr) this.trick(s.tr); this.T.clk = s.clk; this.T.launch(s.x, this.near, s.ang, s.pow, s.cur, s.lob); while (this.T.tick()); return this.finish(); }
    stars() {
      if (this.over !== "win") return 0;
      if (this.L.duel && this.L.goal === "paint") { const k = this.score[0] / (this.score[0] + this.score[1] || 1); return k >= .62 ? 3 : k >= .55 ? 2 : 1; } if (this.L.duel) { const d = this.score[0] - this.score[1]; return d >= Math.ceil(this.need * .6) ? 3 : d >= 2 ? 2 : 1; }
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
  /* the games of a series, each with a rule of its own; "" is the plain game. Every one of them has the golden asyk and the tricks */
  const RULES = ["shashu", "diirmen", "aq", "ret"], RULED = {
    shashu: L => ({ tip: "В ряду две хлопушки: заденьте, и они раскидают соседей. Игра до 10", duel: 10, back: 13, set: L.set.map((p, i) => i === 3 || i === 11 ? [p[0], p[1], 3] : p) }),
    diirmen: L => ({ tip: "Жернова уносят сақа в сторону. Обойдите их или закрутите. Игра до 8", mills: L.place === "burkit" ? [[-15, 40, 8, 3.2], [15, 40, 8, -3.2]] : [[-16, 50, 9, 3.2], [16, 50, 9, -3.2]] }),
    aq: L => ({ tip: "Кто выбьет белого, у того весь бросок не в счёт. Белый каждый раз стоит в новом месте. Игра до 7", duel: 7, back: 13, set: L.set.concat([[0, 10, 2]]), walk: [[-22, 10], [-11, 10], [0, 10], [11, 10], [22, 10]] }),
    ret: () => ({ tip: "В счёт идёт только асык с самым маленьким номером, он светится. Игра до 5", duel: 5, back: 7, small: .8, set: row(9, 8.4) }) };
  const party = (k, h, x, rule) => { const id = [k, h ? 1 : 0, x ? 1 : 0, rule || ""].join(); if (PARTY[id]) return PARTY[id]; const L = x ? mixed(k, h) : h ? hard(k) : ARENAS[k]; return PARTY[id] = Object.assign({}, L, { curl: true, gold: true, rule: rule || "" }, rule ? RULED[rule](L) : {}); }, PARTY = {};
  /* The level of the day grows from the date, so everybody gets the same one. day = "2026-12-23" */
  function daily(day) {
    let h = 7; for (const c of day) h = (h * 131 + c.charCodeAt(0)) % 2147483647; const rnd = () => (h = (h * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd();
    const num = Math.round(Date.parse(day + "T00:00:00Z") / 864e5), place = ["steppe", "jailau", "ice", "night", "sand", "felt"][((num % 6) + 6) % 6], R = 33 + Math.floor(rnd() * 4), n = 7 + Math.floor(rnd() * 3), set = [];
    const shape = Math.floor(rnd() * 4), turn = rnd() * PI2, free = (x, y, d) => set.every(p => len(p[0] - x, p[1] - y) >= d);
    if (shape === 0) for (const p of ring(n, 17 + rnd() * 3, turn)) set.push(p);
    if (shape === 1) { const k = Math.min(n, 7); for (const p of row(k, 8.4, -5)) set.push(p); for (let i = k; i < n; i++) set.push([(i - k - (n - k - 1) / 2) * 14, 9]); }
    if (shape === 2) for (let rowN = 1, y = 9; set.length < n; rowN++, y -= 9.5) for (let k = 0; k < rowN && set.length < n; k++) set.push([(k - (rowN - 1) / 2) * 12.5, y]);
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
  function count(t, r) { if (r.game) return; t.out += r.n; if (r.n > 1) t.pair++; t.khan += r.got.filter(b => b.khan).length; t.run = r.n ? t.run + 1 : 0; if (t.run > 2) { t.chain++; t.run = 0; } }
  /* what coins open: сақа and sets of asyks with ornaments */
  const SHOP = { irek: 120, muiiz: 180, jailaus: 200, juldyz: 240, qyran: 320, hansaqa: 500, qorgasyn: 260, tanba: 280, qulja: 340, qola: 420, zerger: 600, barys: 700, janartau: 800, aidahar: 900, sirek: 150, smuiiz: 220, sjuldyz: 300, sqara: 380, kiiz: 450, muz: 550, kariptas: 650, kese: 750,
    qobyz: 160, graffiti: 200, sauran: 240, tengri: 280, kolenke: 320, neon: 360, injy: 420, baursaq: 140, sen: 200, disko: 300 };
  /* what asyks from the bag open: how a throw, a hit, a win and the way into a duel look. They change nothing in the game.
     In the list of what a player owns their names begin with "fx-", because some сақа are called the same. A few asyks always stay for games with a stake */
  const FX = { ushqyn: ["trail", 15], aiaz: ["trail", 15], qyzgaldaq: ["trail", 15], kempir: ["trail", 25], quiryq: ["trail", 25], altyn: ["hit", 20], naizagai: ["hit", 20], muzdaq: ["hit", 30], qoshqar: ["hit", 35], bi: ["win", 30], qyran: ["win", 30], jorga: ["win", 40], otshashu: ["win", 45], kiizui: ["win", 50], tulpar: ["enter", 40], aspan: ["enter", 40], quiyn: ["enter", 45], barys: ["enter", 50],
    kopir: ["trail", 20], neon: ["trail", 25], ara: ["trail", 30], kui: ["hit", 25], boyau: ["hit", 30], su: ["hit", 30], disko: ["win", 45], kolenke: ["win", 50], kolik: ["enter", 45], zymyran: ["enter", 50] }, CARE = 5;
  /* only what is known and owned stays switched on */
  const wear = (fx, owned) => { const o = {}; if (fx && typeof fx === "object") for (const k of ["trail", "hit", "win", "enter"]) { const i = fx[k]; if (typeof i === "string" && Object.prototype.hasOwnProperty.call(FX, i) && FX[i][0] === k && (!owned || owned.includes("fx-" + i))) o[k] = i; } return o; };
  /* «Сандық», the chest: how many times out of a hundred each сақа comes out of it, and how rare it is, 0 to 3. They only look different */
  const BOX = { cost: 60, back: 20, items: { jusan: [12, 0], tobylgy: [12, 0], shyrganaq: [12, 0], boztorgai: [12, 0], kokjiek: [12, 0], muztau: [7, 1], qyzgaldaq: [7, 1], naizagai: [7, 1], tolqyn: [7, 1], jalyn: [5, 2], samuryq: [5, 2], altynadam: [2, 3] } };

  /* New Year: a present for each day the player comes, whatever days they are. The server marks a day in what is owned as "ny-MMDD". The days are Almaty's */
  const FEST = { show: "2026-12-24", from: "2026-12-28", to: "2027-01-03", item: "shyrsha", gifts: [{ coins: 40, bag: 5 }, { coins: 60 }, { item: "shyrsha" }, { bag: 10 }, { coins: 80 }, { bag: 10 }, { coins: 100, bag: 10 }] };
  const fest = (day, owned) => { const mark = "ny-" + day.slice(5, 7) + day.slice(8), n = owned.filter(i => /^ny-\d{4}$/.test(i)).length; return { seen: day >= FEST.show && day <= FEST.to, on: day >= FEST.from && day <= FEST.to, mark, n, done: owned.includes(mark), next: FEST.gifts[n] || null }; };

  /* coins for a level: what a win with one, two or three stars is worth. The server pays each level once, and later only for the stars that are new */
  const PAY = [0, 3, 4, 5];

  const VER = 1;                                     // goes up when a level or the physics change: a throw that was sent to a friend before would no longer be the same
  root.Asyk = { VER, RULES, party, TRICKS, picked, GOLD, STONES, KINDS, kindOf, quests, tally, count, SHOP, BOX, FX, CARE, wear, FEST, fest, COIN, PAY, hard, mixed, EVENTS, SEE, WIND, ARENAS, daily, trek, HAND, WILD, GEMS, LEVELS, WAY, sin, cos, len, Table, Match, SURF, LOBE, ARM, VMAX, spread, gauss, think, tryAim, shake };
  if (typeof module !== "undefined") require("./play.js");
})(typeof module !== "undefined" ? module.exports : globalThis);
