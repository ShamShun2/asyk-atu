// «Проверить звук и скорость» and the picture that gets simpler by itself on a slow phone. usage: node check-test.js site.html
const assert = require("assert"), boot = require("./harness.js");
(async () => {
  for (const lang of ["ru", "kk", "en"]) {
    const p = await boot(process.argv[2], 390, 780, "https://example.test/asyk-atu/", { hook: 1, setup: w => w.localStorage.setItem("asyk-atu-1", JSON.stringify({ stars: [1], lang, mute: true })) }), ui = p.win.__ui, T = s => ui(`tr(${JSON.stringify(s)})`), btn = t => { const b = [...p.doc.querySelectorAll("#trv button")].find(b => b.textContent === T(t)); if (!b) throw Error("no " + t + ": " + (p.$("trv") || p.doc.body).textContent.slice(0, 300)); b.click(); };
    p.$("bhelp").click(); p.$("bcheck").click(); btn("Начать"); assert.equal(ui("save.mute"), false); assert(ui("Fx.look()")); let n = 0; while (n++ < 2500 && !(p.$("trv") && p.$("trv").textContent.includes(T("Что было слышно?")))) { p.step(2); if (n % 40 === 0) await p.wait(0); } assert(p.$("trv"), "three shows have ended"); assert.equal(ui("mode"), "menu"); console.log(lang, "seconds", (n * 2 / 60).toFixed(0)); btn("Повторить звук"); btn(lang === "ru" ? "Всё слышно хорошо" : "Тишина"); const t = p.$("trv").textContent; assert(/60/.test(t), t); assert(!/undefined|NaN|\{\d/.test(t)); if (lang === "kk") assert(!/Скорость|Звук/.test(t.split("Асық ату:")[0]), t); console.log("  ", t); btn("Проверить ещё раз"); p.$("trv").click(); 
    // a slow phone: every frame takes 40 ms until the picture is smaller
    for (const helps of [true, false]) { ui("save.lite = 0; measure(); start(3)"); const D0 = ui("D"), raw = p.win.requestAnimationFrame; let seen = 0; for (let i = 0; i < 12; i++) { for (let k = 0; k < 160; k++) ui(`state = "fly", Fx.pulse(${helps ? "[40, 22, 17][save.lite | 0]" : "34"})`); ui('state = "aim"; Fx.sized()'); } console.log("   helps", helps, "lite", ui("save.lite"), "D", D0, ui("D")); if (lang === "ru" && helps) { assert.equal(ui("save.lite"), 1); } if (!helps) assert.equal(ui("save.lite"), 0, "thirty a second by the phone's own wish: the finer picture stays"); ui("menu('home')"); }
    assert.deepEqual(p.errs, []); p.win.close();
  }
  console.log("ALL OK"); process.exit(0);
})().catch(e => { console.log("FAIL", e.stack); process.exit(1); });
