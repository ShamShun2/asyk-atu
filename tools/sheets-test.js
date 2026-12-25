// a page and its sheets of pictures always belong together: every sheet a page asks for exists and is, byte for byte, the one it was built with. Also for the pages of earlier releases, which people may still have open.
// usage: node sheets-test.js index.html [earlier-page.html …]   and what the service worker does with the old names
const fs = require("fs"), path = require("path"), crypto = require("crypto"), assert = require("assert"), vm = require("vm"), ROOT = path.join(__dirname, ".."), md5 = f => crypto.createHash("md5").update(fs.readFileSync(f)).digest("hex").slice(0, 8);
let n = 0; const names = process.argv.slice(2);
const links = f => [...new Set(fs.readFileSync(f, "utf8").match(/gfx\/(?:v\/\w+\.[0-9a-f]{8}\.webp|\w+\.webp\?v=[0-9a-f]{8})/g) || [])];
const named = l => { const m = /^gfx\/(\w+)\.webp\?v=(\w+)$/.exec(l); return m ? `gfx/v/${m[1]}.${m[2]}.webp` : l; };
for (const f of names) { const l = links(f); assert(l.length > 9, f + " asks for sheets"); if (f === names[0]) assert(l.every(q => q.startsWith("gfx/v/")), "the new page uses names of their own"); for (const q of l) { const file = path.join(ROOT, named(q)), v = /([0-9a-f]{8})(?:\.webp)?$/.exec(q)[1]; assert(fs.existsSync(file), `${f}: ${q} is gone`); assert.equal(md5(file), v, `${f}: ${q} is another picture`); n++; } }
/* the worker, with a net of its own */
(async () => {
  const on = {}, store = new Map(); let down = false; const base = "https://a.test/asyk-atu/", key = r => typeof r === "string" ? r : r.url, R = (b, ok = true) => ({ ok, b, clone() { return this; } });
  const net = async r => { if (down) throw Error("no net"); const u = new URL(key(r)), f = path.join(ROOT, u.pathname.replace("/asyk-atu/", "")); return u.pathname.endsWith("/") ? R("page") : fs.existsSync(f) ? R(md5(f)) : R("", false); };
  const cache = { put: async (r, a) => { store.set(key(r), a); }, add: async () => {} }, caches = { open: async () => cache, match: async r => store.get(key(r)), keys: async () => ["asyk-page-2", "asyk-page-3", "other"], delete: async k => { gone.push(k); } }, gone = [];
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "sw.js"), "utf8"), { self: { location: new URL(base + "sw.js"), addEventListener: (t, f) => { on[t] = f; }, skipWaiting() {}, clients: { claim() {} } }, caches, fetch: net, URL, Response: { error: () => R("error", false) } });
  const get = async (u, mode = "no-cors") => { let a = null; const w = []; on.fetch({ request: { url: base + u, method: "GET", mode }, respondWith: p => { a = p; }, waitUntil: p => w.push(p) }); a = await a; await Promise.all(w); return a; };
  for (const f of names) for (const q of links(f)) { const v = /([0-9a-f]{8})(?:\.webp)?$/.exec(q)[1]; assert.equal((await get(q)).b, v, "the worker gives " + q); n++; }
  down = true; for (const f of names) for (const q of links(f)) { const v = /([0-9a-f]{8})(?:\.webp)?$/.exec(q)[1]; assert.equal((await get(q)).b, v, "and without a net " + q); n++; }
  down = false; const w = []; on.activate({ waitUntil: p => w.push(p) }); await Promise.all(w); assert.deepEqual(gone, ["asyk-page-2"]); console.log("sheets-test ok", n);
})().catch(e => { console.log("FAIL", e.message); process.exit(1); });
