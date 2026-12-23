// one copy of the real page in jsdom with a painted canvas and a hand-driven clock
const NM = "/home/user/asyk/node_modules/", { JSDOM, VirtualConsole } = require(NM + "jsdom"), C = require(NM + "@napi-rs/canvas"), fs = require("fs");
module.exports = async (page, w, h, url, opt = {}) => {
  const errs = [], vc = new VirtualConsole(); vc.on("jsdomError", e => errs.push(String(e.detail && e.detail.stack || e.message || e).slice(0, 700))); for (const k of ["error", "warn"]) vc.on(k, (...a) => errs.push(a.map(x => x && x.stack || x).join(" ")));
  let html = fs.readFileSync(page, "utf8").replace(/<link rel="stylesheet"[^>]*>/, "").replace("<script>\n/* Асық ату: everything", "<script>{const O=Asyk.Match;Asyk.Match=class extends O{constructor(i){super(i);window.__M=this}}}</script><script>\n/* Асық ату: everything");
  if (opt.hook) html = html.replace("/* ---------- begin ---------- */", "window.__ui = t => eval(t);");
  let q = [], now = 0, P = { draw: !!opt.draw }, get;
  const dom = new JSDOM(html, { runScripts: "dangerously", virtualConsole: vc, url, beforeParse(win) {
    win.requestAnimationFrame = f => q.push(f); Object.defineProperty(win.document, "hidden", { get: () => false }); win.matchMedia = () => ({ matches: false }); win.devicePixelRatio = 1.5; win.ResizeObserver = class { observe() {} }; if (opt.fetch) win.fetch = opt.fetch; if (opt.setup) opt.setup(win);
    const T = win.HTMLCanvasElement.prototype, raw = e => e && e.__n ? e.__n : e && e.__i ? e.__i : e; get = e => { if (!e.__n) e.__n = C.createCanvas(e.width, e.height); if (e.__n.width !== e.width) e.__n.width = e.width; if (e.__n.height !== e.height) e.__n.height = e.height; return e.__n; };
    T.getContext = function () { if (this.__g) return this.__g; const el = this; return this.__g = new Proxy({}, { get(_, k) { const x = get(el).getContext("2d"), v = x[k]; return typeof v === "function" ? (...a) => { if (!P.draw && el.id === "c" && /^(draw|fill|stroke)/.test(k)) return; if (k === "drawImage") a[0] = raw(a[0].tagName === "CANVAS" ? (get(a[0]), a[0]) : a[0]); return v.apply(x, a); } : v; }, set(_, k, v) { get(el).getContext("2d")[k] = v; return true; } }); };
    T.toDataURL = function () { return "data:image/png;base64," + get(this).toBuffer("image/png").toString("base64"); }; T.setPointerCapture = () => {};
    win.Image = class { set src(u) { C.loadImage(Buffer.from(u.split(",")[1], "base64")).then(i => { this.__i = i; this.width = i.width; this.height = i.height; this.onload(); }, e => this.onerror(e)); } };
    win.Element.prototype.getBoundingClientRect = function () { return this.id === "hero" ? (w > h * 1.05 ? { left: Math.max(0, (w - 1080) / 2) + 32, top: 120, width: Math.min(w, 1080) - 502, height: h - 156 } : { left: 16, top: h < 610 ? 56 : 96, width: w - 32, height: Math.max(64, h - (h < 610 ? 470 : h < 700 ? 480 : 522)) }) : { left: 0, top: 0, width: w, height: h }; };
  } });
  const win = dom.window, doc = win.document, $ = i => doc.getElementById(i);
  Object.assign(P, { win, doc, $, errs, step(n = 1) { for (let i = 0; i < n; i++) { const f = q; q = []; now += 16.7; f.forEach(x => x(now)); } }, wait: ms => new Promise(r => setTimeout(r, ms)),
    shoot(ang, pow) { const full = Math.max(95, Math.min(165, h * .2)), d = 16 + (pow - .06) / .94 * (full - 16), x = w / 2, y = h * .7, ev = (t, a, b) => { const e = new win.Event(t, { bubbles: true }); Object.assign(e, { clientX: a, clientY: b, pointerId: 1, button: 0 }); $("c").dispatchEvent(e); }; ev("pointerdown", x, y); ev("pointermove", x - Math.sin(ang) * d, y + Math.cos(ang) * d); ev("pointerup", x - Math.sin(ang) * d, y + Math.cos(ang) * d); },
    async until(f, label, ms = 9000) { const t = Date.now(); while (!f()) { P.step(6); await P.wait(1); if (Date.now() - t > ms) throw Error("stuck: " + (label || f) + " | " + $("nb").textContent.slice(0, 400) + " | " + errs.join("; ").slice(0, 900)); } },
    snap(file) { const was = P.draw; P.draw = true; P.step(2); const cs = [...doc.querySelectorAll("canvas")]; doc.querySelectorAll("input").forEach(i => i.setAttribute("value", i.value)); let k = 0; fs.writeFileSync(file, dom.serialize().replace(/<script[\s\S]*?<\/script>/g, "").replace(/<canvas([^>]*)><\/canvas>/g, (_, a) => `<img${a.replace(/role="img"|aria-label="[^"]*"/g, "")} src="data:image/png;base64,${get(cs[k++]).toBuffer("image/png").toString("base64")}">`)); P.draw = was; },
    async ready() { for (let i = 0; i < 400 && $("load"); i++) await P.wait(10); if ($("load")) throw Error("did not load " + errs); P.step(3); return P; } });
  return P.ready();
};
