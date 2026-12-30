  /* ----- one road through all the levels: a strip for every place, four levels on it, the way turns at the edge of the screen. The strips are gfx/m/<place>.webp (tools/mapart.js) and load as they come near.
     The road is built once for a language; after that only the levels that changed are drawn anew ----- */
  const BANDS = []; LEVELS.forEach((L, i) => { const b = BANDS[BANDS.length - 1]; if (b && b.p === L.place) return b.n++; const cut = BOOKS.some(q => q[0] === i) || i >= HOMEL + 100 && (i >= HOMEL + 300 ? (i - HOMEL) % 20 === 0 : [0, 24, 48, 72].includes((i - HOMEL) % 100)); BANDS.push({ p: L.place, i, n: 1, cut, left: !cut && !b.left }); });      // cut: a new part or season, its road begins at the left
  const HB = 150, SX = [54, 138, 222, 306], SY = [92, 74, 78, 94], LOCK = '<svg class="lk" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.500 11V8.200a4.500 4.500 0 019 0V11" fill="none" stroke="currentColor" stroke-width="2.400"/><rect x="5" y="10.500" width="14" height="10" rx="2.200" fill="currentColor"/></svg>';
  const STRIP = typeof GFX === "object" && /^(https?:|gfx\/|\.)/.test(GFX.atlas || ""), CHAPS = ["", "", "", "Ночь", "Игры", "Сказка"];
  let built = "", spot = -1, shown9 = -2, tops = null, book9 = -1, rolling = 0;
  /* the way over strip k: in from the one above, through its levels, out to the one below; a new part begins its own road */
  function way9(k, first, last) {
    const b = BANDS[k], left = b.left, x = j => left ? SX[3 - j] : SX[j], e = q => q > 180 ? 374 : -14; let d = ""; const turn1 = (q, dy) => `C${e(q)} ${SY[3] + 30 + dy} ${e(q)} ${HB + SY[0] - 40 + dy} ${q} ${HB + SY[0] + dy}`;
    d = first ? `M${x(0)} ${SY[0]}` : `M${x(0)} ${SY[3] - HB}` + turn1(x(0), -HB); for (let j = 1; j < b.n; j++) { const m = (x(j - 1) + x(j)) / 2; d += `C${m} ${SY[j - 1]} ${m} ${SY[j]} ${x(j)} ${SY[j]}`; } if (!last) d += turn1(x(3), 0);
    return `<svg viewBox="0 0 360 ${HB}" preserveAspectRatio="none" aria-hidden="true">${["r0", "r1", "r2"].map(c => `<path class="${c}" d="${d}"/>`).join("")}</svg>`;
  }
  const goOf = b => { const n = next(); if (bookOf(pageOf(n)) !== b) { const [q0, q1] = BOOKS[b]; for (let i = q0; i < q1; i++) if (!save.stars[i] && !passed9(i) && opened(i)) return i; } return n; };      // in another part of the road the big button plays on in that part
  const sum9 = b => save.stars.slice(BOOKS[b][0], BOOKS[b][1]).reduce((x, y) => x + y, 0), span9 = b => `${BOOKS[b][0] + 1}–${BOOKS[b][1]}`;
  function road(names) {
    const box = $("levels"); if (built !== save.lang) {
      built = save.lang; tops = null; let h = "";
      BANDS.forEach((b, k) => { const o = BOOKS.findIndex(q => q[0] === b.i), s = b.cut && b.i >= HOMEL + 100 ? Neon.seasonLine(pageOf(b.i)) : "", nx = BANDS[k + 1];
        if (o >= 0) h += `<div class="mh c${o}"><span><b>${o === 3 ? tr("Ночной Алматы") : o === 4 ? tr("Страна игр") : o === 5 ? tr("Дорога Ер Төстіка") : tr("Уровни {0}", span9(o))}</b><small>${o === 3 ? tr("Уровни {0}", span9(o)) + ", " + tr("История в 4 сезонах").toLowerCase() : o >= 4 ? tr("Уровни {0}", span9(o)) : ""}</small></span><em data-o="${o}"></em></div>`; h += s;
        h += `<section class="bd${b.left ? " rl" : ""}" data-k="${k}">${STRIP ? `<img src="gfx/m/${b.p}.webp" alt="" loading="lazy" decoding="async">` : ""}${way9(k, b.cut, !nx || nx.cut)}<h2>${tr(names[b.p])}</h2>`; for (let j = 0; j < b.n; j++) h += `<button data-l="${b.i + j}" class="n${j}"></button>`; h += "</section>"; });
      box.innerHTML = h; box.querySelectorAll(".bd img").forEach(q => { q.onerror = () => q.remove(); }); BANDS.forEach((b, k) => { const q = Art.tone(b.p), s = box.querySelector(`[data-k="${k}"]`); if (q) s.style.background = `linear-gradient(${q[0]},${q[1]})`; });
    }
    marks(); box.querySelectorAll("em[data-o]").forEach(e => { const b = +e.dataset.o; e.innerHTML = star(true) + tr("{0} из {1}", sum9(b), (BOOKS[b][1] - BOOKS[b][0]) * 3); });
  }
  function marks() {
    const now = goOf(book9 < 0 ? bookOf(page) : book9); for (const e of $("levels").querySelectorAll("button")) {
      const i = +e.dataset.l, L = LEVELS[i], s = save.stars[i], op = opened(i), cur = i === now && !s, key = `${+op}${s}${+cur}${+passed9(i)}`; if (e.dataset.s === key) continue; e.dataset.s = key;
      e.className = e.className.slice(0, 2) + (op ? s ? " won" : cur ? " now" : " free" : " off") + (L.duel ? " duel" : ""); e.disabled = !op; e.setAttribute("aria-label", `${tr("Уровень {0}", i + 1)}, ${tr(L.name)}, ${op ? tr("звёзд: {0}", s) : tr("закрыт")}`);
      e.innerHTML = op ? `<b>${i + 1}</b>${s ? `<span>${[1, 2, 3].map(k => star(s >= k)).join("")}</span>` : ""}${cur ? `<u>${tr("Вы здесь")}</u>` : ""}` : LOCK;
    }
  }
  /* the row above the road and the big button follow the part that is on the screen */
  function part(b) {
    if (pane === "solo") { if (b === 3) save.tips.city = 1; if (b === 4) save.tips.games = 1; if (b === 5) save.tips.road = 1; } book9 = b; const now = goOf(b), fresh = o => o === 3 && !save.tips.city || o === 4 && !save.tips.games || o === 5 && !save.tips.road;
    $("books").innerHTML = BOOKS.map((q, o) => `<button aria-pressed="${o === b}" class="c${o}${fresh(o) ? " new" : ""}" data-o="${o}" aria-label="${o > 2 ? tr(o === 3 ? "Ночной Алматы" : o === 5 ? "Дорога Ер Төстіка" : "Страна игр") + ", " : ""}${tr("Уровни {0}", span9(o))}">${CHAPS[o] ? tr(CHAPS[o]) : q[0] + 1}</button>`).join("");
    $("play").innerHTML = `${tr("Играть")}<small>${now + 1}. ${tr(LEVELS[now].name)}</small>`; $("play").onclick = () => start(now); return now;
  }
  const rowOf = i => $("levels").querySelector(`[data-l="${i}"]`).parentElement;
  function rollTo(i) { const box = $("levels"), s = rowOf(i); page = pageOf(i); shown9 = page; box.scrollTop = Math.max(0, s.offsetTop - Math.max(0, (box.clientHeight - HB) * .42)); }
  function rolled() {
    rolling = 0; if (mode !== "menu" || pane !== "solo") return; const box = $("levels"), y = box.scrollTop + box.clientHeight * .42; if (!box.clientHeight) return; if (!tops || tops.w !== box.clientWidth) { tops = [...box.querySelectorAll(".bd")].map(s => s.offsetTop); tops.w = box.clientWidth; }
    let a = 0, b = tops.length - 1; while (a < b) { const m = a + b + 1 >> 1; if (tops[m] <= y) a = m; else b = m - 1; } page = shown9 = pageOf(BANDS[a].i); const o = bookOf(page); if (o !== book9) { part(o); marks(); }
  }
  $("levels").addEventListener("scroll", () => { if (!rolling) rolling = requestAnimationFrame(rolled); }, { passive: true });
  $("books").onclick = e => { const b = e.target.closest("button"); if (!b) return; press1(); const i = goOf(+b.dataset.o), [q0, q1] = BOOKS[+b.dataset.o]; page = pageOf(i >= q0 && i < q1 ? i : q0); part(+b.dataset.o); marks(); rollTo(i >= q0 && i < q1 ? i : q0); };
  $("bfoe").onclick = () => { press1(); const on = $("foes").hidden; $("foes").hidden = !on; $("bfoe").setAttribute("aria-expanded", on); };
  /* opened from the main screen: where the road goes on; after a level: that level */
  function openRoad(names, came) {
    const i = spot >= 0 ? spot : page >= 0 && page !== shown9 ? PAGES[page][0] : came || shown9 < 0 ? next() : -1; spot = -1; if (i >= 0) page = pageOf(i); if (came) { $("foes").hidden = true; $("bfoe").setAttribute("aria-expanded", false); }
    part(bookOf(page)); road(names); if (i >= 0) rollTo(i);
  }
