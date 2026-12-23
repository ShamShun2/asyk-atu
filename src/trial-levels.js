/* Асық ату, a trial: twelve more levels in three new places. Only the trial page has them */
(function (root) {
  "use strict";
  const A = typeof module !== "undefined" ? require("./engine.js").Asyk : root.Asyk, row = (n, d, y = 0) => Array.from({ length: n }, (_, i) => [Math.round((i - (n - 1) / 2) * d * 100) / 100, y]), ring = (n, r, y = 0, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 2 * Math.PI; return [Math.round(Math.sin(a) * r * 100) / 100, Math.round((y - Math.cos(a) * r) * 100) / 100]; });
  Object.assign(A.SURF, { jana: { mu: 86, sakaMu: 66, e: .52 }, bazar: { mu: 94, sakaMu: 72, e: .52 }, aral: { mu: 104, sakaMu: 80, e: .5 } });
  const LEVELS = [
    { name: "Подарки", place: "jana", curl: true, R: 33, line: 80, need: 5, throws: 4, set: [[-16, -6], [-6, 4], [6, 4], [16, -6], [0, -12], [0, 16]], gifts: [[-15, 46, 1], [15, 46, 1], [0, 33, 3]],
      tip: "В красных коробках лишний бросок, в жёлтой хлопушка. Просто заденьте их" },
    { name: "Снеговики", place: "jana", curl: true, R: 33, line: 82, need: 5, throws: 5, skin: "snowman", set: [[-18, -4], [-9, 5], [0, -2], [9, 5], [18, -4], [0, -18]], bricks: [...row(5, 13, 42), ...row(4, 13, 54)].map(p => [p[0], p[1], 4.6]),
      tip: "Снеговики рассыпаются от сильного удара. Или бросьте навесом" },
    { name: "Вокруг ёлки", place: "jana", curl: true, R: 34, line: 82, need: 6, throws: 5, set: ring(8, 20, 0, .39), fir: [0, 0, 7], rocks: [[0, 0, 7]], gifts: [[-20, 44, 2], [20, 44, 2]],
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
  ];
  const FIRST = A.LEVELS.length; A.LEVELS.push(...LEVELS); root.TrialLevels = { FIRST, LEVELS };
})(typeof module !== "undefined" ? module.exports : globalThis);
