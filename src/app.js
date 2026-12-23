    /* ---------- the game as an app: its icon on the home screen, the whole screen, and the page itself is kept for a bad connection ---------- */
    let offer = null; const alone = () => ["fullscreen", "standalone"].some(m => window.matchMedia && matchMedia(`(display-mode: ${m})`).matches) || navigator.standalone === true, apple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || /Mac/.test(navigator.platform || "") && navigator.maxTouchPoints > 1;
    if (navigator.serviceWorker && location.protocol === "https:" && window.top === window) navigator.serviceWorker.register("sw.js").catch(() => {});
    function install() {
      press1(); if (offer) { const o = offer; offer = null; o.prompt(); if (o.userChoice) o.userChoice.catch(() => {}).then(appBtn); return; }
      show("sheet", false); const steps = apple() ? ["Откройте игру в браузере Safari.", "Нажмите кнопку «Поделиться»: квадрат со стрелкой вверх.", "Выберите «На экран „Домой“» и нажмите «Добавить»."] : ["Откройте игру в браузере Chrome.", "Нажмите три точки вверху справа.", "Выберите «Добавить на главный экран» или «Установить приложение»."];
      card("Иконка на телефоне", [el("ol", {}, ...steps.map((t, i) => el("li", { text: `${i + 1}. ${tr(t)}` }))), el("p", { text: tr(apple() ? "На iPhone игра с иконки начинает с первого уровня, если вы не вошли в кабинет по почте." : "Звёзды и монеты останутся на месте.") }), big("Понятно", () => { press1(); show("net", false); })]);
    }
    function appBtn() { $("bapp").hidden = !offer || alone(); $("binst").hidden = alone(); }
    $("bapp").onclick = $("binst").onclick = install; addEventListener("beforeinstallprompt", e => { e.preventDefault(); offer = e; appBtn(); }); addEventListener("appinstalled", () => { offer = null; appBtn(); }); appBtn();
