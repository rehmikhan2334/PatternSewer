/* =========================================================
   PatternSewer — core app: data store, layout, helpers, UI
   ========================================================= */
(function () {
  "use strict";

  /* ---------------- Store (localStorage) ---------------- */
  const KEY = "ps_db_v1";
  const safe = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let DB;
  try { DB = JSON.parse(safe.get(KEY)) || null; } catch (e) { DB = null; }
  if (!DB) { DB = clone(window.PS_SEED); safe.set(KEY, JSON.stringify(DB)); }
  // add any new seed keys
  Object.keys(window.PS_SEED).forEach((k) => { if (DB[k] === undefined) DB[k] = clone(window.PS_SEED[k]); });
  // New site version: refresh content (images, slides, texts) but keep orders/subscribers/messages
  if (DB.version !== window.PS_SEED.version) {
    ["version", "categories", "tutorials", "products", "freePatterns", "supplies", "policies", "slides"].forEach((k) => (DB[k] = clone(window.PS_SEED[k])));
    DB.settings = Object.assign({}, clone(window.PS_SEED.settings), { adminPass: DB.settings && DB.settings.adminPass, adminEmail: DB.settings && DB.settings.adminEmail });
    safe.set(KEY, JSON.stringify(DB));
  }

  const Store = {
    all: () => DB,
    get: (k) => DB[k],
    set(k, v) { DB[k] = v; Store.save(); },
    save() { safe.set(KEY, JSON.stringify(DB)); },
    reset() { DB = clone(window.PS_SEED); Store.save(); },
    cart: {
      read() { try { return JSON.parse(safe.get("ps_cart")) || []; } catch (e) { return []; } },
      write(c) { safe.set("ps_cart", JSON.stringify(c)); PS.updateCartCount(); },
      add(slug, qty = 1) { const c = this.read(); const f = c.find((i) => i.slug === slug); f ? (f.qty += qty) : c.push({ slug, qty }); this.write(c); },
      remove(slug) { this.write(this.read().filter((i) => i.slug !== slug)); },
      qty(slug, q) { const c = this.read(); const f = c.find((i) => i.slug === slug); if (f) f.qty = Math.max(1, q); this.write(c); },
      clear() { this.write([]); },
      count() { return this.read().reduce((a, i) => a + i.qty, 0); }
    }
  };

  /* ---------------- Backend API (PHP + MySQL) ----------------
     When /api/index.php is available (PHP hosting) the site loads and
     saves data through it. On static hosting (GitHub Pages) it falls
     back to the browser-only demo store automatically. */
  const inDash = /\/dashboard\//.test(location.pathname);
  const API_URL = (inDash ? "../" : "") + "api/index.php";
  const Api = {
    online: false,
    async call(action, data, method) {
      const opt = { method: method || (data ? "POST" : "GET"), credentials: "same-origin", headers: { Accept: "application/json" } };
      if (data) { opt.headers["Content-Type"] = "application/json"; opt.body = JSON.stringify(data); }
      const r = await fetch(API_URL + "?action=" + encodeURIComponent(action), opt);
      const j = await r.json();
      if (!r.ok || j.ok === false) throw new Error(j.error || "Request failed");
      return j;
    },
    async boot() {
      try {
        const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 5000);
        const r = await fetch(API_URL + "?action=bootstrap", { credentials: "same-origin", signal: ctl.signal, headers: { Accept: "application/json" } });
        clearTimeout(t);
        const j = await r.json();
        if (j && j.ok && j.data) { Object.keys(j.data).forEach((k) => (DB[k] = j.data[k])); Api.online = true; Api.admin = !!j.admin; safe.set(KEY, JSON.stringify(DB)); }
      } catch (e) { Api.online = false; }
      return Api.online;
    },
    /* fire-and-forget public write */
    send(action, data) { return Api.online ? Api.call(action, data).catch(() => {}) : Promise.resolve(); }
  };

  /* ---------------- Helpers ---------------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => "$" + Number(n).toFixed(2);
  const param = (k) => new URLSearchParams(location.search).get(k);
  const cat = (slug) => DB.categories.find((c) => c.slug === slug) || { name: slug, short: slug, icon: "fa-shapes", tone: "violet" };
  const fmtTime = (m) => (m >= 60 ? (m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`) : `${m} min`);
  const audience = (c) => ({ women: "Women", kids: "Kids", men: "Men" }[c] || "Everyone");

  /* Art: image if set, otherwise an illustrated fabric swatch */
  const PATTERNS = ["dots", "gingham", "stripes", "waves", "cross", "diamond"];
  function art(item, opts = {}) {
    const c = cat(item.category);
    const seed = (item.slug || "x").split("").reduce((a, ch) => a + ch.charCodeAt(0), 0);
    const p = PATTERNS[seed % PATTERNS.length];
    return `<div class="art tone-${c.tone} pat-${p} ${opts.cls || ""}" role="img" aria-label="${esc(item.title || item.name)} illustration">
      <span class="art__blob"></span><span class="art__ring"></span>
      <i class="fa-solid ${item.icon || c.icon} art__icon"></i>
      <span class="art__stitch"></span>${item.image ? `<img class="art__photo" src="${esc(item.image)}" alt="${esc(item.title || item.name)}" loading="lazy" decoding="async" onload="this.parentNode.classList.add('art--photo-ok')" onerror="this.remove()">` : ""}</div>`;
  }

  function toast(msg, type = "ok") {
    let w = $(".toasts"); if (!w) { w = document.createElement("div"); w.className = "toasts"; document.body.appendChild(w); }
    const t = document.createElement("div"); t.className = "toast toast--" + type;
    t.innerHTML = `<i class="fa-solid ${type === "ok" ? "fa-circle-check" : type === "err" ? "fa-circle-exclamation" : "fa-circle-info"}"></i><span>${msg}</span>`;
    w.appendChild(t); requestAnimationFrame(() => t.classList.add("show"));
    setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 400); }, 3200);
  }

  /* Send a form to the owner's email (FormSubmit) — best effort */
  function sendEmail(subject, data) {
    const to = DB.settings.formEmail;
    if (!to || Api.online) return Promise.resolve(); // with the PHP backend, the server emails you instead
    return fetch("https://formsubmit.co/ajax/" + encodeURIComponent(to), {
      method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(Object.assign({ _subject: subject, _template: "table", _captcha: "false" }, data))
    }).catch(() => {});
  }

  /* ---------------- Cards ---------------- */
  function tutorialCard(t) {
    const c = cat(t.category);
    return `<article class="card tcard reveal">
      <a href="tutorial.html?slug=${t.slug}" class="card__media">${art(t)}
        <span class="badge badge--${t.level.toLowerCase()}">${t.level}</span></a>
      <div class="card__body">
        <a class="card__cat" href="category.html?c=${c.slug}"><i class="fa-solid ${c.icon}"></i> ${c.name}</a>
        <h3 class="card__title"><a href="tutorial.html?slug=${t.slug}">${esc(t.title)}</a></h3>
        <p class="card__text">${esc(t.excerpt)}</p>
        <div class="card__foot"><span class="meta"><i class="fa-regular fa-clock"></i> ${fmtTime(t.time)}</span>
          <a class="link-arrow" href="tutorial.html?slug=${t.slug}">${t.status === "full" ? "Read tutorial" : "Read preview"} <i class="fa-solid fa-arrow-right"></i></a></div>
      </div></article>`;
  }
  function productCard(p) {
    return `<article class="card pcard reveal">
      <a href="product.html?slug=${p.slug}" class="card__media">${art(p)}<span class="chip-pdf"><i class="fa-solid fa-file-pdf"></i> PDF pattern</span></a>
      <div class="card__body">
        <span class="badge badge--${p.level.toLowerCase()} badge--inline">${p.level}</span>
        <h3 class="card__title"><a href="product.html?slug=${p.slug}">${esc(p.name)}</a></h3>
        <div class="card__foot"><span class="price">${money(p.price)}</span>
          <button class="btn btn--sm btn--soft" data-add="${p.slug}"><i class="fa-solid fa-bag-shopping"></i> Add</button></div>
      </div></article>`;
  }

  /* ---------------- Layout ---------------- */
  const NAV = [
    ["index.html", "Home"], ["tutorials.html", "Tutorials"], ["free-patterns.html", "Free Patterns"],
    ["shop.html", "Shop"], ["supplies.html", "Supplies We Love"], ["about.html", "About"], ["contact.html", "Contact"]
  ];
  function current() { const f = location.pathname.split("/").pop() || "index.html"; return f; }

  function header() {
    const cur = current();
    const map = { "tutorial.html": "tutorials.html", "product.html": "shop.html", "category.html": "tutorials.html", "cart.html": "shop.html", "checkout.html": "shop.html" };
    const active = map[cur] || cur;
    return `
    <a class="skip" href="#main">Skip to content</a>
    <div class="announce"><div class="announce__track"><span>${esc(DB.settings.announcement)}</span><span>${esc(DB.settings.announcement)}</span><span>${esc(DB.settings.announcement)}</span></div></div>
    <header class="nav" id="nav">
      <div class="container nav__inner">
        <a href="index.html" class="logo" aria-label="${esc(DB.settings.siteName)} home">
          <span class="logo__mark"><i class="fa-solid fa-scissors"></i></span>
          <span class="logo__text">Pattern<b>Sewer</b></span></a>
        <nav class="nav__links" aria-label="Main">
          ${NAV.map(([h, l]) => `<a href="${h}" class="${active === h ? "active" : ""}">${l}</a>`).join("")}
        </nav>
        <div class="nav__actions">
          <button class="icon-btn" data-open-search aria-label="Search PatternSewer"><i class="fa-solid fa-magnifying-glass"></i></button>
          <button class="icon-btn" data-theme-toggle aria-label="Toggle dark mode"><i class="fa-solid fa-moon"></i></button>
          <a class="icon-btn admin-btn" href="dashboard/index.html" aria-label="Admin dashboard" title="Admin dashboard"><i class="fa-solid fa-user-shield"></i></a>
          <a class="icon-btn cart-btn" href="cart.html" aria-label="Cart"><i class="fa-solid fa-bag-shopping"></i><span class="cart-count">0</span></a>
          <a href="free-patterns.html" class="btn btn--primary btn--sm hide-sm"><i class="fa-solid fa-gift"></i> Get Free Pattern</a>
          <button class="icon-btn burger" aria-label="Open menu" data-burger><span></span><span></span><span></span></button>
        </div>
      </div>
    </header>
    <div class="drawer" id="drawer" aria-hidden="true">
      <div class="drawer__panel">
        <div class="drawer__head"><span class="logo__text">Pattern<b>Sewer</b></span><button class="icon-btn" data-burger aria-label="Close menu"><i class="fa-solid fa-xmark"></i></button></div>
        ${NAV.map(([h, l], i) => `<a href="${h}" style="--i:${i}" class="${active === h ? "active" : ""}">${l}<i class="fa-solid fa-chevron-right"></i></a>`).join("")}
        <a href="free-patterns.html" class="btn btn--primary btn--block"><i class="fa-solid fa-gift"></i> Get Free Pattern</a>
        <a href="dashboard/index.html" class="btn btn--ghost btn--block"><i class="fa-solid fa-user-shield"></i> Admin Dashboard</a>
      </div></div>
    <div class="search-overlay" id="searchOverlay" aria-hidden="true">
      <div class="search-box">
        <form action="search.html" class="search-box__form"><i class="fa-solid fa-magnifying-glass"></i>
          <input name="q" placeholder="Search tutorials, patterns, supplies…" autocomplete="off" aria-label="Search">
          <button type="button" class="icon-btn" data-close-search aria-label="Close search"><i class="fa-solid fa-xmark"></i></button></form>
        <div class="search-box__results" id="liveResults"></div>
        <div class="search-box__tags">${DB.categories.map((c) => `<a href="category.html?c=${c.slug}"><i class="fa-solid ${c.icon}"></i> ${c.short}</a>`).join("")}</div>
      </div></div>`;
  }

  function newsletter(source, compact) {
    return `<form class="newsletter ${compact ? "newsletter--compact" : ""}" data-newsletter="${source}">
      <div class="newsletter__row"><input type="email" required placeholder="Your email address" aria-label="Email address">
      <button class="btn btn--primary" type="submit">Count me in <i class="fa-solid fa-paper-plane"></i></button></div>
      <label class="consent"><input type="checkbox" required> I agree to receive sewing emails and can unsubscribe anytime. <a href="policy.html?p=privacy-policy">Privacy Policy</a></label>
    </form>`;
  }

  function footer() {
    return `
    <section class="nl-band"><div class="container nl-band__inner reveal">
      <div><span class="eyebrow eyebrow--light">Newsletter</span><h2>A little sewing joy in your inbox</h2>
      <p>Fresh projects, free patterns and lovely things to make — about twice a month.</p></div>
      ${newsletter("Newsletter band")}
    </div></section>
    <footer class="footer">
      <div class="container footer__grid">
        <div class="footer__brand">
          <a href="index.html" class="logo"><span class="logo__mark"><i class="fa-solid fa-scissors"></i></span><span class="logo__text">Pattern<b>Sewer</b></span></a>
          <p>A cozy corner for beautiful stitches, thoughtful patterns and the joy of making something by hand.</p>
          <div class="socials"><a href="#" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a><a href="#" aria-label="Pinterest"><i class="fa-brands fa-pinterest-p"></i></a><a href="#" aria-label="YouTube"><i class="fa-brands fa-youtube"></i></a><a href="#" aria-label="TikTok"><i class="fa-brands fa-tiktok"></i></a></div>
        </div>
        <div><h4>Explore by category</h4>${DB.categories.map((c) => `<a href="category.html?c=${c.slug}">${c.name}</a>`).join("")}</div>
        <div><h4>Around the sewing table</h4>${NAV.slice(1).map(([h, l]) => `<a href="${h}">${l}</a>`).join("")}<a href="sitemap.html">Site map</a><button class="linklike" data-cookie-settings>Cookie settings</button><a href="dashboard/index.html">Dashboard</a></div>
        <div><h4>The thoughtful details</h4>${DB.policies.map((p) => `<a href="policy.html?p=${p.slug}">${p.title}</a>`).join("")}</div>
      </div>
      <div class="container footer__nl"><div><h4>Join the sewing table</h4><p>Free patterns and new tutorials, straight to you.</p></div>${newsletter("Footer", true)}</div>
      <div class="container footer__bottom">
        <p>As an affiliate, PatternSewer may earn from qualifying purchases.</p>
        <p>© ${new Date().getFullYear()} PatternSewer. Made with a love of little details. <i class="fa-solid fa-heart"></i></p>
      </div>
    </footer>
    <button class="to-top" aria-label="Back to top"><i class="fa-solid fa-arrow-up"></i></button>
    <div class="cookie" id="cookie" hidden>
      <div><strong><i class="fa-solid fa-cookie-bite"></i> A little cookie note</strong><p>We use essential cookies to keep things working and, with your OK, analytics to improve tutorials. <a href="policy.html?p=cookie-policy">Cookie Policy</a></p></div>
      <div class="cookie__btns"><button class="btn btn--ghost btn--sm" data-cookie="essential">Essential only</button><button class="btn btn--primary btn--sm" data-cookie="all">Accept all</button></div>
    </div>`;
  }

  /* ---------------- Interactions ---------------- */
  function bind() {
    // Sticky nav shadow + progress + to-top
    const nav = $("#nav"), top = $(".to-top");
    const prog = document.createElement("div"); prog.className = "progress"; document.body.appendChild(prog);
    const onScroll = () => {
      const y = scrollY; nav && nav.classList.toggle("scrolled", y > 20);
      top && top.classList.toggle("show", y > 600);
      const h = document.documentElement.scrollHeight - innerHeight; prog.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
    top && top.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

    // Drawer
    const drawer = $("#drawer");
    $$("[data-burger]").forEach((b) => b.addEventListener("click", () => {
      const open = !drawer.classList.contains("open"); drawer.classList.toggle("open", open);
      drawer.setAttribute("aria-hidden", !open); document.body.classList.toggle("lock", open);
    }));
    drawer && drawer.addEventListener("click", (e) => { if (e.target === drawer) $("[data-burger]").click(); });

    // Search overlay + live results
    const so = $("#searchOverlay");
    const openS = () => { so.classList.add("open"); so.setAttribute("aria-hidden", "false"); setTimeout(() => $("input", so).focus(), 50); };
    const closeS = () => { so.classList.remove("open"); so.setAttribute("aria-hidden", "true"); };
    $$("[data-open-search]").forEach((b) => b.addEventListener("click", openS));
    $$("[data-close-search]").forEach((b) => b.addEventListener("click", closeS));
    so && so.addEventListener("click", (e) => { if (e.target === so) closeS(); });
    addEventListener("keydown", (e) => {
      if (e.key === "Escape") { closeS(); drawer && drawer.classList.remove("open"); document.body.classList.remove("lock"); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openS(); }
    });
    const li = so && $("input", so);
    li && li.addEventListener("input", () => {
      const r = PS.search(li.value).slice(0, 6);
      $("#liveResults").innerHTML = li.value.trim() ? (r.length ? r.map((x) => `<a href="${x.url}"><i class="fa-solid ${x.icon}"></i><span><b>${esc(x.title)}</b><small>${x.type}</small></span></a>`).join("") : `<p class="muted">No matches — try "bow" or "tote".</p>`) : "";
    });

    // Theme
    const applyTheme = (t) => { document.documentElement.dataset.theme = t; $$("[data-theme-toggle] i").forEach((i) => (i.className = "fa-solid " + (t === "dark" ? "fa-sun" : "fa-moon"))); };
    applyTheme(safe.get("ps_theme") || "light");
    $$("[data-theme-toggle]").forEach((b) => b.addEventListener("click", () => { const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; safe.set("ps_theme", t); applyTheme(t); }));

    // Cookie
    const ck = $("#cookie");
    if (ck && !safe.get("ps_cookie")) setTimeout(() => { ck.hidden = false; requestAnimationFrame(() => ck.classList.add("show")); }, 1200);
    $$("[data-cookie]").forEach((b) => b.addEventListener("click", () => { safe.set("ps_cookie", b.dataset.cookie); ck.classList.remove("show"); setTimeout(() => (ck.hidden = true), 400); toast("Cookie preferences saved"); }));
    $$("[data-cookie-settings]").forEach((b) => b.addEventListener("click", () => { ck.hidden = false; requestAnimationFrame(() => ck.classList.add("show")); }));

    // Delegated: add to cart
    document.addEventListener("click", (e) => {
      const a = e.target.closest("[data-add]"); if (!a) return;
      e.preventDefault(); Store.cart.add(a.dataset.add);
      const p = DB.products.find((x) => x.slug === a.dataset.add);
      toast(`<b>${esc(p ? p.name : "Pattern")}</b> added to your bag · <a href="cart.html">View bag</a>`);
      const cb = $(".cart-btn"); cb && (cb.classList.remove("bump"), void cb.offsetWidth, cb.classList.add("bump"));
    });

    // Newsletter forms
    document.addEventListener("submit", (e) => {
      const f = e.target.closest("[data-newsletter]"); if (!f) return;
      e.preventDefault();
      const email = $("input[type=email]", f).value.trim();
      const subs = DB.subscribers;
      if (subs.some((s) => s.email.toLowerCase() === email.toLowerCase())) { toast("You're already on the list — thank you! ♡", "info"); return; }
      subs.unshift({ email, date: new Date().toISOString().slice(0, 10), source: f.dataset.newsletter }); Store.save();
      Api.send("subscribe", { email, source: f.dataset.newsletter });
      sendEmail("New PatternSewer subscriber", { email, source: f.dataset.newsletter });
      f.reset(); toast("Welcome to the sewing table! Check your inbox ♡");
    });

    PS.updateCartCount();
    PS.reveal();
  }

  /* Reveal-on-scroll + counters + tilt */
  function reveal(root = document) {
    const io = "IntersectionObserver" in window ? new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }) : null;
    $$(".reveal:not(.in)", root).forEach((el, i) => { el.style.setProperty("--d", (i % 6) * 70 + "ms"); io ? io.observe(el) : el.classList.add("in"); });
    $$("[data-count]:not(.counted)", root).forEach((el) => {
      el.classList.add("counted"); const end = +el.dataset.count; let s = null;
      const step = (t) => { s = s || t; const p = Math.min((t - s) / 1400, 1); el.textContent = Math.floor(end * (1 - Math.pow(1 - p, 3))).toLocaleString() + (el.dataset.suffix || ""); if (p < 1) requestAnimationFrame(step); };
      const o = new IntersectionObserver((e) => { if (e[0].isIntersecting) { requestAnimationFrame(step); o.disconnect(); } }); o.observe(el);
    });
  }

  /* Search across everything */
  function search(q) {
    q = (q || "").toLowerCase().trim(); if (!q) return [];
    const hit = (s) => String(s || "").toLowerCase().includes(q);
    const out = [];
    DB.tutorials.forEach((t) => (hit(t.title) || hit(t.excerpt) || hit(cat(t.category).name)) && out.push({ type: "Tutorial", title: t.title, text: t.excerpt, url: "tutorial.html?slug=" + t.slug, icon: "fa-book-open", item: t }));
    DB.products.filter((p) => p.active !== false).forEach((p) => (hit(p.name) || hit(p.description) || hit(cat(p.category).name)) && out.push({ type: "Pattern · " + money(p.price), title: p.name, text: p.description, url: "product.html?slug=" + p.slug, icon: "fa-file-pdf", item: p }));
    DB.freePatterns.forEach((f) => (hit(f.name) || hit(f.description)) && out.push({ type: "Free pattern", title: f.name, text: f.description, url: "free-patterns.html", icon: "fa-gift", item: f }));
    DB.supplies.forEach((g) => g.items.forEach((i) => (hit(i.name) || hit(i.text) || hit(g.group)) && out.push({ type: "Supplies · " + g.group, title: i.name, text: i.text, url: "supplies.html#" + slugify(g.group), icon: g.icon })));
    DB.categories.forEach((c) => hit(c.name) && out.push({ type: "Category", title: c.name, text: c.blurb, url: "category.html?c=" + c.slug, icon: c.icon }));
    return out;
  }
  const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  function breadcrumb(items) {
    return `<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html"><i class="fa-solid fa-house"></i> Home</a>${items.map(([l, h]) => `<i class="fa-solid fa-chevron-right"></i>${h ? `<a href="${h}">${esc(l)}</a>` : `<span aria-current="page">${esc(l)}</span>`}`).join("")}</nav>`;
  }

  /* ---------------- SEO ---------------- */
  function seo(o) {
    const S = DB.settings, base = S.siteUrl || location.origin + "/";
    const url = o.url || location.href.split("#")[0];
    const setMeta = (attr, key, val) => { if (!val) return; let m = document.head.querySelector(`meta[${attr}="${key}"]`); if (!m) { m = document.createElement("meta"); m.setAttribute(attr, key); document.head.appendChild(m); } m.setAttribute("content", val); };
    if (o.title) { document.title = o.title; setMeta("property", "og:title", o.title); setMeta("name", "twitter:title", o.title); }
    if (o.description) { setMeta("name", "description", o.description); setMeta("property", "og:description", o.description); setMeta("name", "twitter:description", o.description); }
    setMeta("name", "keywords", [o.keywords, S.keywords].filter(Boolean).join(", "));
    if (o.image) { setMeta("property", "og:image", o.image); setMeta("name", "twitter:image", o.image); }
    setMeta("property", "og:url", url); setMeta("property", "og:type", o.type || "website");
    let c = document.head.querySelector('link[rel="canonical"]'); if (!c) { c = document.createElement("link"); c.rel = "canonical"; document.head.appendChild(c); } c.href = url;
    (o.jsonld || []).forEach((d) => { const sc = document.createElement("script"); sc.type = "application/ld+json"; sc.textContent = JSON.stringify(Object.assign({ "@context": "https://schema.org" }, d)); document.head.appendChild(sc); });
    return base;
  }
  const absUrl = (path) => new URL(path, (DB.settings.siteUrl || location.href)).href;

  /* ---------------- Public API ---------------- */
  window.PS = {
    Api, seo, absUrl,
    Store, $, $$, esc, money, param, cat, fmtTime, audience, art, toast, sendEmail, slugify,
    tutorialCard, productCard, newsletter, breadcrumb, search, reveal,
    updateCartCount() { $$(".cart-count").forEach((c) => { const n = Store.cart.count(); c.textContent = n; c.classList.toggle("has", n > 0); }); },
    boot(run) { return Api.boot().then(() => { run && run(); }); },
    mount() {
      const h = document.getElementById("site-header"), f = document.getElementById("site-footer");
      if (h) h.outerHTML = header();
      if (f) f.outerHTML = footer();
      bind();
      document.body.classList.add("ready");
    }
  };
})();
