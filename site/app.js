// 畫面程式：只負責讀 data.js（建置時由 app/build.py 產生）並顯示；文字都來自 text.js。
(function () {
  "use strict";
  const T = window.TEXT;
  const D = window.SITE_DATA;
  const main = document.getElementById("main");
  const SAVE_KEY = "drg-saved-v1";

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const byId = (list, key, value) => list.find((x) => x[key] === value);

  // ---------- 收藏（只存在這台電腦） ----------
  function loadSaved() {
    try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || []; } catch (e) { return []; }
  }
  function storeSaved(list) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(list)); } catch (e) { /* 無痕模式等情況存不了，就只在這次有效 */ }
  }
  let saved = loadSaved();
  const isSaved = (url) => saved.some((s) => s.url === url);

  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast.t);
    toast.t = setTimeout(() => el.classList.remove("show"), 2200);
  }

  // ---------- 小元件 ----------
  const starButton = (r, slug) =>
    `<button type="button" class="star" data-star="${esc(r.url)}" data-slug="${esc(slug)}" aria-pressed="${isSaved(r.url)}" aria-label="${esc((isSaved(r.url) ? T.unsave : T.save) + "：" + r.name)}">${isSaved(r.url) ? "★ " + T.unsave : "☆ " + T.save}</button>`;
  const tagList = (tags) => tags.length ? `<ul class="tags" aria-label="標籤">${tags.map((t) => `<li class="tag">${esc(t)}</li>`).join("")}</ul>` : "";
  const extLink = (r, cls) => `<a class="${cls || ""}" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.name)}<span class="sr">${T.openNewTab}</span></a>`;

  function resourceRow(r, slug, extra) {
    return `<li>
      <div class="meta">${extLink(r, "name")} <span class="host">${esc(r.host)}</span>${extra || ""}
        <p class="desc" lang="en">${esc(r.desc)}</p>${tagList(r.tags)}</div>
      ${starButton(r, slug)}
    </li>`;
  }

  // ---------- 頁面 ----------
  function home() {
    const themes = D.themes.map((t) => {
      const cats = D.categories.filter((c) => c.theme === t.id);
      return `<section class="theme" aria-labelledby="t-${t.id}">
        <h3 id="t-${t.id}">${esc(t.zh)}</h3><p>${esc(t.summary)}</p>
        <ul class="grid">${cats.map((c) => `<li><a class="card" href="#/c/${c.slug}">
          <h3>${esc(c.zh)}</h3><div class="en" lang="en">${esc(c.name)}</div>
          <p>${esc(c.what)}</p><span class="count">${T.categoryCount(c.resources.length)}</span></a></li>`).join("")}</ul>
      </section>`;
    }).join("");
    const paths = D.paths.map((p) => `<li><a class="card path-card" href="#/path/${p.id}">
      <h3>${esc(p.zh)}</h3><p>${esc(p.summary)}</p><span class="count">${T.stepsLabel(p.steps.length)}</span></a></li>`).join("");
    return `<section class="hero">
        <h1>${T.siteName}</h1><p>${T.siteTagline}</p>
        ${searchForm("")}
        <div class="stats">${T.totalLine(D.categories.length, D.total)}</div>
      </section>
      <section class="how" aria-labelledby="how"><h2 id="how">${T.howTitle}</h2>
        <ul class="grid">${T.how.map((h) => `<li class="card"><h3>${h.title}</h3><p>${h.body}</p></li>`).join("")}</ul></section>
      <section aria-labelledby="paths"><h2 id="paths">${T.pathsTitle}</h2><p class="section-intro">${T.pathsIntro}</p>
        <ul class="grid">${paths}</ul></section>
      <section aria-labelledby="themes"><h2 id="themes">${T.themesTitle}</h2>${themes}</section>`;
  }

  function searchForm(q) {
    return `<form class="search" role="search" data-search>
      <label for="q" class="sr">${T.searchLabel}</label>
      <input id="q" name="q" type="search" value="${esc(q)}" placeholder="${T.searchPlaceholder}" autocomplete="off">
      <button class="btn" type="submit">${T.searchButton}</button></form>`;
  }

  function category(slug) {
    const c = byId(D.categories, "slug", slug);
    if (!c) return notFound();
    const theme = byId(D.themes, "id", c.theme);
    const allTags = [...new Set(c.resources.flatMap((r) => r.tags))];
    const picks = c.picks.map((p) => `<li class="card">
      <h3>${extLink(p)}</h3><span class="host">${esc(p.host)}</span>
      <div class="why"><strong>${T.whyLabel}：</strong>${esc(p.why)}</div>
      <p class="desc" lang="en">${esc(p.desc)}</p>
      <div class="row-actions"><a class="btn" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${T.open}<span class="sr">：${esc(p.name)}${T.openNewTab}</span></a>${starButton(p, c.slug)}</div>
    </li>`).join("");
    return `<nav class="crumb" aria-label="目前位置"><a href="#/">${T.nav.home}</a> › ${esc(theme ? theme.zh : "")} › ${esc(c.zh)}</nav>
      <h1 class="page-title">${esc(c.zh)}<small lang="en">${esc(c.name)} · ${T.categoryCount(c.resources.length)}</small></h1>
      <div class="guide">
        <section class="card"><h2>${T.what}</h2><p>${esc(c.what)}</p></section>
        <section class="card"><h2>${T.when}</h2><p>${esc(c.when)}</p></section>
        <section class="card"><h2>${T.steps}</h2><ol>${c.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol></section>
        <section class="card caution"><h2>${T.caution}</h2><p>${esc(c.caution)}</p></section>
      </div>
      <section class="picks" aria-labelledby="picks"><h2 id="picks">${T.picksTitle}</h2><ul class="grid">${picks}</ul></section>
      <section aria-labelledby="all"><h2 id="all">${T.allTitle}</h2><p class="section-intro">${T.allNote}</p>
        <div class="toolbar">
          <label>${T.filterLabel}<input type="text" id="filter" placeholder="${T.filterPlaceholder}" autocomplete="off"></label>
          ${allTags.length ? `<fieldset class="chips"><legend>${T.tagFilterLabel}</legend>
            <button type="button" class="chip" data-tag="" aria-pressed="true">${T.allTags}</button>
            ${allTags.map((t) => `<button type="button" class="chip" data-tag="${esc(t)}" aria-pressed="false">${esc(t)}</button>`).join("")}</fieldset>` : ""}
        </div>
        <p class="count-line" id="count" aria-live="polite"></p>
        <div id="results"></div>
      </section>`;
  }

  function wireCategory(slug) {
    const c = byId(D.categories, "slug", slug);
    if (!c) return;
    let tag = "";
    const input = document.getElementById("filter");
    const draw = () => {
      const q = input.value.trim().toLowerCase();
      const shown = c.resources.filter((r) =>
        (!tag || r.tags.includes(tag)) &&
        (!q || (r.name + " " + r.desc + " " + r.host).toLowerCase().includes(q)));
      document.getElementById("count").textContent = T.shownCount(shown.length, c.resources.length);
      document.getElementById("results").innerHTML = shown.length
        ? `<ul class="list">${shown.map((r) => resourceRow(r, c.slug)).join("")}</ul>`
        : `<div class="empty">${T.emptyFilter}</div>`;
    };
    input.addEventListener("input", draw);
    main.querySelectorAll(".chip").forEach((b) => b.addEventListener("click", () => {
      tag = b.dataset.tag;
      main.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      draw();
    }));
    draw();
  }

  function search(q) {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let body;
    if (!words.length) {
      body = `<div class="empty">${T.searchHint}</div>`;
    } else {
      const groups = D.categories.map((c) => {
        const hay = (c.zh + " " + c.name).toLowerCase();
        const hits = c.resources.filter((r) => {
          const text = (r.name + " " + r.desc + " " + r.host + " " + r.tags.join(" ") + " " + hay).toLowerCase();
          return words.every((w) => text.includes(w));
        });
        return { c, hits };
      }).filter((g) => g.hits.length);
      const total = groups.reduce((n, g) => n + g.hits.length, 0);
      body = total
        ? `<p class="count-line" aria-live="polite">${T.searchCount(total)}</p>` + groups.map((g) =>
          `<section><h2><a href="#/c/${g.c.slug}">${esc(g.c.zh)}</a> <small class="host">${g.hits.length}</small></h2>
          <ul class="list">${g.hits.map((r) => resourceRow(r, g.c.slug)).join("")}</ul></section>`).join("")
        : `<div class="empty" role="status">${T.searchEmpty} <a href="#/">${T.backHome}</a></div>`;
    }
    return `<h1 class="page-title">${words.length ? esc(T.searchTitle(q.trim())) : T.searchLabel}</h1>
      <div style="margin:16px 0">${searchForm(q)}</div>${body}`;
  }

  function path(id) {
    const p = byId(D.paths, "id", id);
    if (!p) return notFound();
    const steps = p.steps.map((slug, i) => {
      const c = byId(D.categories, "slug", slug);
      const first = c.picks[0];
      return `<li><div class="card">
        <div class="host">${T.pathStep(i + 1)}</div>
        <h2 style="margin:0 0 4px;font-size:1.15rem"><a href="#/c/${c.slug}">${esc(c.zh)}</a></h2>
        <p style="margin:0 0 8px">${esc(c.when)}</p>
        <p style="margin:0 0 10px"><strong>${T.pathStart}：</strong>${extLink(first)}——${esc(first.why)}</p>
        <a class="btn ghost" href="#/c/${c.slug}">${T.goCategory}<span class="sr">：${esc(c.zh)}</span></a>
      </div></li>`;
    }).join("");
    return `<nav class="crumb" aria-label="目前位置"><a href="#/">${T.nav.home}</a> › <a href="#/paths">${T.pathsTitle}</a></nav>
      <h1 class="page-title">${esc(p.zh)}</h1><p class="section-intro">${esc(p.summary)}</p><ol class="timeline">${steps}</ol>`;
  }

  function paths() {
    return `<h1 class="page-title">${T.pathsTitle}</h1><p class="section-intro">${T.pathsIntro}</p>
      <ul class="grid">${D.paths.map((p) => `<li><a class="card path-card" href="#/path/${p.id}"><h3>${esc(p.zh)}</h3>
      <p>${esc(p.summary)}</p><span class="count">${T.stepsLabel(p.steps.length)}</span></a></li>`).join("")}</ul>`;
  }

  function savedPage() {
    const body = saved.length
      ? `<ul class="list">${saved.map((s) => {
          const c = byId(D.categories, "slug", s.slug);
          const r = (c && c.resources.find((x) => x.url === s.url)) || { name: s.name, url: s.url, host: "", desc: "", tags: [] };
          const extra = c ? ` · <a class="host" href="#/c/${c.slug}">${T.inCategory}：${esc(c.zh)}</a>` : "";
          return resourceRow(r, s.slug, extra);
        }).join("")}</ul>
        <p><button type="button" class="btn ghost" id="clear">${T.savedClear}</button></p>`
      : `<div class="empty">${T.savedEmpty}</div>`;
    return `<h1 class="page-title">${T.savedTitle}</h1><p class="section-intro">${T.savedIntro}</p>${body}`;
  }

  function learn() {
    return `<h1 class="page-title">${T.learnTitle}</h1>` + T.lessons.map((l, i) => `<section class="card lesson" aria-labelledby="l${i}">
      <h2 id="l${i}">${esc(l.title)}</h2>
      ${(l.body || []).map((b) => `<p>${esc(b)}</p>`).join("")}
      ${l.list ? `<ul>${l.list.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      ${l.code ? `<pre tabindex="0"><code>${esc(l.code)}</code></pre>` : ""}
      ${l.tip ? `<div class="tip">💡 ${esc(l.tip)}</div>` : ""}</section>`).join("");
  }

  function notFound() {
    return `<div class="empty" role="alert">${T.notFound} <a href="#/">${T.backHome}</a></div>`;
  }

  // ---------- 路由 ----------
  function route() {
    const hash = decodeURIComponent(location.hash.replace(/^#/, "")) || "/";
    const [p, query] = hash.split("?");
    const parts = p.split("/").filter(Boolean);
    let html, title = T.siteName, current = "home";
    if (!D) {
      html = `<div class="error" role="alert">${T.loadError}</div>`;
    } else if (!parts.length) {
      html = home();
    } else if (parts[0] === "c") {
      html = category(parts[1]);
      const c = byId(D.categories, "slug", parts[1]);
      if (c) title = `${c.zh}｜${T.siteName}`;
    } else if (parts[0] === "search") {
      const q = new URLSearchParams(query || "").get("q") || "";
      html = search(q); title = `${T.searchLabel}｜${T.siteName}`;
    } else if (parts[0] === "path") {
      html = path(parts[1]); current = "paths";
    } else if (parts[0] === "paths") {
      html = paths(); current = "paths"; title = `${T.pathsTitle}｜${T.siteName}`;
    } else if (parts[0] === "saved") {
      html = savedPage(); current = "saved"; title = `${T.savedTitle}｜${T.siteName}`;
    } else if (parts[0] === "learn") {
      html = learn(); current = "learn"; title = `${T.nav.learn}｜${T.siteName}`;
    } else {
      html = notFound();
    }
    main.innerHTML = html;
    document.title = title;
    route.current = current;
    drawNav(current);
    if (D && parts[0] === "c") wireCategory(parts[1]);
    if (route.ready) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
    route.ready = true;
  }

  function drawNav(current) {
    const items = [["home", "#/"], ["learn", "#/learn"], ["paths", "#/paths"], ["saved", "#/saved"]];
    document.getElementById("nav").innerHTML = items.map(([k, href]) =>
      `<li><a href="${href}"${k === current ? ' aria-current="page"' : ""}>${T.nav[k]}${k === "saved" && saved.length ? `（${saved.length}）` : ""}</a></li>`).join("");
  }

  // ---------- 事件 ----------
  main.addEventListener("submit", (e) => {
    const form = e.target.closest("[data-search]");
    if (!form) return;
    e.preventDefault();
    location.hash = "#/search?q=" + encodeURIComponent(form.q.value.trim());
  });
  main.addEventListener("click", (e) => {
    const star = e.target.closest("[data-star]");
    if (star) {
      const url = star.dataset.star;
      const c = byId(D.categories, "slug", star.dataset.slug);
      const r = c && (c.resources.find((x) => x.url === url));
      const name = r ? r.name : url;
      if (isSaved(url)) {
        saved = saved.filter((s) => s.url !== url);
        toast(T.savedRemoved(name));
      } else {
        saved = saved.concat([{ url, slug: star.dataset.slug, name }]);
        toast(T.savedAdded(name));
      }
      storeSaved(saved);
      document.querySelectorAll(`[data-star="${CSS.escape(url)}"]`).forEach((b) => b.outerHTML = starButton(r || { url, name }, star.dataset.slug));
      if (route.current === "saved") route(); else drawNav(route.current);
      return;
    }
    if (e.target.id === "clear" && window.confirm(T.savedClearConfirm)) {
      saved = []; storeSaved(saved); toast(T.savedCleared); route();
    }
  });

  document.getElementById("brand-name").textContent = T.siteName;
  document.querySelector(".skip").textContent = T.skip;
  document.getElementById("footer").innerHTML = `${esc(T.footer)} <a href="https://github.com/bradtraversy/design-resources-for-developers" target="_blank" rel="noopener noreferrer">GitHub</a>`;
  window.addEventListener("hashchange", route);
  route();
})();
