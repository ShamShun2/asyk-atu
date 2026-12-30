/* Асық ату: screens, controls and the loop. Rules are in engine.js, painting in art.js. */
{
  const { LEVELS, WAY, Match, spread, tryAim, shake } = Asyk, TRIAL = !!window.ASYK_TRIAL, END = 101, HOME = 900, HOMEL = 212, FIN = 901, K = Art.K, $ = id => document.getElementById(id);
  const app = $("app"), cv = $("c"), g = cv.getContext("2d"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DYE = [["red", 0, "Красный"], ["blue", 6, "Бирюзовый"], ["green", 12, "Зелёный"], ["violet", 20, "Фиолетовый"], ["gold", 28, "Золотой"], ["sholpan", 60, "Шолпан"], ["temirqazyq", 150, "Темірқазық"], ["jetiqar", 300, "Жетіқарақшы"], ["urker", 550, "Үркер"], ["qusjoly", 900, "Құс жолы"], ["kun", 1300, "Күн"], ["silver", 0, "Серебряный", 3], ["dawn", 0, "Зарево", 7], ["aurora", 0, "Сияние", 30],      // the last number: days in a row
    ["irek", 0, "Ирек"], ["muiiz", 0, "Қошқар мүйіз"], ["jailaus", 0, "Жайлау"], ["juldyz", 0, "Жұлдызша"], ["qyran", 0, "Қыран"], ["hansaqa", 0, "Хан сақасы"], ["qorgasyn", 0, "Құйма"], ["tanba", 0, "Таңбалы"], ["qulja", 0, "Құлжа"], ["qola", 0, "Қола"], ["zerger", 0, "Зергер"], ["barys", 0, "Барыс"], ["janartau", 0, "Жанартау"], ["aidahar", 0, "Айдаһар"], ["qobyz", 0, "Қобыз", 0, 0, 0, 1], ["graffiti", 0, "Граффити", 0, 0, 0, 1], ["sauran", 0, "Сауран", 0, 0, 0, 1], ["tengri", 0, "Хан-Тәңірі", 0, 0, 0, 1], ["kolenke", 0, "Көлеңке", 0, 0, 0, 1], ["neon", 0, "Неон", 0, 0, 0, 1], ["injy", 0, "Інжу", 0, 0, 0, 1], ["shyrsha", 0, "Жаңа жыл", 0, 0, 1], ["qazyna", 0, "Қазына", 0, 0, 0, 0, 1],
    ...[["jusan", "Жусан"], ["tobylgy", "Тобылғы"], ["shyrganaq", "Шырғанақ"], ["boztorgai", "Бозторғай"], ["kokjiek", "Көкжиек"], ["muztau", "Мұзтау"], ["qyzgaldaq", "Қызғалдақ"], ["naizagai", "Найзағай"], ["tolqyn", "Толқын"], ["jalyn", "Жалын"], ["samuryq", "Самұрық"], ["altynadam", "Алтын адам"]].map(x => [x[0], 0, x[1], 0, 1])];      // the last ones come out of the chest
  const TRAIL = { qazyna: ["#ffe9a0", "#ffc845", "#3fd0c8"], sholpan: ["#ffd9a0", "#ff7a6a", "#c07aff"], temirqazyq: ["#ffffff", "#9fb8e0"], jetiqar: ["#ffd76a", "#5a7aff"], urker: ["#ffffff", "#5ab0ff"], qusjoly: ["#e8c8ff", "#7a8aff", "#ffffff"], kun: ["#fff0a0", "#ffb020", "#ff6a10"], muztau: ["#ffffff", "#bdeaff"], qyzgaldaq: ["#ff5a4a", "#ffd23f"], naizagai: ["#ffef6a", "#a98bff"], tolqyn: ["#eaffff", "#4fd0d6"], jalyn: ["#ffd84a", "#ff5a1f", "#ff2a10"], samuryq: ["#ffe27a", "#5fe0cf", "#c98bff"], altynadam: ["#fff3b0", "#ffc845", "#ffffff"], shyrsha: ["#ffffff", "#ffd76a", "#ff5a4a"], zerger: ["#ffffff", "#b9cbe6"], barys: ["#ffffff", "#dfe9f5"], janartau: ["#ffd84a", "#ff6a1f", "#5a1a10"], aidahar: ["#5ff0a0", "#ffd76a"], sauran: ["#5fe0dc", "#e8a870"], tengri: ["#ffffff", "#ff8a6a"], kolenke: ["#ffd98a", "#ff9a3a"], neon: ["#ff5ac0", "#5ae0ff"], injy: ["#ffffff", "#e8c8ff", "#bff0ea"], graffiti: ["#ff4aa0", "#3ad0ff", "#ffd23f"] };      // what a rare one leaves behind in flight      // these six and the sets are bought for coins
  const SETS = [["bone", 0, "Обычные"], ["sirek", 0, "Қызыл ирек"], ["smuiiz", 0, "Көк мүйіз"], ["sjuldyz", 0, "Алтын жұлдыз"], ["sqara", 0, "Қара жаңғақ"], ["kiiz", 0, "Киіз"], ["muz", 0, "Мұз"], ["kariptas", 0, "Кәріптас"], ["kese", 0, "Кесе"], ["baursaq", 0, "Бауырсақ"], ["sen", 0, "Сең"], ["disko", 0, "Диско"]], price = id => Asyk.SHOP[id] || 0;
  const WHO = new URLSearchParams(location.search).get("me"), KEY = (TRIAL ? "asyk-trial-1" : "asyk-atu-1") + (WHO ? "-" + WHO : ""), save = { stars: Array(LEVELS.length).fill(0), best: Array(LEVELS.length).fill(0), dye: "red", set: "bone", lang: TONGUE(), purse: { day: "", list: [], coins: 0, owned: [], bag: 20, top: 20 }, mute: false, kind: "usual", stat: { throws: 0, out: 0, top: 0, alshy: 0, bots: 0 }, run: { day: "", n: 0, top: 0 }, tips: {}, tales: [], quiet: false, fx: {}, skip: [], lost: {}, gems: [], v: 3 };      // v: how the save is written (3: the stars of 464, 472, 480, 560 and 600 go by the new rules); skip: levels passed by after five lost games; lost: how often the last one was lost
  /* the four сақа differ only in how they fly; colours are a matter of taste and change nothing */
  const KIND = { usual: ["Обычная", "Ровная во всём"], heavy: ["Тяжёлая", "Бьёт сильнее, но летит не так точно"], light: ["Лёгкая", "Летит точно, но бьёт слабее"], lead: ["Свинцовая", "Почти не отскакивает: где ударила, там и осталась"] };
  const KINDPIC = { usual: '<circle cx="12" cy="12" r="6"/>', heavy: '<path d="M7 9h10l3 11H4zM9 9a3 3 0 116 0"/>', light: '<path d="M5 19C5 10 10 5 19 4c0 9-5 13-12 13M5 19l7-8"/>', lead: '<path d="M7 8h10l4 9H3z"/>' }, kindPic = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${KINDPIC[k]}</svg>`;
  /* the games of a series and the tricks */
  const RULE = { shashu: "Шашу", diirmen: "Мельница", aq: "Белый асык", ret: "По порядку" };
  const TRICK = { eki: ["Второй бросок", "Промахнулись? Бросаете ещё раз", "M5 12a7 7 0 107-7H7M10 2L7 5l3 3"], jel: ["Ветер", "Сопернику дует сильный ветер", "M3 9h11a3 3 0 10-3-3M3 14h15a3 3 0 11-3 3"], dau: ["Великан", "Сақа вырастает на один бросок", "M12 3a9 9 0 100 18 9 9 0 000-18M12 8v8M8 12h8"], dal: ["Верная рука", "Сақа летит точно по линии", "M12 3v5M12 16v5M3 12h5M16 12h5M12 10a2 2 0 100 4 2 2 0 000-4"], tas: ["Камни", "Перед соперником встают три камня", "M3 18l3-6 4 1 2 5zM12 18l2-8 4-1 3 9zM8 11l2-4 3 2"], qar: ["Қарымта", "Выбили асык? Заберите очко у соперника", "M4 9h13M13 5l4 4-4 4M20 16H8M11 13l-3 3 3 3"] }, trickPic = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TRICK[k][2]}"/></svg>`;
  /* Kazakh and English: the Russian text is the key, {0} is a gap for a number or a name. kk.js and en.js hold the dictionaries; two() picks from a pair [Russian, Kazakh] */
  const yes9 = on => save.lang === "en" ? on ? "On" : "Off" : tr(on ? "Да" : "Нет");      // the switches in the settings
  const DICT = { kk: KK, en: EN }, two = q => save.lang === "en" ? EN[q[0]] || q[0] : q[save.lang === "kk" ? 1 : 0], tr = (t, ...a) => (DICT[save.lang] && DICT[save.lang][t] || t).replace(/\{(\d)\}/g, (m, i) => a[i] === undefined ? m : a[i]);
  const plural = (n, a, b, c) => save.lang === "en" ? tr(n === 1 ? a : b) : tr(n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c), still = [];
  function speak() {                                   // words written in the page itself
    if (!still.length) { const w = document.createTreeWalker(app, 4); while (w.nextNode()) if (/[А-яЁё]/.test(w.currentNode.data)) still.push([w.currentNode, "", w.currentNode.data]); app.querySelectorAll("[aria-label]").forEach(e => still.push([e, "aria-label", e.getAttribute("aria-label")])); }
    for (const [n, k, t] of still) k ? n.setAttribute(k, tr(t)) : n.data = tr(t); document.documentElement.lang = save.lang; document.title = tr("Асық ату");
  }
  /* days in a row: any game played to its end counts, a day is Almaty's, like the level of the day */
  let skew = 0; const dayOf = back => new Date(Date.now() + skew + 5 * 36e5 - (back || 0) * 864e5).toISOString().slice(0, 10), streak = () => save.run.day >= dayOf(1) ? save.run.n : 0;
  const blend = q => { if (!q || !/^\d{4}-\d\d-\d\d$/.test(q.day)) return; const a = save.run, n = q.n | 0; a.top = Math.max(a.top, q.top | 0); if (q.day === a.day) a.n = Math.max(a.n, n); else if (q.day > a.day) { a.day = q.day; a.n = n; } };
  const has = d => d[7] && !TRIAL ? Gem.all() : TRIAL || price(d[0]) || d[4] || d[5] ? save.purse.owned.includes(d[0]) : d[3] ? save.run.top >= d[3] : d[1] <= total(), days = n => `${n} ${plural(n, "день", "дня", "дней")}`;
  function played() {                                  // returns what to tell the player, if anything
    const a = save.run, t = dayOf(); if (a.day >= t) return ""; const old = a.top; a.n = streak() + 1; a.day = t; a.top = Math.max(a.top, a.n); keep(); const got = DYE.find(d => d[3] && d[3] > old && d[3] <= a.top);
    return got ? tr("{0} подряд! Открыт редкий сақа: {1}.", days(a.n), tr(got[2]).toLowerCase()) : "";
  }
  const load = d => { if (d && Array.isArray(d.stars)) { LEVELS.forEach((_, i) => { save.stars[i] = Math.max(save.stars[i], d.stars[i] | 0); save.best[i] = Math.max(save.best[i], (d.best || [])[i] | 0); }); if (d.purse && Array.isArray(d.purse.owned) && Array.isArray(d.purse.list)) save.purse = Object.assign({ bag: 20, top: 20 }, d.purse); if (d.tk) save.tk = Asyk.picked(d.tk); if (Array.isArray(d.skip)) for (const i of d.skip) if (LEVELS[i] && !save.skip.includes(i)) save.skip.push(i); if (Array.isArray(d.gems)) for (const g of d.gems) if (Asyk.GEMS.some(q => q[0] === g) && !save.gems.includes(g)) save.gems.push(g); if (d.lost && typeof d.lost === "object") save.lost = Object.assign({}, d.lost); for (const k of ["nobuzz", "still"]) if (k in d) save[k] = !!d[k]; if (d.tips) for (const k of ["lob", "kind", "all", "tk", "city", "mail"]) if (d.tips[k]) save.tips[k] = 1; if (Array.isArray(d.tales) && d.tales.includes(213) && !d.tales.includes(HOME) && (d.stars[HOMEL - 1] | 0)) d.tales = d.tales.map(l => l === 213 ? HOME : l); if (Array.isArray(d.tales)) for (const l of d.tales) if ((Story.tale(l) || Scenes.S[l]) && !save.tales.includes(l)) save.tales.push(l); if (Number.isInteger(d.at) && LEVELS[d.at]) save.at = d.at; if ("quiet" in d) save.quiet = !!d.quiet; if (DYE.some(x => x[0] === d.dye)) save.dye = d.dye; if (SETS.some(x => x[0] === d.set)) save.set = d.set; if (["kk", "ru", "en"].includes(d.lang)) save.lang = d.lang; save.mute = !!d.mute; if (KIND[d.kind]) save.kind = d.kind; if (d.fx) save.fx = Asyk.wear(d.fx); if ([1, 2].includes(d.lite)) save.lite = d.lite; for (const k in save.stat) save.stat[k] = Math.max(save.stat[k], (d.stat || {})[k] | 0); blend(d.run); } };
  /* three stars could not be had on five duels. What was won there under the old rule is worth more under the new one, and it is known how much: once for every save */
  const lift9 = d => { if (!(d.v >= 3)) for (const [i, up] of [[463, [0, 1, 3, 3]], [471, [0, 2, 3, 3]], [479, [0, 2, 3, 3]], [559, [0, 2, 3, 3]], [599, [0, 2, 3, 3]]]) if (d.stars[i]) d.stars[i] = up[d.stars[i]] || d.stars[i]; return d; };
  /* two copies are kept: the second one is written after every new star, and read when the first is broken or gone */
  const BAK = KEY + "-b", read9 = k => { try { const d = JSON.parse(localStorage.getItem(k)); return d && Array.isArray(d.stars) ? lift9(d) : null; } catch (e) { return null; } }; let had9 = -1;
  { const a = read9(KEY), b = read9(BAK); if ((a || b) && !(a || b).lang) save.lang = /^kk/i.test(navigator.language || "") ? "kk" : "ru"; try { if (b) load(a ? { stars: b.stars, best: b.best, tales: b.tales, skip: b.skip } : b); if (a) load(a); } catch (e) { console.error(e); } }
  const keep = () => { try { const t = JSON.stringify(save), n = total(); localStorage.setItem(KEY, t); if (n !== had9) { localStorage.setItem(BAK, t); had9 = n; } } catch (e) {} };
  addEventListener("storage", e => { if (e.key !== KEY || !e.newValue) return; try { load(JSON.parse(e.newValue)); } catch (x) { return; } if (mode === "menu" && V && $("sheet").hidden && $("net").hidden) menu(); });      // another tab of the same player: the best of both stays
  function total() { return save.stars.reduce((a, b) => a + b, 0); } /* a level may be passed by after five lost games: it stays open and without stars. In the first hundred, which is played in order, an empty level before a won one can be nothing else (the save may come from another phone) */
  const passed9 = i => save.skip.includes(i), next = () => { let top = WAY - 1; while (top >= 0 && !save.stars[top]) top--; const i = save.stars.findIndex((s, i) => !s && !passed9(i) && (i >= WAY || i > top)); return i < 0 ? LEVELS.length - 1 : i; };
  /* where the big button of the main screen leads: the level played last, or the first one after it that is still to be won */
  const onward = () => { let a = save.at; if (a === undefined) for (a = LEVELS.length - 1; a > 0 && !save.stars[a]; a--); const free = i => !save.stars[i] && opened(i) && !passed9(i); if (free(a) || save.stars[a] || passed9(a)) for (let i = a; i < LEVELS.length; i++) if (free(i)) return i; const i = LEVELS.findIndex((_, i) => free(i)); return i < 0 ? next() : i; };
  /* levels are shown by twelve; the places after the hundredth have a page of their own and wait for nobody's stars */
  const PAGES = []; for (let i = 0; i < WAY; i += 12) PAGES.push([i, Math.min(WAY, i + 12)]); const BOOKS = [[0, WAY], [WAY, HOMEL], [HOMEL, Math.min(HOMEL + 100, LEVELS.length)], [HOMEL + 100, Math.min(HOMEL + 200, LEVELS.length)], [HOMEL + 200, Math.min(HOMEL + 300, LEVELS.length)], [HOMEL + 300, LEVELS.length]].filter(b => b[0] < b[1]); for (const [a, b] of BOOKS.slice(1)) { const n = a >= HOMEL + 300 ? 20 : 12; for (let i = a; i < b; i += n) PAGES.push([i, Math.min(b, i + n)]); }
  const pageOf = i => PAGES.findIndex(p => i < p[1]), bookOf = p => BOOKS.findIndex(b => PAGES[p][0] < b[1]), opened = i => i <= next() || i >= WAY && (i < WAY + 12 || !((i - WAY) % 4) || save.stars[i - 1] > 0 || passed9(i - 1) || save.stars[i] > 0);      // past the hundred every land has its first level open

  const press1 = () => { Snd.wake(); Snd.tap(); };
  let W = 0, H = 0, tall = 0, D = 1, V = null, bg = null, mode = "menu", M = null, level = 0, dirty = true;
  let saka = null, ghosts = [], dust = [], floats = [], state = "idle", t0 = 0, clock = 0, slow = 0, flash = 0, jolt = 0;
  /* what the hand feels: a short tremble of the phone, and the picture stands still for a blink when the сақа strikes hard. Neither touches the rules: the steps of the throw stay the same. Both can be switched off */
  let halt = 0, halted = false, buzzed = 0; const buzz = p => { if (!save.nobuzz && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} };
  function struck(v) { if (rep || !M || M.turn !== me()) return; const t = performance.now(); if (v > 55 && t - buzzed > 70) { buzzed = t; buzz(Math.round(Math.min(34, 6 + v * .16))); } if (v > 105 && !halted && !calm && !save.still && !M.L.game) { halted = true; halt = .065; } }
  let word = "";                                       // what to say when the next throw begins
  let drop = false;                                    // the asyks come down anew for the last turn of a duel
  let lob = false, wish3 = false, warned = false, help = false, guide = null, fails = { ...save.lost };      // lob: навес, over the stones; guide: the throw shown after three lost tries
  let twist = false, wish2 = false, locked = false, cur = 0, mist = 0, rim = 0, bird = null, prey = null;      // twist: the button is on; locked: the aim is set, the second movement gives the twist; mist 0..1; rim: the circle as drawn
  let aside = 0, sx = 0, ang = 0, pow = 0, drag = null, ai = null, outs = 0, lesson = false, ctrlKeys = false, page = -1;
  let Online = null, Fx = null, Arc = null, net = null, day = null, bot = null, trek = null, gain = 0, shown = -1;           // online.js fills these in on the site: a duel with a friend, the level of the day
  const me = () => rep && M ? M.turn : net ? net.off && M.turn === net.me ? 1 - net.me : net.me : 0, foeName = () => net ? net.watch ? net.names[M.turn] : net.actor || net.foe : M.L.mate ? M.L.mate === 2 ? tr("Аташка") : "Ерсін" : tr(M.L.foe || M.L.name), esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

  /* ---------- layout ---------- */
  /* Android can lay its own buttons over the page: the game opened from its icon has the whole glass, and the phone reports no safe area there. So the room left by the page is measured
     against the glass, and where the page reaches the edge with the phone's buttons, 48 points are kept free for them. Gives the side and the width in points of the page */
  function edge(e) {
    if (!/Android/.test(e.ua) || !e.sw || !e.sh || !e.iw) return ["bottom", 0]; const flat = e.iw > e.ih && Math.min(e.sw, e.sh) < 600, k = flat ? e.ih / e.sh : e.iw / e.sw; if (!(k > .4 && k < 1.6) || flat && !e.full) return ["bottom", 0];
    const left = flat ? e.sw - e.iw / k : e.sh - e.ih / k; return [flat ? e.turn === 270 ? "left" : "right" : "bottom", left < (e.full ? 70 : 40) ? Math.round(48 * k) : 0];
  }
  let kept0 = "bottom0";
  function clear() {
    const [side, n] = edge({ ua: navigator.userAgent, iw: innerWidth, ih: innerHeight, sw: screen.width, sh: screen.height, turn: screen.orientation ? screen.orientation.angle : 0, full: !!document.fullscreenElement || !!window.matchMedia && matchMedia("(display-mode: fullscreen)").matches }), s = app.style, now1 = side + n; if (now1 === kept0) return; kept0 = now1;
    s.height = n && side === "bottom" ? `calc(100% - ${n}px)` : ""; s.width = n && side !== "bottom" ? `calc(100% - ${n}px)` : ""; s.marginLeft = n && side === "left" ? n + "px" : "";
  }
  /* the pull for a full throw is measured by the page as it is without the room kept for the phone's buttons: that room moves the picture, never the hand (tools/aim-test.js) */
  const roomy = () => { const n = +kept0.replace(/\D/g, "") || 0; if (/^bottom/.test(kept0) && n) return n; return /Android/.test(navigator.userAgent) && W < H && !!window.matchMedia && matchMedia("(display-mode: standalone)").matches ? Math.round(48 * innerWidth / (screen.width || innerWidth)) : 0; };
  function measure() {
    clear(); const r = app.getBoundingClientRect(); if (r.width < 60 || r.height < 60) return; W = Math.round(r.width); H = Math.round(r.height); tall = H + roomy(); D = Math.min([2, 1.5, 1.2][save.lite | 0] || 2, Math.max(1, devicePixelRatio || 1));
    cv.width = Math.round(W * D); cv.height = Math.round(H * D); app.classList.toggle("wide", W > H * 1.05); app.classList.toggle("tiny", H < 610 && W <= H * 1.05); app.classList.toggle("short", H < (W > H * 1.05 ? 620 : 700));
    paint();
  }
  /* the ground is painted once and kept: one for the menu, one for the game, so a new try or another tab costs nothing */
  const kept = {};
  function ground(...a) { const k = JSON.stringify(a), s = mode === "menu" ? "m" : "g", o = kept[s]; if (o && o.k === k) return o.c; if (o) o.c.width = o.c.height = 0; return (kept[s] = { k, c: Art.ground(...a) }).c; }
  function paint() {
    if (mode === "arc") return Arc.paint(); if (mode === "menu") {
      if (pane === "solo" && kept.m && kept.m.c === bg && V.box && V.w === cv.width && V.h === cv.height && !$("hero").offsetWidth) return;      // the road covers the picture, so it stays as it was
      const b = $("hero").getBoundingClientRect(), a = app.getBoundingClientRect(), box = { x: (b.left - a.left) * D, y: (b.top - a.top) * D, w: b.width * D, h: b.height * D };
      const s = Math.max(box.h / 88, Math.min(box.w, 560 * D) / 124); V = box.w ? { w: cv.width, h: cv.height, s, cx: box.x + box.w / 2, cy: box.y + box.h / 2 } : { w: cv.width, h: cv.height, s: Math.min(cv.width, 560 * D) / 124, cx: cv.width / 2, cy: cv.height * .3 };
      bg = ground("felt", V, 34, [], 0); V.box = box;
    } else {
      const L = M.L, top = W > H * 1.05 && H < 620 ? 4 : L.goal === "gol" ? 172 : L.game ? 154 + ({ nash: 22, kirp: 14, arqan: L.net ? 22 : 12, hok: L.net ? 28 : 6, lab: 6, monshaq: H < 620 ? 26 : 42, aina: 24, tekemet: 14, aryq: H < 620 ? 20 : 34, syzba: 18, qamal: 10, dos: 10, ushu: 10, jospar: L.duel ? 34 : 14 }[L.game] || 0) : 126, span = (L.R + 9 + L.line + 21) * K, s = Math.max(1, Math.min((H - top - 6) / span, W / (2 * L.R + 8))), left = H - top - 6 - span * s;
      V = { w: cv.width, h: cv.height, s: s * D, cx: W / 2 * D, cy: (top + left * .42 + (L.R + 9) * s * K) * D };
      bg = ground(L.place, V, L.R, M.T.rocks.filter(q => !q.bell && !Neon.own(L) && !L.fir && !L.anchors && (!L.rs || q.drum)), L.line, { pools: L.pools, slope: L.slope, walls: L.walls, pits: L.pits, pot: L.goal === "kazan" || L.place !== "altyn", gates: L.gates, flow: L.flow, bars: L.bars, post: L.post, isles: L.isles, rings: (L.isles || L.game) && [], clear: Fx.car() && Fx.car().clear }); Art.warm(V, L.R, L.fog || L.mix, L.eagle || L.mix); if (L.game) Oyin.board(); place();
    }
    dirty = true;
  }
  const px = (x, y) => [(V.cx + x * V.s) / D, (V.cy + y * V.s * K) / D];
  function place() {                                   // arrows beside the сақа
    if (!M) return; const y = M.T.lineY(M.near), room = H - px(0, M.L.line)[1] - 28, side = W / 2 - 33 * V.s / D - 24 > 170, tall = side ? 46 : Math.max(32, Math.min(46, room - 6)); app.style.setProperty("--lh", tall + "px"); app.style.setProperty("--lb", (side ? 12 : Math.max(3, Math.min(12, room - tall))) + "px");      // the buttons at the bottom keep clear of the arrows
    if (M.L.gold) { let q = px(0, M.L.R + (M.L.line - M.L.R) * .52)[1]; const a = px(0, y)[1]; if (Math.abs(a - q) < 62) q = M.near ? Math.min(a + 62, H - (side ? 58 : 50) - 38) : a - 62; for (const [id, m] of [["tr0", -1], ["tr1", 1]]) { const p = px(m * Math.min(41, (W / 2 - 42) * D / V.s), 0)[0]; $(id).style.transform = `translate(${p - 34}px,${q - 34}px)`; } }
    [["left", -1], ["right", 1]].forEach(([id, m]) => { const p = px(m * Math.min(33, (W / 2 - 30) * D / V.s), y); $(id).style.transform = `translate(${p[0] - 24}px,${p[1] - 24}px)`; });
  }

  /* ---------- screens ---------- */
  /* The main screen has three ways: alone, with friends, the collection. Each step down is one entry in the browser's history,
     so the phone's own "back" goes up one step and leaves the page only from the main screen */
  const PANES = { solo: "Играть одному", pals: "С друзьями", arc: "Аркады" }; let pane = "home", up = null, at = 0, going = 0, due = 0, asked = 0, aim = -1;
  const show = (id, on) => { $(id).hidden = !on; settle(); };
  function depth() {
    const d = (Fx.card() ? 1 : 0) + (pane === "home" ? 0 : 1) + (rep ? 1 : 0) + ((!$("tale").hidden || !$("scene").hidden) && mode !== "game" ? 1 : 0); if (mode === "arc") return d + 1; if (mode === "game") return d + ($("emos").hidden ? 1 : 2); if (!$("net").hidden) return d + (up ? 2 : 1) + ($("sheet").hidden ? 0 : 1); return $("sheet").hidden ? d : d + 1;
  }
  function settle() {
    if (!Online && !TRIAL || due || going) return; due = setTimeout(() => {
      due = 0; if (going) return; const d = depth();
      try { if (d < at) { aim = d; going = setTimeout(() => { going = 0; settle(); }, 4000); history.go(d - at); } else while (at < d) history.pushState({ asyk: ++at }, ""); } catch (e) {}
    });
  }
  function rise() {                                    // one step up; false: the player has to ask twice
    if (Fx.shut()) return;
    if (Neon.open()) { Neon.quit(); if (mode === "game") menu(); return; }
    if (!$("tale").hidden) { show("tale", false); if (mode === "game") menu(); return; }
    if (!$("emos").hidden) return show("emos", false);
    if (!$("sheet").hidden && $("net").hidden) return show("sheet", false); if (rep) return void repClose();
    if (!$("net").hidden) { if (up) { const f = up; up = null; return f(); } return Online.shut(); }
    if (mode === "arc") return Arc.quit();
    if (mode === "game") { if (!net && !trek && state !== "done" && (day || M.log.length) && Date.now() - asked > 3500 || locked && Date.now() - asked > 3500) { asked = Date.now(); say(tr(locked ? "Проводите пальцем посередине экрана, а не с края" : "Нажмите «назад» ещё раз, чтобы выйти"), 3000); return false; } Snd.hush(); if (net && net.watch) return Online.unlook(); return menu(); }
    if (pane !== "home") menu("home");
  }
  const deeper = f => { up = f; settle(); };
  addEventListener("popstate", e => { if (!Online && !TRIAL) return; clearTimeout(going); going = 0; at = e.state && e.state.asyk || 0; const own = at === aim; aim = -1;      /* our own step back may be answered late on a slow phone: it is known by where it leads, not by the time */
    if (!own) for (let i = 0; depth() > at && i < 9; i++) if (rise() === false) break; settle(); });
  const star = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="${on ? "on" : ""}" d="M12 2.2l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17.3l-6 3.3 1.3-6.7-5-4.7 6.8-.8z"/></svg>`;
  /* somebody who has never thrown sees one big button instead of the whole menu. Any star, throw, tale, name or game on this phone, and he is no newcomer */
  const fresh9 = () => !!Online && !save.tips.all && !save.tales.length && !save.stars.some(Boolean) && !save.stat.throws && !Online.known();
  $("fgo").onclick = () => { press1(); learn = true; begin(0); }; $("fpals").onclick = () => { press1(); menu("pals"); }; $("fall").onclick = () => { press1(); save.tips.all = 1; keep(); menu(); };
  function menu(to) {
    Art.trim();
    const from9 = mode === "menu" && !$("menu").hidden ? pane : ""; if (to) pane = to; mode = "menu"; up = null; if (Online) Online.close(); net = day = bot = trek = best = null; if (rep) repStop(); M = null; state = "idle"; ghosts = []; dust = []; floats = [];
    show("menu", true); show("hud", false); goalCard(false); show("over", false); show("sheet", false); show("tale", false); show("btale", pane === "solo"); for (const b of ["left", "right", "lob", "curl", "lock", "kind", "emob", "emos", "tr0", "tr1"]) show(b, false); $("say").classList.remove("on");
    const run = streak(), goal = DYE.find(d => d[3] > save.run.top); $("sub").textContent = run > 1 ? goal ? tr("Серия: {0} подряд, редкий сақа за {1}", days(run), goal[3]) : tr("Серия: {0} подряд", days(run)) : tr("Выбейте асыки из круга");
    const n = next(), names = { felt: "Войлок", steppe: "Степь", ice: "Лёд", jailau: "Жайлау", sand: "Пески", night: "Ночь", charyn: "Чарын", caspi: "Каспий", baikonur: "Байконур", altai: "Алтай", burkit: "Беркут", nauryz: "Наурыз", burabay: "Бурабай", otrar: "Отырар", ile: "Река Иле", toi: "Той", tamgaly: "Тамгалы", altyn: "Алтын-Эмель", garysh: "Космос", mangy: "Мангистау", balqash: "Балхаш", shym: "Шымбулак", almaty: "Алматы", astana: "Астана", uly: "Великая степь", jana: "Новый год", bazar: "Базар", aral: "Арал", dastar: "Дастархан", qora: "Загон", medeu: "Медеу", jerasty: "Подземный мир", altyb: "Алтыбакан", qoyan: "Заячье поле", turki: "Туркестан", asu: "Перевал", balbal: "Балбалы", syrg: "Горка", aldar: "Алдар Көсе", qumyr: "Муравейник", baiga: "Байга", dop: "Футбол", sagat: "Часы", jetigen: "Жетіген", samuryq: "Самұрық", aidahar: "Айдаһар", sirk: "Цирк", bult: "Облака", suasty: "Под водой", oiyn: "Полка игрушек", toguz: "Тоғызқұмалақ", aspan: "Ночное небо", auyl: "Аул", ara: "Пасека", sagym: "Мираж", ainakol: "Зеркальное озеро", tan: "Рассвет", krater: "Кратер", naizagai: "Гроза", mergen: "Стрельбище", sauran: "Сауран", qobyz: "Кобыз", keme: "Корабль", togai: "Камыши", tarazy: "Весы", tengri: "Хан-Тенгри", sen: "Ледоход", quiyn: "Вихрь", sarbaz: "Дозор", ayaldama: "Остановка", kolenke: "Театр теней", oyu: "Узор", aitys: "Айтыс", ai: "Лунная ночь", mektep: "Школьный двор", kosh: "Кош", shanyraq: "Шанырак", amanat: "Аманат", ndvor: "Двор", ngaraj: "Гаражи", narka: "Арка", njol: "Автогородок", nskeit: "Скейт-парк", ntobe: "Крыша", nstudio: "Студия", nbas: "Бас", nproj: "Прожектор", nmagnit: "Лаборатория", nvitrina: "Витрина", nbashnya: "Башня", nmetro: "Старая станция", nsvet: "Без света", nkanat: "Канатка", nstroi: "Стройка", nbazar: "Ночной базар", nkone: "Старый двор", nkomanda: "Штаб", ntrek: "Трек", ntv: "Телебашня", ntonnel: "Тоннель", nkulisy: "Кулисы", narena: "Арена", nrassvet: "Рассвет", gbowl: "Боулинг", gbil: "Бильярд", gkerl: "Кёрлинг", ggolf: "Мини-гольф", gdart: "Дартс", gpin: "Пинбол", gflick: "Щелчки", gttt: "Крестики-нолики", gdomi: "Домино", gchess: "Шахматы", gmem: "Память", gsea: "Морской бой", garqan: "Арқан тартыс", gtenge: "Теңге ілу", gaqsui: "Ақсүйек", gbestas: "Бес тас", gkures: "Қазақ күресі", ghantal: "Хан талапай", gnash: "Нашествие", gkirp: "Кирпичи", gjyl: "Гирлянда", gkran: "Хватайка", ghok: "Аэрохоккей", glab: "Лабиринт", gbirge: "Двор ата", tshan: "Аул Ерназара", tarkan: "Дикий табун", tblin: "Озеро", tqos: "Две сақа", tqudyq: "Старый колодец", ttusu: "Снежный спуск", tbori: "Волчья ночь", tjaltar: "Круг", ttoqta: "Подземная кузница", tqait: "Долина эха", tmonshaq: "Бусины", tqosu: "Два в одно", ttekemet: "Текемет", taina: "Зеркала", tmuz: "Каток", taryq: "Арық", tsheber: "Мастерская", tsyzba: "Нарисуй дорогу", tjuk: "Вьюк на верблюде", tbaliq: "Зимняя рыбалка", tjospar: "План батыра", tqamal: "Железная крепость", tdos: "Кого позвать?", tshoiyn: "Шойынқұлақ", tushu: "Возвращение", /*names*/ };
    $("total").textContent = tr("{0} из {1}", total(), LEVELS.length * 3); $("menu").dataset.pane = pane; $("pt").textContent = tr(PANES[pane] || ""); for (const [id, p] of [["hm", "home"], ["lv", "solo"], ["row", "solo"], ["solo", "solo"], ["friends", "pals"], ["arcs", "arc"]]) $(id).hidden = pane !== p || id === "solo" && !Online;
    { const i = onward(), on = !fresh9() && save.stars.some(Boolean) && !save.stars[i]; $("gon").hidden = !on; $("hm").classList.toggle("six", on); if (on) { $("gons").textContent = `${i + 1}. ${tr(LEVELS[i].name)}`; $("gon").onclick = () => { press1(); start(i); }; } } $("first").hidden = !fresh9(); $("hm").classList.toggle("first", fresh9()); $("sm1").textContent = BOOKS[5] && !save.tips.road && save.stars[3] ? tr("Новая история: Ер Төстік") : BOOKS[4] && !save.tips.games && save.stars[3] ? tr("Новая история: Страна игр") : BOOKS[3] && !save.tips.city && save.stars[3] ? tr("Новая история: ночной Алматы") : save.stars[n] || !$("gon").hidden ? tr("{0} уровней и соперники", LEVELS.length) : tr("Дальше: {0}", `${n + 1}. ${tr(LEVELS[n].name)}`); if (Online) Online.chips(); else { $("sm2").textContent = tr("На сайте игры"); $("sm3").textContent = tr("Сақа разных цветов"); }
    if (pane === "solo") openRoad(names, from9 !== "solo"); else { if (page < 0) shown9 = page = pageOf(n); part(bookOf(page)); }
    if (Online && pane === "home") Online.mailTip(); Fx.menu(); Arc.stop(); if (pane === "arc") Arc.list(); measure();
  }
/*map.js*/
  function open(i, title, run) {                             // i: a level's number, or a whole level made for friends
    Snd.hush(); if (rep) repStop(); best = null; trek = run || null; level = typeof i === "number" ? i : -1; M = new Match(i); if (M.L.goal === "hat" || M.L.game) { M.seed = Math.floor(Math.random() * 2e9); M.air(); } Oyin.fresh(); caps = null; M.log = []; mode = "game"; sx = 0; lesson = i === 0 && !save.stars[0]; teach = 0; $("say").classList.remove("on", "ata"); ghosts = []; dust = []; floats = []; saka = null; halt = slow = aside = mist = 0; wish2 = twist = wish3 = lob = warned = false; guide = null; prey = null; rim = M.T.R; bird = null;
    show("menu", false); show("hud", true); show("over", false); show("sheet", false); show("again", level >= 0); show("emob", !!net && !net.watch); show("emos", false); { const on = !!(M.L.hard || M.L.wind || M.L.mix || M.L.gold || M.L.side || M.L.goal || M.L.bag || M.L.boss || M.L.game); time = M.L.clock || 0; show("air", on); app.classList.toggle("hard", on); show("wind", !!M.L.wind); $("tick").hidden = !M.L.hard && !M.L.clock; } shown = -1; $("name").textContent = title; Gem.start(); $("name").classList.toggle("lw", W < 480 && title.split(/[ -]/).some(w => w.length > (W < 340 ? 7 : 10))); $("name").classList.remove("l3"); if ($("name").offsetHeight > 40) $("name").classList.add("l3"); dress(); measure(); Fx.opened(); Fx.then(() => goalCard(true)); stones = false; if (!M.L.goal && !M.L.trek && !M.L.boss && !M.L.rule && !M.L.game) say(tr(M.L.tip), 5200);
  }
  /* what the level asks for: in big letters before the first throw, then as a chip under the score */
  const GOAL = { lit: "В луче света", tower: "Построить башню", ladder: "Этаж за этажом", menu: "Заказы гостей", rails: "Для поезда", style: "Со стилем", bank: "Сначала стена", paint: "Закрасить круг", stay: "Удержаться в круге", sym: "Сохранить узор", kosh: "Своей дорогой", aim: "Встать на мишень", even: "Чаши вровень", wake: "Разбудить всех", gol: "Забить в ворота", fold: "Загнать в круг", one: "Один бросок", white: "Не тронь белого", order: "По порядку", twins: "Близнецы", pairs: "По двое", exact: "Ровно столько", clean: "Без промаха", kazan: "В казан", rico: "Рикошет", hat: "Где золотой?", clock: "На время", boss: "Великан", keep: "Не разбей кувшин" };
  /* what the chip says while such a level is played */
  const ASK = { kosh: "Каждого в свою сторону", aim: "Остановиться на мишени", wake: "Коснуться, но не выбить", gol: "Только мяч и только в ворота", fold: "Асыки внутрь", twins: "Пара только вместе", pairs: "Не меньше двух сразу", exact: "Ровно {1}, не больше", clean: "Промах, и сначала", kazan: "Только в казан", rico: "Золотого не трогать", hat: "Следите за золотым", clock: "Часы идут", keep: "Кувшины не бить", boss: "Осталось выбить: {2}" };
  /* the card of a rule stands above the buttons with the tricks */
  function clearCard() { const c = $("goalc"); c.style.top = ""; if (c.hidden || !V || app.classList.contains("wide")) return; const top = px(0, M.L.R + (M.L.line - M.L.R) * .52)[1] - 46 - c.offsetHeight; if (M.L.gold && top < H / 2) c.style.top = Math.max(118, top) + "px"; }
  function goalCard(on) { if (!on) show("how", false); else if (M && M.L.game) return void (net && net.watch || Oyin.how(help)); const R = on && M && M.L.rule; if (R) { show("goalc", true); $("goalt").textContent = tr(RULE[R]); $("goalp").textContent = tr(M.L.tip).replace(/ (\S+)$/, "\u00a0$1"); clearCard(); return; } const k = on && M && (M.L.goal || M.L.boss && "boss" || M.L.trek); show("goalc", !!k); if (k) { $("goalt").textContent = M.L.trek ? tr("Поле {0}", trek.n + 1) : tr(M.L.once && k === "kazan" ? "В лунки" : GOAL[k]); $("goalp").textContent = M.L.trek ? Online.marchTip(M.L) : tr(M.L.tip); } }
  function retry() {                                   // «Один бросок»: the next try begins at once, from the same place
    const n = (M.tries || 1) + 1; M = new Match(level); M.tries = n; M.log = []; ghosts = []; saka = null; rim = M.T.R; dress(); hud(); turn(); dirty = true;
  }
  /* The story: before a level that brings something new the grandfather says a few words. Once for each player, also when the level was won before the tales came. On every other start he only says a word in a bubble */
  function start(i, show1) {
    pane = "solo"; const list = []; if (!save.quiet && !show1) { if (i < WAY && !save.tales.includes(1)) list.push(1); if (i && (Story.tale(i + 1) || Scenes.S[i + 1]) && !save.tales.includes(i + 1)) list.push(i + 1); }
    const go = () => { const l = list.shift(); if (l) tell(l, go); else begin(i, show1); }; go();
  }
  function tell(l, then) {                             // then: what comes after it; without it the tale is only read again
    if (Scenes.S[l]) return Neon.play(l, then); const t = Story.tale(l), name = two([t.ru[0], t.kk[0]]), text = two([t.ru[1], t.kk[1]]), v = $("tv"), last = l === END || l === HOME || l === FIN; if (then) { Snd.hush(); show("over", false); for (const b of ["left", "right", "lob", "curl", "lock", "kind"]) show(b, false); goalCard(false); }
    $("tt").textContent = name; $("tx").textContent = text; v.hidden = !t.verse; if (t.verse) { v.children[0].textContent = t.verse.join("\n"); v.children[1].textContent = tr(t.mean); v.children[1].hidden = save.lang === "kk"; v.children[2].textContent = tr("Абай Құнанбайұлы") + (t.from === "Абай" ? "" : ", " + (typeof t.from === "number" ? tr("«Слова назидания», слово {0}", t.from) : tr(t.from))); }
    const c = $("tpic"); Story.paint(c, l, t.look, Art, save.dye); $("tgo").textContent = tr(!then ? "Закрыть" : last ? "Спасибо, аташка" : t.look === "play" ? l === 212 ? "Сыграть с Ерсіном" : "Сыграть с аташкой" : "Дальше"); $("tno").hidden = !then || last;
    const done = quiet => { Snd.tap(); show("tale", false); if (!save.tales.includes(l)) save.tales.push(l); if (quiet) save.quiet = true; keep(); if (then) then(); }; $("tgo").onclick = () => done(); $("tno").onclick = () => { done(true); };
    show("tale", true); $("tale").scrollTop = 0; $("tgo").focus({ preventScroll: true }); if (then) Snd.tap();
  }
  function tales() {                                   // all the tales heard so far
    const B = $("tales"), n = next(), at1 = l => l === END ? WAY : l === HOME ? HOMEL : l === FIN ? HOMEL + 100 : l > 900 ? Neon.after(l) - .5 : l;      // which level a tale stands by; the scenes come after the last hundred
    const heard = l => l > HOMEL + 100 && l < HOME || l > FIN ? Neon.heard(l) : save.tales.includes(l) || l === 1 || (l === END || l >= HOME ? save.stars[at1(l) - 1] : l <= n || save.stars[l - 1]);
    const ALL = Story.TALES.map(t => t[0]).concat(BOOKS[3] ? Neon.list() : []), parts = BOOKS.map(([a, b], i) => { const c = i === 0 ? 4 : i === 3 ? 4 : i === 4 ? Math.ceil((b - a) / 28) : i === 5 ? Math.ceil((b - a) / 20) : 2, l = i === 1 ? 56 : i === 5 ? 20 : i >= 3 ? 24 : Math.round((b - a) / c); return Array.from({ length: c }, (_, k) => [a + k * l, k === c - 1 ? b : a + (k + 1) * l]); });
    const inside = ([a, b]) => ALL.filter(l => at1(l) > a && at1(l) <= b);
    if (!part9) { const l = onward(), i = BOOKS.findIndex(b => l < b[1]); part9 = [i, parts[i].findIndex(q => l < q[1])]; const flat = parts.flatMap((q, b) => q.map((w, k) => [b, k])), at = flat.findIndex(q => q[0] === part9[0] && q[1] === part9[1]), back = q => inside(parts[q[0]][q[1]]).some(heard); if (!back(part9)) part9 = flat.slice(0, at).reverse().find(back) || part9; } const [bk, pt] = part9; B.textContent = "";
    const s = document.createElement("button"); s.className = "sw"; s.setAttribute("aria-pressed", !save.quiet); s.innerHTML = `<span>${tr("Показывать перед уровнями")}</span><i>${yes9(!save.quiet)}</i>`; s.onclick = () => { Snd.tap(); save.quiet = !save.quiet; keep(); tales(); }; B.append(s);
    const go = (i, k) => () => { Snd.tap(); part9 = [i, k]; tales(); }, row1 = document.createElement("div"), row2 = document.createElement("div"); row1.className = "bks"; row2.className = "seg";
    BOOKS.forEach(([a, b], i) => { const e = document.createElement("button"), l = inside([a, b]); e.setAttribute("aria-pressed", i === bk); if (i >= 3) e.className = i === 5 ? "neo toy tal" : i === 4 ? "neo toy" : "neo"; const sum = `${l.filter(heard).length}/${l.length}`; e.innerHTML = i >= 3 ? `<b>${tr(i === 5 ? "Дорога Ер Төстіка" : i === 4 ? "Страна игр" : "Ночной Алматы")}</b><em>${sum}</em>` : `<b>${a + 1}–${b}</b><small>${sum}</small>`; const k = parts[i].findIndex(q => inside(q).some(l => !heard(l))); e.onclick = go(i, k < 0 ? 0 : k); row1.append(e); });
    parts[bk].forEach(([a, b], k) => { const e = document.createElement("button"); e.setAttribute("aria-pressed", k === pt); e.textContent = bk >= 3 ? k + 1 : `${a + 1}–${b}`; if (bk >= 3) e.setAttribute("aria-label", tr(bk >= 4 ? "Часть {0}" : "Сезон {0}", k + 1)); e.onclick = go(bk, k); row2.append(e); }); B.append(row1, row2);
    if (bk >= 3) { const h = document.createElement("h3"); if (bk >= 4) h.className = "toy"; h.textContent = `${tr(bk >= 4 ? "Часть {0}" : "Сезон {0}", pt + 1)}. ${two(Scenes.SEASONS[pt + (bk - 3) * 4])}`; B.append(h); }
    const all = inside(parts[bk][pt]), open = all.filter(heard);
    for (const l of open) { const b = document.createElement("button"), k = document.createElement("b"); k.textContent = l === END || l >= HOME ? "★" : l; b.append(k, bk >= 3 ? Neon.name(l) : (t => two([t.ru[0], t.kk[0]]))(Story.tale(l))); b.onclick = () => { Snd.tap(); tell(l); }; B.append(b); }
    if (open.length < all.length) { const p = document.createElement("p"); p.textContent = tr("Открыто {0} из {1}. Новые рассказы ждут на следующих уровнях.", open.length, all.length); B.append(p); }
  }
  let part9 = null;                                    // the opened part of the list of tales: [book, page]
  let pics = 0, picsG = 0, picsC = 0, picsJ = 0, held9 = 0;                             // the sheet of the third hundred comes last: these levels wait for it a moment, at most three seconds
  function begin(i, show1) {
    if (save.at !== i) { save.at = i; keep(); }
    if ((i >= HOMEL && i < HOMEL + 100 && !pics && GFX.third || inCity(i + 1) && i < HOMEL + 200 && !LEVELS[i].game && !picsC && GFX.city || LEVELS[i].game && !picsG && GFX.oyin || i >= HOMEL + 300 && !picsJ && GFX.jol) && held9++ < 25) { const was = held9; return void setTimeout(() => { if (held9 === was && mode === "menu" || held9 === was && M) begin(i, show1); }, 120); } held9 = 0;
    help = !!show1; net = day = bot = trek = null; pane = "solo"; page = pageOf(i); spot = i; open(i, `${i + 1}. ${LEVELS[i].duel && !LEVELS[i].foe ? tr("Дуэль: {0}", tr(LEVELS[i].name)) : tr(LEVELS[i].name)}`); hud(); teach = lesson || learn && !i ? 1 : 0; lesson = !!teach; learn = false; turn(); if (teach) teacher(); else if (!save.quiet && !M.L.game) voice(inCity(i + 1) ? Neon.greet(i + 1, ++visits) : Story.greet(i + 1, ++visits, two), M.L.goal === "hat" ? tr("Запомните, где золотой") : M.L.goal || M.L.boss ? "" : tr(i === 1 && !save.stars[1] ? "Стрелки по бокам сдвигают сақа вдоль линии" : M.L.tip), M.L.goal === "hat" ? 3000 : 5600, inCity(i + 1) ? "talk" : "", inCity(i + 1) ? Neon.speaker(i + 1) : "");
  }
  /* the first lesson: he leads the hand through the first throws. Nothing is blocked, and a throw may go wrong like any other */
  let teach = 0, learn = false, visits = 0, taughtAt = "";
  function teacher(out) {
    const L = { pull: ["Нажми на поле и потяни вниз, к себе", "Смотри на палец, он показывает"], more: ["Тяни дальше", "Чем дальше тянешь, тем сильнее бросок"], side: ["Веди прямо к себе", "Линия должна смотреть на асыки"], go: ["Хорошо! Теперь отпусти", ""], hit: ["Есть! Асык за кругом, он твой", "За это ещё бросок, теперь с края круга"], miss: ["Не вылетел, вернётся на место", "Тяни сильнее, броски ещё есть"], near: ["Ещё раз: потяни и отпусти", ""] };
    const k = out || (!drag && !pow ? M.near ? "near" : "pull" : Math.abs(ang) > .32 ? "side" : pow < .45 ? "more" : "go"); if (k === taughtAt) return; taughtAt = k; voice(tr(L[k][0]), L[k][1] && tr(L[k][1]), 60000, k === "pull" ? "tell" : "talk");
  }
  function dress() { for (const b of M.T.bones) if (b.roll === undefined) { b.roll = 9; b.home = true; b.ph = 0; b.z = 0; b.dye = b.khan || b.gold ? "gold" : b.white ? "white" : b.boom ? "boom" : M.L.goal === "twins" ? "t" + b.num : M.L.goal === "sym" ? "t" + b.num : M.L.goal === "kosh" ? b.num === 1 ? "t4" : "t1" : M.L.goal === "even" ? b.num === 1 ? "t1" : "t3" : b.pole ? b.pole === 1 ? "p1" : "p2" : M.L.goal === "menu" ? ["t1", "t2", "t4"][b.num - 1] : save.set; } }
  function hud() {
    const L = M.L, pip = (n, of, c) => Array.from({ length: of }, (_, k) => `<i class="${c}${k < n ? " on" : ""}"></i>`).join("");
    const a = Math.max(0, net && !rep ? net.me : me()), b = 1 - a, eye = net && net.watch, four = net && !rep && net.view && net.view.team;
    if (L.game) return Oyin.hud(); if (Neon.hud()) return;
    const row2 = k => M.last && M.turn === k && !M.over ? `<span class="fin">${tr("Последний ход: нужно {0}", M.score[1 - k] - M.score[k] + 1)}</span>` : pip(M.score[k], L.duel, "b");
    if (L.duel) $("goal").innerHTML = `<div class="side ${M.turn === a ? M.last && !M.over ? "act last" : "act" : ""}"><b>${eye && M.kinds[0] !== "usual" ? `<i class="kd">${kindPic(M.kinds[0])}</i>` : ""}${eye ? esc(net.names[0]) : four ? `<em>${esc(Online.sideNames(net.view, a, true))}</em>` : tr("Вы")} ${M.score[a]}</b><p>${row2(a)}</p></div><div class="side foe ${M.turn === b ? M.last && !M.over ? "act last" : "act" : ""}"><b>${M.score[b]} ${four ? `<em>${esc(net.foe)}</em>` : esc(eye ? net.names[1] : foeName())}${M.kinds[b] !== "usual" ? `<i class="kd" title="${tr(KIND[M.kinds[b]][0])}">${kindPic(M.kinds[b])}</i>` : ""}</b><p>${row2(b)}</p></div>`;
    else if (L.goal === "one") $("goal").innerHTML = `<div class="side"><b>${tr("Одним броском: {0}", M.need)}</b><p>${pip(M.score[0], M.need, "b")}</p></div><div class="side foe"><b>${tr("Попытка {0}", M.tries || 1)}</b><p>${pip(M.throws, 1, "s")}</p></div>`;
    else if (L.attack) $("goal").innerHTML = `<div class="side"><b>${tr("Очки: {0}", M.points)}</b><p>${pip(M.khans, M.kings, "b khan")}${pip(M.score[0] - M.khans, M.need - M.kings, "b")}</p></div><div class="side foe"><b>${tr("Броски: {0}", M.throws)}</b><p>${pip(M.throws, Math.max(L.throws, M.throws), "s")}</p></div>`;
    else if (L.boss) $("goal").innerHTML = `<div class="side"><b>${tr("Великан: {0} из {1}", M.score[0], M.need)}</b><p>${pip(M.score[0], M.need, "b khan")}</p></div><div class="side foe${L.breath ? " cnt" : ""}"><b>${L.breath ? tr("Силы: {0}%", Math.round(M.breath / L.breath * 100)) : tr("Броски: {0}", M.throws)}</b><p>${L.breath ? breathBar(M.breath / L.breath) : pip(M.throws, Math.max(L.throws, M.throws), "s")}</p></div>`;
    else $("goal").innerHTML = `<div class="side"><b>${tr(Neon.LABEL[L.goal] ? Neon.LABEL[L.goal] : L.goal === "aim" ? "Мишени: {0} из {1}" : L.goal === "wake" ? "Разбудить {0} из {1}" : L.goal === "fold" ? "В загоне {0} из {1}" : L.goal === "gol" ? "Забить {0} из {1}" : L.goal === "kazan" ? L.once ? "В лунках {0} из {1}" : "В казане {0} из {1}" : "Выбить {0} из {1}", Math.min(M.score[0], M.need), M.need)}</b><p>${pip(M.khans, M.kings, "b khan")}${pip(M.score[0] - M.khans, M.need - M.kings, "b")}</p></div><div class="side foe cnt"><b>${L.breath ? tr("Силы: {0}%", Math.round(M.breath / L.breath * 100)) : tr("Броски: {0}", M.throws)}</b><p>${L.breath ? breathBar(M.breath / L.breath) : pip(M.throws, Math.max(L.throws, M.throws), "s")}</p></div>`;
  }
  const breathBar = k => `<span class="br"><span style="width:${Math.max(0, Math.min(100, k * 100))}%" class="${k < .3 ? "low" : ""}"></span></span>`;
  const wing = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12 6l6 6-6 6"/></svg>';
  /* what is special about this throw: its name stays at the top, a longer line says it once when it begins */
  const MOOD = { fog: ["Туман", "Туман: асыки видно три секунды, запомните места"], eagle: ["Беркут: +1 очко", "Беркут: выбейте асык под ним, и получите лишнее очко"], ring: ["Круг уже", "Круг стал уже: асыки ближе к краю"], alshy: ["Алшы: сильнее", "Алшы: сақа бьёт сильнее"], buk: ["Бүк: точнее", ""] };
  function chip() {
    const G = M.L.goal; $("tipb").hidden = !(G === "one" && fails[level] > 2 && !help);
    if (M.L.game) return Oyin.chip($("mood")); if (Neon.chip($("mood"))) return;
    if (M.L.bag) { const e = $("mood"), k = M.L.bag[M.count % M.L.bag.length]; e.hidden = false; e.dataset.k = "bag"; e.textContent = tr("Сақа: {0}", tr(KIND[k][0]).toLowerCase()); return; }
    if (G === "even") { const e = $("mood"), p = M.pan[M.turn]; e.hidden = false; e.dataset.k = p[0] === p[1] ? "even" : "even1"; e.innerHTML = `${tr("Чаши")} <i class="pn a">${p[0]}</i> : <i class="pn b">${p[1]}</i>`; return; }
    if (G === "sym") { const e = $("mood"); e.hidden = false; e.dataset.k = "order"; e.textContent = M.pair ? tr("Теперь пара: номер {0}", M.pair) : tr("Любой, потом его пара"); return; }
    if (M.L.moon && !G) { const e = $("mood"), l = M.L.moon, q = l[(M.shots + (M.near ? 0 : 1)) % l.length]; e.hidden = false; e.dataset.k = "moon"; e.textContent = tr(q < .9 ? "Дальше: маленькая" : q < 1.1 ? "Дальше: обычная" : "Дальше: большая"); return; }
    if (G === "gol") { $("mood").hidden = true; return; } if (ASK[G] || M.L.boss) { const e = $("mood"), k = G || "boss"; e.hidden = false; e.dataset.k = k; e.textContent = tr(k === "fold" && M.T.bones.some(b => b.white) ? "Волка не пускать" : k === "wake" && M.T.bones.some(b => b.white) ? "Малыша не будить" : M.L.once && G ? "Только в лунки" : ASK[k], 0, M.need, M.need - M.score[0]); return; }
    if (G) { const e = $("mood"); e.hidden = false; e.dataset.k = G; e.textContent = tr(G === "order" ? "По порядку: дальше {0}" : G === "white" ? M.L.egg ? "Яйцо остаётся в гнезде" : "Белый остаётся в круге" : "Один бросок", M.score[0] + 1); return; }
    const e = $("mood"), k = M.ev || (M.L.side ? M.grip || "none" : ""), R = M.L.rule; e.hidden = !k && !R; if (R && (!k || R === "ret")) { e.hidden = false; e.dataset.k = R === "ret" ? "order" : R === "aq" ? "white" : "rule"; e.textContent = R === "ret" ? tr("Дальше {0}", M.next) : tr(RULE[R]); return; } if (!k) return; e.dataset.k = k; e.textContent = tr(k === "none" ? "Обычный бросок" : MOOD[k][0]);
  }
  function air() {                                     // the wind of this throw
    chip(); show("wind", !!(M.L.wind || M.breeze)); if (!M.L.wind && !M.breeze) return; const w = M.breeze, e = $("wind"); e.className = w < 0 ? "l" : ""; e.innerHTML = `<span>${tr(w ? "Ветер" : "Штиль")}</span>` + wing.repeat(Math.abs(w));
    e.setAttribute("aria-label", w ? tr(w < 0 ? "Ветер влево, сила {0} из 3" : "Ветер вправо, сила {0} из 3", Math.min(3, Math.abs(w))) : tr("Ветра нет"));
  }
  /* seconds left for the throw. In a duel with a friend the server keeps the time, against a bot the game does */
  const left = () => !M || !M.L.hard ? null : net ? net.until && (state === "aim" || state === "net") ? (net.until - Date.now()) / 1000 : null : state === "aim" ? 15 - (clock - t0) : null;
  let time = 0;                                        // «На время»: seconds left, they run only while the player aims
  function hurry(dt) {
    if (state === "aim" && $("goalc").hidden) time -= dt; const n = Math.max(0, Math.ceil(time)); if (n !== shown) { shown = n; $("tick").textContent = n; $("tick").className = n < 11 ? "low" : ""; if (n && n < 6 && state === "aim") Snd.tap(); }
    if (time <= 0 && state === "aim") { M.over = "lose"; M.fault = "time"; drag = null; pow = 0; for (const b of ["left", "right"]) show(b, false); state = "wait"; t0 = clock; knob(); }
  }
  function tick() {
    const v = left(); if (v === null) { if (shown >= 0 && M && M.L.hard) { shown = -1; $("tick").className = "off"; } return; }
    const n = Math.max(0, Math.min(15, Math.ceil(v))); if (n !== shown) { shown = n; $("tick").textContent = n; $("tick").className = n < 6 ? "low" : ""; if (n && n < 6 && state === "aim") Snd.tap(); }
    if (v > 0) return;
    if (state === "net") { if (v < -2.2) Online.late(); return; }
    if (pow > 0 && (drag || ctrlKeys || locked)) { drag = null; return fire(); }          // already pulled back: the сақа flies as it is
    drag = null; pow = 0; if (net) { state = "net"; show("left", false); show("right", false); say(tr("Время вышло, ход переходит")); return Online.late(); }
    M.log.push({ late: 1 }); M.pass(); if (M.over) { state = "wait"; t0 = clock; } else { turn(); say(tr("Время вышло, ход переходит")); }
  }
  let sayT = 0, sayMs = 0; let heldSay = null; function say(text, ms = 2600) { if (M && M.L.net && !$("how").hidden) { heldSay = [text, ms]; return; } $("sayt").textContent = text; if (mode === "game" && !app.classList.contains("wide")) { const e = $("air").hidden ? $("goal") : $("air"), b = Math.round(e.getBoundingClientRect().bottom - app.getBoundingClientRect().top) + 8; $("say").style.top = b > ($("air").hidden ? 126 : 172) && b < H / 2 ? b + "px" : ""; } else $("say").style.top = ""; $("say").classList.remove("ata"); $("say").classList.add("on"); sayMs = ms; said(); }
  const said = () => { clearTimeout(sayT); if (!Fx || !Fx.staged()) sayT = setTimeout(() => $("say").classList.remove("on"), sayMs); };      // while somebody is coming in, the words wait

  /* the grandfather speaks: his face, what he says and, under it, what the level is about */
  let faced = "";
  function voice(line, tip, ms, look, who) { say("", ms); const b = document.createElement("b"); b.textContent = line; $("sayt").append(b, tip || ""); $("say").classList.add("ata"); const f = (who || "") + (look || "talk"); if (faced !== f) { faced = f; who ? Neon.face($("sayf"), who, look || "talk") : Story.face($("sayf"), look || "talk"); } }

  /* ---------- the turn ---------- */
  /* the сақа is chosen until the first throw of a game. The level of the day and tournaments are the same for everybody: the usual one */
  const swap = () => !!bot || !!net && Online.kinds();      // in a duel another сақа may be taken before every throw of one's own
  const canKind = () => !!M && mode === "game" && !M.L.game && !M.L.bag && (!M.mine || swap()) && !day && M.turn === me() && (net ? Online.kinds() : bot || trek || level > 1);
  function take() { if (M.mine && !swap() || M.turn !== me()) return; M.kinds[me()] = canKind() && !(help && M.L.sol) ? save.kind : "usual"; M.air(); }
  function kindBtn() { const on = state === "aim" && canKind(), b = $("kind"), k = M ? M.kinds[me()] : "usual"; show("kind", on); if (on) { show("air", true); app.classList.add("hard"); b.className = "soft" + (M.L.wind || !$("mood").hidden || !$("tipb").hidden || M.mine ? " slim" : "") + (save.tips.kind || level >= 0 && level < 4 || trek ? "" : " hint"); b.innerHTML = kindPic(k) + `<span>${tr(KIND[k][0])}</span>`; b.setAttribute("aria-label", tr("Сақа: {0}. Выбрать другую", tr(KIND[k][0]))); } }
  function kindSheet() {
    $("st").textContent = tr("Какой сақа бросать"); for (const e of ["help", "today", "dyes"]) $(e).hidden = true; const B = $("kinds"); B.hidden = false; B.textContent = "";
    for (const k in KIND) { const b = document.createElement("button"); b.setAttribute("aria-pressed", M.kinds[me()] === k); b.innerHTML = `${kindPic(k)}<span><b>${tr(KIND[k][0])}</b><small>${tr(KIND[k][1])}</small></span>`; b.onclick = () => { Snd.tap(); save.kind = k; keep(); show("sheet", false); if (M && canKind()) { help = help && !M.L.sol; guide = help ? { n: 0, best: null } : null; take(); kindBtn(); dirty = true; } }; B.append(b); }
    B.insertAdjacentHTML("beforeend", `<p>${tr(swap() ? "Менять можно перед каждым своим броском. Соперник тоже может." : "Менять можно до первого броска. Звёзды и очки за любую одинаковые.")}</p>`); const h = document.createElement("h3"), w = document.createElement("div"); h.textContent = tr("Как она выглядит"); w.className = "looks"; for (const d of DYE.filter(has)) { const b = document.createElement("button"); b.setAttribute("aria-pressed", save.dye === d[0]); b.setAttribute("aria-label", tr(d[2])); b.append(pic("buk", d[0], 120)); b.onclick = () => { Snd.tap(); save.dye = d[0]; keep(); if (saka && state === "aim") saka.dye = d[0]; for (const x of w.children) x.setAttribute("aria-pressed", x === b); dirty = true; }; w.append(b); } B.prepend(h, w); if (tricky() && !M.mine) { const t = document.createElement("button"); t.className = "big"; t.textContent = tr("Сменить приёмы"); t.onclick = () => { Snd.tap(); trickSheet(); }; B.prepend(t); } show("sheet", true); save.tips.kind = 1; keep(); kindBtn(); $("close").focus({ preventScroll: true });
  }
  $("kind").onclick = () => { Snd.tap(); if (state === "aim" && canKind()) { drag = null; pow = 0; kindSheet(); } };
  /* Приёмы: the two a player has brought stand at the edges of the field; a press arms one for the coming throw */
  let stones = false; const tricky = () => !!M && !!M.L.gold && M.fair && mode === "game" && !rep && (!!bot || !!net && !net.watch), brought = () => net && net.view && net.view.tk && M.mine ? net.view.tk : Asyk.picked(save.tk);
  function trickBtns() { const on = state === "aim" && M && M.turn === me() && tricky() && !locked, l = on ? brought() : []; for (let i = 0; i < 2; i++) { const b = $("tr" + i), k = l[i]; show("tr" + i, on); if (!on) continue; const gone = M.used[me()].includes(k); b.innerHTML = trickPic(k) + `<span>${tr(TRICK[k][0])}</span>`; b.classList.toggle("gone", gone); b.setAttribute("aria-pressed", M.tk === k); b.setAttribute("aria-label", tr("Приём: {0}. {1}", tr(TRICK[k][0]), tr(gone ? "Уже был в этой партии" : TRICK[k][1]))); } }
  function arm(k) { M.arm(k); if (saka) saka.k = 1.22 * (M.L.saka || 1) * (k === "dau" ? 1.4 : 1); air(); dirty = true; }
  for (const i of [0, 1]) $("tr" + i).onclick = () => { Snd.tap(); if (state !== "aim" || !tricky()) return; const k = brought()[i]; if (M.used[me()].includes(k)) return say(tr("Этот приём уже был. В следующей партии он вернётся"), 2600); const on = M.tk !== k; arm(on ? k : ""); say(tr(on ? TRICK[k][1] : "Приём убран, бросок обычный"), 2600); knob(); };
  /* which two of the six to bring; the same list stands on the cards before a game and in a sheet over the field */
  function picker(then) {
    const box = document.createElement("div"); box.className = "tks"; const draw = () => { box.textContent = ""; const l = Asyk.picked(save.tk); for (const k of Asyk.TRICKS) { const b = document.createElement("button"); b.setAttribute("aria-pressed", l.includes(k)); b.innerHTML = `${trickPic(k)}<span><b>${tr(TRICK[k][0])}</b><small>${tr(TRICK[k][1])}</small></span>`; b.onclick = () => { Snd.tap(); if (l.includes(k)) return; save.tk = [l[1], k]; keep(); draw(); if (then) then(); }; box.append(b); } }; draw(); return box;
  }
  function trickSheet() {
    $("st").textContent = tr("Ваши приёмы"); for (const e of ["help", "today", "dyes", "tales", "ctabs"]) $(e).hidden = true; const B = $("kinds"), p = document.createElement("p"), ok = document.createElement("button"); B.hidden = false; B.textContent = ""; p.textContent = tr("Берёте два, каждый можно применить один раз за партию. Кнопки будут по краям поля."); ok.className = "big"; ok.textContent = tr("Готово"); ok.onclick = () => { Snd.tap(); show("sheet", false); };
    B.append(p, picker(() => { if (state === "aim") { arm(""); knob(); } }), ok); save.tips.tk = 1; keep(); show("sheet", true); $("close").focus({ preventScroll: true });
  }
  function turn() {
    if (Array.isArray(M.gold) && !M.shone) { M.shone = true; dress(); const [x, y] = M.gold; word = word || tr("Золотой асык! Он стоит 3 очка и не стоит на месте"); floats.push({ x, y: y - 9, l: 1.6, text: tr("Золотой асык!"), c: "#ffd76a" }); puff(x, y, 26, 40); Snd.bonus(); }
    if (net) Online.seat4(); take(); { const s = M.T.rocks.some(q => q.put); if (s !== stones) { stones = s; paint(); if (s) { for (const q of M.T.rocks) if (q.put) puff(q.x, q.y, 14, 30); Snd.rock(120); if (!calm) jolt = .6; } } }
    ang = 0; pow = cur = mist = 0; drag = prey = null; locked = false; twist = wish2 && !M.near; lob = wish3 && !M.near; guide = help && M.turn === me() ? { n: 0, best: null } : null; outs = gain = 0; ctrlKeys = false; air(); if (M.near || M.L.free) sx = 0; if (M.L.game) sx = Math.max(-Oyin.wide(), Math.min(Oyin.wide(), Math.round(sx / Oyin.step()) * Oyin.step()));
    saka = { saka: true, x: sx, y: M.T.lineY(M.near), a: .5, k: 1.22 * (M.L.saka || 1) * (M.T.moon || 1), roll: M.T.lie || 0, ph: 0, z: 0, dye: net && M.turn !== me() ? Online.dyeOf(M.turn) : M.turn !== me() ? foeDye() : save.dye }; if (M.L.game) { const b = Oyin.base(); saka.x = b[0]; saka.y = b[1]; saka.k = b[2]; saka.dumb = Oyin.dumb(); saka.a = .5; saka.vx = saka.vy = 0; }
    const mine = M.turn === me(), slide = mine && level !== 0 && !M.L.fixed && (!M.L.free || M.L.pick) && !(M.L.sway && !M.near && !M.L.game) && !(M.L.game && Oyin.still()); show("left", slide); show("right", slide); place(); hud();
    state = mine ? "aim" : net ? "net" : "think"; ai = null; t0 = clock; dirty = true; knob();
    if (teach && M.log.length) { lesson = true; taughtAt = ""; teacher(M.near ? "hit" : "miss"); } else if (word) { say(word, 3000); word = ""; } else if (!mine) say(M.near ? tr("{0} бросает ещё раз", foeName()) : tr("Ходит {0}", foeName()), 1800); else if (M.near) say(tr("Ещё бросок, теперь с края круга"), 2600); else if (M.L.duel && M.score[0] + M.score[1]) say(tr("Ваш ход"), 1500);
    if (M.last && !M.near) { const n = M.score[1 - M.turn] - M.score[M.turn] + 1; say(net && (net.watch || net.off) ? tr("Последний ход, бросает {0}. Для победы нужно очков: {1}", foeName(), n) : tr(mine ? "Ваш последний ход! Асыки снова в круге, для победы нужно очков: {0}" : "Последний ход соперника. Ему для победы нужно очков: {0}", n), 5000); }
    else if (M.curse && M.curse.on && !M.near && mine) say(tr(M.curse.tas ? "Соперник поставил камни. Бросайте навесом или обойдите" : "Соперник поднял ветер. Цельтесь против него"), 4200);
    else if (M.L.mix && M.ev && !M.near && (mine || M.leg & 1)) say(tr(MOOD[M.ev][1]), 3200);
    if (mine && tricky() && !M.mine && !M.near && !save.tips.tk && !M.L.hard && $("net").hidden) Fx.then(trickSheet);
    if (M.L.goal === "hat" && mine) Fx.then(shuffle);
  }
  const foeDye = () => ["blue", "muiiz", "juldyz"].includes(save.dye) ? "violet" : "blue";
  const swept = () => !!M.L.net && !!M.T.G.tap;      // a throw that a finger still steers on its way is told to the friend when it has ended
  function shoot(a, p, c, l, ink) {
    if (M.L.game && M.T.G.joint && M.turn === me() && !ink) { ink = Oyin.plan(a, p); if (!ink) return; }      // the throws of a plan are gathered first
    if (M.L.game && M.T.G.kit && !ink) ink = Oyin.kit(M.turn !== me());
    if (Online && M.turn === me() && !M.told9 && level >= 0 && !rep && !net && !day && !bot && !trek) { M.told9 = 1; Online.tried(level); }
    if (M.turn === me()) { M.mine = true; if (Online && !rep) Online.mark(day ? "day" : trek ? "trek" : bot ? "bot" : net ? net.view.cup ? "cup" : net.view.team ? "team" : "duel" : "lv"); } goalCard(false); guide = null; if (l && M.turn === me() && !save.tips.lob) { save.tips.lob = 1; keep(); }
    if (locked || teach) $("say").classList.remove("on"); lesson = locked = false; show("left", false); show("right", false); state = "fly"; knob();
    if (M.tk && M.used[M.turn].length < 2) save.tips.tk = 1; const roll = saka.roll, dye = saka.dye; pre = M.turn === me() ? { m: M.dump(), r: where() } : null; const beat = M.L.beat && !M.near, taps = M.L.game && M.turn !== me() && !net && M.T.G.auto ? M.T.simulate(sx, M.near, a, p, c, l, { sd: .03, miss: M.L.slip || 0, rnd: Math.random, led: M.T.G.lead || M.T.G.two ? 1 : 0 }, ink).last : null; M.T.launch(sx, M.near, a, p, c, l, ink); if (M.L.game && (M.T.G.lead || M.T.G.two)) M.T.leads(taps ? taps.way : undefined); saka = M.T.saka; if (beat) Fx.beat(M.T.pulse > 1, M.turn === me()); saka.way = saka.fly || 0; saka.roll = roll; saka.dye = dye; saka.ph = 0; saka.z = 0; saka.air = 1; if (M.L.game) { saka.dumb = Oyin.dumb(); Oyin.flown(); if (M.turn !== me() && taps) M.T.queue = taps.tap; else if (M.turn !== me() && ai && ai.a && ai.a.tap) M.T.queue = ai.a.tap.slice(); }
    t0 = clock; acc = 0; Snd.throw(p); M.log.push(Object.assign(M.T.last, { k: M.kinds[M.turn] }, M.tk ? { tr: M.tk } : {})); if (day) day.shots.push(M.T.last); if (trek) Online.marched(); if (net && M.turn === me() && (!ai || ai.own)) { if (!swept()) Online.sent(M.T.last); else if (!ai) Online.begun(M.T.last); }
    halted = false; if (M.turn === me()) buzz(12);
  }
  /* the twist: press the button, aim as usual and let go, then draw a finger to the side. The arrows and the button «Бросить» do the same without a gesture */
  const canTwist = () => M && !M.L.hop && !!(M.L.curl || !M.L.game && (net || bot || day || next() > 35)) && !rep, taught = () => save.stars[36] > 0 || wish2 && M.log.some(s => s.cur);
  /* «Где золотой?»: first the golden one is shown, then caps come down and change places in pairs, then the throw */
  let caps = null; function shuffle() { state = "mix"; t0 = clock; caps = { down: 0 }; for (const b of M.T.bones) b.at = null; show("left", false); show("right", false); show("kind", false); show("lob", false); show("curl", false); say(tr("Запомните, где золотой"), 1800); place3(0); }
  function place3(t) {
    const B = M.T.bones, H = M.homes, see = M.count ? 1.1 : 1.9, one = Math.max(.34, .62 - M.L.swaps * .03 - M.count * .05), at = M.before.slice(), k = Math.max(0, (t - see - .5) / one), n = Math.min(M.swaps.length, Math.floor(k)); caps.down = Math.max(0, Math.min(1, (t - see) / .35));
    for (let i = 0; i < n; i++) { const [a, b] = M.swaps[i]; [at[a], at[b]] = [at[b], at[a]]; } at.forEach((who, s) => { const b = B.find(q => q.id === who); if (b) { b.x = H[s][0]; b.y = H[s][1]; } });
    if (n < M.swaps.length && k > n) { const u = k - n, e = u * u * (3 - 2 * u), [a, b] = M.swaps[n]; [[a, b, 1], [b, a, -1]].forEach(([p, q, m]) => { const o = B.find(z => z.id === at[p]); if (!o) return; const dx = H[q][0] - H[p][0], dy = H[q][1] - H[p][1], w = Math.sin(e * Math.PI) * .32 * m; o.x = H[p][0] + dx * e - dy * w; o.y = H[p][1] + dy * e + dx * w; }); }
    return k >= M.swaps.length;
  }
  function mixing() { if (!place3(clock - t0)) return; for (const b of M.T.bones) { b.x = b.hx; b.y = b.hy; } state = "aim"; t0 = clock; show("left", true); show("right", true); knob(); say(tr("Где золотой? Бейте по его шапке"), 2600); dirty = true; }
  /* навес: the сақа flies over whatever stands in the way and comes down where the ring is. Softer and less exact than a straight throw */
  const canLob = () => !!M && M.T.high && !!(M.L.curl || M.L.rocks || net || bot || day || trek) && !rep;
  function blocked() {                                 // is a stone on the straight line that is being aimed
    const y = M.T.lineY(M.near), dx = Math.sin(ang), dy = -Math.cos(ang); return M.T.rocks.some(q => { const a = (q.x - sx) * dx + (q.y - y) * dy, b = Math.abs((q.x - sx) * dy - (q.y - y) * dx); return a > 6 && b < q.r + 4.5; });
  }
  function warn() { if (warned || lob || twist || save.tips.lob || !canLob() || !blocked()) return; warned = true; $("lob").classList.add("hint"); say(tr("Камень на пути. Нажмите «Навес», и сақа его перелетит"), 4200); }
  function setLob(on) { lob = wish3 = on; if (on) { twist = wish2 = false; cur = 0; say(tr(M.L.hard ? "Навес: сақа летит выше преград, но бьёт слабее" : "Навес: сақа сядет там, где кольцо. Удар слабее обычного"), 3200); } $("lob").classList.remove("hint"); knob(); dirty = true; }
  /* after three lost tries the game shows a throw that works from here, even a little off: what matters first is how many near misses of it still knock something out, or at least ring the bell, break the wall, push the asyks to the edge. It is looked for a few milliseconds a frame */
  function lead() {
    if (M.L.game) return Oyin.lead();
    const T = M.T, y = T.lineY(M.near), g = guide, S = M.L.sol, live = alive(), want = M.L.goal === "order" && T.bones.find(b => b.num === M.score[0] + 1); if (S && !M.near) { g.n = 60; g.best = { x: S[0], ang: S[1], pow: S[2], lob: false, v: 9 }; }
    const more = () => g.n < 60 || S && !M.near || g.best && g.best.good > 7 ? 60 : 180;      // a hard field is looked over for longer
    for (const t = performance.now(); g.n < more() && performance.now() - t < 5; g.n++) {
      let Q = T; if (live) { T.at = T.clk + 1.5 + Math.random() * 5; Q = T.copy(); T.at = 0; } else if (M.L.gust) { const G = M.L.gust; T.at = (Math.ceil(T.clk / G[0]) + G[1] + .04) * G[0]; Q = T.copy(); T.at = 0; }      // while the wings are up. Things move: a moment is looked for as well
      const bell = M.L.bell && !T.rung && Math.random() < .5 && { x: M.L.bell[0], y: M.L.bell[1] }, b = bell || want && Math.random() < .6 ? bell || want : Q.bones[Math.floor(Math.random() * Q.bones.length)], up = canLob() && g.n % 3 === 2, x = M.near ? [0, 8, -8][g.n % 3] : [0, 8, -8, 16, -16, 24, -24][g.n % 7], p = .72 + Math.random() * .28, a = M.L.goal === "bank" ? (Math.random() - .5) * 1.7 : Math.atan2(b.x + (Math.random() - .5) * 5 - x, y - b.y) - T.gx * .0025; let v = (up ? 0 : .5) - Math.abs(x) * .015;
      let good = 0; const see = (d, e) => { const q = Q.simulate(x, M.near, a + d, Math.min(1, p + e), 0, up), w = M.judge(q); v += Math.min(3.5, w) / 2; if (w > 0) good++; else if (!w) { if (q.rung) good += .8; else if (q.broke) v += Math.min(4, q.broke) * .4; v += Math.min(1, q.push) * .5; } }; see(0, 0); see(-.03, 0); see(.03, 0); if (good > 1) { see(-.015, 0); see(.015, 0); see(0, -.05); see(0, .05); see(-.045, 0); see(.045, 0); } v += good * 3; if (!g.best || v > g.best.v) g.best = { x, ang: a, pow: p, lob: up, v, good, at: Q.clk };
    }
    if (g.n < more()) return; const q = g.best; if ((live || M.L.gust) && q.at) T.at = q.at; const c = T.copy(), spots = c.bones.map(b => [b.id, b.x, b.y]); T.at = 0; c.launch(q.x, M.near, q.ang, q.pow, 0, q.lob); g.path = []; for (let i = 0; i < 700 && c.moving() && !c.saka.touched; i++) { c.step(1 / 150); if (i % 5 === 0) g.path.push([c.saka.x, c.saka.y, c.saka.fly > 0 ? 1 : 0]); }
    if (live) { const h = c.bones.find(b => b.direct), w = h && spots.find(s => s[0] === h.id); if (w) g.spot = [w[1], w[2]]; }
    g.done = true; if (q.lob !== lob) $("lob").classList.toggle("hint", q.lob); say(tr(g.spot && M.L.ride ? "Тяните по золотой линии и отпустите, когда асык войдёт в золотое кольцо" : q.lob ? "Нажмите «Навес», встаньте на золотую метку и тяните по золотой линии" : "Встаньте на золотую метку и тяните, пока ваша линия не ляжет на золотую"), 6000); dirty = true;
  }
  function knob() {
    { const up = state === "aim" && M.turn === me() && canLob() && !locked; show("lob", up); $("lob").setAttribute("aria-pressed", lob); if (!up) $("lob").classList.remove("hint"); }
    const mine = state === "aim" && M.turn === me(), on = mine && canTwist(); show("curl", on && !locked); show("lock", on && locked); kindBtn(); trickBtns(); $("curl").setAttribute("aria-pressed", twist); $("curl").classList.toggle("hint", on && !twist && level === 36 && !taught());
    for (const [id, a, b] of [["left", "Сдвинуть сақа влево", "Закрутить влево"], ["right", "Сдвинуть сақа вправо", "Закрутить вправо"]]) { $(id).classList.toggle("spin", locked); $(id).setAttribute("aria-label", tr(locked ? b : a)); }
  }
  function lock(on) { locked = on; cur = 0; if (!on) pow = 0; knob(); dirty = true; if (on) say(tr("Теперь проведите пальцем вбок: туда сақа и повернёт"), taught() ? 1800 : 5000); }
  const turnBy = d => { cur = Math.max(-1, Math.min(1, Math.round((cur + d) * 4) / 4)); Snd.tap(); dirty = true; };
  function shift(d) { if (state === "aim" && locked) return turnBy(d * .25); if (M.L.game) { if (state !== "aim" || Oyin.shift(d) || M.L.free) return; sx = Math.max(-Oyin.wide(), Math.min(Oyin.wide(), sx + d * Oyin.step())); saka.x = sx; Snd.tap(); dirty = true; return; } if (M.L.sway && !M.near) return; if (state === "aim" && level !== 0) { sx = Math.max(-24, Math.min(24, sx + d * 8)); saka.x = sx; Snd.tap(); dirty = true; } }

  function puff(x, y, n, v) {
    if (calm) return; const c = { felt: ["#9fe6d6", "#f8ecd0"], steppe: ["#e8b27a", "#c98a56"], ice: ["#ffffff", "#c9efff"], jailau: ["#d6f29a", "#7fc04b"], sand: ["#fff0c4", "#e2b26c"], night: ["#ffbd7a", "#8d86c9"], charyn: ["#ffc08a", "#b45b3a"], caspi: ["#eafffb", "#e6cf9a"], baikonur: ["#dfe8ff", "#ffc845"], altai: ["#d9f2ff", "#8fb7a8"], burkit: ["#ffe2a6", "#c08a3e"], nauryz: ["#ffe27a", "#ff8a5c"] }[M.L.place] || Lands.LANDS[M.L.place].puff;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = Math.random() * v; dust.push({ x, y, z: 1, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: 8 + Math.random() * 24, r: .25 + Math.random() * .6, o: .8, l: 1, c: c[i % 2] }); }
    if (dust.length > 160) dust.splice(0, dust.length - 160);
  }
  /* splinters: what was hit throws off pieces of its own; they fly on where the blow went */
  const SHARD = { brick: ["#cf9560", "#7d5230"], snow: ["#ffffff", "#9fc0e2"], rock: ["#a9a196", "#57514b"], bone: ["#f6e8c6", "#a88a5c"], jug: ["#c97a4a", "#6d3318"], baursak: ["#e9b25c", "#a8651f"], ice: ["#eafcff", "#7fc4e6"] };
  function shards(kind, x, y, n, v) {
    if (calm) return; const c = SHARD[kind], w = saka ? Math.atan2(saka.vy, saka.vx) : 0; for (let i = 0; i < n; i++) { const a = i % 3 ? w + (Math.random() - .5) * 1.9 : Math.random() * 6.28, s = v * (.35 + Math.random() * .8); dust.push({ x: x + (Math.random() - .5) * 3, y: y + (Math.random() - .5) * 2.4, z: 1 + Math.random() * 3, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: 14 + Math.random() * 30, q: (kind === "bone" ? .35 : .55) + Math.random() * Math.random() * (kind === "brick" || kind === "snow" ? 1.5 : .6), a: Math.random() * 6.28, w: (Math.random() - .5) * 22, s: Math.random() * 6, o: 1.6, l: 1 + Math.random() * .5, c: c[0], d: c[1] }); }
  }
  function roll(b, dt) {
    if (!(b.roll > -1e9)) { b.roll = 9; b.ph = b.ph || 0; b.z = b.z || 0; }      // never a throw that cannot end
    if (b.sunk) { b.sink = Math.min(1, (b.sink || 0) + dt * 4); if (b.pit) { b.x += (b.pit[0] - b.x) * Math.min(1, dt * 14); b.y += (b.pit[1] - b.y) * Math.min(1, dt * 14); } b.z = 0; b.a += dt * 9; b.roll = Math.round(b.roll / 3) * 3; return; }
    const v = Math.hypot(b.vx, b.vy), air = b.fly > 0 && v > 0, per = -b.vx * Math.sin(b.a) + b.vy * Math.cos(b.a);
    if (b.saka) { b.roll = v > 26 || air ? b.rol : b.roll + (Math.round(b.rol / 3) * 3 - b.roll) * Math.min(1, dt * 16); if (air) { const u = 1 - b.fly / b.way; b.z = 1 + 4 * u * (1 - u) * b.way * .24; } else if (v > 26) { b.ph += v * dt * .13; b.z = Math.abs(Math.sin(b.ph)) * Math.min(4.6, v * .027); } else b.z *= Math.max(0, 1 - dt * 12); }      // the rules decide how it turns over
    else if (air) { const u = 1 - b.fly / b.way; b.roll -= v * dt * .5; b.z = 1 + 4 * u * (1 - u) * b.way * .24; }
    else if (v > 26) { b.roll -= per * dt / (4.4 * b.k) / .5236; b.ph += v * dt * .13; b.z = Math.abs(Math.sin(b.ph)) * Math.min(4.6, v * .027); }
    else { const to = Math.round(b.roll / 3) * 3; b.roll += (to - b.roll) * Math.min(1, dt * 16); b.z *= Math.max(0, 1 - dt * 12); }
  }
  let acc = 0;
  function fly(dt) {
    acc += dt; const T = M.T; if (M.L.game) Oyin.lead9(dt);
    while (acc > 1 / 240) {
      acc -= 1 / 240; if (!T.tick()) { acc = 0; break; } if (M.L.game) { for (const e of T.events.splice(0)) Oyin.event(e); continue; }                                     // exactly the same steps as on the server
      for (const e of T.events) {
        if (e.t === "gem") { Gem.hit(e); continue; } if (Neon.event(e)) continue; const G = M.L.goal, no2 = e.t === "out" ? Neon.out(e.b) : undefined, early = e.t === "out" && (typeof no2 === "string" || M.L.rule === "ret" && e.b.num && M.T.bones.some(b => b.num < e.b.num && b.num && !b.out) ||G === "order" && e.b.num !== M.score[0] + gain + 1 || G === "rico" && e.b.khan && e.b.direct || G === "gol" && !e.b.goal || G === "kosh" && (e.b.num === 1 ? e.b.x >= 0 : e.b.x <= 0) || G === "bank" && !T.banked || G === "wake" || G === "kazan" && !e.b.pit || G === "hat" && !e.b.khan || G === "exact" && M.score[0] + gain >= M.need), wait = no2 === null || G === "stay" || G === "paint" || G === "sym" || G === "even" || G === "aim" || G === "twins" || G === "pairs" || M.L.boss && e.t === "out" && !e.b.khan;
        if (e.t === "out" && (e.b.white || early)) { Snd.rock(60); flash = .5; if (no2 !== "") floats.push({ x: e.b.x, y: e.b.y, l: 1.3, text: tr(e.b.white ? "Белый!" : no2 ? no2 : G === "bank" ? "Не от стены!" : G === "kosh" ? "Не туда!" : G === "wake" ? "Слишком сильно!" : G === "gol" ? "Мимо ворот!" : G === "order" || M.L.rule ? "Рано!" : G === "exact" ? "Лишний!" : G === "rico" ? "Сам нельзя!" : "Мимо!"), c: "#ff8a70" }); puff(e.b.x, e.b.y, 8, 26); }
        else if (e.t === "out" && wait) { Snd.out(outs++); flash = .6; puff(e.b.x, e.b.y, 8, 26); }
        else if (e.t === "pit") { Snd.rock(38); puff(e.x, e.y, 7, 16); if (e.b.saka) floats.push({ x: e.x, y: e.y, l: 1.1, text: tr("Провалился!"), c: "#ff8a70" }); }
        else if (e.t === "gate") { Snd.gate(); puff(e.x, e.y, 9, 22); puff(e.to[0], e.to[1], 9, 22); }
        else if (e.t === "brick") { Snd.rock(e.v); puff(e.x, e.y, 14, 34); shards(SHARD[M.L.skin] ? M.L.skin : M.L.skin || M.L.place === "shym" ? "snow" : "brick", e.x, e.y, 13, 34); if (!calm) jolt = .5; }
        else if (["gift", "bell", "jump", "hare", "crack", "note", "gun", "stick", "melt", "zap", "whirl", "shield", "shout"].includes(e.t)) Fx.event(e);
        else if (e.t === "boom") { Snd.boom(); flash = .8; if (!calm) { jolt = 1; const C = ["#ffd23f", "#ff4a2a", "#35c7d6", "#ffffff", "#ff7ac2"]; for (let i = 0; i < 34; i++) { const a = i / 34 * 6.28, s = 16 + Math.random() * 34; dust.push({ x: e.x, y: e.y, z: 3, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: 22 + Math.random() * 40, r: .35 + Math.random() * .7, o: 1, l: 1.2, c: C[i % 5] }); } } }
        else if (e.t === "drum") { Snd.drum(e.v); puff(e.x, e.y, 8, 26); jolt = calm ? 0 : .5; }
        else if (e.t === "out") {
          Snd.out(outs++); struck(120); gain += e.b.khan ? M.worth : e.b.gold ? Asyk.GOLD : 1; flash = 1; if (e.b.gold) { Snd.bonus(); puff(e.b.x, e.b.y, 26, 46); } floats.push({ x: e.b.x, y: e.b.y, l: 1, text: e.b.khan ? (M.worth > 1 ? tr("Хан!") + ` +${M.worth}` : tr("Хан!")) : e.b.gold ? tr("Золотой!") + ` +${Asyk.GOLD}` : net || bot || M.turn ? "+1" : "+100", c: e.b.khan || e.b.gold ? "#ffc845" : M.turn !== me() ? "#9ff0ea" : undefined }); puff(e.b.x, e.b.y, 8, 26);
          if (M.score[M.turn] + gain >= (M.last ? M.score[1 - M.turn] + 1 : M.need) && !calm && !rep) slow = .5;
        } else if (e.t === "land") { Snd.rock(46); saka.ph = 0; puff(e.x, e.y, 12, 30); if (!calm) jolt = .35; }
        else { (e.t === "rock" ? Snd.rock : Snd.clack)(e.v); struck(e.v); puff(e.x, e.y, Math.min(9, 2 + e.v / 16), 8 + e.v * .22); if (e.v > 55) shards(e.t === "rock" ? "rock" : "bone", e.x, e.y, Math.min(5, 1 + Math.floor(e.v / 45)), 12 + e.v * .16); if (e.v > 90 && !calm) jolt = Math.min(1, e.v / 170); Fx.hit(e); }
      }
      T.events.length = 0;
    }
    if (M.L.game) { Oyin.spin(dt); if (!T.moving()) land(); return; }
    for (const b of T.all()) roll(b, dt);
    if (T.n >= 2160 || !T.moving() && T.all().every(b => Math.abs(b.roll - Math.round(b.roll / 3) * 3) < .12)) land();
  }
  /* the second сақа of the mirror lake: its line while the first one is being aimed */
  const twin1 = a => M.L.twin === 2 ? Object.assign({}, a, { x: M.T.far(a.x, a.ang, a.pow)[0], y: -M.T.R - 9, ang: Math.PI - a.ang, cur: -a.cur, slope: 0 }) : Object.assign({}, a, { x: -a.x, ang: -a.ang, cur: -a.cur, slope: 0 });
  /* the deck leans: the whole picture turns a little with it; for who wants it calm only the streaks show it */
  let leant = 0; function lean() { const t = M && mode === "game" && M.L.tilt, a = t && !calm ? Math.sin(M.T.clk * t[1]) * 2.1 : 0; if (a === leant) return; leant = a; $("c").style.transform = a ? `rotate(${a.toFixed(3)}deg) scale(1.05)` : ""; }
  const olds = () => M.L.echo > 1 ? M.T.prevs : M.T.prev ? [M.T.prev] : [], again = (a, s) => { return Object.assign({}, a, { x: s.x, y: M.T.lineY(false), ang: s.ang, pow: s.pow, reach: 24 + 34 * s.pow, hop: s.lob ? M.T.reach(false, s.pow) : 0, lob: s.lob, cur: s.cur, arc: s.cur ? d => M.T.bend(d, s.pow, s.cur) : null, want: 0, shade: 1 }); };
  const spare = () => ghosts.filter(b => b.ball), blow = () => { const G = M.L.gust, t = M.T.clk / G[0]; return t - Math.floor(t) < G[1] ? Math.sign(G[2]) * 3 : 0; };
  const strings = () => { const l = []; for (const [i, j, d] of M.T.ropes) { const a = M.T.bones.find(b => b.id === i), b = M.T.bones.find(b => b.id === j); if (a && b && !a.sunk && !b.sunk) l.push([a, b, d]); } return l; };
  function trail() { const s = saka; if (M.L.face && s) saka = Oyin.seen(s); try { trail0(); } finally { saka = s; } }
  function trail0() {
    if (Fx.trail()) return;
    const c = saka && !calm && TRAIL[saka.dye]; if (!c || state !== "fly" || Math.hypot(saka.vx, saka.vy) < 22 || dust.length > 120) return;
    for (let i = 0; i < 2; i++) dust.push({ x: saka.x + (Math.random() - .5) * 5, y: saka.y + (Math.random() - .5) * 5, z: saka.z + 1 + Math.random() * 2, vx: (Math.random() - .5) * 9, vy: (Math.random() - .5) * 9, vz: 12 + Math.random() * 14, r: .3 + Math.random() * .55, o: .9, l: 1, c: c[Math.floor(Math.random() * c.length)] });
  }
  function land() {
    if (M.L.game) { const who = M.turn, was = M.T.b.map(b => Object.assign({}, b)), last = saka, tell9 = net && who === me() && swept(), r = M.finish(); if (tell9) Online.sent(M.T.last); ghosts = []; saka = M.L.free && !last.sunk && !r.part ? last : null; Oyin.landed(r, who, was); if (who === me()) { save.stat.throws++; keep(); } hud(); state = "back"; t0 = clock; if (r.fresh) paint(); return; }
    if (rep) return shown1(); const T = M.T, who = M.turn, pose = T.pose(), last = saka, hunted = T.bones.find(b => b.id === T.mark);
    for (const b of T.bones) { b.roll = Math.round(b.roll / 3) * 3; b.fx = b.x; b.fy = b.y; b.fa = b.a; b.fr = b.roll; }
    const r = M.finish(); drop = r.set; dress();
    if (r.spoilt) word = tr("Белый вылетел, бросок не в счёт"); else if (r.again) word = tr("Приём сработал: ещё один бросок"); else if (M.L.rule === "ret" && r.wrong && !r.n && !M.over) word = tr("Сейчас очередь номера {0}, остальные вернулись", M.next); if (r.steal) floats.push({ x: 0, y: 8, l: 1.5, text: tr(who === me() ? "Очко соперника ваше!" : "Соперник забрал ваше очко!"), c: "#ffd76a" }); if (drop) { dress(); if (M.L.boss) { paint(); word = tr("Попал! Он меняет защиту. Осталось выбить: {0}", M.need - M.score[0]); } for (const b of M.T.bones) { b.fx = b.hx; b.fy = b.hy; b.fa = b.ha; b.fr = 9; } } if (r.gone.length) { for (const b of r.gone) floats.push({ x: b.x, y: b.y - 5, l: 1.2, text: tr("Уехал!"), c: "#ffb9a8" }); Snd.gate(); } ghosts = r.got.filter(b => !b.mark).concat(r.gone, last).map(b => Object.assign(b, { fade: 0 })); saka = null;
    for (const b of M.T.bones) { b.sink = 0; if (b.fx === undefined) { b.fx = b.x; b.fy = b.y; b.fa = b.a; b.fr = 9; } const tw = Math.PI * 2; b.fa = b.ha + ((((b.fa - b.ha) % tw) + tw * 1.5) % tw) - Math.PI; b.fr = 9 + ((((b.fr - 9) % 12) + 18) % 12) - 6; }
    if (r.alarm && !M.over) word = tr("Сработала тревога, бросок не в счёт"); else if (r.wrong && !M.over) word = M.L.goal === "order" ? tr(r.n ? "Ещё бросок. Дальше номер {0}" : "Сейчас очередь номера {0}, остальные вернулись", M.score[0] + 1) : tr({ sym: "Сначала нужна пара, остальные вернулись", bank: Neon.WRONG.bank, stay: Neon.WRONG.stay, lit: Neon.WRONG.lit, tower: Neon.WRONG.tower, ladder: r.n ? "Этаж готов, лишние вернулись" : Neon.WRONG.ladder, menu: Neon.WRONG.menu, kosh: "Не в свою сторону, асык вернулся", even: "Чаша перевесила, лишний вернулся", wake: "Кто вылетел из круга, снова уснул", twins: "Асык без пары вернулся в круг", pairs: "Один не считается, он вернулся", kazan: M.L.once ? "Мимо лунки: асык вернулся в круг" : "Мимо казана: асык вернулся в круг", rico: "Золотого тронул сақа, он вернулся", hat: "Под этой шапкой был не золотой" }[M.L.goal] || "");
    if ((M.L.goal === "twins" || M.L.goal === "pairs" || M.L.goal === "even" || M.L.goal === "sym") && who === me()) for (const b of r.got) floats.push({ x: b.x, y: b.y, l: 1, text: "+100", c: undefined });
    if (M.L.goal === "fold" || M.L.goal === "wake" || M.L.goal === "aim") for (const b of r.got) { Snd.out(outs++); if (who === me()) floats.push({ x: b.x, y: b.y, l: 1.1, text: "+100", c: undefined }); puff(b.x, b.y, 10, 24); }
    Neon.landed(r, who, last); prey = r.taken; if (r.prey) { floats.push({ x: hunted.x, y: hunted.y - 9, l: 1.35, text: tr(M.L.duel ? "Беркут: +1" : "Ещё бросок!"), c: "#ffd76a" }); if (who === me()) Snd.bonus(); }
    if (who === me() && !Fx.look()) {
      noteBest(r); const s = save.stat; s.throws++; s.out += r.n; s.top = Math.max(s.top, r.n); if (pose === 9) s.alshy++; keep();
      if (r.n > 1) floats.push({ x: 0, y: -4, l: 1.25, big: 1, text: tr(r.n > 2 ? "Керемет!" : "Жақсы!") + " ×" + r.n, c: "#ffd76a" });
      if (pose === 9 && level >= 0) { M.points += 50; floats.push({ x: last.x, y: last.y, l: 1.2, text: tr("Алшы! +50"), c: "#ffd76a" }); Snd.bonus(); } else if (r.bonus) Snd.bonus();
    }
    if (caps) caps.down = 0; hud(); state = "back"; t0 = clock;
  }
  function back() {
    const p = Math.min(1, (clock - t0) / (prey ? 1 : drop ? .8 : M.L.wave ? 1.15 : .45)), e = p * p * (3 - 2 * p);
    for (const b of M.T.bones) { b.x = b.fx + (b.hx - b.fx) * e; b.y = b.fy + (b.hy - b.fy) * e; b.a = b.fa + (b.ha - b.fa) * e; b.roll = b.fr + (9 - b.fr) * e; b.z = drop ? (1 - e) * 26 : Math.hypot(b.hx - b.fx, b.hy - b.fy) > 1 ? Math.sin(p * Math.PI) * (prey && prey.b === b ? 13 : 5) : 0; }
    for (const b of ghosts) { b.fade = e; b.z = e * 9; }
    if (p === 1) { for (const b of M.T.bones) { b.x = b.hx; b.y = b.hy; b.a = b.ha; b.roll = 9; b.z = 0; } ghosts = []; if (net) Online.next(); else if (M.over) { state = "wait"; t0 = clock; } else turn(); }
  }
  let gain7 = 0;                                      // coins for the level that has just ended
  const FAULT = { baby: ["Малыш проснулся", "Разбужено {0} из {1}, но малыша будить нельзя."], white: ["Белый за кругом", "Выбито {0} из {1}, но белый должен остаться в круге."], many: ["Перебор", "Вылетело {0}, а нужно было ровно {1}."], miss: ["Промах", "Выбито {0} из {1}. Здесь каждый бросок с линии должен кого-то выбить."], time: ["Время вышло", "Выбито {0} из {1}."], wolf: ["Волк в загоне", "Загнано {0} из {1}, но волк прошёл в круг."], jug: ["Кувшин разбит", "Выбито {0} из {1}, но кувшины здесь чужие."] };
  function end() {
    if (Online && M.told9 && level >= 0) Online.tried(level, M.over === "win");
    if (M.L.goal === "one" && M.over === "lose" && !net && !bot && !day) { fails[level] = (fails[level] || 0) + 1; save.lost = { [level]: fails[level] }; keep(); if (fails[level] % 5 || !canSkip()) { word = tr(fails[level] === 3 ? "Нужна подсказка? Кнопка справа вверху" : "Выбито {0} из {1}. Попробуйте ещё раз", M.score[0], M.need); return retry(); } }
    state = "done"; if (Online && !net && !day && !trek && M.fault !== "time") gain7 = Online.tell() || 0; else gain7 = 0; const gift = net && net.watch ? "" : played(); if (trek) return Online.trekEnd(gift); if (net) return Online.duelEnd(gift); if (day) return Online.dayEnd(gift); if (bot) return Online.botEnd(gift);
    const win = M.over === "win", n = M.stars(), L = M.L, miss = M.need - M.score[0], dyes = () => DYE.filter(has), before = dyes(), fives = M.L.goal === "one" && !win;
    if (win) { save.stars[level] = Math.max(save.stars[level], n); save.best[level] = Math.max(save.best[level], M.points); keep(); if (Online) Online.saved(); Snd.win(level === WAY - 1 || level === LEVELS.length - 1 || L.duel === 8); } else Snd.lose(); fails[level] = win ? 0 : (fails[level] || 0) + (fives ? 0 : 1); save.lost = win ? {} : { [level]: fails[level] }; keep(); show("oskip", !win && fails[level] >= 5 && canSkip()); reward(win ? before : null); $("ohint").hidden = win || fails[level] < 3 || L.goal === "one";
    const last = level === WAY - 1 || level === LEVELS.length - 1; $("omenu").textContent = tr("Уровни");
    $("ot").textContent = win ? tr(last ? "Чемпион!" : "Жеңіс! Победа") : L.game && !L.duel ? Oyin.lose() : L.duel ? tr("{0} впереди", tr(L.foe || L.name)) : M.fault ? tr(FAULT[L.goal === "fold" && M.fault === "white" ? "wolf" : M.fault][0]) : tr("Броски кончились");
    $("os").innerHTML = [1, 2, 3].map(k => star(n >= k)).join(""); $("os").hidden = !win; $("ocoin").hidden = !win || !gain7; $("ocoin").innerHTML = `${coin}+${gain7} ${plural(gain7, "монета", "монеты", "монет")}`; Gem.line(win);
    const ask = n === 3 ? "" : " " + tr(L.duel ? "Три звезды даются за большой отрыв." : L.goal === "one" ? "Три звезды: решите с трёх попыток." : "Три звезды: останьтесь с двумя бросками.");
    const pct = L.duel && L.goal === "paint" ? tr("Краска {0}% на {1}%.", ...M.score.map(v => Math.round(v / M.T.tiles.length * 100))) : ""; $("op").textContent = pct ? pct + (win && n < 3 ? " " + tr("Три звезды: займите больше круга.") : "") : win ? `${L.duel ? tr("Счёт {0}:{1}.", M.score[0], M.score[1]) + " " : ""}${tr("Очки: {0}", M.points)}.${ask}` : L.duel ? tr("Счёт {0}:{1}.", M.score[0], M.score[1]) + " " + tr("Не хватило: {0}.", miss) : M.fault ? tr(FAULT[L.goal === "fold" && M.fault === "white" ? "wolf" : M.fault][1], M.score[0], M.need) : L.goal === "style" ? tr("Стиль: {0} из {1}.", M.score[0], M.need) : L.goal === "paint" ? tr("Закрашено {0}%, а нужно {1}%.", Math.round(M.score[0] / M.T.tiles.length * 100), Math.round(M.need / M.T.tiles.length * 100)) : L.boss ? tr("Великан выбит: {0} из {1}.", M.score[0], M.need) : L.goal === "aim" ? tr("Мишеней закрыто {0} из {1}.", M.score[0], M.need) : L.goal === "wake" ? tr("Разбужено {0} из {1}.", M.score[0], M.need) : L.goal === "fold" ? tr("В загоне {0} из {1}.", M.score[0], M.need) : L.goal === "gol" ? tr("Забито {0} из {1}.", M.score[0], M.need) : L.goal === "kazan" ? tr(L.once ? "В лунках {0} из {1}." : "В казане {0} из {1}.", M.score[0], M.need) : L.goal === "hat" ? tr("Золотой остался под шапкой.") : L.khan && !M.khan ? tr(M.kings > 1 ? "Не все ханы выбиты." : "Хан остался в круге.") : tr("Выбито {0} из {1}.", M.score[0], M.need);
    if (L.game) $("op").textContent = Oyin.result(win, n); if (gift) $("op").textContent += " " + gift;
    $("oa").hidden = save.quiet && !L.foe && !teach; $("oat").textContent = teach && win ? tr("Вот и весь секрет, балам. Дальше сам!") : inCity(level + 1) ? Neon.word(level + 1, { win, stars: n }, ++visits) : Story.word(level + 1, { win, stars: n, fault: M.fault }, ++visits, two); inCity(level + 1) ? Neon.face($("oaf"), Neon.foe(level + 1) || Neon.speaker(level + 1), win ? "smile" : "talk") : Story.face($("oaf"), win ? "talk" : "tell"); teach = 0;
    const main = $("onext"), again = $("oagain"); main.textContent = tr(win ? (last ? "К уровням" : "Дальше") : "Ещё раз"); main.onclick = () => { Snd.tap(); win ? (AFTER[level + 1] && !save.tales.includes(AFTER[level + 1]) ? tell(AFTER[level + 1], last ? menu : () => start(level + 1)) : level === HOMEL - 1 && !save.tales.includes(HOME) ? tell(HOME, last ? menu : () => start(level + 1)) : level === HOMEL + 99 && !save.tales.includes(FIN) ? tell(FIN, last ? menu : () => start(level + 1)) : last ? level !== WAY - 1 ? menu() : (page = pageOf(WAY), save.tales.includes(END)) ? menu() : tell(END, menu) : start(level + 1)) : start(level, help); };
    again.hidden = !win; $("orep").hidden = !best; show("over", true); main.focus({ preventScroll: true });
  }

  /* after five lost games the way on is open without a star. A level behind which the next one is open anyway has no need of it */
  const canSkip = () => level < LEVELS.length - 1 && !passed9(level) && !opened(level + 1);
  $("oskip").onclick = () => { Snd.tap(); if (!canSkip()) return; const i = level; save.skip.push(i); save.lost = {}; fails[i] = 0; keep(); start(i + 1); };
  /* what the stars are saved for: the next сақа and how far it is, or the new one with a button to put it on */
  const byStars = d => d[1] && !d[3] && !d[4] && !d[5] && !price(d[0]);
  function reward(before) {
    const b = $("ostar"); b.textContent = ""; show("ostar", false); const z = Gem.prize(); if (!before && !z || TRIAL) return; const n = total(), fresh = z || DYE.filter(d => byStars(d) && has(d) && !before.includes(d)).pop(), d = fresh || DYE.filter(d => byStars(d) && !has(d)).sort((x, y) => x[1] - y[1])[0]; if (!d) return;
    const from = Math.max(0, ...DYE.filter(q => byStars(q) && q[1] < d[1]).map(q => q[1])), c = pic("buk", d[0], 132); b.className = fresh ? "new" : ""; b.append(c); const s = document.createElement("span"); b.append(s);
    s.innerHTML = fresh ? `<small>${tr("Новая сақа")}</small><b>${tr(d[2])}</b>` : `<small>${tr("До новой сақа")}</small><em><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.1 6.4 7 1-5.1 4.9 1.2 7-6.2-3.300-6.200 3.300 1.200-7L1.900 9.400l7-1z"/></svg>${tr("{0} из {1}", n, d[1])}</em><i><u style="width:${Math.round(Math.max(3, (n - from) / (d[1] - from) * 100))}%"></u></i>`;
    if (fresh) { const w = document.createElement("button"); w.className = "soft"; w.textContent = tr("Взять"); w.onclick = () => { Snd.bonus(); save.dye = d[0]; keep(); redye(); w.textContent = tr("Взята"); w.disabled = true; }; b.append(w); Snd.bonus(); }
    if (!Art.ready || !Art.ready("skins")) setTimeout(() => { if (b.contains(c)) c.replaceWith(pic("buk", d[0], 132)); }, 1500); show("ostar", true);
  }

  /* ---------- the opponent ---------- */
  $("tipb").onclick = () => { Snd.tap(); help = true; $("tipb").hidden = true; if (state === "aim") guide = { n: 0, best: null }; dirty = true; };
  const rests = () => M.L.goal === "aim" || M.L.goal === "stay";
  const alive = () => !!M.L.game && !!M.L.sway || !!M.L.ride || !!(M.L.bass || M.L.beam || M.L.laser) || !!M.L.guard || M.T.whirls.some(q => q[4]) || !!M.L.beat || !!M.L.tilt || !!(M.L.rim && M.L.rim.w) || M.T.arms.length > 0 || M.T.guns.length > 0 || M.T.clams.length > 0 || !!M.L.mist || M.T.movers.some(m => m.orb || m.run);
  /* a bot has two tricks as well and saves them for a tight place */
  function wile() { if (!bot || !bot.tk || !tricky() || M.near) return; const me1 = M.score[1], he = M.score[0], hot = M.last || he > me1 + 1 || he >= M.need - 3, k = bot.tk.find(q => !M.used[1].includes(q) && (q !== "qar" || he > 0)); if (k && Math.random() < (hot ? .6 : .2)) wield(k); }
  function wield(k) { if (!M.trick(k)) return; air(); if (saka) saka.k = 1.22 * (M.L.saka || 1) * (k === "dau" ? 1.4 : 1); say(tr("{0} берёт приём: {1}", foeName(), tr(TRICK[k][0]).toLowerCase()), 2600); Snd.gate(); dirty = true; }
  function think() {                                  // a few milliseconds a frame, so that a slow phone doesn't stumble
    if (!ai) { ai = { n: 0, best: null }; wile(); if (alive()) M.T.at = ai.at = M.T.clk + 2.2; } ai.t = 0;
    for (const t = performance.now(); ai.n < (M.L.tries || 27) && (!ai.t || performance.now() - t < 5); ai.n++, ai.t = 1) { const a = tryAim(M.T, M.near, Math.random); if (!ai.best || a.v > ai.best.v) ai.best = a; }
    if (ai.n >= (M.L.tries || 27) && clock - t0 > .7 && !(ai.at > M.T.clk + .85)) { M.T.at = 0; ai.a = shake(ai.best, M.near, M.L.sd * (M.fog ? 1.35 : 1) * (M.L.game ? 1 : M.tk === "dal" ? .35 : M.sharp), Math.random, M.T); state = "foe"; t0 = clock; ai.x0 = sx; }
  }
  function foe() {
    const p = Math.min(1, (clock - t0) / .85), e = p * p * (3 - 2 * p); sx = saka.x = ai.x0 + (ai.a.x - ai.x0) * Math.min(1, e * 1.6); ang = ai.a.ang * e; pow = ai.a.pow * e; cur = (ai.a.cur || 0) * e;
    if (p === 1) { sx = ai.a.x; if (net) M.T.clk = ai.a.clk; else if (ai.at) { M.T.clk = ai.at; M.T.drift(0); } shoot(ai.a.ang, ai.a.pow, ai.a.cur, ai.a.lob, ai.a.draw); }
  }

  /* ---------- controls: pull back like a slingshot, or push forward, both work ---------- */
  const full = () => Math.max(95, Math.min(165, tall * .2)), lim = 1.2;
  function setAim(x, y) { aimAt(x, y); if (teach) teacher(); }
  function aimAt(x, y) {
    if (locked) { cur = Math.max(-1, Math.min(1, Math.round((x - drag.x) / Math.max(56, Math.min(90, W * .2)) * 20) / 20)); dirty = true; return; }
    const dx = x - drag.x, dy = y - drag.y, d = Math.hypot(dx, dy), m = dy >= 0 ? -1 : 1;
    pow = d < 16 ? 0 : Math.min(1, (d - 16) / (full() - 16) * .94 + .06); if (M.L.free) { if (d > 5) ang = Math.atan2(-dx, dy / K || 1e-6); dirty = true; return; } if (d > 5) ang = Math.max(-lim, Math.min(lim, Math.atan2(dx * m * (M.L.mirror && !net ? -1 : 1), -dy * m || 1e-6))); if (pow > .15) warn(); dirty = true;
  }
  cv.addEventListener("pointerdown", e => { Snd.wake(); if (!$("emos").hidden) return void show("emos", false); if (Fx.staged()) { e.preventDefault(); return void Fx.skip(); } if (state === "fest") return void (t0 = -99); if (state === "fly" && M && M.L.game && M.turn === me()) { e.preventDefault(); if (Oyin.grab(e)) { try { cv.setPointerCapture(e.pointerId); } catch (_) {} return; } const q = cv.getBoundingClientRect(); M.T.press(e.clientX - q.left < q.width / 2 ? -1 : 1); return; } if (state !== "aim" || (e.button || 0) > 0) return; if (M && M.L.pick && M.turn === me()) { const q = cv.getBoundingClientRect(); Oyin.touch(((e.clientX - q.left) * D - V.cx) / V.s, ((e.clientY - q.top) * D - V.cy) / V.s / K); } drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; if (M && M.L.game && Oyin.draws() && M.turn === me()) Oyin.pen(e, 0); if (!teach && $("say").classList.contains("ata")) $("say").classList.remove("on"); if (locked) cur = 0; else pow = cur = 0; ctrlKeys = false; try { cv.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); });
  cv.addEventListener("pointermove", e => { if (drag && e.pointerId === drag.id) { if (M && M.L.swipe && !teach) { const a = state === "aim" ? Oyin.swipe(e, drag) : null; if (a !== null) { drag = null; shoot(a, .6, 0, 0); } } else if (M && M.L.game && Oyin.draws()) { const l = Oyin.penned() && Oyin.pen(e, 1); if (l) { drag = null; shoot(0, .5, 0, 0, l); } } else setAim(e.clientX, e.clientY); } else if (M && M.L.game) Oyin.drawn(e); });
  cv.addEventListener("pointerup", e => { Oyin.drop(e); if (!drag || e.pointerId !== drag.id) return; if (M && M.L.swipe) { drag = null; dirty = true; return; } if (M && M.L.game && M.T.G.kit && state === "aim" && M.turn === me() && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 14 && Oyin.kitTap(e)) { drag = null; pow = 0; return; } if (M && M.L.game && Oyin.draws()) { drag = null; const l = state === "aim" && Oyin.penned() ? Oyin.pen(e, 2) : null; if (l) shoot(0, .5, 0, 0, l); return; } setAim(e.clientX, e.clientY); { const x0 = drag.x; drag = null; if (M && M.L.game && Oyin.easy() && state === "aim") { const r = cv.getBoundingClientRect(); return shoot(Oyin.side(x0 - r.left), pow || .55, 0, 0); } } if (state === "aim" && pow > 0) { if (locked) { if (Math.abs(cur) > .12) fire(); else cur = 0; } else if (twist) lock(true); else fire(); } else if (teach && state === "aim") teacher(); else { const r = cv.getBoundingClientRect(); Fx.tap((e.clientX - r.left) * D, (e.clientY - r.top) * D); } dirty = true; });
  cv.addEventListener("pointercancel", e => { Oyin.drop(e); if (M && M.L.game) Oyin.unpen(); drag = null; cur = 0; if (!locked) pow = 0; dirty = true; });
  cv.addEventListener("contextmenu", e => e.preventDefault());
  function fire() { shoot(ang + (teach ? 0 : 1) * Asyk.gauss(Math.random) * spread(pow) * .8 * M.sharp * (lob ? 1.5 : 1), pow, cur, lob); }
  $("lob").onclick = () => { Snd.tap(); if (state === "aim" && !locked) setLob(!lob); };
  $("curl").onclick = () => { Snd.tap(); twist = wish2 = !twist; lob = wish3 = false; if (twist) say(tr("Прицельтесь и отпустите, как обычно. Потом закрутите"), 3200); else cur = 0; knob(); dirty = true; };
  $("cgo").onclick = () => { Snd.wake(); if (state === "aim" && locked && pow > 0) fire(); }; $("cno").onclick = () => { Snd.tap(); if (state === "aim") lock(false); };
  addEventListener("keyup", e => { Oyin.key(e.key.toLowerCase(), false); }); addEventListener("blur", () => ["a", "d"].forEach(k => Oyin.key(k, false)));
  addEventListener("keydown", e => {
    if (!$("tale").hidden || !$("scene").hidden || !$("net").hidden || rep || mode !== "game" || !$("sheet").hidden || !$("over").hidden) { if (e.key === "Escape") rise(); return; }
    const k = e.key.toLowerCase(), big = e.shiftKey ? 3 : 1; Snd.wake();
    if (k === "escape") return rise(); if ((k === "r" || k === "к") && level >= 0) return start(level);
    if (state === "fly" && M.L.game && M.turn === me() && Oyin.key(k, true)) return void e.preventDefault();
    if (state === "fly" && M.L.game && M.turn === me() && !e.repeat && ["arrowleft", "arrowright", "a", "d", "ф", "в", " "].includes(k)) { e.preventDefault(); return M.T.press(["arrowleft", "a", "ф"].includes(k) ? -1 : 1); } if (state !== "aim" || !$("how").hidden) return; if (M.L.swipe) { const a = M.turn === me() ? Oyin.push(k) : undefined; if (a !== undefined) { e.preventDefault(); shoot(a, .6, 0, 0); } return; }
    if (canLob() && !locked && (k === "w" || k === "ц")) return setLob(!lob);
    if (canTwist() && !lob && (k === "q" || k === "й" || k === "e" || k === "у")) return turnBy(k === "q" || k === "й" ? -.25 : .25);
    if (Fx.staged() && k !== "escape") { if (k === " " || k === "enter") { e.preventDefault(); Fx.skip(); } return; } if (locked && (k === "escape" || k === "backspace")) return lock(false); if (locked && (k === " " || k === "enter")) { if (!(document.activeElement && document.activeElement.closest("button"))) { e.preventDefault(); fire(); } return; }
    if (k === "a" || k === "ф") return shift(-1); if (k === "d" || k === "в") return shift(1);
    if (k.startsWith("arrow")) { if (!pow) pow = .6; const way = M.L.mirror ? -1 : 1; const lm = M.L.free ? 9 : lim; if (k === "arrowleft") ang = Math.max(-lm, Math.min(lm, ang - .012 * big * way)); if (k === "arrowright") ang = Math.max(-lm, Math.min(lm, ang + .012 * big * way)); if (M.L.free) ang = Math.atan2(Math.sin(ang), Math.cos(ang)); if (k === "arrowup") pow = Math.min(1, pow + .03 * big); if (k === "arrowdown") pow = Math.max(.08, pow - .03 * big); ctrlKeys = true; dirty = true; e.preventDefault(); }
    if ((k === " " || k === "enter") && pow > 0 && ctrlKeys && !(document.activeElement && document.activeElement.closest("#hud"))) { e.preventDefault(); fire(); }
  });
  $("levels").addEventListener("click", e => { const b = e.target.closest("button"); if (b && !b.disabled) { press1(); start(+b.dataset.l); } });
  $("play").addEventListener("pointerdown", () => Snd.wake()); [["go1", "solo"], ["go2", "pals"], ["go3", "arc"], ["up", "home"]].forEach(([id, p]) => { $(id).onclick = () => { press1(); menu(p); }; });
  $("home").onclick = () => { Snd.tap(); Snd.hush(); menu(); }; $("again").onclick = () => { Snd.tap(); start(level); }; $("oagain").onclick = () => { Snd.tap(); start(level); }; $("ohint").onclick = () => { Snd.tap(); start(level, true); }; $("orep").onclick = () => { press1(); replay(best); }; $("omenu").onclick = () => { Snd.tap(); menu(); };
  $("left").onclick = () => shift(-1); $("right").onclick = () => shift(1);
  function mute() { Snd.on = !save.mute; $("m2").classList.toggle("off", save.mute); $("m2").setAttribute("aria-label", tr(save.mute ? "Включить звук" : "Выключить звук")); }
  const hush = () => { save.mute = !save.mute; keep(); mute(); press1(); }; $("m2").onclick = hush;
  /* the settings: the sound and the language are here for every build, the site adds the profile and the mail to the same card (cabinet.js) */
  function prefs(again) {
    const d = document.createElement("div"); d.id = "prefs"; const row = (id, t, on) => `<button class="sw" id="${id}" aria-pressed="${on}"><span>${tr(t)}</span><i>${yes9(on)}</i></button>`; d.innerHTML = `${row("m1", "Звук", !save.mute)}${navigator.vibrate ? row("pbuzz", "Вибрация", !save.nobuzz) : ""}${row("pstill", "Тряска при ударе", !save.still)}<label>Тіл, язык, language</label><div class="seg" id="lang">${[["kk", "Қазақша"], ["ru", "Русский"], ["en", "English"]].map(([l, t]) => `<button data-l="${l}" lang="${l}" aria-pressed="${save.lang === l}">${t}</button>`).join("")}</div>`;
    d.querySelector("#m1").onclick = () => { hush(); again(); }; const b2 = d.querySelector("#pbuzz"); if (b2) b2.onclick = () => { press1(); save.nobuzz = !save.nobuzz; keep(); buzz(30); again(); }; d.querySelector("#pstill").onclick = () => { press1(); save.still = !save.still; keep(); again(); }; d.lastChild.onclick = e => { const b = e.target.closest("button"); if (!b) return; press1(); if (b.dataset.l === save.lang) return; tongue(b.dataset.l); again(); }; return d;
  }
  function tongue(l) { save.lang = l; keep(); $("poses").textContent = ""; speak(); mute(); menu(); }
  function settings() { Online ? Online.settings() : Fx.panel("Настройки", [prefs(settings)]); }

  /* ---------- help and the choice of сақа ---------- */
  function pic(name, dye, size) { const c = document.createElement("canvas"); c.width = c.height = size; c.getContext("2d").drawImage(Art.big(name, dye, size), 0, 0, size, size); return c; }
  const coin = '<i class="coin" aria-hidden="true"></i>'; let wish = "";
  function thing(d, kind) {                            // one сақа or one set in the collection
    const [id, need, name, run] = d, cost = price(id), ok = has(d), on = save[kind] === id, b = document.createElement("button"), t = document.createElement("b"), n = document.createElement("span"), rich = save.purse.coins >= cost;
    b.disabled = !ok && !cost && !d[4] && !d[5] && !d[7]; b.className = on ? "sel" : ""; b.setAttribute("aria-pressed", on); b.append(pic(kind === "set" ? "alshy" : "buk", id, 184)); t.textContent = tr(name);
    if (cost && !ok) { n.className = "cost"; n.innerHTML = wish === id && rich ? tr("Купить за {0}?", cost) : coin + cost; } else if (d[4] && !ok) n.textContent = tr("В сундуке"); else if (d[5] && !ok) n.textContent = tr("Новогодний подарок"); else if (d[7] && !ok) n.textContent = tr("Сокровищ: {0} из {1}", Gem.count(), 7); else n.textContent = ok ? tr(on ? "Выбран" : "Выбрать") : run ? tr("Дней подряд: {0}", run) : tr("Нужно звёзд: {0}", need);
    if ((d[4] || d[5] || d[7]) && !ok) b.classList.add("lock"); b.onclick = () => { Snd.tap(); noted = 0; if (d[4] && !ok) return Online.boxCard(); if (d[5] && !ok) return Online.festCard(); if (d[7] && !ok) { if (!Online) return; tab2 = "tasks"; sheet("dyes"); return void $("seven").scrollIntoView({ block: "center" }); } if (!ok) { if (!rich) { wish = ""; note(tr("Не хватает монет: {0}. Их дают за задания дня и победы на уровнях.", cost - save.purse.coins)); return; } if (wish !== id) { wish = id; return sheet("dyes"); } b.disabled = true; return Online.buy(id).then(e => { wish = ""; if (!e) save[kind] = id; keep(); redye(); if (e) note(tr(e)); }); } save[kind] = id; wish = ""; keep(); redye(); };
    b.append(t, n); return b;
  }
  let noted = 0, said9 = ""; const note = t => { const n = $("dnote"); noted = Date.now(); said9 = t; if (n) n.textContent = t; }; let tab2 = "";      // noted: news in the shop outlives a purse that comes a moment later
  $("ctabs").onclick = e => { const b = e.target.closest("button"); if (!b) return; Snd.tap(); tab2 = b.dataset.t; wish = ""; sheet("dyes"); $("sheet").scrollTop = 0; };
  function redye() { $("poses").textContent = ""; if (M && M.T) for (const b of M.T.bones) if (!b.khan && !b.white) b.dye = save.set; $("hp").dataset.k = ""; if (!$("sheet").hidden && !$("ctabs").hidden) sheet("dyes"); dirty = true; }
  /* the rules in four pictures, drawn with the player's own сақа */
  function pictures() {
    const k = save.dye + save.set; if ($("hp").dataset.k === k) return; $("hp").dataset.k = k;
    const me9 = pic("buk", save.dye, 220), he = pic("buk", save.dye === "blue" ? "red" : "blue", 220), one = pic("alshy", save.set, 220), two = pic("taike", save.set, 220);
    [...$("hp").querySelectorAll("canvas")].forEach((c, i) => {
      const q = c.getContext("2d"), put = (s, x, y, w, a) => { q.save(); q.translate(x, y); q.rotate(a || 0); q.drawImage(s, -w / 2, -w / 2, w, w); q.restore(); }, ring = (x, y, rx, ry) => { q.strokeStyle = "#f0dfb4"; q.lineWidth = 5; q.beginPath(); q.ellipse(x, y, rx, ry, 0, 0, 7); q.stroke(); };
      const arrow = (x, y, u, v, col, dash) => { const a = Math.atan2(v - y, u - x); q.strokeStyle = q.fillStyle = col; q.lineWidth = 7; q.lineCap = "round"; q.setLineDash(dash ? [3, 13] : []); q.beginPath(); q.moveTo(x, y); q.lineTo(u - Math.cos(a) * 12, v - Math.sin(a) * 12); q.stroke(); q.setLineDash([]); q.beginPath(); q.moveTo(u, v); for (const s of [2.6, -2.6]) q.lineTo(u + Math.cos(a + s) * 24, v + Math.sin(a + s) * 24); q.fill(); };
      const g = q.createRadialGradient(160, 90, 20, 160, 110, 230); g.addColorStop(0, "#2a8f8b"); g.addColorStop(1, "#0b3a3e"); q.fillStyle = g; q.fillRect(0, 0, 320, 220);
      if (!i) { ring(160, 10, 150, 62); put(one, 128, 34, 62); put(two, 190, 32, 62); arrow(160, 108, 160, 66, "#fff6dc", true); put(me9, 160, 132, 92); arrow(216, 126, 216, 206, "#ffc83d"); q.fillStyle = "#ffffff5c"; q.strokeStyle = "#fff"; q.lineWidth = 4; q.beginPath(); q.arc(160, 188, 17, 0, 7); q.fill(); q.stroke(); }
      if (i === 1) { ring(118, 124, 104, 78); put(me9, 92, 150, 92); put(two, 78, 86, 62); arrow(134, 124, 218, 74, "#fff6dc", true); put(one, 258, 54, 82, .4); q.strokeStyle = "#7ce08a"; q.lineWidth = 11; q.lineCap = q.lineJoin = "round"; q.beginPath(); q.moveTo(240, 126); q.lineTo(257, 144); q.lineTo(289, 104); q.stroke(); }
      if (i === 2) { ring(160, 86, 142, 74); put(two, 118, 62, 62); put(one, 196, 60, 62); arrow(160, 128, 178, 88, "#fff6dc", true); put(me9, 156, 164, 92); q.fillStyle = "#ffc83d"; q.font = '800 46px Unbounded,"Golos Text",sans-serif'; q.textAlign = "center"; q.fillText("+1", 262, 196); }
      if (i === 3) { put(me9, 76, 92, 120); put(he, 244, 92, 120); q.font = '800 52px Unbounded,"Golos Text",sans-serif'; q.textAlign = "center"; q.fillStyle = "#ffc83d"; q.fillText("8", 76, 196); q.fillStyle = "#cfe9e0"; q.fillText("5", 244, 196); q.fillText(":", 160, 190); }
    });
  }
  function sheet(kind) {
    const top = $("sheet").scrollTop; $("st").textContent = tr(kind === "help" ? "Как играть" : kind === "tales" ? "Рассказы аташки" : "Коллекция"); $("tales").hidden = kind !== "tales"; $("help").hidden = kind !== "help"; $("hmarch").hidden = !save.purse.march; const coll = kind !== "help" && kind !== "tales"; if (!Online) tab2 = "shop"; else if (!tab2) tab2 = save.purse.list.length && save.purse.list.every(q => q.got >= q.n) ? "shop" : "tasks"; $("ctabs").hidden = !coll || !Online; $("today").hidden = !coll || tab2 === "shop"; $("dyes").hidden = !coll || tab2 === "tasks"; $("ctabs").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.t === tab2)); if (kind === "help") pictures(); $("kinds").hidden = true; show("sheet", true); if (kind === "tales") { tales(); $("sheet").scrollTop = 0; }
    if (kind === "help" && !$("poses").children.length) [["alshy", "Алшы", "на гладкий бок, +50 очков"], ["taike", "Тәйке", "на бок с ямкой"], ["buk", "Бүк", "спинкой вверх"], ["shik", "Шік", "на спинку"]].forEach(p => { const d = document.createElement("div"); d.append(pic(p[0], save.dye, 184)); d.insertAdjacentHTML("beforeend", `<b>${tr(p[1])}</b><span>${tr(p[2])}</span>`); $("poses").append(d); });
    if (kind !== "help" && kind !== "tales") {
      const D = $("dyes"), head = (t, x) => { const h = document.createElement("h3"); h.textContent = t; if (x) h.insertAdjacentHTML("beforeend", x); D.append(h); }, open = l => l.filter(d => (Online || !price(d[0])) && (!d[5] || has(d) || Online && Asyk.fest(dayOf(), []).seen)); D.textContent = ""; const sum = `<em>${coin}${save.purse.coins}</em>`; if (Online) Online.today($("today"), sum, tab2); if (tab2 === "tasks") $("today").append(Gem.shelf()); if (!Online) D.append(Gem.shelf());
      if (tab2 !== "shop") { if (tab2 === "bag") Fx.shopRow(D); $("sheet").scrollTop = top; return; }
      const news = Date.now() - noted < 4000 ? said9 : ""; D.insertAdjacentHTML("beforeend", `<p id="dnote" role="status"></p>`); if (Online) Online.boxRow(D); head(tr("Сақа"), Online ? sum : ""); open(DYE).filter(d => !d[4] && !d[6] && !d[7] && d[1] <= 28).forEach(d => D.append(thing(d, "dye"))); head(tr("За звёзды"), `<em>${tr("Звёзд: {0}", total())}</em>`); DYE.filter(d => d[1] > 28).forEach(d => D.append(thing(d, "dye"))); if (Online) { head(tr("С новых мест")); DYE.filter(d => d[6]).forEach(d => D.append(thing(d, "dye"))); head(tr("Жеті қазына")); DYE.filter(d => d[7]).forEach(d => D.append(thing(d, "dye"))); head(tr("Из сундука")); DYE.filter(d => d[4]).forEach(d => D.append(thing(d, "dye"))); head(tr("Асыки")); SETS.forEach(d => D.append(thing(d, "set"))); }
      const p = document.createElement("p"); p.textContent = tr("Сейчас {0}. День засчитывается, если сыграть хотя бы одну игру до конца. Открытое остаётся навсегда.", streak() ? tr("{0} подряд", days(streak())) : tr("серии нет")); D.append(p); $("sheet").scrollTop = top;
      if (Online) $("dnote").textContent = news || (tr(save.purse.day ? "Монеты дают за задания дня, купить их нельзя." : "Монеты появятся, когда будет связь."));
    }
    if (!$("sheet").contains(document.activeElement) || kind === "help") $("close").focus({ preventScroll: true });
  }
  $("blearn").onclick = () => { press1(); learn = true; start(0); }; $("bcheck").onclick = () => { press1(); Fx.check(); }; $("btale").onclick = () => { press1(); part9 = null; sheet("tales"); }; $("bhelp").onclick = () => sheet("help"); $("bdye").onclick = () => { press1(); wish = ""; sheet("dyes"); if (Online) Online.fresh(); }; $("bset").onclick = () => { press1(); settings(); }; $("close").onclick = () => show("sheet", false);
  $("sheet").onclick = e => { if (e.target.id === "sheet") show("sheet", false); };

  /* ---------- fog, the eagle, the narrowing circle ---------- */
  const faint = calm || matchMedia("(prefers-contrast: more)").matches;      // for them the fog waits longer and pale shapes stay visible
  const T0 = id => id < 0 ? null : M.T.bones.find(b => b.id === id);
  function sky(dt) {
    const T = M.T; rim += (T.R - rim) * Math.min(1, dt * 5); if (Math.abs(rim - T.R) < .06) rim = T.R;
    if (M.fog && ["aim", "net", "think", "foe"].includes(state)) { const see = (Asyk.SEE + (M.count ? 0 : 2.5)) * (faint ? 2 : 1), t = state === "foe" ? 9 : clock - t0; mist = Math.max(mist, Math.min(1, Math.max(0, (t - see + 1.2) / 1.2))); } else if (mist) mist = Math.max(0, mist - dt * 2.2);
    const b = state === "back" && prey ? prey.b : T0(T.mark); if (!b && !bird) return;
    if (!bird) bird = { x: -M.L.R - 30, y: -M.L.R - 20, a: 0, z: 14, v: 0 }; if (!b) { bird.x += dt * 60; bird.y -= dt * 45; bird.a = .9; bird.v += dt; if (bird.v > 1.6) bird = null; return; } bird.v = 0;
    const lift = state === "back" && prey, r = lift || calm ? 0 : 7.5, w = clock * 1.25, tx = b.x + Math.cos(w) * r, ty = b.y + Math.sin(w) * r * .8 - (calm && !lift ? 7 : 0), ox = bird.x, oy = bird.y, k = calm && !lift ? 1 : Math.min(1, dt * (lift ? 14 : 4.5)); bird.x += (tx - bird.x) * k; bird.y += (ty - bird.y) * k; bird.z += ((lift ? b.z + 4 : 11) - bird.z) * Math.min(1, dt * 8);
    const mx = bird.x - ox, my = bird.y - oy; if (!calm && Math.hypot(mx, my) > dt * 3) { let d = Math.atan2(mx, -my) - bird.a; d -= Math.round(d / 6.2832) * 6.2832; bird.a += d * Math.min(1, dt * 7); } bird.t = calm ? 0 : clock; bird.beat = lift || Math.hypot(mx, my) > dt * 30;
  }

  /* ---------- the loop ---------- */
  let prev = 0, bad = 0, lick = 0;                     // lick: when the flame of the fire was last painted; it alone doesn't need sixty pictures a second
  function frame(now) {
    requestAnimationFrame(frame); try { if (Fx) { Fx.pulse(now - prev); Fx.sized(); } draw(now); bad = 0; } catch (e) { console.error(e); if (++bad > 2) { bad = 0; menu(); } }      // never a frozen picture
  }
  function motes(dt) {                                 // dust, splinters, words that rise, the shake
    for (const p of dust) { p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(0, p.z + p.vz * dt); p.vz -= 90 * dt; if (p.q) { p.a += p.w * dt; if (!p.z) { p.w *= .5; p.vx *= .8; p.vy *= .8; if (p.vz < -14) p.vz *= -.32; } } p.vx *= 1 - 3 * dt; p.vy *= 1 - 3 * dt; p.l -= dt * 1.9; } dust = dust.filter(p => p.l > 0);
    for (const f of floats) f.l -= dt * (f.big ? .75 : 1.05); floats = floats.filter(f => f.l > 0); flash = Math.max(0, flash - dt * 2.4); jolt = Math.max(0, jolt - dt * 5);
  }
  function draw(now) {
    if (mode === "game" && (state === "aim" || state === "net") && !drag && !pow && !dirty && !dust.length && !floats.length && now - prev < (save.lite ? 28 : 12)) return;      // while a throw is thought over, sixty pictures a second are enough for a screen that shows more, thirty for a slow phone
    let dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now; if (!V) return; if (mode === "arc") { clock += dt; return Arc.draw(dt); }
    if (halt > 0) { halt -= dt; dt = 0; } if (slow > 0) { slow -= dt; dt *= .32; } if (rep && state === "fly") dt *= pace(); clock += dt;
    if (mode === "menu") { if (dirty) { if (V.box && V.box.w) Art.hero(g, bg, V.box, save.dye, save.set === "bone" ? "" : save.set); else { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(bg, 0, 0); } dirty = false; } return; }
    const on9 = Fx.stage(), busy = Fx.busy() || Gem.flash() || !["aim", "done", "net", "hold", "held"].includes(state) || dust.length || floats.length || flash > 0 || jolt > 0 || lesson || (M.L.hard || (M.L.wind || M.breeze) && !calm || Array.isArray(M.gold) && !calm) && state !== "done" || M.fog && mist < 1 && (state === "aim" || state === "net") || Math.abs(rim - M.T.R) > .05 || bird && !calm && state !== "done" || guide && !guide.done && state === "aim" || locked && !cur && !calm && !taught() || (M.T.movers.length || M.L.ride || Neon.live(M.L) || M.L.game && Oyin.live() || M.L.lamp || M.L.clock || M.L.bars || M.L.arms || M.L.whirls || M.L.guard || M.L.beat || M.L.tilt || M.L.sway || M.L.rim && M.L.rim.w || M.L.mist || M.L.shy9 || M.L.goal === "wake" || M.L.set.some(p => p[2] === 11) || M.L.twin || M.L.guns || M.L.clams || M.L.isles && M.L.isles.some(q => q[3]) || M.L.pads || M.L.gust && !calm || (M.L.flow || M.L.mills) && !calm) && (state === "aim" || state === "net"); const alive = M.L.place === "night" && !calm && clock - lick > .11; if (!busy && !dirty && !alive) return; dirty = false; lick = clock;
    if (state !== "fly") M.T.drift(dt); if (M.L.sway && !M.L.game && state === "aim" && !M.near && saka) { sx = saka.x = Math.sin(M.T.clk * M.L.sway[1]) * M.L.sway[0]; } lean(); if (M.L.hard && !on9) tick(); if (M.L.clock && !on9) hurry(dt);
    if (on9); else if (state === "fly") { fly(dt); trail(); } else if (state === "back") back(); else if (state === "think") think(); else if (state === "foe") foe(); else if (state === "mix") mixing(); else if (state === "show") showing(); else if (state === "wait" && clock - t0 > .55) { if (Fx.fest()) { state = "fest"; t0 = clock; } else end(); } else if (state === "fest" && clock - t0 > Fx.length) end();
    motes(dt);
    if (M) sky(dt); if (guide && !guide.done && state === "aim" && !on9) lead(); if (pow > .1 && !$("goalc").hidden) goalCard(false);
    const up = state === "foe" ? !!(ai && ai.a.lob) : lob;
    let hand = null, aim = null; const away = M.T.movers.length && M.near ? 1 : 0; aside += (away - aside) * Math.min(1, dt * 7); for (const m of M.T.movers) if (aside < .01 || !m.to) m.to = m.x < 0 ? -1 : 1;
    if (rep && state === "fly" && saka) rep.path.push([saka.x, saka.y, saka.fly > 0 ? saka.z : 0]);
    if (saka && (state === "aim" || state === "foe" || state === "net" || state === "show")) {
      if (M.L.breath && !M.near && state === "aim" && pow > M.T.most) pow = M.T.most; let a = ang, p = pow;
      if (lesson && !drag && !pow) { const c = (clock - t0) % 2.8, e = Math.max(0, Math.min(1, (c - .5) / 1.1)), q = e * e * (3 - 2 * e); p = q * .66; const o = px(sx, saka.y); hand = { x: o[0] * D, y: (o[1] + 14 + q * Math.min(74, H - o[1] - 34)) * D, k: D }; if (c > 2.3) { p = 0; hand = null; } }
      if (locked && !cur && !drag && !calm && !taught()) { const c = (clock * .55) % 1, q = Math.sin(c * Math.PI * 2), o = px(sx, saka.y); hand = { x: (o[0] + q * 62) * D, y: Math.min(H - 34, o[1] + 52) * D, k: D }; }
      if (M.L.game) { const b = Oyin.base(), h = Oyin.half(), q = M.L.free ? 0 : p * 5 * h; saka.y = b[1] + q; saka.x = b[0] - Math.sin(a) * q; saka.a = .5 + a * .6 + (h < 0 ? Math.PI : 0); } else { saka.y = M.T.lineY(M.near) + p * 5; saka.x = sx - Math.sin(a) * p * 5; saka.a = .5 + a * .6; }
      if (!M.L.game) aim = { x: sx, y: M.T.lineY(M.near), ang: a, pow: p, reach: p ? (rests() ? M.T.stops(M.near, p, up) : cur || M.L.pipe && !up ? 44 + 60 * p : up ? M.T.reach(M.near, p) : (M.L.goal === "one" || M.tk === "dal" ? 1.7 : 1) * (24 + 34 * p)) : 0.01, hop: rests() ? M.T.stops(M.near, p, up) : up ? M.T.reach(M.near, p) : M.T.hop(M.near, p), stop: rests(), lob: up, spread: spread(p) * M.sharp * (up ? 1.5 : 1), want: guide && guide.done && sx === guide.best.x ? guide.best.pow : 0, cur, arc: M.L.pipe && !up ? Neon.swing(sx, a, p, cur) : cur ? d => M.T.bend(d, p, cur) : null, slope: (M.L.slope || 0) + (M.T.puff || 0), blind: !!M.L.hard && M.tk !== "dal" };
    }
    const lit = bird && T0(M.T.mark); Art.scene(g, V, bg, { place: M.L.place, isles: M.T.isles && M.T.isles.map(q => [M.T.isle(q), q[1], q[2]]), fire: M.L.place === "night", kind: saka && !on9 && state !== "back" && M.kinds[M.turn], R: M.L.R, rim, mist, faint, bird, mark: lit && state !== "back" ? lit : null, guide: !M.L.game && guide && guide.done && state === "aim" ? { path: guide.path, spot: M.L.ride ? guide.spot : null, x: guide.best.x, y: M.T.lineY(M.near) } : null, ropes: M.T.ropes.length ? strings() : null, due: M.L.leave ? M.shots : -1, tinyn: M.L.goal === "menu", next: M.L.goal === "sym" ? M.pair : M.L.goal === "order" ? M.score[0] + 1 : M.L.rule === "ret" ? M.next : 0, bones: M.T.bones.concat(!on9 && saka && (M.L.face ? Oyin.seen(saka) : saka) || [], M.L.echo && saka && M.T.prev && !M.near && state !== "fly" && state !== "back" ? olds().map((s, i) => Object.assign({}, saka, { x: s.x, y: M.T.lineY(false) - .6, a: s.ang * .6 + .5, saka: false, al: .5 - i * .14, dye: "shade", twin: true })) : [], M.L.twin && saka && !M.near && state !== "fly" && state !== "back" ? Object.assign({}, saka, { x: M.L.twin === 2 ? M.T.far(sx, ang, pow)[0] : -saka.x, y: M.L.twin === 2 ? -M.T.R - 9 : saka.y, a: -saka.a, saka: false, al: .55 }) : [], ghosts), aim: aim && aim.pow ? aim : null, aims: aim && aim.pow && M.L.twin && !M.near ? [aim, twin1(aim)] : aim && M.L.echo && M.T.prev && !M.near ? olds().map(s => again(aim, s)).concat(aim.pow ? aim : []) : null, movers: aside < .01 ? M.T.movers : M.T.movers.map(m => m.y < M.L.R ? m : Object.assign({}, m, { x: m.x + m.to * aside * (V.w / V.s / 2 + 40), off: aside })), dust, floats, flash: M.L.game ? 0 : flash * .8, hand, wave: M.L.place === "caspi" && M.L.wave && state === "back" && !calm ? (clock - t0) / 1.15 : 0, marks: M.L.goal === "aim" ? M.T.marks : null, wind: M.L.tilt ? Math.sin(M.T.clk * M.L.tilt[1]) * 3 : calm ? 0 : M.L.gust ? blow() : M.L.wind || M.breeze ? M.breeze : 0, egg: M.L.egg, trail: rep && rep.path && rep.path.length > 1 ? rep.path : null, time: clock, clk: M.T.clk, bricks: M.L.skin ? null : M.T.bricks, props: Fx.props(), under: Fx.under, snow: M.L.place === "shym", flow: calm || M.L.place === "qumyr" ? null : M.L.flow, lamp: M.L.lamp ? state === "back" || state === "done" || state === "wait" || rep ? .35 : 1 : 0, caps: !rep && caps, calm, shake: jolt && !save.still ? Math.sin(clock * 90) * jolt * 1.6 * D : 0 }); Fx.over();
  }

  /*replay.js*/

  /*online.js*/
