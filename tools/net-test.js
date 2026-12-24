// two separate phones play a duel through the real page and the real server rules (kept in memory). usage: node net-test.js site.html arena [snapdir]
const boot = require("./harness.js"), S = require("../server/asyk.js"), A = require("../src/engine.js").Asyk, assert = require("assert"), store = require("../server/memory.js")();
const [, , page, arena, dir] = process.argv, SITE = "https://example.test/asyk-atu/"; let lose = 0, calls = 0;
const fetch = async (u, o) => { calls++; if (lose > 0) { lose--; throw Error("offline"); } const r = await S.handle(JSON.parse(o.body), store); await new Promise(y => setTimeout(y, 3 + Math.random() * 12)); return { json: async () => JSON.parse(JSON.stringify(r.json)) }; };
const click = (p, t) => { const b = [...p.doc.querySelectorAll("#net button, #menu button, #over button")].filter(x => !x.closest("[hidden]") || x.closest("#menu") && !x.closest("#menu").hidden).find(x => x.textContent.trim().startsWith(t)); if (!b) throw Error("no button " + t + " in: " + p.$("net").textContent); b.click(); };
const fast = win => { const st = win.setTimeout; win.setTimeout = (f, ms) => st(f, ms > 1000 && ms < 11000 ? ms / 60 : ms); };
(async () => {
  const [a, b] = await Promise.all([boot(page, 375, 700, SITE, { fetch, setup: fast, hook: 1 }), boot(page, 1280, 720, SITE, { fetch, setup: fast, hook: 1 })]), both = [a, b]; const snap = (p, n) => dir && p.snap(`${dir}/${n}.html`);
  if (dir) snap(a, "menu"); click(a, "Дуэль"); click(a, "Позвать друга"); assert(a.$("nerr").textContent.includes("имя")); await a.wait(5); a.$("nname").value = "Алия"; a.doc.querySelector(".ar ." + arena).click(); snap(a, "duel"); click(a, "Позвать друга");
  await a.until(() => a.doc.querySelector(".code"), "lobby"); const code = a.doc.querySelector(".code").textContent; snap(a, "lobby");
  click(b, "Дуэль"); b.$("nname").value = "<b>Шамс"; b.$("ncode").value = "zzzzz"; click(b, "Войти"); await b.until(() => b.$("nerr").textContent, "bad code message"); await b.wait(5); console.log("wrong code:", b.$("nerr").textContent); b.$("ncode").value = code.toLowerCase(); click(b, "Войти");
  for (const p of both) await p.until(() => p.$("net").hidden && !p.$("hud").hidden, "start"); let rounds = 0, lost = 0, reloads = 0;
  const M = p => p.win.__M, sides = () => both.map(p => p.$("goal").textContent.replace(/\s+/g, " ").trim());
  const seen = [], used = []; while (rounds < 4) {
    let n = 0; const t0 = Date.now();
    while (a.$("net").hidden || b.$("net").hidden) {
      const p = both.find(x => x.$("net").hidden && x.$("right") && !x.$("right").hidden && !M(x).over && !M(x).T.saka); both.forEach(x => x.step(8)); await a.wait(1); if (Date.now() - t0 > 40000) throw Error("round too long " + sides() + " " + n + " " + store.R[code].state.rl + " " + JSON.stringify(store.R[code].state.m) + both.map(x => x.win.__ui ? x.win.__ui("state") : "").join() + both.map(x => x.errs.join()).join());
      if (!p) continue; const m = M(p), dump = JSON.stringify([m.score, m.turn, m.T.bones.length]); if (n === 2) { lose = 3; lost++; }
      if (n === 1) snap(p, "play-mine"); const t = A.think(m.T, m.near, .8, Math.random, 14); for (const id of ["tr0", "tr1"]) if (!p.$(id).hidden && !p.$(id).classList.contains("gone") && !m.tk && Math.random() < .4) { p.$(id).click(); if (!m.tk) throw Error("not armed"); used.push(m.tk); } let x = +p.sx || 0; p.shoot(t.ang + Math.atan2(t.x, m.T.lineY(m.near)) * -0 , t.pow); if (!m.T.saka) throw Error("no throw " + dump); n++; p.step(3);
      const o = both[1 - both.indexOf(p)]; if (n === 2 && dir) { await o.until(() => M(o).T.saka, "replay"); o.step(20); snap(o, "play-friend"); }
      if (n === 4 && !rounds) {                         // the friend closes the page and comes back
        reloads++; const st = o.win.localStorage.getItem("asyk-net-1"), k = both.indexOf(o), [w, h] = k ? [1280, 720] : [375, 700]; const f = await boot(page, w, h, SITE + "?d=" + code, { fetch, setup: win => { fast(win); win.localStorage.setItem("asyk-net-1", st); } }); both[k] = f; await f.until(() => f.$("net").hidden && !f.$("hud").hidden, "come back"); if (o.errs.length) throw Error(o.errs[0]); o.win.close(); if (k) b.gone = 1; else a.gone = 1; both[k].back = true; Object.assign(k ? b : a, f); }
      if (n > 120) throw Error("too many throws");
    }
    rounds++; const row = store.R[code].state; const h = both.map(p => p.$("nt").textContent); console.log(`${arena} round ${rounds}: ${row.shots.length} throws, score ${row.m.score.join(":")}, screens: ${h.join(" | ")}`); seen.push(row.rl); assert.equal(h.filter(x => /Победа|Серия ваша/.test(x)).length, 1); both.forEach((p, i) => assert.equal(p.doc.querySelector(".big2").textContent, i === row.p.findIndex(q => q.name === "Алия") ? row.m.score.join(":") : row.m.score.slice().reverse().join(":")));
    if (rounds < 4) { if (rounds === 1) snap(both[0], "over"); const fin = Math.max(...row.sw) > 1, k = rounds & 1, B = both[k]; if (rounds > 1 && !fin) assert(/Дальше/.test(B.$("nb").textContent)); click(B, fin ? B.$("nt").textContent.includes("ваша") ? "Новая серия" : "Отыграться" : "Следующая партия"); for (const p of both) await p.until(() => p.$("net").hidden && store.R[code].state.round === rounds + 1 && !M(p).over, "next round"); }
  }
  assert.deepEqual(seen.map(r => A.RULES.indexOf(r)), [0, 1, 2, 3]); assert(used.length > 3, "tricks"); console.log("rules:", seen.join(), "tricks:", used.join(), "pair:", JSON.stringify(store.R[code].state.pr)); assert(/Вы \d+, /.test(both[0].$("nb").textContent)); click(both[0], "Закончить дуэль"); await both[1].until(() => both[1].$("nt").textContent.includes("закончилась"), "friend left"); console.log("friend sees:", both[1].$("nb").textContent);
  const E = both.flatMap(p => p.errs); console.log("lost connections:", lost, "reloads:", reloads, "server calls:", calls, "errors:", E.length ? E : "none"); process.exit(E.length ? 1 : 0);
})().catch(e => { console.log("FAIL", e.stack); process.exit(1); });
