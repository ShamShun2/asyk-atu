// Runs the real page in jsdom with a painted canvas: plays levels through pointer events, loses one, restarts. usage: node play.js page.html W H levels(1-based,comma) [shotdir]
const NM = "/home/user/asyk/node_modules/", { JSDOM, VirtualConsole } = require(NM + "jsdom"), C = require(NM + "@napi-rs/canvas"), fs = require("fs");
const [, , page, W, H, list, dir] = process.argv; let html = fs.readFileSync(page, "utf8"); const errs = [];
const vc = new VirtualConsole(); vc.on("jsdomError", e => errs.push(String(e.detail || e.message || e).slice(0, 600))); vc.on("error", (...a) => errs.push(a.map(x => x && x.stack || x).join(" ")));
const w = +W, h = +H; let q = [], now = 0, draw = true;
html = html.replace("root.Asyk = {", "root.__cap = 1; root.Asyk = {").replace(/<link rel="stylesheet"[^>]*>/, "").replace("<script>\n/* Асық ату: screens", "<script>{const O=Asyk.Match;Asyk.Match=class extends O{constructor(i){super(i);window.__M=this}}}</script><script>\n/* Асық ату: screens");
if (process.env.SNAP) html = html.replace("/* ---------- begin ---------- */", "window.__go=i=>start(i-1);window.__end=end;window.__menu=menu;window.__set=load;");
if (process.env.STARS) html = html.replace("try { load(JSON.parse(localStorage.getItem(KEY))); }", "try { load({stars:" + process.env.STARS + "}); }");
let get;
const dom = new JSDOM(html, { runScripts: "dangerously", virtualConsole: vc, url: "http://localhost/", beforeParse(win) {
  win.requestAnimationFrame = f => q.push(f); win.matchMedia = () => ({ matches: false }); win.devicePixelRatio = 1.5; win.ResizeObserver = class { observe() {} };
  const P = win.HTMLCanvasElement.prototype, raw = e => e && e.__n ? e.__n : e && e.__i ? e.__i : e;
  get = e => { if (!e.__n) e.__n = C.createCanvas(e.width, e.height); if (e.__n.width !== e.width) e.__n.width = e.width; if (e.__n.height !== e.height) e.__n.height = e.height; return e.__n; };
  P.getContext = function () { if (this.__g) return this.__g; const el = this; return this.__g = new Proxy({}, { get(_, k) { const x = get(el).getContext("2d"), v = x[k]; return typeof v === "function" ? (...a) => { if (!draw && el.id === 'c' && /^(draw|fill|stroke)/.test(k)) return; if (k === "drawImage") a[0] = raw(a[0].tagName === "CANVAS" ? (get(a[0]), a[0]) : a[0]); return v.apply(x, a); } : v; }, set(_, k, v) { get(el).getContext("2d")[k] = v; return true; } }); };
  P.toDataURL = function () { return "data:image/png;base64," + get(this).toBuffer("image/png").toString("base64"); }; P.setPointerCapture = () => {};
  const par = () => ({ value: 0, setTargetAtTime() {}, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} }); const node = () => ({ gain: par(), playbackRate: { value: 1 }, connect() {}, start(t) { win.__plays.push([this.buffer.key, t]); }, stop() {} }); win.__plays = [];
  win.AudioContext = class { constructor() { this.sampleRate = 22050; this.state = "running"; this.destination = {}; } get currentTime() { return now / 1000; } createGain() { return node(); } createBufferSource() { return node(); } createDynamicsCompressor() { return node(); } createBiquadFilter() { return Object.assign(node(), { frequency: par(), Q: {} }); } createOscillator() { win.__osc = (win.__osc || 0) + 1; return Object.assign(node(), { frequency: par(), start() {} }); } createBuffer(c, n) { const d = new win.Float32Array(n); return { key: n, getChannelData: () => d }; } resume() { return win.Promise.resolve(); } };
  win.Image = class { set src(u) { C.loadImage(Buffer.from(u.split(",")[1], "base64")).then(i => { this.__i = i; this.width = i.width; this.height = i.height; this.onload(); }, e => this.onerror(e)); } };
  win.Element.prototype.getBoundingClientRect = function () { return this.id === "hero" && w > h * 1.05 ? { left: Math.max(0, (w - 1080) / 2) + 32, top: h < 620 ? 90 : 120, width: Math.min(w, 1080) - 502, height: h < 620 ? h - 104 : h - 156 } : this.id === "hero" ? { left: 16, top: h < 610 ? 56 : 96, width: w - 32, height: h < 610 ? h - 420 : Math.max(110, h - (h < 700 ? 428 : 468)) } : { left: 0, top: 0, width: w, height: h }; };
} });
const win = dom.window, doc = win.document, $ = i => doc.getElementById(i), A = () => win.Asyk;
const step = (n = 1) => { for (let i = 0; i < n; i++) { const f = q; q = []; now += 16.7; f.forEach(x => x(now)); } };
const until = (f, max = 4000) => { let i = 0; while (!f() && i++ < max) step(); if (i >= max) throw new Error("stuck waiting: " + f); };
const ev = (t, x, y) => { const e = new win.Event(t, { bubbles: true }); Object.assign(e, { clientX: x, clientY: y, pointerId: 1, button: 0 }); $("c").dispatchEvent(e); };
const shot = n => { if (!dir) return; draw = true; ev('pointermove', 0, 0); step(1); fs.writeFileSync(`${dir}/${n}.png`, $("c").__n.toBuffer("image/png")); draw = false; };
const full = Math.max(95, Math.min(165, h * .2));
let aimed = "";                                        // the page's own turn text tells us nothing, so wait on the arrows and match state
async function main() {
  for (let i = 0; i < 300 && $("load"); i++) await new Promise(r => setTimeout(r, 20));
  if ($("load")) throw new Error("did not load"); step(3); shot("menu"); draw = false;
  if (process.env.SNAP) {                              // still pictures of every screen, for a layout check
    const snap = n => { draw = true; ev("pointermove", 0, 0); step(2); const d = dom.serialize().replace(/<script[\s\S]*?<\/script>/g, ""), cs = [...doc.querySelectorAll("canvas")]; let k = 0;
      fs.writeFileSync(`${process.env.SNAP}/${n}.html`, d.replace(/<canvas([^>]*)><\/canvas>/g, (_, a) => { const c = cs[k++]; return `<img${a.replace(/role="img"|aria-label="[^"]*"/g, "")} src="data:image/png;base64,${get(c).toBuffer("image/png").toString("base64")}">`; })); };
    snap("menu0"); $('tab0').click(); snap("menuA"); doc.querySelector('[data-l="0"]').click(); step(62); snap("l1"); ev("pointerdown", w / 2, h * .75); ev("pointermove", w / 2 - 14, h * .75 + 80); snap("l1aim"); ev("pointerup", w / 2, h * .75);
    win.localStorage.setItem("asyk-atu-1", 1); $("home").click(); $("bhelp").click(); snap("help"); $("close").click(); $("bdye").click(); snap("dyes"); $("close").click();
    process.env.LV.split(",").forEach(n => { win.__go(+n); step(80); snap("lv" + n); });
    win.__go(5); step(5); const M = win.__M; M.over = "win"; M.score[0] = 3; M.throws = 1; M.points = 950; win.__end(); snap("win"); win.__go(5); win.__M.over = "lose"; win.__end(); snap("lose"); win.__menu(); snap("menu1"); process.exit(errs.length ? (console.log(errs), 1) : 0);
  }
  const canAim = () => { const M = win.__M; if (!M || M.turn || M.over) return false; ev("pointerdown", w / 2, h * .7); ev("pointermove", w / 2, h * .7 + 60); const ok = aimed; ev("pointerup", w / 2, h * .7); return ok; };
  const tryShoot = (ang, pow) => { const d = 16 + (pow - .06) / .94 * (full - 16), x = w / 2, y = h * .7; ev("pointerdown", x, y); ev("pointermove", x - Math.sin(ang) * d * .5, y + Math.cos(ang) * d * .5); ev("pointermove", x - Math.sin(ang) * d, y + Math.cos(ang) * d); step(1); if (win.__shoot) shot(win.__shoot); win.__shoot = 0; ev("pointerup", x - Math.sin(ang) * d, y + Math.cos(ang) * d); };
  const wise = M => { const T = M.T, y = T.lineY(M.near), S = M.L.sol; if (S && !M.near) return { x: S[0], ang: S[1], pow: S[2], cur: 0, lob: 0, v: 9 }; let b = null; for (let i = 0; i < 90; i++) { const t = T.bones[Math.floor(Math.random() * T.bones.length)], x = M.near ? 0 : (Math.floor(Math.random() * 7) - 3) * 8, pow = .6 + Math.random() * .4, ang = Math.atan2(t.x + (Math.random() - .5) * 7 - x, y - t.y) - T.gx * .0025; let v = 0; for (const d of [-.02, 0, .02]) v += M.judge(T.simulate(x, M.near, ang + d, pow, 0, 0)); if (!b || v > b.v) b = { x, ang, pow, cur: 0, lob: 0, v }; } return b; };      // for the levels with a goal of their own
  let twisted = 0, lobs = 0;
  for (const lv of list.split(",").map(Number)) {
    for (let tryNo = 1; tryNo <= 6; tryNo++) {
      win.localStorage.getItem("asyk-atu-1"); if (tryNo === 1) $("tab" + Math.floor((lv - 1) / 12)).click(); const btn = doc.querySelector(`[data-l="${lv - 1}"]`); if (tryNo === 1) { if (btn.disabled) throw new Error("locked " + lv); btn.click(); } else $("onext").click();
      let shots = 0, sx = 0; let M = win.__M; step(4); if (tryNo === 1) { win.__shoot = "l" + lv + "-aim"; }
      while (!M.over) {
        until(() => M.over || (!M.turn && !M.T.saka), 6000); if (M.over) break; step(M.L.wave ? 84 : 70); if (M.T.saka || M.turn) continue;
        let best = M.L.goal ? wise(M) : null; for (let i = 0; i < 40 && !M.L.goal; i++) { const a = A().tryAim(M.T, M.near, Math.random); if (lv === 1 && a.x) continue; if (!best || a.v > best.v) best = a; }
        if (M.near) sx = 0; while (sx !== best.x) { $(best.x > sx ? 'right' : 'left').click(); sx += best.x > sx ? 8 : -8; } const lb = $("lob"); if (!lb.hidden && (lb.getAttribute("aria-pressed") === "true") !== !!best.lob) lb.click(); if (best.lob && lb.hidden) throw new Error("no button for a lob, level " + lv);
        const tw = $("curl"); if (!tw.hidden && (tw.getAttribute("aria-pressed") === "true") !== !!best.cur) tw.click();
        tryShoot(best.ang, best.pow); if (best.lob) { lobs++; if (!M.T.last.lob) throw new Error("not a lob"); } if (best.cur) { if ($("lock").hidden || M.T.saka) throw new Error("the aim is not locked, level " + lv); const y = h * .75, x = w / 2 + best.cur * Math.max(56, Math.min(90, w * .2)); ev("pointerdown", w / 2, y); ev("pointermove", x, y); if (!twisted) shot("l" + lv + "-twist"); twisted++; ev("pointerup", x, y); if (M.T.saka && Math.abs(M.T.last.cur - best.cur) > .06) throw new Error("wrong twist"); } shots++; if (!M.T.saka) throw new Error("throw did not start, level " + lv);
        step(22); if (shots === 1 && tryNo === 1) shot("l" + lv + "-fly");
        until(() => !M.T.saka); if (M.L.goal === "one" && M.over !== "win") { until(() => win.__M !== M); M = win.__M; }
      }
      until(() => !$("over").hidden, 400); console.log(`twisted throws so far ${twisted}, lobs ${lobs}`); console.log(`level ${lv} try ${tryNo}: ${M.over} ${M.score} throws left ${M.throws} points ${M.points} | ${$("ot").textContent} | ${$("op").textContent}`);
      if (M.over === "win") { $("omenu").click(); step(2); break; }
      if (tryNo === 6) throw new Error("not won in 6 tries: " + lv);
    }
  }
  // lose level 1 on purpose, then restart
  $("tab0").click(); doc.querySelector('[data-l="0"]').click(); step(4); let M = win.__M; while (!M.over) { until(() => M.over || !M.T.saka); step(70); if (!M.over && !M.T.saka) { tryShoot(1.1, .5); until(() => !M.T.saka); } }
  until(() => !$("over").hidden, 400); console.log("lose:", M.over, $("ot").textContent, "|", $("op").textContent, "| button", $("onext").textContent); $("onext").click(); step(5); if (win.__M === M || !$("over").hidden) throw new Error("restart failed"); console.log("restart ok, throws", win.__M.throws);
  $("home").click(); $("bhelp").click(); console.log("help poses", $("poses").children.length); $("close").click(); $("bdye").click(); console.log("dyes", [...$("dyes").children].map(b => b.textContent).join(" / ")); $("bset").click(); $("m1").click();
  console.log("saved", win.localStorage.getItem("asyk-atu-1")); console.log("bone knock tones", win.__osc); console.log("sounds played", win.__plays.length, "different", new Set(win.__plays.map(p => p[0])).size); console.log("errors:", errs.length ? errs : "none"); process.exit(errs.length ? 1 : 0);
}
main().catch(e => { console.log("FAIL", e.stack, errs.slice(0, 3)); process.exit(1); });
