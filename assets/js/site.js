/* =========================================================
   PatternSewer — front-end interactions for the PHP site
   (pages are rendered on the server; this adds animation,
   the slider, cart, checkout, live search and small UX bits)
   ========================================================= */
(function () {
  "use strict";
  const CFG = window.PS_CFG || { base: "/", api: "/api/index.php", products: [] };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => "$" + Number(n).toFixed(2);
  const url = (p) => CFG.base + String(p || "").replace(/^\//, "");
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------------- Toasts ---------------- */
  function toast(msg, type = "ok") {
    let w = $(".toasts"); if (!w) { w = document.createElement("div"); w.className = "toasts"; w.setAttribute("role", "status"); document.body.appendChild(w); }
    const t = document.createElement("div"); t.className = "toast toast--" + type;
    t.innerHTML = `<i class="fa-solid ${type === "ok" ? "fa-circle-check" : type === "err" ? "fa-circle-exclamation" : "fa-circle-info"}"></i><span>${msg}</span>`;
    w.appendChild(t); requestAnimationFrame(() => t.classList.add("show"));
    setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 400); }, 3400);
  }
  window.PS = { toast };

  /* ---------------- Static demo (GitHub Pages) ----------------
     There is no PHP there, so the dashboard saves edits in this browser.
     Apply those edits (category names, header, footer) to the page. */
  if (CFG.static) (function demoEdits() {
    let db; try { db = JSON.parse(store.get("ps_db_v1")); } catch (e) { db = null; }
    if (!db) return;
    const st = db.settings || {};
    const has = (k) => st[k] !== undefined && String(st[k]).trim() !== "";
    const link = (u) => { u = String(u || "").trim(); if (/^(https?:|mailto:|tel:|#)/.test(u)) return u; return url(u.replace(/\.html$/, "")); };
    /* "Label | url" lines; a line starting with "-" is a dropdown item of the link above */
    const items = (txt) => { const out = []; String(txt).split(/\r?\n/).forEach((line) => { if (!line.trim()) return;
      const child = /^\s*-/.test(line); const [l, u] = line.replace(/^\s*-\s*/, "").split("|"); if (!l || !l.trim()) return;
      const it = { l: l.trim(), u: (u || "#").trim(), kids: [] }; if (child && out.length) out[out.length - 1].kids.push(it); else out.push(it); }); return out; };
    const here = location.pathname.replace(/\/$/, "");
    /* Category renamed in the dashboard → replace the old name everywhere on the page
       (cards, menus, dropdowns, chips, breadcrumbs, labels, headings, page title) */
    const orig = {}; (CFG.cats || []).forEach((c) => (orig[c.slug] = c));
    const pairs = [];
    (db.categories || []).forEach((c) => { const o = orig[c.slug]; if (!o) return;
      if (c.name && o.name && c.name !== o.name) pairs.push([o.name, c.name]);
      if (c.short && o.short && c.short !== o.short && o.short !== o.name) pairs.push([o.short, c.short]); });
    if (pairs.length) {
      pairs.sort((a, b) => b[0].length - a[0].length);
      const swap = (t) => pairs.reduce((acc, [from, to]) => acc.split(from).join(to), t);
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(n.parentNode.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
      const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach((n) => { const v = swap(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; });
      $$("[aria-label],[title],[alt],[placeholder]").forEach((el) => ["aria-label", "title", "alt", "placeholder"].forEach((a) => { const v = el.getAttribute(a); if (v) { const w = swap(v); if (w !== v) el.setAttribute(a, w); } }));
      document.title = swap(document.title);
    }
    (db.categories || []).forEach((c) => $$(`[data-cat="${c.slug}"]`).forEach((el) => { const f = el.dataset.catField, v = c[f], o = orig[c.slug];
      if (v && (!o || o[f] === undefined || v !== o[f])) el.textContent = v; }));
    $$("[data-s]").forEach((el) => { if (has(el.dataset.s)) el.textContent = st[el.dataset.s]; });
    $$("[data-s-icon]").forEach((el) => { if (has(el.dataset.sIcon)) el.className = "fa-solid " + st[el.dataset.sIcon]; });
    $$("[data-s-href]").forEach((el) => { if (has(el.dataset.sHref)) el.href = link(st[el.dataset.sHref]); });
    if (has("headerCtaLabel") && st.headerCtaLabel.trim() === "-") $$("[data-s-href='headerCtaUrl']").forEach((el) => el.remove());
    $$("[data-menu]").forEach((box) => {
      const k = box.dataset.menu; if (!has(k)) return;
      const style = box.dataset.menuStyle || (k === "headerMenu" ? "nav" : "list");
      const on = (u) => link(u).replace(/\/$/, "") === here;
      const a = (it, cls, extra = "") => `<a href="${esc(link(it.u))}" class="${cls}${on(it.u) ? " active" : ""}"${extra}>${esc(it.l)}${style === "drawer" ? '<i class="fa-solid fa-chevron-right"></i>' : ""}</a>`;
      let i = 0;
      box.innerHTML = items(st[k]).map((it) => {
        if (style === "nav") return it.kids.length
          ? `<div class="nav__dd"><a href="${esc(link(it.u))}" class="${on(it.u) || it.kids.some((c) => on(c.u)) ? "active" : ""}" aria-haspopup="true">${esc(it.l)} <i class="fa-solid fa-chevron-down"></i></a><div class="nav__dd-menu">${it.kids.map((c) => a(c, "")).join("")}</div></div>`
          : a(it, "");
        if (style === "drawer") return a(it, "", ` style="--i:${i++}"`) + it.kids.map((c) => a(c, "drawer__sub", ` style="--i:${i++}"`)).join("");
        return (it.u !== "#" ? a(it, "") : "") + it.kids.map((c) => a(c, "")).join("");
      }).join("");
    });
  })();
  const fl = $(".flash"); if (fl) setTimeout(() => toast(esc(fl.textContent), fl.dataset.flash), 300);
  $$("[data-toast]").forEach((b) => b.addEventListener("click", () => toast(esc(b.dataset.toast), "info")));

  /* ---------------- Cart (browser) ---------------- */
  const Cart = {
    read() { try { return JSON.parse(store.get("ps_cart")) || []; } catch (e) { return []; } },
    write(c) { store.set("ps_cart", JSON.stringify(c)); count(); },
    add(slug, qty = 1) { const c = this.read(); const f = c.find((i) => i.slug === slug); f ? (f.qty += qty) : c.push({ slug, qty }); this.write(c); },
    remove(slug) { this.write(this.read().filter((i) => i.slug !== slug)); },
    qty(slug, q) { const c = this.read(); const f = c.find((i) => i.slug === slug); if (f) f.qty = Math.max(1, q); this.write(c); },
    clear() { this.write([]); },
    items() { return this.read().map((i) => ({ ...i, p: CFG.products.find((p) => p.slug === i.slug) })).filter((i) => i.p); }
  };
  function count() { const n = Cart.read().reduce((a, i) => a + i.qty, 0); $$(".cart-count").forEach((c) => { c.textContent = n; c.classList.toggle("has", n > 0); }); }
  const added = (name) => { toast(`<b>${esc(name)}</b> added to your bag · <a href="${url("cart")}">View bag</a>`); const cb = $(".cart-btn"); if (cb) { cb.classList.remove("bump"); void cb.offsetWidth; cb.classList.add("bump"); } };
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-add]"); if (!a) return;
    e.preventDefault(); Cart.add(a.dataset.add); added(a.dataset.name || "Pattern");
  });
  count();

  /* ---------------- Header, drawer, search ---------------- */
  const nav = $("#nav"), top = $(".to-top");
  const prog = document.createElement("div"); prog.className = "progress"; document.body.appendChild(prog);
  const onScroll = () => {
    const y = scrollY; nav && nav.classList.toggle("scrolled", y > 20); top && top.classList.toggle("show", y > 600);
    const h = document.documentElement.scrollHeight - innerHeight; prog.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  top && top.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

  const drawer = $("#drawer");
  const setDrawer = (o) => { drawer.classList.toggle("open", o); drawer.setAttribute("aria-hidden", String(!o)); document.body.classList.toggle("lock", o); };
  $$("[data-burger]").forEach((b) => b.addEventListener("click", () => setDrawer(!drawer.classList.contains("open"))));
  drawer && drawer.addEventListener("click", (e) => { if (e.target === drawer) setDrawer(false); });

  const so = $("#searchOverlay");
  const openS = () => { so.classList.add("open"); so.setAttribute("aria-hidden", "false"); setTimeout(() => $("input", so).focus(), 50); };
  const closeS = () => { so.classList.remove("open"); so.setAttribute("aria-hidden", "true"); };
  $$("[data-open-search]").forEach((b) => b.addEventListener("click", openS));
  $$("[data-close-search]").forEach((b) => b.addEventListener("click", closeS));
  so && so.addEventListener("click", (e) => { if (e.target === so) closeS(); });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeS(); drawer && setDrawer(false); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openS(); }
  });
  let st; const li = so && $("input", so);
  li && li.addEventListener("input", () => {
    clearTimeout(st); const q = li.value.trim();
    if (!q) { $("#liveResults").innerHTML = ""; return; }
    st = setTimeout(() => fetch(url("search") + "?json=1&q=" + encodeURIComponent(q)).then((r) => r.json()).then((r) => {
      $("#liveResults").innerHTML = r.length ? r.map((x) => `<a href="${esc(x.url)}"><i class="fa-solid ${esc(x.icon)}"></i><span><b>${esc(x.title)}</b><small>${esc(x.type)}</small></span></a>`).join("") : `<p class="muted">No matches — try "bow" or "tote".</p>`;
    }).catch(() => {}), 180);
  });

  /* ---------------- Theme + cookie ---------------- */
  const applyTheme = (t) => { document.documentElement.dataset.theme = t; $$("[data-theme-toggle] i").forEach((i) => (i.className = "fa-solid " + (t === "dark" ? "fa-sun" : "fa-moon"))); };
  applyTheme(store.get("ps_theme") || "light");
  $$("[data-theme-toggle]").forEach((b) => b.addEventListener("click", () => { const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; store.set("ps_theme", t); applyTheme(t); }));
  const ck = $("#cookie");
  const showCk = () => { ck.hidden = false; requestAnimationFrame(() => ck.classList.add("show")); };
  if (ck && !store.get("ps_cookie")) setTimeout(showCk, 1400);
  $$("[data-cookie]").forEach((b) => b.addEventListener("click", () => { store.set("ps_cookie", b.dataset.cookie); ck.classList.remove("show"); setTimeout(() => (ck.hidden = true), 400); toast("Cookie preferences saved"); }));
  $$("[data-cookie-settings]").forEach((b) => b.addEventListener("click", showCk));

  /* ---------------- Reveal + counters ---------------- */
  const io = "IntersectionObserver" in window ? new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }) : null;
  $$(".reveal").forEach((el, i) => { el.style.setProperty("--d", (i % 6) * 70 + "ms"); io ? io.observe(el) : el.classList.add("in"); });
  $$("[data-count]").forEach((el) => {
    const end = +el.dataset.count; let s = null;
    const step = (t) => { s = s || t; const p = Math.min((t - s) / 1400, 1); el.textContent = Math.floor(end * (1 - Math.pow(1 - p, 3))).toLocaleString() + (el.dataset.suffix || ""); if (p < 1) requestAnimationFrame(step); };
    if (!("IntersectionObserver" in window)) return;
    const o = new IntersectionObserver((e) => { if (e[0].isIntersecting) { el.textContent = "0"; requestAnimationFrame(step); o.disconnect(); } }); o.observe(el);
  });

  /* ---------------- Hero slider ---------------- */
  const hs = $("#heroSlider");
  if (hs && $$(".slide", hs).length > 1) {
    const slides = $$(".slide", hs), dots = $$(".slider__dots button", hs); let cur = 0, timer; const D = 6500;
    const go = (n) => {
      cur = (n + slides.length) % slides.length;
      slides.forEach((s, i) => { s.classList.toggle("on", i === cur); s.setAttribute("aria-hidden", String(i !== cur)); });
      dots.forEach((d, i) => d.classList.toggle("on", i === cur));
      clearTimeout(timer); timer = setTimeout(() => go(cur + 1), D);
    };
    $(".slider__arrow--prev", hs).onclick = () => go(cur - 1);
    $(".slider__arrow--next", hs).onclick = () => go(cur + 1);
    dots.forEach((b) => (b.onclick = () => go(+b.dataset.i)));
    let x0 = null;
    hs.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
    hs.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1)); x0 = null; });
    hs.addEventListener("mouseenter", () => clearTimeout(timer)); hs.addEventListener("mouseleave", () => go(cur));
    document.addEventListener("visibilitychange", () => (document.hidden ? clearTimeout(timer) : go(cur)));
    go(0);
  }

  /* ---------------- Listing filters: submit on change ---------------- */
  $$("form[data-autosubmit] select").forEach((s) => s.addEventListener("change", () => s.form.submit()));

  /* ---------------- Tutorial page ---------------- */
  const cl = $("[data-checklist]");
  if (cl) {
    const key = "ps_mats_" + cl.dataset.checklist; let saved = [];
    try { saved = JSON.parse(store.get(key)) || []; } catch (e) {}
    const boxes = $$("[data-mat]", cl);
    const upd = () => { const on = boxes.filter((b) => b.checked).map((b) => +b.dataset.mat); store.set(key, JSON.stringify(on)); const bar = $("#matBar"); if (bar) bar.style.width = (on.length / boxes.length) * 100 + "%"; };
    boxes.forEach((b) => { b.checked = saved.includes(+b.dataset.mat); b.addEventListener("change", upd); }); upd();
  }
  $$("[data-copy]").forEach((b) => b.addEventListener("click", () => { navigator.clipboard && navigator.clipboard.writeText(location.href.split("#")[0]); toast("Link copied to clipboard"); }));
  $$("[data-print]").forEach((b) => b.addEventListener("click", () => print()));
  const tocLinks = $$(".toc a[href^='#']");
  if (tocLinks.length) {
    const secs = tocLinks.map((a) => $(a.getAttribute("href")));
    addEventListener("scroll", () => { let idx = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < 160) idx = i; }); tocLinks.forEach((l, j) => l.classList.toggle("on", j === idx)); }, { passive: true });
  }

  /* ---------------- Product page ---------------- */
  const qty = $("#qty");
  $$("[data-q]").forEach((b) => b.addEventListener("click", () => (qty.value = Math.max(1, (+qty.value || 1) + +b.dataset.q))));
  $$("[data-add-qty]").forEach((b) => b.addEventListener("click", () => { Cart.add(b.dataset.addQty, Math.max(1, +(qty && qty.value) || 1)); added(b.dataset.name); }));
  $$("[data-buy-now]").forEach((b) => b.addEventListener("click", () => Cart.add(b.dataset.buyNow, Math.max(1, +(qty && qty.value) || 1))));
  $$("[data-g]").forEach((b) => b.addEventListener("click", () => { $$("[data-g]").forEach((x) => x.classList.remove("on")); b.classList.add("on"); const a = b.querySelector(".art").cloneNode(true); $("#gMain").innerHTML = ""; $("#gMain").appendChild(a); }));
  $$("[data-tab]").forEach((b) => b.addEventListener("click", () => { $$("[data-tab]").forEach((x) => x.classList.remove("on")); $$(".tabs__panel").forEach((x) => x.classList.remove("on")); b.classList.add("on"); $$(".tabs__panel")[+b.dataset.tab].classList.add("on"); }));

  /* ---------------- Cart page ---------------- */
  const thumb = (p) => p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" style="width:100%;height:100%;object-fit:cover">` : `<div class="art tone-violet pat-dots"><i class="fa-solid fa-file-pdf art__icon"></i></div>`;
  const cw = $("#cartWrap");
  function drawCart() {
    const items = Cart.items(); const sub = items.reduce((a, i) => a + i.p.price * i.qty, 0);
    if (!items.length) { cw.innerHTML = `<div class="empty"><i class="fa-solid fa-bag-shopping"></i><h2 class="h3">Your bag is empty</h2><p>Lovely patterns are waiting for you.</p><a class="btn btn--primary" href="${url("shop")}">Browse patterns</a></div>`; return; }
    cw.innerHTML = `<div class="cart"><div>${items.map((i) => `
      <div class="cart-item"><a href="${url("shop/" + i.slug)}" class="cart-item__media">${thumb(i.p)}</a>
        <div><h3 style="margin-bottom:4px"><a href="${url("shop/" + i.slug)}">${esc(i.p.name)}</a></h3><span class="muted" style="font-size:14px">PDF pattern · ${esc(i.p.level)}</span><br><button class="remove" data-rm="${i.slug}"><i class="fa-regular fa-trash-can"></i> Remove</button></div>
        <div style="text-align:right"><div class="qty"><button data-dec="${i.slug}" aria-label="Decrease">−</button><input value="${i.qty}" readonly aria-label="Quantity"><button data-inc="${i.slug}" aria-label="Increase">+</button></div><div class="price" style="margin-top:8px">${money(i.p.price * i.qty)}</div></div>
      </div>`).join("")}</div>
      <aside class="box summary"><h2 class="h3">Order summary</h2>
        <div class="row"><span>Subtotal</span><span>${money(sub)}</span></div><div class="row"><span>Delivery</span><span>Instant download</span></div>
        <div class="row total"><span>Total</span><span>${money(sub)}</span></div>
        <a class="btn btn--primary btn--block" href="${url("checkout")}" style="margin-top:14px">Checkout <i class="fa-solid fa-lock"></i></a>
        <a class="btn btn--ghost btn--block" href="${url("shop")}" style="margin-top:10px">Continue shopping</a></aside></div>`;
    $$("[data-rm]", cw).forEach((b) => (b.onclick = () => { Cart.remove(b.dataset.rm); drawCart(); }));
    $$("[data-inc]", cw).forEach((b) => (b.onclick = () => { const i = items.find((x) => x.slug === b.dataset.inc); Cart.qty(i.slug, i.qty + 1); drawCart(); }));
    $$("[data-dec]", cw).forEach((b) => (b.onclick = () => { const i = items.find((x) => x.slug === b.dataset.dec); Cart.qty(i.slug, i.qty - 1); drawCart(); }));
  }
  cw && drawCart();

  /* ---------------- Checkout ---------------- */
  const co = $("#coForm");
  if (co) {
    const items = Cart.items(); const total = items.reduce((a, i) => a + i.p.price * i.qty, 0);
    if (!items.length) $("#coWrap").innerHTML = `<div class="empty"><i class="fa-solid fa-bag-shopping"></i><h2 class="h3">Nothing to check out yet</h2><a class="btn btn--primary" href="${url("shop")}">Browse patterns</a></div>`;
    else {
      $("#coSummary").innerHTML = items.map((i) => `<div class="row"><span>${esc(i.p.name)} × ${i.qty}</span><span>${money(i.p.price * i.qty)}</span></div>`).join("") + `<div class="row total"><span>Total</span><span>${money(total)}</span></div>`;
      co.addEventListener("submit", (e) => {
        e.preventDefault(); const f = new FormData(co); const btn = $("button[type=submit]", co);
        btn.disabled = true; btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Placing order…`;
        fetch(CFG.api + "?action=order", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: f.get("name"), email: f.get("email"), country: f.get("country"), items: items.map((i) => [i.slug, i.qty]) }) })
          .then((r) => r.json()).then((j) => {
            if (!j.ok) throw new Error(j.error || "Order failed");
            Cart.clear();
            $("#coWrap").innerHTML = `<div class="success"><div class="success__icon"><i class="fa-solid fa-check"></i></div><h2 style="font-size:44px">Thank you, ${esc(String(f.get("name")).split(" ")[0])}!</h2><p class="lead muted">Order <b>${esc(j.order)}</b> is confirmed (demo). Your pattern files will be sent to <b>${esc(f.get("email"))}</b> once checkout is connected.</p><div class="hero__cta" style="justify-content:center"><a class="btn btn--primary" href="${url("tutorials")}">Find a tutorial</a><a class="btn btn--ghost" href="${url("shop")}">Back to shop</a></div></div>`;
            scrollTo({ top: 0, behavior: "smooth" });
          }).catch((err) => { toast(esc(err.message), "err"); btn.disabled = false; btn.innerHTML = `<i class="fa-solid fa-lock"></i> Place order`; });
      });
    }
  }
})();
