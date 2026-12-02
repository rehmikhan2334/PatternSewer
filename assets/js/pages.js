/* =========================================================
   PatternSewer — page renderers
   Each page sets <body data-page="..."> and this file
   renders its dynamic parts from the data store.
   ========================================================= */
(function () {
  "use strict";
  const { Store, Api, seo, absUrl, $, $$, esc, money, param, cat, fmtTime, audience, art, toast, sendEmail, tutorialCard, productCard, breadcrumb } = PS;
  const DB = Store.all();
  const activeProducts = () => DB.products.filter((p) => p.active !== false).sort((a, b) => (a.featured || 99) - (b.featured || 99));
  const setTitle = (t) => (document.title = t + " | PatternSewer");
  const crumbLd = (items) => ({ "@type": "BreadcrumbList", itemListElement: [["Home", "index.html"]].concat(items).map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: absUrl(u || location.pathname.split("/").pop() + location.search) })) });

  const pages = {
    /* ---------------- HOME ---------------- */
    home() {
      heroSlider();
      const S = DB.settings;
      seo({ title: "PatternSewer | Sewing Patterns, Free PDF Patterns & Sewing Tutorials for Beginners", description: "Learn to sew with simple step-by-step tutorials and printable PDF sewing patterns — hair bows, scrunchies, patchwork quilt blocks, tote bags, kids' dresses and bow ties. Free bow pattern included.", image: DB.slides && DB.slides[0] && DB.slides[0].image,
        jsonld: [{ "@type": "WebSite", name: S.siteName, url: absUrl("index.html"), potentialAction: { "@type": "SearchAction", target: absUrl("search.html") + "?q={search_term_string}", "query-input": "required name=search_term_string" } },
                 { "@type": "Organization", name: S.siteName, url: absUrl("index.html"), logo: absUrl("assets/img/favicon.svg"), email: S.contactEmail, slogan: S.tagline }] });
      $("#homeCats").innerHTML = DB.categories.map((c) => `<a class="cat-tile reveal" href="category.html?c=${c.slug}"><i class="fa-solid ${c.icon}"></i><b>${c.name}</b></a>`).join("");
      $("#homeTuts").innerHTML = DB.tutorials.filter((t) => t.featured).slice(0, 6).map(tutorialCard).join("");
      $("#homeShop").innerHTML = activeProducts().slice(0, 4).map(productCard).join("");
      $("#statTuts").dataset.count = DB.tutorials.length;
      $("#statPats").dataset.count = DB.products.length + DB.freePatterns.length;
      const fp = DB.freePatterns.find((f) => f.status === "free");
      $("#promoArt").innerHTML = art({ slug: "fabric-hair-bow", category: "hair-bows", title: "Free fabric bow pattern" });
      if (fp) $("#promoDl").href = fp.file;
      const quotes = [
        ["Emily C.", "United Kingdom", "The hair bow tutorial was the first thing I ever finished on my machine. Clear, calm and genuinely lovely."],
        ["Sofia R.", "Italy", "I made the tote in an afternoon. The handle reinforcement tip alone was worth it!"],
        ["Ayesha K.", "Pakistan", "Beautifully written. It feels like sewing next to a patient friend."],
        ["Hannah L.", "United States", "My daughter and I made scrunchies together — we've now made eleven. Send help."],
        ["Olivia B.", "Canada", "The test square note saved me from printing at the wrong scale. Such thoughtful details."],
        ["Fatima N.", "UAE", "The little linen dress fits perfectly. Instructions are easy to follow even for a nervous beginner."]
      ];
      const q = quotes.map(([n, c, t]) => `<div class="quote"><div class="stars">★★★★★</div><p>“${t}”</p><b>${n}</b><small>${c}</small></div>`).join("");
      $("#quotes").innerHTML = q + q;
    },

    /* ---------------- TUTORIALS (list) ---------------- */
    tutorials() { listing({ kind: "tutorials", per: 6 }); },
    shop() { listing({ kind: "shop", per: 9 }); },

    /* ---------------- TUTORIAL (single) ---------------- */
    tutorial() {
      const t = DB.tutorials.find((x) => x.slug === param("slug")) || DB.tutorials[0];
      const c = cat(t.category);
      setTitle(t.title + (t.level === "Beginner" ? " (Beginner Tutorial)" : ""));
      t.views = (t.views || 0) + 1; Store.save(); Api.send("view", { slug: t.slug });
      seo({ title: t.title + " — Step-by-Step Sewing Tutorial | PatternSewer", description: t.excerpt + " " + t.level + " sewing tutorial, " + fmtTime(t.time) + ", materials list, steps, tips and FAQ.", keywords: [t.title, c.name + " sewing tutorial", "how to sew " + t.title.replace(/^(How to Sew|Sew|Your|The|A)\s+/i, "").toLowerCase(), t.level.toLowerCase() + " sewing project"].join(", "), image: t.image, type: "article",
        jsonld: [{ "@type": "HowTo", name: t.title, description: t.excerpt, image: t.image, totalTime: "PT" + t.time + "M", estimatedCost: { "@type": "MonetaryAmount", currency: "USD", value: t.cost }, supply: t.materials.map((m) => ({ "@type": "HowToSupply", name: m.name })), step: t.steps.map((st, i) => ({ "@type": "HowToStep", position: i + 1, name: st.t, text: st.d })) },
                 { "@type": "FAQPage", mainEntity: t.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
                 crumbLd([["Tutorials", "tutorials.html"], [c.name, "category.html?c=" + c.slug], [t.title]])] });
      const fp = DB.freePatterns.find((f) => f.slug === t.slug && f.status === "free");
      const related = DB.tutorials.filter((x) => x.slug !== t.slug).sort((a, b) => (a.category === t.category ? -1 : 1) - (b.category === t.category ? -1 : 1)).slice(0, 3);
      const url = encodeURIComponent(location.href), title = encodeURIComponent(t.title);
      $("#app").innerHTML = `
      <section class="page-hero"><div class="container">
        ${breadcrumb([["Tutorials", "tutorials.html"], [c.name, "category.html?c=" + c.slug], [t.title]])}
        <div class="article-head">
          <div class="reveal">
            <span class="eyebrow">${t.level} tutorial · ${c.name}</span>
            <h1>${esc(t.title)}</h1>
            <p class="lead">${esc(t.excerpt)}</p>
            <div class="article-meta">
              <span class="pill"><i class="fa-regular fa-clock"></i> ${fmtTime(t.time)} project</span>
              <span class="pill"><i class="fa-solid fa-book-open"></i> ${t.read} min read</span>
              <span class="pill"><i class="fa-solid fa-coins"></i> ${esc(t.cost)} materials</span>
              <span class="pill"><i class="fa-solid fa-ruler"></i> ${esc(t.size)}</span>
            </div>
            <div class="author"><span class="author__av">M</span><div><b>By ${esc(DB.settings.author)}</b><br><small class="muted">Maker &amp; pattern designer</small></div></div>
          </div>
          <div class="article-media reveal reveal-z">${art(t)}</div>
        </div></div></section>
      <section class="section"><div class="container layout">
        <article class="prose">
          ${t.status !== "full" ? `<div class="note note--info"><i class="fa-solid fa-circle-info"></i><div><b>Project preview.</b> This is a summary of the project — the complete, tested instructions will be published soon.</div></div>` : ""}
          <p>${esc(t.intro)}</p>
          <div class="note"><i class="fa-solid fa-handshake"></i><div>Some links on this page are affiliate links. PatternSewer may earn a small commission at no extra cost to you. <a href="policy.html?p=affiliate-disclosure"><u>Learn more</u></a></div></div>

          <h2 id="materials">Materials &amp; tools</h2>
          <p class="muted">Tick items off as you gather them.</p>
          <ul class="materials">${t.materials.map((m, i) => `<li><label><input type="checkbox" data-mat="${i}"><span>${esc(m.name)}</span></label><a href="supplies.html" title="Placeholder affiliate link">Buy on ${m.shop} <i class="fa-solid fa-arrow-up-right-from-square"></i></a></li>`).join("")}</ul>
          <div class="checker"><span id="matBar"></span></div>

          ${fp ? `<h2 id="pattern">Free printable pattern</h2>
          <div class="box pattern-dl"><h4><i class="fa-solid fa-file-pdf"></i> ${esc(fp.name)} — cutting guide</h4><p>${esc(fp.description)} Includes a 1 in test square — print at 100% (actual size).</p><a class="btn btn--white btn--sm" href="${fp.file}" download data-dl="${fp.slug}"><i class="fa-solid fa-download"></i> Download free PDF</a></div>` : ""}

          <h2 id="steps">Step by step</h2>
          <ol class="steps">${t.steps.map((s) => `<li class="reveal"><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></li>`).join("")}</ol>

          <h2 id="tips">Tips for a lovely finish</h2>
          <ul class="tips">${t.tips.map((x) => `<li class="reveal"><i class="fa-solid fa-lightbulb"></i><span>${esc(x)}</span></li>`).join("")}</ul>

          <h2 id="faq">Frequently asked questions</h2>
          <div class="faq">${t.faq.map((f, i) => `<details ${i === 0 ? "open" : ""}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}</div>

          <h2 id="video">Video</h2>
          <div class="video-ph"><div><i class="fa-solid fa-circle-play"></i><b>Video coming soon</b><br><small>We're filming this one — subscribe to hear when it's ready.</small></div></div>

          <div class="box" style="margin-top:40px"><b><i class="fa-regular fa-comments"></i> Comments are closed</b><p class="muted" style="margin:6px 0 0">Have a question about this project? <a href="contact.html" style="color:var(--primary);font-weight:700">Send ${esc(DB.settings.author)} a note</a>.</p></div>
        </article>
        <aside class="sidebar">
          <div class="box toc"><h4>On this page</h4>
            <a href="#materials"><i class="fa-solid fa-basket-shopping"></i> Materials</a>
            ${fp ? `<a href="#pattern"><i class="fa-solid fa-file-pdf"></i> Pattern download</a>` : ""}
            <a href="#steps"><i class="fa-solid fa-list-ol"></i> Steps</a>
            <a href="#tips"><i class="fa-solid fa-lightbulb"></i> Tips</a>
            <a href="#faq"><i class="fa-solid fa-circle-question"></i> FAQ</a>
            <a href="#video"><i class="fa-solid fa-circle-play"></i> Video</a></div>
          <div class="box"><h4>Share this project</h4><div class="share">
            <a href="https://pinterest.com/pin/create/button/?url=${url}&description=${title}" target="_blank" rel="noopener" aria-label="Share on Pinterest"><i class="fa-brands fa-pinterest-p"></i></a>
            <a href="https://www.facebook.com/sharer/sharer.php?u=${url}" target="_blank" rel="noopener" aria-label="Share on Facebook"><i class="fa-brands fa-facebook-f"></i></a>
            <a href="https://wa.me/?text=${title}%20${url}" target="_blank" rel="noopener" aria-label="Share on WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>
            <a href="mailto:?subject=${title}&body=${url}" aria-label="Share by email"><i class="fa-solid fa-envelope"></i></a>
            <button data-copy aria-label="Copy link"><i class="fa-solid fa-link"></i></button>
            <button onclick="print()" aria-label="Print"><i class="fa-solid fa-print"></i></button></div></div>
          <div class="box"><h4>Newsletter</h4><p class="muted" style="font-size:14px">New tutorials &amp; free patterns, twice a month.</p>${PS.newsletter("Tutorial sidebar", true)}</div>
        </aside>
      </div></section>
      <section class="section section--tint"><div class="container">
        <div class="sec-head"><div><span class="eyebrow">Keep the inspiration going</span><h2>More projects to try</h2></div><a class="btn btn--ghost" href="tutorials.html">All tutorials <i class="fa-solid fa-arrow-right"></i></a></div>
        <div class="grid grid--3">${related.map(tutorialCard).join("")}</div>
      </div></section>
      <section class="section"><div class="container">
        <div class="sec-head"><div><span class="eyebrow">From the shop</span><h2>A pattern for your next project</h2></div><a class="btn btn--ghost" href="shop.html">Visit the shop <i class="fa-solid fa-arrow-right"></i></a></div>
        <div class="grid grid--4">${activeProducts().slice(0, 4).map(productCard).join("")}</div>
      </div></section>`;

      // material checklist progress (saved per tutorial)
      const key = "ps_mats_" + t.slug;
      let saved = []; try { saved = JSON.parse(localStorage.getItem(key)) || []; } catch (e) {}
      const boxes = $$("[data-mat]");
      const upd = () => { const on = boxes.filter((b) => b.checked).map((b) => +b.dataset.mat); try { localStorage.setItem(key, JSON.stringify(on)); } catch (e) {} $("#matBar").style.width = (on.length / boxes.length) * 100 + "%"; };
      boxes.forEach((b) => { b.checked = saved.includes(+b.dataset.mat); b.addEventListener("change", upd); }); upd();
      $("[data-copy]").addEventListener("click", () => { navigator.clipboard && navigator.clipboard.writeText(location.href); toast("Link copied to clipboard"); });
      trackDownloads();
      // scroll-spy
      const links = $$(".toc a"); const secs = links.map((a) => $(a.getAttribute("href")));
      addEventListener("scroll", () => { let i = secs.findLastIndex ? secs.findLastIndex((s) => s && s.getBoundingClientRect().top < 160) : -1; links.forEach((l, j) => l.classList.toggle("on", j === i)); }, { passive: true });
    },

    /* ---------------- PRODUCT ---------------- */
    product() {
      const p = DB.products.find((x) => x.slug === param("slug")) || DB.products[0];
      const c = cat(p.category);
      setTitle(p.name);
      seo({ title: p.name + " — PDF Sewing Pattern (" + p.level + ") | PatternSewer", description: p.tagline + " " + p.description + " Instant PDF download, A4 & US Letter.", keywords: [p.name, p.name + " pattern", c.name + " PDF pattern", "printable sewing pattern", "instant download sewing pattern"].join(", "), image: p.image, type: "product",
        jsonld: [{ "@type": "Product", name: p.name, description: p.description, image: p.image, sku: p.slug, category: c.name, brand: { "@type": "Brand", name: DB.settings.siteName }, offers: { "@type": "Offer", price: p.price.toFixed(2), priceCurrency: "USD", availability: "https://schema.org/InStock", url: absUrl("product.html?slug=" + p.slug) } }, crumbLd([["Shop", "shop.html"], [p.name]])] });
      const related = activeProducts().filter((x) => x.slug !== p.slug).slice(0, 4);
      const tut = DB.tutorials.find((t) => t.category === p.category);
      $("#app").innerHTML = `
      <section class="section" style="padding-top:40px"><div class="container">
        ${breadcrumb([["Shop", "shop.html"], [p.name]])}
        <div class="product">
          <div class="gallery reveal reveal-l">
            <div class="gallery__main" id="gMain">${art(p)}</div>
            <div class="gallery__thumbs">
              <button class="on" data-g="0">${art(p)}<small>Finished project</small></button>
              <button data-g="1">${art({ slug: p.slug + "x", category: p.category, name: p.name })}<small>Fabric detail</small></button>
              <button data-g="2">${art({ slug: p.slug + "yy", category: p.category, name: p.name, icon: "fa-file-pdf" })}<small>PDF pages</small></button>
            </div>
          </div>
          <div class="reveal reveal-r">
            <span class="eyebrow">A thoughtful little PDF pattern</span>
            <h1>${esc(p.name)}</h1>
            <div class="article-meta"><span class="pill"><i class="fa-solid fa-signal"></i> ${p.level}</span><span class="pill"><i class="fa-solid ${c.icon}"></i> ${c.name}</span><span class="pill"><i class="fa-solid fa-file-pdf"></i> ${p.pages} pages</span></div>
            <div class="product__price"><b>${money(p.price)}</b><small>USD · sample price</small></div>
            <p class="lead muted">${esc(p.tagline)} ${esc(p.description)}</p>
            <h4 style="font-family:var(--body);margin-top:24px">What's included</h4>
            <ul class="included">${p.included.map((i) => `<li><i class="fa-solid fa-circle-check"></i>${esc(i)}</li>`).join("")}</ul>
            <div class="buy-row">
              <div class="qty"><button data-q="-1" aria-label="Decrease">−</button><input id="qty" value="1" aria-label="Quantity" inputmode="numeric"><button data-q="1" aria-label="Increase">+</button></div>
              <button class="btn btn--primary" id="addBtn"><i class="fa-solid fa-bag-shopping"></i> Add to bag</button>
              <a class="btn btn--ghost" id="buyNow" href="checkout.html">Buy now</a>
            </div>
            <div class="perks"><div><i class="fa-solid fa-bolt"></i>Instant digital download</div><div><i class="fa-solid fa-print"></i>A4 &amp; US Letter</div><div><i class="fa-solid fa-truck-fast"></i>Nothing shipped</div></div>
            <p class="muted" style="font-size:14px"><i class="fa-solid fa-circle-info"></i> Checkout is in demo mode — no payment is taken. See <a href="policy.html?p=refund-policy" style="text-decoration:underline">Refund &amp; Delivery</a>.</p>
          </div>
        </div>
        <div class="tabs">
          <div class="tabs__nav" role="tablist"><button class="on" data-tab="0">Made for your next making day</button><button data-tab="1">Reviews</button><button data-tab="2">Pattern license</button></div>
          <div class="tabs__panel on prose"><p>Read all instructions before you begin, choose a fabric that suits the project, and print the test square first to check your printer settings. The photographed project is illustrative — fabric, tools and hardware are not included.</p>
            ${tut ? `<p>New to this kind of project? Start with the free tutorial: <a href="tutorial.html?slug=${tut.slug}" style="color:var(--primary);font-weight:700">${esc(tut.title)}</a>.</p>` : ""}</div>
          <div class="tabs__panel"><div class="empty"><i class="fa-regular fa-star"></i><b>No reviews yet</b><p>Verified feedback will be published here once the pattern is available.</p></div></div>
          <div class="tabs__panel prose"><p>Use this pattern for personal sewing and gifts, and sell up to 50 finished items you make yourself. Please don't share or resell the files. <a href="policy.html?p=pattern-license" style="color:var(--primary);font-weight:700">Read the full license</a>.</p></div>
        </div>
      </div></section>
      <section class="section section--tint"><div class="container">
        <div class="sec-head"><div><span class="eyebrow">You may also love</span><h2>Related patterns</h2></div></div>
        <div class="grid grid--4">${related.map(productCard).join("")}</div>
      </div></section>`;
      const q = $("#qty");
      $$("[data-q]").forEach((b) => b.addEventListener("click", () => (q.value = Math.max(1, (+q.value || 1) + +b.dataset.q))));
      $("#addBtn").addEventListener("click", () => { Store.cart.add(p.slug, Math.max(1, +q.value || 1)); toast(`<b>${esc(p.name)}</b> added to your bag · <a href="cart.html">View bag</a>`); });
      $("#buyNow").addEventListener("click", () => Store.cart.add(p.slug, Math.max(1, +q.value || 1)));
      $$("[data-g]").forEach((b) => b.addEventListener("click", () => { $$("[data-g]").forEach((x) => x.classList.remove("on")); b.classList.add("on"); $("#gMain").innerHTML = b.querySelector(".art").outerHTML; }));
      $$("[data-tab]").forEach((b) => b.addEventListener("click", () => { $$("[data-tab]").forEach((x) => x.classList.remove("on")); $$(".tabs__panel").forEach((x) => x.classList.remove("on")); b.classList.add("on"); $$(".tabs__panel")[+b.dataset.tab].classList.add("on"); }));
    },

    /* ---------------- FREE PATTERNS ---------------- */
    free() {
      const render = (f) => {
        const list = DB.freePatterns.filter((x) => f === "all" || x.category === f);
        $("#fpList").innerHTML = list.map((x) => {
          const tut = DB.tutorials.find((t) => t.slug === x.slug || t.category === x.category);
          return `<div class="fp reveal"><div class="fp__media">${art({ slug: x.slug, category: x.category, name: x.name })}</div>
          <div><span class="fp__status fp__status--${x.status}"><i class="fa-solid ${x.status === "free" ? "fa-gift" : "fa-hourglass-half"}"></i> ${x.status === "free" ? "Free PDF" : "Coming soon"}</span>
          <h3>${esc(x.name)}</h3><p class="muted" style="margin:0">${esc(x.description)}</p></div>
          <div>${x.status === "free" ? `<a class="btn btn--primary" href="${x.file}" download data-dl="${x.slug}"><i class="fa-solid fa-download"></i> Download pattern</a>` : `<a class="btn btn--ghost" href="tutorial.html?slug=${tut ? tut.slug : ""}">Read the preview</a>`}</div></div>`;
        }).join("") || `<div class="empty"><i class="fa-solid fa-gift"></i>No free patterns here yet.</div>`;
        PS.reveal(); trackDownloads();
      };
      const cats = [...new Set(DB.freePatterns.map((f) => f.category))];
      $("#fpChips").innerHTML = `<button class="chip active" data-f="all">All categories</button>` + cats.map((c) => `<button class="chip" data-f="${c}">${cat(c).name}</button>`).join("");
      $$("[data-f]").forEach((b) => b.addEventListener("click", () => { $$("[data-f]").forEach((x) => x.classList.remove("active")); b.classList.add("active"); render(b.dataset.f); }));
      $("#fpHero").innerHTML = art({ slug: "fabric-hair-bow", category: "hair-bows", name: "Pink floral fabric bow" });
      render("all");
    },

    /* ---------------- SUPPLIES ---------------- */
    supplies() {
      $("#jump").innerHTML = DB.supplies.map((g) => `<a class="chip" href="#${PS.slugify(g.group)}"><i class="fa-solid ${g.icon}"></i> ${g.group}</a>`).join("");
      $("#supplyList").innerHTML = DB.supplies.map((g, gi) => `
        <div class="supply-group" id="${PS.slugify(g.group)}">
          <div class="supply-group__head reveal"><i class="fa-solid ${g.icon}"></i><h2 style="font-size:30px">${g.group}</h2><p class="muted">${g.items.length} pick${g.items.length > 1 ? "s" : ""} for your sewing basket</p></div>
          <div>${g.items.map((i, ii) => `<div class="supply-item reveal"><div class="supply-item__media">${art({ slug: i.name, category: PS.Store.get("categories")[(gi + ii) % 7].slug, name: i.name, icon: g.icon, image: i.image })}</div>
            <div><h3>${esc(i.name)}</h3><small>Illustrative project image</small><p class="muted">${esc(i.text)}</p><a class="btn btn--soft btn--sm" href="#" onclick="PS.toast('Affiliate link not connected yet','info');return false"><i class="fa-brands fa-amazon"></i> Buy on ${i.shop}</a></div></div>`).join("")}</div>
        </div>`).join("");
    },

    /* ---------------- CATEGORY ---------------- */
    category() {
      const c = DB.categories.find((x) => x.slug === param("c")) || DB.categories[0];
      setTitle(c.name);
      seo({ title: c.name + " — Sewing Tutorials & Patterns | PatternSewer", description: c.blurb + " Browse " + c.name.toLowerCase() + " tutorials and PDF patterns.", keywords: [c.name + " sewing", c.name + " pattern", c.name + " tutorial"].join(", "), jsonld: [crumbLd([["Tutorials", "tutorials.html"], [c.name]])] });
      const tuts = c.slug === "beginners" ? DB.tutorials.filter((t) => t.level === "Beginner") : DB.tutorials.filter((t) => t.category === c.slug);
      const prods = activeProducts().filter((p) => p.category === c.slug);
      $("#app").innerHTML = `
      <section class="page-hero"><div class="container">${breadcrumb([["Tutorials", "tutorials.html"], [c.name]])}
        <div class="reveal"><span class="eyebrow"><i class="fa-solid ${c.icon}"></i> Category</span><h1>${esc(c.name)}</h1><p class="lead">${esc(c.blurb)}</p></div>
        <div class="chips" style="margin-top:24px">${DB.categories.map((x) => `<a class="chip ${x.slug === c.slug ? "active" : ""}" href="category.html?c=${x.slug}">${x.short}</a>`).join("")}</div>
      </div></section>
      <section class="section"><div class="container">
        <div class="count-line"><span>${tuts.length} tutorial${tuts.length !== 1 ? "s" : ""}</span></div>
        <div class="grid grid--3">${tuts.map(tutorialCard).join("") || `<div class="empty"><i class="fa-solid fa-scissors"></i>New tutorials for this category are on the sewing table.</div>`}</div>
        ${prods.length ? `<div class="sec-head" style="margin-top:80px"><div><span class="eyebrow">Patterns</span><h2>${esc(c.short)} patterns in the shop</h2></div></div><div class="grid grid--4">${prods.map(productCard).join("")}</div>` : ""}
      </div></section>`;
    },

    /* ---------------- SEARCH ---------------- */
    search() {
      const input = $("#q"); input.value = param("q") || "";
      const run = () => {
        const q = input.value.trim(); const r = PS.search(q);
        const hl = (s) => { if (!q) return esc(s); const re = new RegExp("(" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig"); return esc(s).replace(re, "<mark>$1</mark>"); };
        $("#sCount").textContent = q ? `${r.length} result${r.length !== 1 ? "s" : ""} for “${q}”` : "Start typing to search";
        $("#sResults").innerHTML = r.map((x) => `<a class="result" href="${x.url}"><i class="fa-solid ${x.icon}"></i><div><small>${x.type}</small><h3 style="margin:2px 0 0">${hl(x.title)}</h3><p>${hl(x.text || "")}</p></div></a>`).join("") || (q ? `<div class="empty"><i class="fa-solid fa-magnifying-glass"></i>No matches. Try “bow”, “tote” or “cotton”.</div>` : "");
        history.replaceState(null, "", q ? "?q=" + encodeURIComponent(q) : location.pathname);
      };
      input.addEventListener("input", run); run();
    },

    /* ---------------- SITEMAP ---------------- */
    sitemap() {
      const col = (h, links) => `<div class="reveal"><h3>${h}</h3>${links.map(([l, u]) => `<a href="${u}">${esc(l)}</a>`).join("")}</div>`;
      $("#sitemap").innerHTML =
        col("Pages", [["Home", "index.html"], ["Tutorials", "tutorials.html"], ["Free Patterns", "free-patterns.html"], ["Shop", "shop.html"], ["Supplies We Love", "supplies.html"], ["About", "about.html"], ["Contact", "contact.html"], ["Search", "search.html"], ["Your bag", "cart.html"], ["Dashboard", "dashboard/index.html"]]) +
        col("Tutorials", DB.tutorials.map((t) => [t.title, "tutorial.html?slug=" + t.slug])) +
        col("Shop & categories", activeProducts().map((p) => [p.name, "product.html?slug=" + p.slug]).concat(DB.categories.map((c) => [c.name, "category.html?c=" + c.slug]))) +
        col("Policies", DB.policies.map((p) => [p.title, "policy.html?p=" + p.slug]));
    },

    /* ---------------- POLICY ---------------- */
    policy() {
      const p = DB.policies.find((x) => x.slug === param("p")) || DB.policies[0];
      setTitle(p.title);
      seo({ title: p.title + " | PatternSewer", description: p.title + " for PatternSewer sewing tutorials and PDF patterns." });
      $("#app").innerHTML = `
      <section class="page-hero"><div class="container">${breadcrumb([[p.title]])}<span class="eyebrow">The thoughtful details</span><h1>${esc(p.title)}</h1><p class="lead">Last updated ${new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</p></div></section>
      <section class="section"><div class="container layout"><div class="policy prose">${p.sections.map(([h, t]) => `<section class="reveal"><h2>${esc(h)}</h2><p>${esc(t)}</p></section>`).join("")}
        <div class="note note--info"><i class="fa-solid fa-envelope"></i><div>Questions about this policy? Email <a href="mailto:${DB.settings.contactEmail}"><b>${DB.settings.contactEmail}</b></a>.</div></div></div>
        <aside class="sidebar"><div class="box toc"><h4>All policies</h4>${DB.policies.map((x) => `<a href="policy.html?p=${x.slug}" class="${x.slug === p.slug ? "on" : ""}"><i class="fa-solid fa-file-lines"></i> ${x.title}</a>`).join("")}</div></aside>
      </div></section>`;
    },

    /* ---------------- CART ---------------- */
    cart() {
      const draw = () => {
        const items = Store.cart.read().map((i) => ({ ...i, p: DB.products.find((p) => p.slug === i.slug) })).filter((i) => i.p);
        const sub = items.reduce((a, i) => a + i.p.price * i.qty, 0);
        if (!items.length) { $("#cartWrap").innerHTML = `<div class="empty"><i class="fa-solid fa-bag-shopping"></i><h3>Your bag is empty</h3><p>Lovely patterns are waiting for you.</p><a class="btn btn--primary" href="shop.html">Browse patterns</a></div>`; return; }
        $("#cartWrap").innerHTML = `<div class="cart"><div>${items.map((i) => `
          <div class="cart-item"><a href="product.html?slug=${i.slug}" class="cart-item__media">${art(i.p)}</a>
            <div><h3 style="margin-bottom:4px"><a href="product.html?slug=${i.slug}">${esc(i.p.name)}</a></h3><span class="muted" style="font-size:14px">PDF pattern · ${i.p.level}</span><br><button class="remove" data-rm="${i.slug}"><i class="fa-regular fa-trash-can"></i> Remove</button></div>
            <div style="text-align:right"><div class="qty"><button data-dec="${i.slug}">−</button><input value="${i.qty}" readonly aria-label="Quantity"><button data-inc="${i.slug}">+</button></div><div class="price" style="margin-top:8px">${money(i.p.price * i.qty)}</div></div>
          </div>`).join("")}</div>
          <aside class="box summary"><h3>Order summary</h3>
            <div class="row"><span>Subtotal</span><span>${money(sub)}</span></div>
            <div class="row"><span>Delivery</span><span>Instant download</span></div>
            <div class="row total"><span>Total</span><span>${money(sub)}</span></div>
            <a class="btn btn--primary btn--block" href="checkout.html" style="margin-top:14px">Checkout <i class="fa-solid fa-lock"></i></a>
            <a class="btn btn--ghost btn--block" href="shop.html" style="margin-top:10px">Continue shopping</a></aside></div>`;
        $$("[data-rm]").forEach((b) => b.addEventListener("click", () => { Store.cart.remove(b.dataset.rm); draw(); }));
        $$("[data-inc]").forEach((b) => b.addEventListener("click", () => { const i = items.find((x) => x.slug === b.dataset.inc); Store.cart.qty(i.slug, i.qty + 1); draw(); }));
        $$("[data-dec]").forEach((b) => b.addEventListener("click", () => { const i = items.find((x) => x.slug === b.dataset.dec); Store.cart.qty(i.slug, i.qty - 1); draw(); }));
      };
      draw();
    },

    /* ---------------- CHECKOUT ---------------- */
    checkout() {
      const items = Store.cart.read().map((i) => ({ ...i, p: DB.products.find((p) => p.slug === i.slug) })).filter((i) => i.p);
      const total = items.reduce((a, i) => a + i.p.price * i.qty, 0);
      if (!items.length) { $("#coWrap").innerHTML = `<div class="empty"><i class="fa-solid fa-bag-shopping"></i><h3>Nothing to check out yet</h3><a class="btn btn--primary" href="shop.html">Browse patterns</a></div>`; return; }
      $("#coSummary").innerHTML = items.map((i) => `<div class="row"><span>${esc(i.p.name)} × ${i.qty}</span><span>${money(i.p.price * i.qty)}</span></div>`).join("") + `<div class="row total"><span>Total</span><span>${money(total)}</span></div>`;
      $("#coForm").addEventListener("submit", (e) => {
        e.preventDefault(); const f = new FormData(e.target);
        const id = "PS-" + (24032 + DB.orders.length);
        const order = { id, date: new Date().toISOString().slice(0, 10), customer: f.get("name"), email: f.get("email"), items: items.map((i) => [i.slug, i.qty]), total, status: "Processing" };
        DB.orders.unshift(order);
        if (!DB.customers.some((c) => c.email === order.email)) DB.customers.unshift({ id: "C-" + (1001 + DB.customers.length), name: order.customer, email: order.email, country: f.get("country"), joined: order.date });
        items.forEach((i) => (i.p.sales = (i.p.sales || 0) + i.qty));
        Store.save(); Store.cart.clear();
        Api.send("order", { name: order.customer, email: order.email, country: f.get("country"), items: order.items });
        sendEmail("New PatternSewer order " + id, { order: id, name: order.customer, email: order.email, country: f.get("country"), items: items.map((i) => i.p.name + " × " + i.qty).join(", "), total: money(total) });
        $("#coWrap").innerHTML = `<div class="success"><div class="success__icon"><i class="fa-solid fa-check"></i></div><h1 style="font-size:44px">Thank you, ${esc(order.customer.split(" ")[0])}!</h1><p class="lead muted">Order <b>${id}</b> is confirmed (demo). Your pattern files will be sent to <b>${esc(order.email)}</b> once checkout is connected.</p><div class="hero__cta" style="justify-content:center"><a class="btn btn--primary" href="tutorials.html">Find a tutorial</a><a class="btn btn--ghost" href="shop.html">Back to shop</a></div></div>`;
        scrollTo({ top: 0, behavior: "smooth" });
      });
    },

    /* ---------------- CONTACT ---------------- */
    contact() {
      $("#cEmail").textContent = DB.settings.contactEmail; $("#cEmail").href = "mailto:" + DB.settings.contactEmail;
      $("#contactForm").addEventListener("submit", (e) => {
        e.preventDefault(); const f = new FormData(e.target); const btn = $("button[type=submit]", e.target);
        btn.disabled = true; btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Sending…`;
        const m = { id: Date.now(), date: new Date().toISOString().slice(0, 10), name: f.get("name"), email: f.get("email"), subject: f.get("subject"), message: f.get("message"), read: false };
        DB.messages.unshift(m); Store.save();
        Api.send("contact", { name: m.name, email: m.email, subject: m.subject, message: m.message });
        sendEmail("PatternSewer contact: " + m.subject, { name: m.name, email: m.email, subject: m.subject, message: m.message, _replyto: m.email }).finally(() => {
          e.target.reset(); btn.disabled = false; btn.innerHTML = `Send message <i class="fa-solid fa-paper-plane"></i>`;
          toast("Thank you! Your note is on its way to " + esc(DB.settings.author) + " ♡");
        });
      });
    },

    about() {
      $("#aboutArt").innerHTML = art({ slug: "about-studio", category: "kids", name: "A welcoming sewing space", icon: "fa-house-chimney-window" });
    }
  };

  /* -------- Shared listing (tutorials + shop) -------- */
  function listing({ kind, per }) {
    const isShop = kind === "shop";
    const st = { q: param("q") || "", c: param("c") || "", l: "", a: "", s: "featured", page: 1 };
    const el = (id) => $("#" + id);
    el("fCat").innerHTML = `<option value="">All categories</option>` + DB.categories.map((c) => `<option value="${c.slug}">${c.name}</option>`).join("");
    el("fQ").value = st.q; el("fCat").value = st.c;
    const get = () => {
      let list = isShop ? activeProducts() : DB.tutorials.slice();
      const q = st.q.toLowerCase();
      if (q) list = list.filter((x) => ((x.title || x.name) + " " + (x.excerpt || x.description || "")).toLowerCase().includes(q));
      if (st.c) list = st.c === "beginners" ? list.filter((x) => x.level === "Beginner" || x.category === "beginners") : list.filter((x) => x.category === st.c);
      if (st.l) list = list.filter((x) => x.level === st.l);
      if (st.a) list = list.filter((x) => audience(x.category) === st.a);
      if (isShop && st.s === "low") list.sort((a, b) => a.price - b.price);
      if (isShop && st.s === "high") list.sort((a, b) => b.price - a.price);
      return list;
    };
    const draw = () => {
      const list = get(); const pages = Math.max(1, Math.ceil(list.length / per)); st.page = Math.min(st.page, pages);
      const slice = list.slice((st.page - 1) * per, st.page * per);
      el("count").textContent = isShop ? `${list.length} pattern${list.length !== 1 ? "s" : ""} · Sample prices · Purchases open after setup` : `${list.length} project${list.length !== 1 ? "s" : ""}`;
      el("list").innerHTML = slice.map(isShop ? productCard : tutorialCard).join("") || `<div class="empty" style="grid-column:1/-1"><i class="fa-solid fa-scissors"></i><b>Nothing matches those filters</b><p>Try a different category or skill level.</p><button class="btn btn--ghost btn--sm" id="clr">Clear filters</button></div>`;
      el("pager").innerHTML = pages > 1 ? `<button data-p="${st.page - 1}" ${st.page === 1 ? "disabled" : ""} aria-label="Previous page"><i class="fa-solid fa-chevron-left"></i></button>${Array.from({ length: pages }, (_, i) => `<button data-p="${i + 1}" class="${i + 1 === st.page ? "active" : ""}">${i + 1}</button>`).join("")}<button data-p="${st.page + 1}" ${st.page === pages ? "disabled" : ""} aria-label="Next page"><i class="fa-solid fa-chevron-right"></i></button><span>Page ${st.page} of ${pages}</span>` : "";
      $$("[data-p]").forEach((b) => b.addEventListener("click", () => { st.page = +b.dataset.p; draw(); el("list").scrollIntoView({ behavior: "smooth", block: "start" }); }));
      const clr = $("#clr"); clr && clr.addEventListener("click", reset);
      PS.reveal();
    };
    const reset = () => { Object.assign(st, { q: "", c: "", l: "", a: "", s: "featured", page: 1 }); ["fQ", "fCat", "fLevel", "fAud"].forEach((i) => (el(i).value = "")); el("fSort") && (el("fSort").value = "featured"); draw(); };
    el("fQ").addEventListener("input", (e) => { st.q = e.target.value; st.page = 1; draw(); });
    el("fCat").addEventListener("change", (e) => { st.c = e.target.value; st.page = 1; draw(); });
    el("fLevel").addEventListener("change", (e) => { st.l = e.target.value; st.page = 1; draw(); });
    el("fAud").addEventListener("change", (e) => { st.a = e.target.value; st.page = 1; draw(); });
    el("fSort") && el("fSort").addEventListener("change", (e) => { st.s = e.target.value; draw(); });
    draw();
  }

  function trackDownloads() {
    $$("[data-dl]").forEach((a) => { if (a.dataset.bound) return; a.dataset.bound = 1; a.addEventListener("click", () => { const f = DB.freePatterns.find((x) => x.slug === a.dataset.dl); if (f) { f.downloads = (f.downloads || 0) + 1; Store.save(); Api.send("download", { slug: f.slug }); } toast("Your free pattern is downloading ♡"); }); });
  }

  /* ---------------- Hero slider ---------------- */
  function heroSlider() {
    const el = $("#heroSlider"); if (!el || !DB.slides || !DB.slides.length) return;
    const slides = DB.slides;
    el.innerHTML = slides.map((s, i) => `<div class="slide ${i === 0 ? "on" : ""}" aria-hidden="${i !== 0}">
        <div class="slide__bg" style="background-image:url('${esc(s.image)}')"></div>
        <div class="container slide__inner"><div class="slide__content">
          <span class="eyebrow eyebrow--light">${esc(s.eyebrow)}</span>
          <${i === 0 ? "h1" : "h2"} class="slide__title">${s.title.replace(/<em>/g, '<em class="hl hl--light">')}</${i === 0 ? "h1" : "h2"}>
          <p class="slide__text">${esc(s.text)}</p>
          <div class="hero__cta"><a class="btn btn--primary" href="${esc(s.cta[1])}">${esc(s.cta[0])} <i class="fa-solid fa-arrow-right"></i></a>${s.cta2 ? `<a class="btn btn--glass" href="${esc(s.cta2[1])}">${esc(s.cta2[0])}</a>` : ""}</div>
          ${i === 0 ? `<div class="hero__note"><div class="avatars"><span style="background:#ec6a7d">E</span><span style="background:#5434c9">S</span><span style="background:#2ec4b6">A</span><span style="background:#ffb547">H</span></div><div>Made for beginners, dreamers, and everyday makers.<br><span class="hero__heart">a little handmade happiness ♡</span></div></div>` : ""}
        </div></div></div>`).join("") +
      `<button class="slider__arrow slider__arrow--prev" aria-label="Previous slide"><i class="fa-solid fa-chevron-left"></i></button><button class="slider__arrow slider__arrow--next" aria-label="Next slide"><i class="fa-solid fa-chevron-right"></i></button>
       <div class="slider__dots">${slides.map((_, i) => `<button aria-label="Go to slide ${i + 1}" class="${i === 0 ? "on" : ""}" data-i="${i}"><span></span></button>`).join("")}</div>`;
    let cur = 0, timer; const D = 6500;
    const go = (n) => {
      const all = $$(".slide", el), dots = $$(".slider__dots button", el);
      cur = (n + all.length) % all.length;
      all.forEach((s, i) => { s.classList.toggle("on", i === cur); s.setAttribute("aria-hidden", i !== cur); });
      dots.forEach((d, i) => { d.classList.toggle("on", i === cur); });
      clearTimeout(timer); timer = setTimeout(() => go(cur + 1), D);
    };
    $(".slider__arrow--prev", el).onclick = () => go(cur - 1);
    $(".slider__arrow--next", el).onclick = () => go(cur + 1);
    $$(".slider__dots button", el).forEach((b) => (b.onclick = () => go(+b.dataset.i)));
    let x0 = null; el.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
    el.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1)); x0 = null; });
    el.addEventListener("mouseenter", () => clearTimeout(timer)); el.addEventListener("mouseleave", () => go(cur));
    document.addEventListener("visibilitychange", () => (document.hidden ? clearTimeout(timer) : go(cur)));
    go(0);
  }

  PS.runPage = function () {
    const page = document.body.dataset.page;
    if (pages[page]) pages[page]();
    PS.reveal();
  };
})();
