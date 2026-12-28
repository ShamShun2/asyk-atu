    /* ---------- how fast and how loud it is on this very phone. A picture finer than the phone can paint in time is made a little simpler by itself ---------- */
    let probe = null; const beat = []; let tried = 0, before = 0; const mid = (a, p = .5) => a.slice().sort((x, y) => x - y)[Math.floor(a.length * p)];
    function pulse(ms) {                                 // the time between two frames while something flies
      if (ms > 250 || ms < 3 || document.hidden) return; if (probe) probe.push(ms); if (!(mode === "game" && ["fly", "foe"].includes(state) || mode === "arc" && Arc.now() && ["fly", "play"].includes(Arc.now().ph))) return;
      beat.push(ms); if (beat.length < 150) return; const m = mid(beat), l = save.lite | 0; beat.length = 0; if (tried > 3) return;
      if (before && m > before * .88) { save.lite = Math.max(0, l - 1); before = 0; tried = 9; keep(); fresh4(); }      // a smaller picture didn't help: the phone itself counts thirty a second, so the finer one comes back
      else if (m > 25 && l < 2) { before = m; tried++; save.lite = l + 1; keep(); fresh4(); } else before = 0;
    }
    let due = false; const fresh4 = () => { due = true; }, sized = () => { if (due && (mode !== "game" || ["aim", "net", "done"].includes(state)) && mode !== "arc") { due = false; measure(); dirty = true; } };
    function check() {
      Snd.wake(); panel("Проверка телефона", [el("p", { text: "Займёт около 15 секунд: пройдут три анимации со звуком. Снимите телефон с беззвучного режима и прибавьте громкость." }), el("button", { cls: "big", text: "Начать", onclick: () => { Snd.wake(); Snd.tap(); if (save.mute) { save.mute = false; keep(); mute(); } go5(); } })]);
    }
    function go5() {
      probe = []; const list = [["trail", "ushqyn"], ["hit", "naizagai"], ["win", "otshashu"]], one = () => { const q = list.shift(); if (q) return look(q[0], q[1], one); const a = probe; probe = null; menu("home"); heard5(a); }; one();
    }
    function heard5(a) {
      const again = () => { Snd.wake(); Snd.hush(); Snd.clack(120); setTimeout(() => Snd.win(), 350); }, done = t => () => { Snd.hush(); result5(a, t); }; again();
      panel("Что было слышно?", [el("p", { text: "Сейчас звучит стук асыков, потом домбра." }), el("button", { cls: "soft wide", text: "Повторить звук", onclick: again }), ...["Всё слышно хорошо", "Хрипит или прерывается", "Тишина"].map((t, i) => el("button", { cls: i ? "soft wide" : "big", text: t, onclick: done(i) }))]);
    }
    function result5(a, snd) {
      const m = mid(a) || 16.7, fps = Math.min(240, Math.round(1000 / m)), slow1 = mid(a, .95) || m, good = m < 19, ok5 = m < 26, line = tr("Асық ату: {0} кадр/с, 95% {1} мс, экран {2}, графика {3}, звук {4}", fps, Math.round(slow1), `${W}x${H} x${(devicePixelRatio || 1).toFixed(1)}`, 2 - (save.lite | 0), tr(["хорошо", "хрипит", "тишина"][snd]));
      const b = el("button", { cls: "soft wide", text: "Скопировать итог", onclick: async () => { Snd.tap(); try { await navigator.clipboard.writeText(line); b.textContent = tr("Скопировано"); } catch (e) { const r = document.createRange(); r.selectNodeContents(c); getSelection().removeAllRanges(); getSelection().addRange(r); } } }), c = el("p", { cls: "dim", id: "chk" }); c.textContent = line;
      panel(good && !snd ? "Всё в порядке" : "Итог проверки", [el("p", { text: tr("Скорость: {0} кадров в секунду.", fps) + " " + tr(good ? "Плавно, лучше не нужно." : ok5 ? "Хорошо, но без запаса." : "Маловато. Если включено энергосбережение, выключите его и проверьте ещё раз. Игра сама упростит картинку, если телефон не успевает.") }),
        el("p", { text: snd === 2 ? "Нет звука: кнопками громкости прибавьте именно «Мультимедиа», снимите режим «Без звука» и посмотрите, не выключен ли звук у вкладки браузера." : snd ? "Звук хрипит: закройте другие приложения с музыкой и видео и проверьте ещё раз. Если не помогло, скопируйте итог и пришлите." : "Звук в порядке." }), c, b, el("button", { cls: "soft wide", text: "Проверить ещё раз", onclick: () => { Snd.tap(); check(); } })]);
    }
