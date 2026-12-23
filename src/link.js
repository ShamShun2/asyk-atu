/* the first page can't reach the network, so its menu has one link to the open site; it carries the stars along */
  { const a = document.createElement("a"), to = () => { a.href = "https://shamshun2.github.io/asyk-atu/#s=" + save.stars.map(n => Math.max(0, Math.min(3, n | 0))).join("") + save.dye; };
    a.className = "way gold"; a.id = "web"; a.target = "_blank"; a.rel = "noopener"; a.innerHTML = "<span><b>Играть онлайн</b><small>Дуэль, турнир и таблица друзей на сайте игры</small></span>"; to(); a.onpointerdown = a.onfocus = a.onclick = to; $("friends").replaceChildren(a); }
