// keeps the last page of the game for a bad connection. The network always goes first, so a new version is never hidden by an old one; other sites and the check pages are not touched
const KEEP = "asyk-page-3", HOME = new URL("./", self.location).href;
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(KEEP).then(c => c.add(HOME)).catch(() => {})); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith("asyk-") && k !== KEEP).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url); if (r.method !== "GET" || u.origin !== self.location.origin) return;
  const page = r.mode === "navigate", home = u.pathname === new URL(HOME).pathname || u.pathname === new URL(HOME).pathname + "index.html"; if (page ? !home : !/\/(gfx|icons)\//.test(u.pathname)) return;
  // a page from before the sheets had names of their own asks for gfx/oyin.webp?v=1234abcd: it gets the very sheet it was built with
  const old = !page && /^(.*\/gfx\/)(\w+)\.webp$/.exec(u.pathname), v = old && u.searchParams.get("v"), own = v && /^[0-9a-f]{8}$/.test(v) ? new URL(old[1] + "v/" + old[2] + "." + v + ".webp", u).href : null;
  const at = page ? HOME : own || r, ask = own ? fetch(own).then(a => a.ok ? a : fetch(r)) : fetch(r);      // invitations (?d=…) and the plain address are one page
  e.respondWith(ask.then(a => { if (a.ok) { const b = a.clone(); e.waitUntil(caches.open(KEEP).then(c => c.put(at, b)).catch(() => {})); } return a; }).catch(() => caches.match(at).then(a => a || Response.error())));
});