/*neon.js*/
/*oyin.js*/
/*seven.js*/
  {
/*fx.js*/
/*arc.js*/
/*trial.js*/
  }

  /* ---------- begin ---------- */
  const m = /^#phone(\d+)$/.exec(location.hash); if (m) { app.style.cssText = `width:${m[1]}px;height:min(100%,${Math.round(m[1] * 1.95)}px);margin:0 auto`; }     // a phone-sized preview on a computer
  const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  let newLook; const lean4 = navigator.deviceMemory <= 2 || !!(navigator.connection && navigator.connection.saveData);      // a phone with little memory, or one that saves its traffic, keeps the small sheet of asyks
  /* The page opens with small pictures inside it. The sharp sheet of asyks and the sheet of things come right after; if they don't, the game goes on with what it has and asks again later */
  async function fine(n) {
    try { const [a, t] = await Promise.all([lean4 ? null : loadImg(GFX.atlas), loadImg(GFX.things)]); await Promise.all([a, t].map(i => i && i.decode ? i.decode().catch(() => {}) : 0)); if (a) Art.sheets(a); Art.things(t, THINGS); newLook(); Art.things(await loadImg(GFX.extra), EXTRA, 1); newLook(); Art.things(await loadImg(GFX.show), SHOW, 1); Art.things(await loadImg(GFX.more), MORE, 1); newLook(); 
      const l0 = save.at + 1, late = [["third", THIRD, () => pics = 1], ["city", STREET, () => picsC = 1], ["oyin", OYIN, () => picsG = 1], ["jol", JOL, () => picsJ = 1]], own = l0 > HOMEL + 300 ? 3 : l0 > HOMEL + 200 ? 2 : l0 > HOMEL + 100 ? 1 : 0; late.unshift(...late.splice(own, 1));      // the sheet of the place where the player stopped comes first
      for (const [n, m, ok] of late) { Art.things(await loadImg(GFX[n]), m, 1); ok(); newLook(); } Art.things(await loadImg(GFX.party), PARTY, 1); }
    catch (e) { if ((n || 0) < 6) setTimeout(() => fine((n || 0) + 1), 4000 * ((n || 0) + 1)); }
  }
  const names = Object.keys(ASSETS);
  Promise.all(names.map(n => loadImg(ASSETS[n]))).then(list => {
    const I = {}; names.forEach((n, i) => I[n] = list[i]);
    newLook = () => { for (const k in kept) { kept[k].c.width = kept[k].c.height = 0; delete kept[k]; } if (V) paint(); dirty = true; };
    Art.init((w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }, I, ATLAS, n => loadImg(GFX[n]).then(i => { dirty = true; if (n === "skins") setTimeout(() => { redye(); if (Fx.again) Fx.again(); }); return i; }));
    const icon = (dye, r, y) => { const c = document.createElement("canvas"); c.width = c.height = 64; const q = c.getContext("2d"); Art.bone(q, 32, 38, 4.6, y, r, 1, dye, 0); return `url(${c.toDataURL()})`; };
    app.style.setProperty("--b", icon("bone", 9, 1.2)); app.style.setProperty("--k", icon("gold", 9, 1.2)); app.style.setProperty("--s", icon("red", 0, .5));
    const go = d => { if (d && d.save) load(d.save); if (!has(DYE.find(x => x[0] === save.dye))) save.dye = "red"; if (!has(SETS.find(x => x[0] === save.set))) save.set = "bone"; speak(); mute(); LOK(); if (Online || TRIAL) at = history.state && history.state.asyk || 0; if (d && d.level >= 0 && opened(d.level)) start(d.level); else menu(); if (Online) { Online.arrive(); Online.pull(); } new ResizeObserver(() => { const r = app.getBoundingClientRect(); if (Math.round(r.width) !== W || Math.round(r.height) !== H) measure(); }).observe(app); requestAnimationFrame(frame); };
    const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ save, level: mode === "game" ? level : -1 }));
    if (hot && hot.ready) hot.ready(go); else go(hot && hot.data);
    fine();
    if (document.fonts && document.fonts.load) document.fonts.load("800 20px Unbounded", "Жақсы").then(() => { dirty = true; }).catch(() => {});
  }).catch(e => { console.error(e); LNO(); });
}
