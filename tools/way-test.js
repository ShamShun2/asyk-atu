// the three ways from the main screen and the phone's own "back". usage: node way-test.js site.html
const boot = require("./harness.js"), S = require("../server/asyk.js"), A = require("../src/engine.js").Asyk, assert = require("assert"), store = require("../server/memory.js")(), [, , page] = process.argv, SITE = "https://example.test/asyk-atu/";
const fetch = async (u, o) => { const r = await S.handle(JSON.parse(o.body), store); return { json: async () => JSON.parse(JSON.stringify(r.json)) }; };
const where = p => p.$("menu").hidden ? "game" + (p.$("net").hidden ? p.$("over").hidden ? "" : "+over" : "+" + p.$("nt").textContent) : p.$("menu").dataset.pane + (!p.$("net").hidden ? "+" + p.$("nt").textContent : !p.$("sheet").hidden ? "+" + p.$("st").textContent : "");
const btn = (p, t) => [...p.doc.querySelectorAll("#net button")].find(x => x.textContent.startsWith(t));
(async () => {
  const p = await boot(page, 390, 790, SITE, { fetch }), H = p.win.history; await p.wait(60); const base = H.length;
  const tap = async id => { (typeof id === "string" ? p.$(id) : id).click(); await p.wait(40); }, depth = () => H.state && H.state.asyk || 0, is = (w, d) => { assert.equal(where(p), w); assert.equal(depth(), d, w); };
  const back = async () => { H.back(); await p.wait(60); };
  is("home", 0);
  await tap("go1"); is("solo", 1); await back(); is("home", 0);
  await tap("go1"); await tap("play"); is("game", 2); await back(); is("solo", 1); await tap("up"); is("home", 0);                          // nothing thrown yet: leaves at once
  await tap("go1"); await tap("play"); p.step(5); p.shoot(1.1, .5); await p.wait(5); await back(); is("game", 2); assert(p.$("sayt").textContent.includes("ещё раз")); await back(); is("solo", 1); await back(); is("home", 0);
  await tap("go1"); for (const [id, t] of [["bbat", "Соперник: Батыр"], ["bmer", "Соперник: Мерген-ата"]]) { await tap(id); is("solo+" + t, 2); assert(!p.$("nb").textContent.includes("увидят")); await back(); is("solo", 1); }
  await tap("bmer"); await tap(btn(p, "Играть")); is("game", 2); await back(); is("solo", 1);
  await tap("bday"); is("solo+Уровень дня", 2); await tap(btn(p, "Таблица друзей")); is("solo+Таблица друзей", 3); await back(); is("solo+Уровень дня", 2); await tap("nx"); is("solo", 1); await back(); is("home", 0);
  await tap("go2"); is("pals", 1); for (const [id, t] of [["bduel", "Дуэль"], ["bcup", "Турнир"], ["btab", "Таблица друзей"]]) { await tap(id); is("pals+" + t, 2); await back(); is("pals", 1); }
  await tap("bsea"); assert(where(p).startsWith("pals+Сезон")); await tap(btn(p, "Сложная дуэль")); is("pals+Дуэль", 3); await back(); assert(where(p).startsWith("pals+Сезон")); await back(); is("pals", 1);
  await tap("bduel"); p.$("nname").value = "Алия"; await tap(btn(p, "Позвать друга")); is("pals+Ждём друга", 2); await back(); is("pals", 1); await tap("bduel"); is("pals+Ждём друга", 2); await tap(btn(p, "Отменить")); is("pals", 1); await back(); is("home", 0);
  await tap("bdye"); is("home+Коллекция", 1); assert(p.$("today").textContent.includes("Задания дня")); await back(); is("home", 0); await tap("tcoin"); is("home+Коллекция", 1); await tap("close"); is("home", 0); await tap("bhelp"); is("home+Как играть", 1); await back(); is("home", 0); await tap("bme"); is("home+Мой профиль", 1); for (const [t, h] of [["Статистика", "Статистика"], ["Настройки", "Настройки"]]) { [...p.doc.querySelectorAll("#nb button")].find(b => b.textContent === t).click(); await p.wait(20); is("home+" + h, 2); await back(); is("home+Мой профиль", 1); } await back(); is("home", 0); await tap("bset"); is("home+Настройки", 1); [...p.doc.querySelectorAll("#nb .sw")].find(b => b.textContent.startsWith("Почта")).click(); await p.wait(20); is("home+Почта", 2); await back(); is("home+Настройки", 1); await back(); is("home", 0);
  // a level to its end, "Уровни" and the arrow in the game lead to the levels
  await tap("go1"); await tap("play"); for (let i = 0; i < 9e3 && p.$("over").hidden; i++) { p.step(8); await p.wait(0); const m = p.win.__M; if (m.over || m.T.saka || !p.$("over").hidden) continue; if (i % 9 === 0) { const t = A.think(m.T, m.near, .5, Math.random, 20); p.shoot(t.x ? 0 : t.ang, t.pow); } } is("game+over", 2); await back(); is("solo", 1); await tap("play"); await tap("home"); is("solo", 1); await back(); is("home", 0);
  // links open at once
  for (const [q, t, make] of [["d", "Вас зовут в дуэль", { a: "create", arena: "ice", name: "Тимур" }], ["c", "Вас зовут в турнир", { a: "cupnew", arena: "ice", name: "Тимур" }], ["t", "Вас зовут в таблицу", { a: "table", name: "Тимур" }]]) {
    const r = (await S.handle(Object.assign({ key: "k".repeat(30) + q }, make), store)).json, code = q === "d" ? r.view.code : q === "c" ? r.cup.code : r.code, g = await boot(page, 390, 790, SITE + `?${q}=${code}`, { fetch }); await g.wait(60); assert.equal(where(g), "home+" + t); g.$("nname").value = "Мадина"; btn(g, q === "d" ? "Играть" : "Войти").click(); await g.wait(80); console.log("link", q, "->", where(g), g.win.history.state); g.win.history.back(); await g.wait(80); console.log("   back ->", where(g)); assert(/^pals/.test(where(g))); p.errs.push(...g.errs);
  }
  console.log("history grew by", H.length - base, "| errors:", p.errs.length ? p.errs : "none"); process.exit(p.errs.length ? 1 : 0);
})().catch(e => { console.log("FAIL", e.stack.slice(0, 900)); process.exit(1); });
