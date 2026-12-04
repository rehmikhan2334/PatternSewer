/* =========================================================
   PatternSewer — Admin dashboard
   All data lives in the browser (localStorage) and is shared
   with the public site, so edits appear there instantly.
   ========================================================= */
(function () {
  "use strict";
  window.PS_ROUTE = window.PS_ROUTE || "../";
  const { Store, $, $$, esc, money, cat, art, toast, fmtTime } = PS;
  let DB = Store.all();
  const ss = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }, del(k) { try { sessionStorage.removeItem(k); } catch (e) {} } };
  const S = () => DB.settings;
  /* Header / footer text: saved value, else the site default */
  const LD = window.PS_LAYOUT || {};
  const sv = (k) => (S()[k] !== undefined && String(S()[k]).trim() !== "" ? S()[k] : LD[k] || "");
  const pass = () => S().adminPass || "admin123";
  const adminEmail = () => S().adminEmail || "admin@patternsewer.com";
  const today = () => new Date().toISOString().slice(0, 10);
  const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const charts = [];
  const API = PS.Api;
  const CONTENT = ["settings", "categories", "tutorials", "products", "freePatterns", "supplies", "policies", "slides", "pageSeo"];
  /* SEO fields block used in the product / tutorial / category editors */
  const seoBlock = (x, auto) => `<div class="full seo-box"><h4><i class="fa-brands fa-google"></i> SEO <small class="muted">— leave blank for automatic</small></h4>
    <div class="serp"><span class="serp__url">${esc(auto.url)}</span><span class="serp__title" id="serpT">${esc(x.seoTitle || auto.title)}</span><span class="serp__desc" id="serpD">${esc(x.metaDescription || auto.desc)}</span></div>
    <div class="form-grid">${field("SEO title <span class='count' data-for='xSeoT'></span>", inp("xSeoT", x.seoTitle || "", "text", `placeholder="${esc(auto.title)}" maxlength="255"`), "full")}
    ${field("Meta description <span class='count' data-for='xSeoD'></span>", area("xSeoD", x.metaDescription || "", auto.desc), "full")}
    ${field("Focus keywords (comma separated)", inp("xSeoK", x.metaKeywords || "", "text", 'placeholder="e.g. hair bow pattern, how to sew a bow"'), "full")}</div></div>`;
  const readSeo = () => ({ seoTitle: val("xSeoT"), metaDescription: val("xSeoD"), metaKeywords: val("xSeoK") });
  function bindSeoPreview(auto) {
    const upd = () => { $("#serpT").textContent = val("xSeoT") || auto.title; $("#serpD").textContent = val("xSeoD") || auto.desc;
      $$(".count").forEach((c) => { const v = val(c.dataset.for).length, max = c.dataset.for === "xSeoT" ? 60 : 160; c.textContent = `${v}/${max}`; c.style.color = v > max ? "var(--accent)" : ""; }); };
    ["xSeoT", "xSeoD"].forEach((id) => $("#" + id) && $("#" + id).addEventListener("input", upd)); upd();
  }
  let pushT;
  /* With the PHP backend, push content changes to MySQL */
  function pushContent() {
    if (!API.online) return;
    clearTimeout(pushT);
    pushT = setTimeout(() => {
      const body = {}; CONTENT.forEach((k) => (body[k] = DB[k]));
      API.call("save_content", body).catch((e) => toast("Couldn't save to the database: " + esc(e.message), "err"));
    }, 250);
  }
  /* Run a backend operation (no-op in browser-only mode) */
  const op = (action, data) => (API.online ? API.call(action, data).catch((e) => toast(esc(e.message), "err")) : Promise.resolve());
  const loggedIn = () => (API.online ? !!API.admin : ss.get("ps_admin") === "1");

  /* ---------------- Header & footer menu builder ---------------- */
  const ICONS = ["fa-scissors", "fa-heart", "fa-star", "fa-ribbon", "fa-shirt", "fa-socks", "fa-gift", "fa-leaf", "fa-feather", "fa-crown", "fa-store", "fa-palette", "fa-gem", "fa-sun", "fa-moon", "fa-paw", "fa-bag-shopping", "fa-house"];
  /* every page the admin can link to */
  const pageOpts = () => [["/", "Home"], ["tutorials", "Tutorials"], ["free-patterns", "Free Patterns"], ["shop", "Shop"], ["supplies", "Supplies We Love"],
    ["about", "About"], ["contact", "Contact"], ["sitemap", "Site map"], ["search", "Search"], ["cart", "Your bag"]]
    .concat(DB.categories.map((c) => ["category/" + c.slug, "Category · " + c.name]))
    .concat(DB.products.map((p) => ["shop/" + p.slug, "Pattern · " + p.name]))
    .concat(DB.tutorials.map((t) => ["tutorials/" + t.slug, "Tutorial · " + t.title]))
    .concat(DB.policies.map((p) => [p.slug, "Policy · " + p.title]))
    .concat([["#", "No link (dropdown title only)"], ["custom", "Custom link…"]]);
  const known = (u) => pageOpts().some(([v]) => v === u);
  function linkPicker(id, u) {
    const isCustom = !known(u);
    return `<div class="lp" id="${id}">${sel(id + "P", pageOpts(), isCustom ? "custom" : u).replace('class="select input"', 'class="select input mb__page"')}<input class="input mb__custom" placeholder="https://… or page path" value="${esc(isCustom ? u : "")}" ${isCustom ? "" : "hidden"}></div>`;
  }
  function bindPicker(id) { const box = $("#" + id); box.querySelector(".mb__page").addEventListener("change", (e) => (box.querySelector(".mb__custom").hidden = e.target.value !== "custom")); }
  const pickerVal = (box) => { const p = box.querySelector(".mb__page").value; return p === "custom" ? box.querySelector(".mb__custom").value.trim() || "#" : p; };
  function menuParse(txt) {
    const out = [];
    String(txt || "").split(/\r?\n/).forEach((line) => { if (!line.trim()) return; const child = /^\s*-/.test(line);
      const [l, u] = line.replace(/^\s*-\s*/, "").split("|"); if (!l || !l.trim()) return;
      const it = { l: l.trim(), u: (u || "#").trim(), kids: [] }; if (child && out.length) out[out.length - 1].kids.push(it); else out.push(it); });
    return out;
  }
  const menuText = (list) => list.filter((it) => it.l).map((it) => `${it.l} | ${it.u}` + it.kids.filter((c) => c.l).map((c) => `\n- ${c.l} | ${c.u}`).join("")).join("\n");
  function menuRow(it, i, k, dropdowns) {
    const isCustom = !known(it.u);
    return `<div class="mb__row${k === "" ? "" : " mb__row--sub"}" data-i="${i}" data-k="${k}">
      ${k === "" ? "" : '<i class="fa-solid fa-turn-up fa-rotate-90 mb__arrow"></i>'}
      <input class="input mb__label" value="${esc(it.l)}" placeholder="Link text" aria-label="Link text">
      <div class="lp">${sel("", pageOpts(), isCustom ? "custom" : it.u).replace('id=""', "").replace('class="select input"', 'class="select input mb__page"')}<input class="input mb__custom" placeholder="https://… or page path" value="${esc(isCustom ? it.u : "")}" ${isCustom ? "" : "hidden"}></div>
      <div class="mb__btns"><button type="button" data-act="up" title="Move up"><i class="fa-solid fa-arrow-up"></i></button><button type="button" data-act="down" title="Move down"><i class="fa-solid fa-arrow-down"></i></button>
      ${dropdowns && k === "" ? '<button type="button" data-act="sub" title="Add dropdown item" class="mb__sub"><i class="fa-solid fa-plus"></i> Dropdown item</button>' : ""}
      <button type="button" data-act="del" title="Remove" class="mb__del"><i class="fa-regular fa-trash-can"></i></button></div></div>`;
  }
  const menuRows = (list, dropdowns) => list.length ? list.map((it, i) => menuRow(it, i, "", dropdowns) + it.kids.map((c, k) => menuRow(c, i, k, dropdowns)).join("")).join("") : '<p class="muted">No links yet.</p>';

  /* ---------------- Auth ---------------- */
  function showLogin() { $("#app").hidden = true; $("#login").hidden = false; $("#lsP").textContent = DB.products.length; $("#lsT").textContent = DB.tutorials.length; $("#lsO").textContent = DB.orders.length; }
  function showApp() { $("#login").hidden = true; $("#app").hidden = false; $("#sideName").textContent = S().author; route(); }
  $("#loginForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const u = $("#lu").value.trim().toLowerCase();
    if (API.online) {
      API.call("login", { email: u, password: $("#lp").value }).then(() => API.boot()).then(() => { DB = Store.all(); showApp(); toast("Welcome back, " + esc(S().author) + "!"); })
        .catch((err) => toast(esc(err.message), "err"));
      return;
    }
    if ((u === adminEmail().toLowerCase() || u === "admin") && $("#lp").value.trim() === pass()) { ss.set("ps_admin", "1"); showApp(); toast("Welcome back, " + esc(S().author) + "!"); }
    else { toast("Incorrect email or password", "err"); $("#loginForm").animate([{ transform: "translateX(0)" }, { transform: "translateX(-10px)" }, { transform: "translateX(10px)" }, { transform: "translateX(0)" }], { duration: 300 }); }
  });
  $("#logout").addEventListener("click", () => { ss.del("ps_admin"); op("logout"); API.admin = false; location.hash = ""; showLogin(); });

  /* ---------------- Theme + mobile menu ---------------- */
  const applyTheme = (t) => { document.documentElement.dataset.theme = t; $$("[data-theme-toggle] i").forEach((i) => (i.className = "fa-solid " + (t === "dark" ? "fa-sun" : "fa-moon"))); charts.forEach((c) => c.update()); };
  applyTheme(document.documentElement.dataset.theme || "light");
  $$("[data-theme-toggle]").forEach((b) => b.addEventListener("click", () => { const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; try { localStorage.setItem("ps_theme", t); } catch (e) {} applyTheme(t); route(); }));
  const side = $("#side"), bd = $("#backdrop");
  const menu = (o) => { side.classList.toggle("open", o); bd.classList.toggle("open", o); };
  $("#menuBtn").addEventListener("click", () => menu(true)); bd.addEventListener("click", () => menu(false));

  /* ---------------- Modal ---------------- */
  const modal = $("#modal");
  function openModal(title, body, foot) { $("#mTitle").innerHTML = title; $("#mBody").innerHTML = body; $("#mFoot").innerHTML = foot || `<button class="btn btn--ghost" data-close>Close</button>`; modal.classList.add("open"); modal.setAttribute("aria-hidden", "false"); $$("[data-close]", modal).forEach((b) => (b.onclick = closeModal)); }
  function closeModal() { modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true"); }
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  addEventListener("keydown", (e) => e.key === "Escape" && closeModal());
  const confirmBox = (msg, ok) => { openModal(`<i class="fa-solid fa-triangle-exclamation" style="color:var(--accent)"></i> Are you sure?`, `<p>${msg}</p>`, `<button class="btn btn--ghost" data-close>Cancel</button><button class="btn btn--primary" id="okBtn">Yes, continue</button>`); $("#okBtn").onclick = () => { ok(); closeModal(); }; };

  /* ---------------- Helpers ---------------- */
  const status = (s) => `<span class="status s-${String(s).toLowerCase()}">${esc(s)}</span>`;
  const save = (msg, content = true) => { Store.save(); if (content) pushContent(); badges(); msg && toast(msg); };
  const csv = (rows, name) => {
    const text = rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" })); a.download = name; a.click(); toast("Exported " + name);
  };
  const prodName = (slug) => (DB.products.find((p) => p.slug === slug) || { name: slug }).name;
  const field = (label, html, cls = "") => `<div class="${cls}"><label>${label}</label>${html}</div>`;
  const inp = (id, v = "", type = "text", extra = "") => `<input class="input" id="${id}" type="${type}" value="${esc(v)}" ${extra}>`;
  const area = (id, v = "", ph = "") => `<textarea class="input" id="${id}" placeholder="${esc(ph)}">${esc(v)}</textarea>`;
  const sel = (id, opts, v) => `<select class="select input" id="${id}">${opts.map((o) => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}" ${String(val) === String(v) ? "selected" : ""}>${esc(lab)}</option>`; }).join("")}</select>`;
  const catOpts = () => DB.categories.map((c) => [c.slug, c.name]);
  const val = (id) => $("#" + id).value.trim();
  function badges() {
    const p = DB.orders.filter((o) => o.status === "Processing").length, m = DB.messages.filter((x) => !x.read).length;
    $("#nOrders").hidden = !p; $("#nOrders").textContent = p; $("#nMsgs").hidden = !m; $("#nMsgs").textContent = m;
  }
  const searchBar = (ph, extra = "") => `<div class="toolbar"><div class="field"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="tq" placeholder="${ph}"></div>${extra}</div>`;

  /* ---------------- Views ---------------- */
  const VIEWS = {
    overview: { title: "Dashboard", sub: () => "Here's how your sewing studio is doing", render() {
      const paid = DB.orders.filter((o) => o.status !== "Refunded");
      const rev = paid.reduce((a, o) => a + o.total, 0);
      const dls = DB.freePatterns.reduce((a, f) => a + (f.downloads || 0), 0);
      const views = DB.tutorials.reduce((a, t) => a + (t.views || 0), 0);
      const kpi = (icon, bg, l, v, tr) => `<div class="kpi"><div class="kpi__top"><span class="l">${l}</span><span class="kpi__icon" style="background:${bg}"><i class="fa-solid ${icon}"></i></span></div><b>${v}</b><span class="trend ${tr.startsWith("-") ? "down" : ""}"><i class="fa-solid fa-arrow-trend-${tr.startsWith("-") ? "down" : "up"}"></i> ${tr} vs last month</span></div>`;
      const top = DB.tutorials.slice().sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5); const maxV = top[0] ? top[0].views : 1;
      return `<div class="kpis">
          ${kpi("fa-sack-dollar", "linear-gradient(135deg,#5434c9,#7c5cf0)", "Total revenue", money(rev), "+17.6%")}
          ${kpi("fa-receipt", "linear-gradient(135deg,#ec6a7d,#ff9a8b)", "Orders", DB.orders.length, "+12.4%")}
          ${kpi("fa-envelope-open-text", "linear-gradient(135deg,#14b8a6,#5eead4)", "Subscribers", DB.subscribers.length, "+8.1%")}
          ${kpi("fa-download", "linear-gradient(135deg,#f59e0b,#ffc94d)", "Free downloads", dls.toLocaleString(), "+21.3%")}
        </div>
        <div class="panels">
          <div class="panel"><div class="panel__head"><h3>Revenue overview</h3><span class="muted" style="font-size:14px">Last 6 months · USD</span></div><div class="chart-box"><canvas id="cRev"></canvas></div></div>
          <div class="panel"><div class="panel__head"><h3>Sales by category</h3></div><div class="chart-box"><canvas id="cCat"></canvas></div></div>
        </div>
        <div class="panels">
          <div class="panel"><div class="panel__head"><h3>Recent orders</h3><a href="#orders" class="link-arrow">View all <i class="fa-solid fa-arrow-right"></i></a></div>
            <div class="table-wrap"><table class="t"><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead><tbody>
            ${DB.orders.slice(0, 6).map((o) => `<tr><td><b>${o.id}</b></td><td>${esc(o.customer)}</td><td>${o.date}</td><td><b>${money(o.total)}</b></td><td>${status(o.status)}</td></tr>`).join("")}</tbody></table></div></div>
          <div class="panel"><div class="panel__head"><h3>Top tutorials</h3><span class="muted" style="font-size:14px">${views.toLocaleString()} views</span></div>
            ${top.map((t) => `<div class="list-item"><span class="ico"><i class="fa-solid ${cat(t.category).icon}"></i></span><div><b style="font-size:14px">${esc(t.title)}</b><small>${(t.views || 0).toLocaleString()} views</small><div class="bar"><span style="width:${((t.views || 0) / maxV) * 100}%"></span></div></div></div>`).join("")}</div>
        </div>
        <div class="panels">
          <div class="panel"><div class="panel__head"><h3>Best-selling patterns</h3><a href="#products" class="link-arrow">Manage <i class="fa-solid fa-arrow-right"></i></a></div>
            <div class="table-wrap"><table class="t"><thead><tr><th>Pattern</th><th>Price</th><th>Sales</th><th>Revenue</th></tr></thead><tbody>
            ${DB.products.slice().sort((a, b) => (b.sales || 0) - (a.sales || 0)).map((p) => `<tr><td><div class="cell-main"><div class="thumb">${art(p)}</div><b>${esc(p.name)}</b></div></td><td>${money(p.price)}</td><td>${p.sales || 0}</td><td><b>${money((p.sales || 0) * p.price)}</b></td></tr>`).join("")}</tbody></table></div></div>
          <div class="panel"><div class="panel__head"><h3>Latest messages</h3><a href="#messages" class="link-arrow">Inbox <i class="fa-solid fa-arrow-right"></i></a></div>
            ${DB.messages.slice(0, 4).map((m) => `<div class="list-item"><span class="ico"><i class="fa-${m.read ? "regular" : "solid"} fa-envelope"></i></span><div><b style="font-size:14px">${esc(m.name)}</b><small>${esc(m.subject)}</small></div><small>${m.date}</small></div>`).join("") || `<p class="muted">No messages yet.</p>`}</div>
        </div>`;
    }, after() {
      if (!window.Chart) return;
      const dark = document.documentElement.dataset.theme === "dark"; const tc = dark ? "#a5a2bd" : "#6b6880", gc = dark ? "#2b2748" : "#ece8f2";
      Chart.defaults.font.family = "Plus Jakarta Sans"; Chart.defaults.color = tc;
      const ctx = $("#cRev").getContext("2d"); const g = ctx.createLinearGradient(0, 0, 0, 290); g.addColorStop(0, "rgba(91,63,217,.35)"); g.addColorStop(1, "rgba(91,63,217,0)");
      charts.push(new Chart(ctx, { type: "line", data: { labels: DB.revenue.map((r) => r.m), datasets: [{ label: "Revenue", data: DB.revenue.map((r) => r.v), borderColor: "#5434c9", backgroundColor: g, fill: true, tension: .4, borderWidth: 3, pointBackgroundColor: "#fff", pointBorderColor: "#5434c9", pointBorderWidth: 3, pointRadius: 5 }, { label: "Orders × 10", data: DB.revenue.map((r) => Math.round(r.v / 9)), borderColor: "#ec6a7d", borderDash: [6, 6], tension: .4, borderWidth: 2, pointRadius: 0 }] }, options: { maintainAspectRatio: false, plugins: { legend: { position: "bottom", labels: { usePointStyle: true } } }, scales: { x: { grid: { display: false } }, y: { grid: { color: gc }, ticks: { callback: (v) => "$" + v } } } } }));
      const byCat = {}; DB.products.forEach((p) => (byCat[cat(p.category).short] = (byCat[cat(p.category).short] || 0) + (p.sales || 0) * p.price));
      charts.push(new Chart($("#cCat"), { type: "doughnut", data: { labels: Object.keys(byCat), datasets: [{ data: Object.values(byCat), backgroundColor: ["#ec6a7d", "#5434c9", "#f59e0b", "#14b8a6", "#3b82f6", "#2a2745", "#f97316"], borderWidth: 0, hoverOffset: 10 }] }, options: { maintainAspectRatio: false, cutout: "68%", plugins: { legend: { position: "bottom", labels: { usePointStyle: true, boxWidth: 8 } } } } }));
    } },

    orders: { title: "Orders", sub: () => DB.orders.length + " orders", render() {
      return searchBar("Search orders, customers…", sel("tStatus", [["", "All statuses"], "Processing", "Completed", "Refunded", "Cancelled"], "") + `<button class="btn btn--ghost btn--sm" id="exp"><i class="fa-solid fa-file-csv"></i> Export CSV</button>`) +
        `<div class="panel"><div class="table-wrap"><table class="t"><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Date</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody id="tb"></tbody></table></div></div>`;
    }, after() {
      const draw = () => {
        const q = val("tq").toLowerCase(), s = val("tStatus");
        const list = DB.orders.filter((o) => (!q || (o.id + o.customer + o.email).toLowerCase().includes(q)) && (!s || o.status === s));
        $("#tb").innerHTML = list.map((o) => `<tr><td><b>${o.id}</b></td><td><div class="cell-main"><div><b>${esc(o.customer)}</b><small>${esc(o.email)}</small></div></div></td><td>${o.items.map(([s2, q2]) => esc(prodName(s2)) + " × " + q2).join("<br>")}</td><td>${o.date}</td><td><b>${money(o.total)}</b></td>
          <td>${sel("st-" + o.id, ["Processing", "Completed", "Refunded", "Cancelled"], o.status).replace('class="select input"', 'class="select mini" data-st="' + o.id + '"')}</td>
          <td><div class="row-actions"><button data-view-o="${o.id}" title="View"><i class="fa-regular fa-eye"></i></button><a href="mailto:${esc(o.email)}?subject=Your PatternSewer order ${o.id}" title="Email customer"><i class="fa-regular fa-envelope"></i></a><button class="del" data-del="${o.id}" title="Delete"><i class="fa-regular fa-trash-can"></i></button></div></td></tr>`).join("") || `<tr><td colspan="7"><div class="empty">No orders found.</div></td></tr>`;
        $$("[data-st]").forEach((x) => x.addEventListener("change", () => { DB.orders.find((o) => o.id === x.dataset.st).status = x.value; op("order_status", { id: x.dataset.st, status: x.value }); save("Order " + x.dataset.st + " marked " + x.value, false); }));
        $$("[data-del]").forEach((b) => b.addEventListener("click", () => confirmBox("Delete order <b>" + b.dataset.del + "</b>?", () => { op("order_delete", { id: b.dataset.del }); DB.orders = DB.orders.filter((o) => o.id !== b.dataset.del); Store.set("orders", DB.orders); save("Order deleted", false); draw(); })));
        $$("[data-view-o]").forEach((b) => b.addEventListener("click", () => { const o = DB.orders.find((x) => x.id === b.dataset.viewO);
          openModal("Order " + o.id, `<p>${status(o.status)} &nbsp; <span class="muted">${o.date}</span></p><p><b>${esc(o.customer)}</b><br><span class="muted">${esc(o.email)}</span></p><div class="table-wrap"><table class="t" style="min-width:0"><thead><tr><th>Pattern</th><th>Qty</th><th>Price</th></tr></thead><tbody>${o.items.map(([sl, q]) => { const p = DB.products.find((x) => x.slug === sl) || { price: 0 }; return `<tr><td>${esc(prodName(sl))}</td><td>${q}</td><td>${money(p.price * q)}</td></tr>`; }).join("")}</tbody></table></div><h3 style="text-align:right;margin-top:16px">Total ${money(o.total)}</h3>`); }));
      };
      $("#tq").addEventListener("input", draw); $("#tStatus").addEventListener("change", draw);
      $("#exp").addEventListener("click", () => csv([["Order", "Date", "Customer", "Email", "Items", "Total", "Status"]].concat(DB.orders.map((o) => [o.id, o.date, o.customer, o.email, o.items.map(([s, q]) => prodName(s) + " x" + q).join("; "), o.total, o.status])), "patternsewer-orders.csv"));
      draw();
    } },

    customers: { title: "Customers", sub: () => DB.customers.length + " customers", render() {
      return searchBar("Search customers…", `<button class="btn btn--ghost btn--sm" id="exp"><i class="fa-solid fa-file-csv"></i> Export CSV</button>`) + `<div class="panel"><div class="table-wrap"><table class="t"><thead><tr><th>Customer</th><th>Country</th><th>Orders</th><th>Spent</th><th>Joined</th><th></th></tr></thead><tbody id="tb"></tbody></table></div></div>`;
    }, after() {
      const draw = () => { const q = val("tq").toLowerCase();
        $("#tb").innerHTML = DB.customers.filter((c) => !q || (c.name + c.email + c.country).toLowerCase().includes(q)).map((c) => { const os = DB.orders.filter((o) => o.email === c.email);
          return `<tr><td><div class="cell-main"><span class="author__av" style="width:40px;height:40px;font-size:16px">${esc(c.name[0])}</span><div><b>${esc(c.name)}</b><small>${esc(c.email)}</small></div></div></td><td>${esc(c.country)}</td><td>${os.length}</td><td><b>${money(os.filter((o) => o.status !== "Refunded").reduce((a, o) => a + o.total, 0))}</b></td><td>${c.joined}</td><td><div class="row-actions"><a href="mailto:${esc(c.email)}" title="Email"><i class="fa-regular fa-envelope"></i></a></div></td></tr>`; }).join(""); };
      $("#tq").addEventListener("input", draw);
      $("#exp").addEventListener("click", () => csv([["ID", "Name", "Email", "Country", "Joined"]].concat(DB.customers.map((c) => [c.id, c.name, c.email, c.country, c.joined])), "patternsewer-customers.csv"));
      draw();
    } },

    products: { title: "Shop patterns", sub: () => DB.products.length + " PDF patterns", render() {
      return searchBar("Search patterns…", `<button class="btn btn--primary btn--sm" id="add"><i class="fa-solid fa-plus"></i> Add pattern</button>`) + `<div class="panel"><div class="table-wrap"><table class="t"><thead><tr><th>Pattern</th><th>Category</th><th>Level</th><th>Price</th><th>Sales</th><th>Status</th><th></th></tr></thead><tbody id="tb"></tbody></table></div></div>`;
    }, after() {
      const draw = () => { const q = val("tq").toLowerCase();
        $("#tb").innerHTML = DB.products.filter((p) => !q || p.name.toLowerCase().includes(q)).map((p) => `<tr><td><div class="cell-main"><div class="thumb">${art(p)}</div><div><b>${esc(p.name)}</b><small>/${p.slug}</small></div></div></td><td>${cat(p.category).name}</td><td>${p.level}</td><td><b>${money(p.price)}</b></td><td>${p.sales || 0}</td><td>${status(p.active === false ? "Hidden" : "Active")}</td>
          <td><div class="row-actions"><a href="${PS_ROUTE}shop/${p.slug}" target="_blank" title="View"><i class="fa-regular fa-eye"></i></a><button data-edit="${p.slug}" title="Edit"><i class="fa-regular fa-pen-to-square"></i></button><button class="del" data-del="${p.slug}" title="Delete"><i class="fa-regular fa-trash-can"></i></button></div></td></tr>`).join("");
        $$("[data-edit]").forEach((b) => b.addEventListener("click", () => editProduct(DB.products.find((p) => p.slug === b.dataset.edit), draw)));
        $$("[data-del]").forEach((b) => b.addEventListener("click", () => confirmBox("Delete this pattern from the shop?", () => { DB.products = DB.products.filter((p) => p.slug !== b.dataset.del); Store.set("products", DB.products); save("Pattern deleted"); draw(); })));
      };
      $("#tq").addEventListener("input", draw); $("#add").addEventListener("click", () => editProduct(null, draw)); draw();
    } },

    tutorials: { title: "Tutorials", sub: () => DB.tutorials.length + " tutorials", render() {
      return searchBar("Search tutorials…", sel("tCat", [["", "All categories"]].concat(catOpts()), "") + `<button class="btn btn--primary btn--sm" id="add"><i class="fa-solid fa-plus"></i> New tutorial</button>`) + `<div class="panel"><div class="table-wrap"><table class="t"><thead><tr><th>Tutorial</th><th>Category</th><th>Level</th><th>Time</th><th>Views</th><th>Status</th><th></th></tr></thead><tbody id="tb"></tbody></table></div></div>`;
    }, after() {
      const draw = () => { const q = val("tq").toLowerCase(), c = val("tCat");
        $("#tb").innerHTML = DB.tutorials.filter((t) => (!q || t.title.toLowerCase().includes(q)) && (!c || t.category === c)).map((t) => `<tr><td><div class="cell-main"><div class="thumb">${art(t)}</div><div><b>${esc(t.title)}</b><small>${t.featured ? "★ Featured on home" : "/" + t.slug}</small></div></div></td><td>${cat(t.category).name}</td><td>${t.level}</td><td>${fmtTime(t.time)}</td><td>${(t.views || 0).toLocaleString()}</td><td>${status(t.status === "full" ? "Full" : "Preview")}</td>
          <td><div class="row-actions"><a href="${PS_ROUTE}tutorials/${t.slug}" target="_blank" title="View"><i class="fa-regular fa-eye"></i></a><button data-edit="${t.slug}" title="Edit"><i class="fa-regular fa-pen-to-square"></i></button><button class="del" data-del="${t.slug}" title="Delete"><i class="fa-regular fa-trash-can"></i></button></div></td></tr>`).join("");
        $$("[data-edit]").forEach((b) => b.addEventListener("click", () => editTutorial(DB.tutorials.find((t) => t.slug === b.dataset.edit), draw)));
        $$("[data-del]").forEach((b) => b.addEventListener("click", () => confirmBox("Delete this tutorial?", () => { DB.tutorials = DB.tutorials.filter((t) => t.slug !== b.dataset.del); Store.set("tutorials", DB.tutorials); save("Tutorial deleted"); draw(); })));
      };
      $("#tq").addEventListener("input", draw); $("#tCat").addEventListener("change", draw); $("#add").addEventListener("click", () => editTutorial(null, draw)); draw();
    } },

    free: { title: "Free patterns", sub: () => DB.freePatterns.length + " free patterns", render() {
      return `<div class="toolbar"><button class="btn btn--primary btn--sm" id="add"><i class="fa-solid fa-plus"></i> Add free pattern</button></div><div class="panel"><div class="table-wrap"><table class="t"><thead><tr><th>Pattern</th><th>Category</th><th>File</th><th>Downloads</th><th>Status</th><th></th></tr></thead><tbody id="tb"></tbody></table></div></div>`;
    }, after() {
      const draw = () => { $("#tb").innerHTML = DB.freePatterns.map((f, i) => `<tr><td><div class="cell-main"><div class="thumb">${art({ slug: f.slug, category: f.category, name: f.name })}</div><b>${esc(f.name)}</b></div></td><td>${cat(f.category).name}</td><td>${f.file ? `<a href="../${esc(f.file)}" target="_blank" style="color:var(--primary);font-weight:700"><i class="fa-solid fa-file-pdf"></i> Open</a>` : "—"}</td><td>${(f.downloads || 0).toLocaleString()}</td><td>${status(f.status === "free" ? "Free" : "Soon")}</td><td><div class="row-actions"><button data-edit="${i}"><i class="fa-regular fa-pen-to-square"></i></button><button class="del" data-del="${i}"><i class="fa-regular fa-trash-can"></i></button></div></td></tr>`).join("");
        $$("[data-edit]").forEach((b) => b.addEventListener("click", () => editFree(+b.dataset.edit, draw)));
        $$("[data-del]").forEach((b) => b.addEventListener("click", () => confirmBox("Remove this free pattern?", () => { DB.freePatterns.splice(+b.dataset.del, 1); save("Removed"); draw(); })));
      };
      $("#add").addEventListener("click", () => editFree(-1, draw)); draw();
    } },

    categories: { title: "Categories", sub: () => DB.categories.length + " categories", render() {
      return `<div class="panel"><div class="table-wrap"><table class="t"><thead><tr><th>Category</th><th>Description</th><th>Tutorials</th><th>Patterns</th><th></th></tr></thead><tbody>${DB.categories.map((c, i) => `<tr><td><div class="cell-main"><span class="kpi__icon" style="background:var(--grad);width:42px;height:42px"><i class="fa-solid ${c.icon}"></i></span><b>${esc(c.name)}</b></div></td><td class="muted">${esc(c.blurb)}</td><td>${DB.tutorials.filter((t) => t.category === c.slug).length}</td><td>${DB.products.filter((p) => p.category === c.slug).length}</td><td><div class="row-actions"><a href="${PS_ROUTE}category/${c.slug}" target="_blank"><i class="fa-regular fa-eye"></i></a><button data-edit="${i}"><i class="fa-regular fa-pen-to-square"></i></button></div></td></tr>`).join("")}</tbody></table></div></div>`;
    }, after() {
      $$("[data-edit]").forEach((b) => b.addEventListener("click", () => { const c = DB.categories[+b.dataset.edit];
        openModal("Edit category", `<div class="form-grid">${field("Name", inp("cName", c.name) + `<span class="hint">Shown on the home page cards, footer and category page.</span>`)}${field("Short label", inp("cShort", c.short) + `<span class="hint">Shown in search tags and category chips.</span>`)}${field("Icon (Font Awesome class)", inp("cIcon", c.icon) + `<span class="hint">e.g. fa-ribbon, fa-scissors</span>`)}${field("Colour tone", sel("cTone", ["rose", "violet", "gold", "mint", "sky", "ink", "coral"], c.tone))}${field("Description", area("cBlurb", c.blurb), "full")}${seoBlock(c, { url: "/category/" + c.slug, title: c.name + " Sewing Tutorials & PDF Patterns | " + S().siteName, desc: c.blurb })}</div>`, `<button class="btn btn--ghost" data-close>Cancel</button><button class="btn btn--primary" id="sv">Save</button>`);
        bindSeoPreview({ title: c.name + " Sewing Tutorials & PDF Patterns | " + S().siteName, desc: c.blurb });
        $("#sv").onclick = () => { Object.assign(c, { name: val("cName"), short: val("cShort"), icon: val("cIcon"), tone: val("cTone"), blurb: val("cBlurb"), ...readSeo() }); save("Category saved"); closeModal(); route(); };
      }));
    } },

    slides: { title: "Hero slider", sub: () => (DB.slides || []).length + " slides on the home page", render() {
      return `<div class="toolbar"><button class="btn btn--primary btn--sm" id="add"><i class="fa-solid fa-plus"></i> Add slide</button><a class="btn btn--ghost btn--sm" href="../" target="_blank"><i class="fa-regular fa-eye"></i> Preview home</a></div>
        <div class="panel"><div class="table-wrap"><table class="t"><thead><tr><th>Slide</th><th>Button</th><th>Order</th><th></th></tr></thead><tbody>${(DB.slides || []).map((sl, i) => `<tr><td><div class="cell-main"><div class="thumb" style="width:96px;height:56px;background:url('${esc(sl.image)}') center/cover, var(--grad)"></div><div><b>${sl.title.replace(/<[^>]+>/g, "")}</b><small>${esc(sl.eyebrow)}</small></div></div></td><td>${esc(sl.cta[0])}</td><td>
          <div class="row-actions" style="justify-content:flex-start"><button data-up="${i}" title="Move up"><i class="fa-solid fa-arrow-up"></i></button><button data-down="${i}" title="Move down"><i class="fa-solid fa-arrow-down"></i></button></div></td>
          <td><div class="row-actions"><button data-edit="${i}"><i class="fa-regular fa-pen-to-square"></i></button><button class="del" data-del="${i}"><i class="fa-regular fa-trash-can"></i></button></div></td></tr>`).join("")}</tbody></table></div></div>`;
    }, after() {
      const L = (DB.slides = DB.slides || []);
      const edit = (i) => { const isNew = i < 0; const sl = isNew ? { image: "", eyebrow: "", title: "", text: "", cta: ["Start Learning", "tutorials"], cta2: ["Browse Patterns", "shop"] } : L[i];
        openModal(isNew ? "Add slide" : "Edit slide", `<div class="form-grid">${field("Background image URL", inp("sImg", sl.image, "url", 'placeholder="https://…"') + `<span class="hint">Use a wide photo (1920px). Free photos: pexels.com / unsplash.com</span>`, "full")}${field("Small label", inp("sEye", sl.eyebrow), "full")}${field("Heading — wrap a word in &lt;em&gt;…&lt;/em&gt; to highlight it", inp("sTitle", sl.title), "full")}${field("Text", area("sText", sl.text), "full")}${field("Button text", inp("sC1", sl.cta[0]))}${field("Button link", inp("sC1u", sl.cta[1]))}${field("Second button text", inp("sC2", sl.cta2 ? sl.cta2[0] : ""))}${field("Second button link", inp("sC2u", sl.cta2 ? sl.cta2[1] : ""))}</div>`,
          `<button class="btn btn--ghost" data-close>Cancel</button><button class="btn btn--primary" id="sv">Save slide</button>`);
        $("#sv").onclick = () => { if (!val("sImg") || !val("sTitle")) return toast("Image and heading are required", "err");
          const d = { image: val("sImg"), eyebrow: val("sEye"), title: val("sTitle"), text: val("sText"), cta: [val("sC1"), val("sC1u")], cta2: val("sC2") ? [val("sC2"), val("sC2u")] : null };
          isNew ? L.push(d) : Object.assign(sl, d); save("Slide saved"); closeModal(); route(); }; };
      $("#add").onclick = () => edit(-1);
      $$("[data-edit]").forEach((b) => (b.onclick = () => edit(+b.dataset.edit)));
      $$("[data-del]").forEach((b) => (b.onclick = () => confirmBox("Delete this slide?", () => { L.splice(+b.dataset.del, 1); save("Slide deleted"); route(); })));
      const mv = (i, d) => { const j = i + d; if (j < 0 || j >= L.length) return; [L[i], L[j]] = [L[j], L[i]]; save("Order updated"); route(); };
      $$("[data-up]").forEach((b) => (b.onclick = () => mv(+b.dataset.up, -1)));
      $$("[data-down]").forEach((b) => (b.onclick = () => mv(+b.dataset.down, 1)));
    } },

    seo: { title: "SEO", sub: () => "Search engine titles, descriptions, keywords & tracking", render() {
      const s = S(), P = DB.pageSeo || [];
      const score = (x) => { let n = 0; if (x.seoTitle && x.seoTitle.length <= 60) n++; if (x.metaDescription && x.metaDescription.length >= 70 && x.metaDescription.length <= 160) n++; if (x.metaKeywords) n++; return n; };
      const missingTut = DB.tutorials.filter((t) => !t.image).length, missingProd = DB.products.filter((p) => !p.image).length;
      return `<div class="kpis">
          <div class="kpi"><div class="kpi__top"><span class="l">Pages with full SEO</span><span class="kpi__icon" style="background:linear-gradient(135deg,#22b3a6,#4fcfc1)"><i class="fa-solid fa-check"></i></span></div><b>${P.filter((x) => score(x) === 3).length}/${P.length}</b><span class="muted" style="font-size:13px">title ≤60 · description 70–160 · keywords</span></div>
          <div class="kpi"><div class="kpi__top"><span class="l">Sitemap URLs</span><span class="kpi__icon" style="background:var(--grad)"><i class="fa-solid fa-sitemap"></i></span></div><b>${8 + DB.tutorials.length + DB.products.filter((p) => p.active !== false).length + DB.categories.length + DB.policies.length}</b><a class="link-arrow" href="${PS_ROUTE}sitemap.xml" target="_blank">Open sitemap.xml <i class="fa-solid fa-arrow-up-right-from-square"></i></a></div>
          <div class="kpi"><div class="kpi__top"><span class="l">Items without image</span><span class="kpi__icon" style="background:linear-gradient(135deg,#d99a2b,#f2c46b)"><i class="fa-solid fa-image"></i></span></div><b>${missingTut + missingProd}</b><span class="muted" style="font-size:13px">images help Google Images & social shares</span></div>
          <div class="kpi"><div class="kpi__top"><span class="l">Google Search Console</span><span class="kpi__icon" style="background:linear-gradient(135deg,#3577d6,#74b4f2)"><i class="fa-brands fa-google"></i></span></div><b style="font-size:22px">${s.googleVerification ? "Verified tag set" : "Not set"}</b><a class="link-arrow" href="https://search.google.com/search-console" target="_blank" rel="noopener">Open console <i class="fa-solid fa-arrow-up-right-from-square"></i></a></div>
        </div>
        <div class="panels"><div class="panel"><div class="panel__head"><h3><i class="fa-solid fa-file-lines"></i> Page SEO</h3><span class="muted" style="font-size:14px">Tutorials, patterns & categories have their own SEO fields in their editors</span></div>
          <div class="table-wrap"><table class="t"><thead><tr><th>Page</th><th>SEO title</th><th>Description</th><th>Score</th><th></th></tr></thead><tbody>${P.map((x, i) => `<tr><td><b>${esc(x.label)}</b><br><small class="muted">/${x.key === "home" ? "" : esc(x.key)}</small></td><td style="max-width:280px">${esc(x.seoTitle || "— automatic —")}</td><td style="max-width:320px" class="muted">${esc((x.metaDescription || "— automatic —").slice(0, 90))}${(x.metaDescription || "").length > 90 ? "…" : ""}</td><td>${["🔴", "🟠", "🟡", "🟢"][score(x)]} ${score(x)}/3</td><td><div class="row-actions"><button data-edit="${i}" title="Edit SEO"><i class="fa-regular fa-pen-to-square"></i></button></div></td></tr>`).join("")}</tbody></table></div></div>
        <div class="panel"><div class="panel__head"><h3><i class="fa-solid fa-globe"></i> Global SEO & tracking</h3></div><div class="form-grid">
          ${field("Site URL (canonical)", inp("gUrl", s.siteUrl || "", "url", 'placeholder="https://www.yourdomain.com/ (blank = automatic)"'), "full")}
          ${field("Default keywords", area("gKw", s.keywords || ""), "full")}
          ${field("Default share image (OG image URL)", inp("gOg", s.ogImage || "", "url"), "full")}
          ${field("Google verification code", inp("gG", s.googleVerification || "", "text", 'placeholder="content value of google-site-verification"'), "full")}
          ${field("Bing verification code", inp("gB", s.bingVerification || ""), "full")}
          ${field("Google Analytics ID", inp("gGa", s.gaId || "", "text", 'placeholder="G-XXXXXXXXXX"'))}${field("X / Twitter handle", inp("gTw", s.twitterHandle || "", "text", 'placeholder="@patternsewer"'))}
          ${field("Instagram URL", inp("gIn", s.instagram || ""))}${field("Pinterest URL", inp("gPi", s.pinterest || ""))}
          ${field("YouTube URL", inp("gYt", s.youtube || ""))}${field("TikTok URL", inp("gTk", s.tiktok || ""))}
        </div><button class="btn btn--primary" id="saveG" style="margin-top:18px"><i class="fa-solid fa-floppy-disk"></i> Save global SEO</button></div></div>`;
    }, after() {
      $("#saveG").onclick = () => { Object.assign(S(), { siteUrl: val("gUrl"), keywords: val("gKw"), ogImage: val("gOg"), googleVerification: val("gG"), bingVerification: val("gB"), gaId: val("gGa"), twitterHandle: val("gTw"), instagram: val("gIn"), pinterest: val("gPi"), youtube: val("gYt"), tiktok: val("gTk") }); save("Global SEO saved"); };
      $$("[data-edit]").forEach((b) => (b.onclick = () => { const x = DB.pageSeo[+b.dataset.edit];
        openModal("SEO — " + esc(x.label), `<div class="form-grid">${seoBlock(x, { url: "/" + (x.key === "home" ? "" : x.key), title: x.label + " | " + S().siteName, desc: S().tagline })}${field("Share image URL (optional)", inp("xOg", x.ogImage || "", "url"), "full")}</div>`,
          `<button class="btn btn--ghost" data-close>Cancel</button><button class="btn btn--primary" id="sv">Save SEO</button>`);
        bindSeoPreview({ title: x.label + " | " + S().siteName, desc: S().tagline });
        $("#sv").onclick = () => { Object.assign(x, readSeo(), { ogImage: val("xOg") }); save("Page SEO saved"); closeModal(); route(); };
      }));
    } },

    subscribers: { title: "Subscribers", sub: () => DB.subscribers.length + " newsletter subscribers", render() {
      return searchBar("Search emails…", `<button class="btn btn--ghost btn--sm" id="copy"><i class="fa-regular fa-copy"></i> Copy emails</button><button class="btn btn--ghost btn--sm" id="exp"><i class="fa-solid fa-file-csv"></i> Export CSV</button>`) + `<div class="panel"><div class="table-wrap"><table class="t"><thead><tr><th>Email</th><th>Signed up</th><th>Source</th><th></th></tr></thead><tbody id="tb"></tbody></table></div></div>`;
    }, after() {
      const draw = () => { const q = val("tq").toLowerCase();
        $("#tb").innerHTML = DB.subscribers.filter((s) => !q || s.email.toLowerCase().includes(q)).map((s) => `<tr><td><div class="cell-main"><span class="ico" style="width:38px;height:38px;border-radius:10px;display:grid;place-items:center;background:var(--bg-2);color:var(--primary)"><i class="fa-regular fa-envelope"></i></span><b>${esc(s.email)}</b></div></td><td>${s.date}</td><td>${esc(s.source)}</td><td><div class="row-actions"><button class="del" data-del="${esc(s.email)}"><i class="fa-regular fa-trash-can"></i></button></div></td></tr>`).join("") || `<tr><td colspan="4"><div class="empty">No subscribers yet.</div></td></tr>`;
        $$("[data-del]").forEach((b) => b.addEventListener("click", () => confirmBox("Remove <b>" + b.dataset.del + "</b>?", () => { op("subscriber_delete", { email: b.dataset.del }); DB.subscribers = DB.subscribers.filter((s) => s.email !== b.dataset.del); Store.set("subscribers", DB.subscribers); save("Subscriber removed", false); draw(); })));
      };
      $("#tq").addEventListener("input", draw);
      $("#exp").addEventListener("click", () => csv([["Email", "Date", "Source"]].concat(DB.subscribers.map((s) => [s.email, s.date, s.source])), "patternsewer-subscribers.csv"));
      $("#copy").addEventListener("click", () => { navigator.clipboard && navigator.clipboard.writeText(DB.subscribers.map((s) => s.email).join(", ")); toast("Emails copied"); });
      draw();
    } },

    messages: { title: "Messages", sub: () => DB.messages.filter((m) => !m.read).length + " unread", render() {
      return DB.messages.map((m) => `<div class="msg ${m.read ? "" : "unread"}"><span class="author__av">${esc(m.name[0] || "?")}</span><div><b>${esc(m.subject)}</b> <small class="muted">· ${esc(m.name)} &lt;${esc(m.email)}&gt; · ${m.date}</small><p>${esc(m.message)}</p></div>
        <div class="row-actions"><a href="mailto:${esc(m.email)}?subject=Re: ${encodeURIComponent(m.subject)}" title="Reply"><i class="fa-solid fa-reply"></i></a><button data-read="${m.id}" title="Mark ${m.read ? "unread" : "read"}"><i class="fa-${m.read ? "solid" : "regular"} fa-envelope${m.read ? "" : "-open"}"></i></button><button class="del" data-del="${m.id}" title="Delete"><i class="fa-regular fa-trash-can"></i></button></div></div>`).join("") || `<div class="panel empty"><i class="fa-solid fa-inbox"></i>Your inbox is empty.</div>`;
    }, after() {
      $$("[data-read]").forEach((b) => b.addEventListener("click", () => { const m = DB.messages.find((x) => String(x.id) === b.dataset.read); m.read = !m.read; op("message_read", { id: m.id, read: m.read }); save(null, false); route(); }));
      $$("[data-del]").forEach((b) => b.addEventListener("click", () => confirmBox("Delete this message?", () => { op("message_delete", { id: +b.dataset.del }); DB.messages = DB.messages.filter((x) => String(x.id) !== b.dataset.del); Store.set("messages", DB.messages); save("Message deleted", false); route(); })));
    } },

    layout: { title: "Header & Footer", sub: () => "Logo, menus, dropdowns, button and footer text — shown on every page", render() {
      const menuHelp = `<span class="hint">Pick a page for each link or choose <b>Custom link</b>. Use <b>+ Dropdown item</b> to add a sub-menu under a header link. Drag order with the arrows.</span>`;
      return `<div class="settings-grid">
        <div class="panel"><div class="panel__head"><h3><i class="fa-solid fa-window-maximize"></i> Header</h3></div><div class="form-grid">
          ${field("Logo text (first part)", inp("hL1", sv("logoText1")))}${field("Logo text (bold part)", inp("hL2", sv("logoText2")))}
          ${field("Logo icon", sel("hIcon", ICONS.map((i) => [i, i.replace("fa-", "").replace(/-/g, " ")]).concat(ICONS.includes(sv("logoIcon")) ? [] : [[sv("logoIcon"), sv("logoIcon")]]), sv("logoIcon")) + `<span class="hint">Preview: <i class="fa-solid ${esc(sv("logoIcon"))}" id="iconPrev"></i></span>`, "full")}
          ${field("Button text", inp("hCta", sv("headerCtaLabel")) + `<span class="hint">Type <code>-</code> to hide the button.</span>`)}${field("Button link", linkPicker("hCtaU", sv("headerCtaUrl")))}
          <div class="full"><label>Header menu</label><div class="mb" id="mbHeader"></div>
            <div class="toolbar" style="margin-top:10px"><button class="btn btn--ghost btn--sm" data-add="mbHeader"><i class="fa-solid fa-plus"></i> Add menu link</button></div>${menuHelp}</div>
        </div><button class="btn btn--primary" id="saveH" style="margin-top:18px"><i class="fa-solid fa-floppy-disk"></i> Save header</button></div>
        <div class="panel"><div class="panel__head"><h3><i class="fa-solid fa-table-columns"></i> Footer</h3></div><div class="form-grid">
          ${field("About text (under the logo)", area("fAbout", sv("footerAbout")), "full")}
          ${field("Column 1 title (categories)", inp("fCatT", sv("footerCatTitle")))}${field("Column 3 title (policies)", inp("fPolT", sv("footerPolicyTitle")))}
          ${field("Column 2 title", inp("fMenuT", sv("footerMenuTitle")), "full")}
          <div class="full"><label>Column 2 links</label><div class="mb" id="mbFooter"></div>
            <div class="toolbar" style="margin-top:10px"><button class="btn btn--ghost btn--sm" data-add="mbFooter"><i class="fa-solid fa-plus"></i> Add link</button></div></div>
          ${field("Newsletter band title", inp("fBandT", sv("nlBandTitle")), "full")}${field("Newsletter band text", inp("fBandX", sv("nlBandText")), "full")}
          ${field("Footer newsletter title", inp("fNlT", sv("footerNlTitle")))}${field("Footer newsletter text", inp("fNlX", sv("footerNlText")))}
          ${field("Bottom note", inp("fNote", sv("footerNote")), "full")}${field("Copyright line (after © year + site name)", inp("fCopy", sv("footerCopyright")), "full")}
        </div><button class="btn btn--primary" id="saveF" style="margin-top:18px"><i class="fa-solid fa-floppy-disk"></i> Save footer</button></div>
        </div>`;
    }, after() {
      const mb = { mbHeader: menuParse(sv("headerMenu")), mbFooter: menuParse(sv("footerMenu")) };
      const draw = (id) => { $("#" + id).innerHTML = menuRows(mb[id], id === "mbHeader"); };
      draw("mbHeader"); draw("mbFooter");
      bindPicker("hCtaU");
      $("#hIcon").onchange = () => ($("#iconPrev").className = "fa-solid " + val("hIcon"));
      /* read every row back into the list before any change, so typing is never lost */
      const sync = (id) => { $$(`#${id} .mb__row`).forEach((r) => { const it = r.dataset.k === "" ? mb[id][+r.dataset.i] : mb[id][+r.dataset.i].kids[+r.dataset.k];
        it.l = r.querySelector(".mb__label").value.trim(); it.u = pickerVal(r); }); };
      ["mbHeader", "mbFooter"].forEach((id) => {
        $("#" + id).addEventListener("change", (e) => { if (e.target.classList.contains("mb__page")) { const r = e.target.closest(".mb__row"); r.querySelector(".mb__custom").hidden = e.target.value !== "custom"; } });
        $("#" + id).addEventListener("click", (e) => {
          const b = e.target.closest("button[data-act]"); if (!b) return; sync(id);
          const r = b.closest(".mb__row"), i = +r.dataset.i, k = r.dataset.k, list = k === "" ? mb[id] : mb[id][i].kids, at = k === "" ? i : +k;
          if (b.dataset.act === "del") list.splice(at, 1);
          if (b.dataset.act === "up" && at > 0) [list[at - 1], list[at]] = [list[at], list[at - 1]];
          if (b.dataset.act === "down" && at < list.length - 1) [list[at + 1], list[at]] = [list[at], list[at + 1]];
          if (b.dataset.act === "sub") mb[id][i].kids.push({ l: "New item", u: "/", kids: [] });
          draw(id);
        });
      });
      $$("[data-add]").forEach((b) => b.addEventListener("click", () => { const id = b.dataset.add; sync(id); mb[id].push({ l: "New link", u: "/", kids: [] }); draw(id);
        const rows = $$(`#${id} .mb__row`); const last = rows[rows.length - 1]; last && last.querySelector(".mb__label").select(); }));
      $("#saveH").onclick = () => { sync("mbHeader"); Object.assign(S(), { logoText1: val("hL1"), logoText2: val("hL2"), logoIcon: val("hIcon"), headerMenu: menuText(mb.mbHeader), headerCtaLabel: val("hCta"), headerCtaUrl: pickerVal($("#hCtaU").closest(".lp")) }); save("Header saved — it shows on every page"); };
      $("#saveF").onclick = () => { sync("mbFooter"); Object.assign(S(), { footerAbout: val("fAbout"), footerCatTitle: val("fCatT"), footerPolicyTitle: val("fPolT"), footerMenuTitle: val("fMenuT"), footerMenu: menuText(mb.mbFooter), nlBandTitle: val("fBandT"), nlBandText: val("fBandX"), footerNlTitle: val("fNlT"), footerNlText: val("fNlX"), footerNote: val("fNote"), footerCopyright: val("fCopy") }); save("Footer saved — it shows on every page"); };
    } },

    settings: { title: "Settings", sub: () => "Site details, emails and data", render() {
      const s = S();
      return `<div class="settings-grid">
        <div class="panel"><div class="panel__head"><h3><i class="fa-solid fa-store"></i> Site details</h3></div><div class="form-grid">
          ${field("Site name", inp("sName", s.siteName))}${field("Author / owner", inp("sAuthor", s.author))}
          ${field("Tagline", inp("sTag", s.tagline), "full")}${field("Announcement bar", inp("sAnn", s.announcement), "full")}
          ${field("Public contact email", inp("sContact", s.contactEmail, "email"), "full")}
          ${field("Send form submissions to", inp("sForm", s.formEmail, "email") + `<span class="hint">Contact messages, new subscribers and orders are emailed here via FormSubmit. Confirm the activation email the first time.</span>`, "full")}
        </div><button class="btn btn--primary" id="saveS" style="margin-top:18px"><i class="fa-solid fa-floppy-disk"></i> Save settings</button></div>
        <div>
          <div class="panel" style="margin-bottom:20px"><div class="panel__head"><h3><i class="fa-solid fa-user-shield"></i> Admin login</h3></div><div class="form-grid">
            ${field("Admin email", inp("aEmail", adminEmail(), "email"), "full")}${field("New password", inp("aPass", "", "password", 'placeholder="Leave blank to keep"'))}${field("Confirm password", inp("aPass2", "", "password"))}
          </div><button class="btn btn--primary" id="saveA" style="margin-top:18px">Update login</button></div>
          <div class="panel"><div class="panel__head"><h3><i class="fa-solid fa-database"></i> Data</h3></div>
            <p class="muted">${API.online ? "Your data is saved in the MySQL database. Export a JSON backup any time." : "Data is saved in this browser. Back it up or move it to another browser with export/import."}</p>
            <div class="toolbar"><button class="btn btn--ghost btn--sm" id="bk"><i class="fa-solid fa-download"></i> Export backup</button><label class="btn btn--ghost btn--sm"><i class="fa-solid fa-upload"></i> Import backup<input type="file" id="imp" accept="application/json" hidden></label><button class="btn btn--soft btn--sm" id="rst" style="color:var(--accent)"><i class="fa-solid fa-rotate-left"></i> Reset demo data</button></div>
          </div>
        </div></div>
        <div class="panel" style="margin-top:20px"><div class="panel__head"><h3><i class="fa-solid fa-window-maximize"></i> Header &amp; footer</h3></div><p class="muted">Logo, menus (with dropdowns), button and footer text are edited in <a class="link-arrow" href="#layout">Header &amp; Footer <i class="fa-solid fa-arrow-right"></i></a></p></div>`;
    }, after() {
      $("#saveS").onclick = () => { Object.assign(S(), { siteName: val("sName"), author: val("sAuthor"), tagline: val("sTag"), announcement: val("sAnn"), contactEmail: val("sContact"), formEmail: val("sForm") }); save("Settings saved"); $("#sideName").textContent = S().author; };
      $("#saveA").onclick = () => { const p1 = $("#aPass").value, p2 = $("#aPass2").value; if (p1 && p1 !== p2) return toast("Passwords don't match", "err"); if (p1 && p1.length < 6) return toast("Use at least 6 characters", "err"); S().adminEmail = val("aEmail"); if (API.online) { API.call("admin_update", { email: val("aEmail"), password: p1 }).then(() => toast("Login updated")).catch((e) => toast(esc(e.message), "err")); delete S().adminPass; Store.save(); return; } if (p1) S().adminPass = p1; save("Login updated", false); };
      $("#bk").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(DB, null, 2)], { type: "application/json" })); a.download = "patternsewer-backup-" + today() + ".json"; a.click(); };
      $("#imp").onchange = (e) => { const f = e.target.files[0]; if (!f) return; f.text().then((t) => { try { const d = JSON.parse(t); if (!d.products || !d.tutorials) throw 0; Object.keys(d).forEach((k) => Store.set(k, d[k])); DB = Store.all(); pushContent(); toast("Backup imported"); route(); } catch (err) { toast("That file isn't a PatternSewer backup", "err"); } }); };
      $("#rst").onclick = () => confirmBox("Reset everything to the original demo data? Your changes will be lost.", () => { if (API.online) { const keep = { customers: DB.customers, orders: DB.orders, subscribers: DB.subscribers, messages: DB.messages, revenue: DB.revenue }; Store.reset(); DB = Store.all(); Object.assign(DB, keep); Store.save(); pushContent(); toast("Demo content restored (orders & subscribers kept)"); route(); return; } Store.reset(); DB = Store.all(); badges(); toast("Demo data restored"); route(); });
    } }
  };

  /* ---------------- Editors ---------------- */
  function editProduct(p, done) {
    const isNew = !p; p = p || { name: "", slug: "", category: (DB.categories[0] || {}).slug || "", level: "Beginner", price: 5, pages: 8, tagline: "", description: "", included: [], image: "", active: true, featured: DB.products.length + 1, sales: 0 };
    openModal(isNew ? "Add pattern" : "Edit pattern", `<div class="form-grid">
      ${field("Pattern name", inp("pName", p.name, "text", "required"), "full")}
      ${field("Category", sel("pCat", catOpts(), p.category))}${field("Skill level", sel("pLevel", ["Beginner", "Intermediate", "Advanced"], p.level))}
      ${field("Price (USD)", inp("pPrice", p.price, "number", 'step="0.5" min="0"'))}${field("PDF pages", inp("pPages", p.pages, "number", 'min="1"'))}
      ${field("Tagline", inp("pTag", p.tagline), "full")}${field("Description", area("pDesc", p.description), "full")}
      ${field("What's included (one per line)", area("pInc", p.included.join("\n")), "full")}
      ${field("Image URL (optional)", inp("pImg", p.image || "", "url", 'placeholder="https://…"') + `<span class="hint">Leave empty to use the illustrated cover.</span>`, "full")}
      ${field("Display order", inp("pFeat", p.featured || 1, "number", 'min="1"'))}
      <div><label>Visibility</label><label class="switch"><input type="checkbox" id="pActive" ${p.active !== false ? "checked" : ""}><span></span> Show in shop</label></div>
      ${seoBlock(p, { url: "/shop/" + (p.slug || "new-pattern"), title: (p.name || "Pattern name") + " — PDF Sewing Pattern (" + p.level + ") | " + S().siteName, desc: ((p.tagline || "") + " " + (p.description || "")).trim().slice(0, 158) })}
    </div>`, `<button class="btn btn--ghost" data-close>Cancel</button><button class="btn btn--primary" id="sv"><i class="fa-solid fa-floppy-disk"></i> Save pattern</button>`);
    bindSeoPreview({ title: (p.name || "Pattern name") + " — PDF Sewing Pattern | " + S().siteName, desc: ((p.tagline || "") + " " + (p.description || "")).trim().slice(0, 158) });
    $("#sv").onclick = () => {
      if (!val("pName")) return toast("Please add a name", "err");
      const data = { name: val("pName"), category: val("pCat"), level: val("pLevel"), price: +val("pPrice") || 0, pages: +val("pPages") || 1, tagline: val("pTag"), description: val("pDesc"), included: val("pInc").split("\n").map((x) => x.trim()).filter(Boolean), image: val("pImg"), featured: +val("pFeat") || 99, active: $("#pActive").checked, ...readSeo() };
      if (isNew) { let s = slugify(data.name), n = 2; while (DB.products.some((x) => x.slug === s)) s = slugify(data.name) + "-" + n++; DB.products.push(Object.assign(p, data, { slug: s })); } else Object.assign(p, data);
      save(isNew ? "Pattern added" : "Pattern saved"); closeModal(); done();
    };
  }
  function editTutorial(t, done) {
    const isNew = !t; t = t || { title: "", category: "beginners", level: "Beginner", time: 30, read: 5, cost: "", size: "", status: "preview", featured: false, excerpt: "", intro: "", materials: [], steps: [], tips: [], faq: [], image: "", views: 0 };
    openModal(isNew ? "New tutorial" : "Edit tutorial", `<div class="form-grid">
      ${field("Title", inp("tTitle", t.title, "text", "required"), "full")}
      ${field("Category", sel("tCatE", catOpts(), t.category))}${field("Skill level", sel("tLevel", ["Beginner", "Intermediate", "Advanced"], t.level))}
      ${field("Project time (minutes)", inp("tTime", t.time, "number", 'min="1"'))}${field("Read time (minutes)", inp("tRead", t.read, "number", 'min="1"'))}
      ${field("Materials cost", inp("tCost", t.cost, "text", 'placeholder="$2–$5"'))}${field("Finished size", inp("tSize", t.size))}
      ${field("Status", sel("tStat", [["full", "Full tutorial"], ["preview", "Preview"]], t.status))}
      <div><label>Home page</label><label class="switch"><input type="checkbox" id="tFeat" ${t.featured ? "checked" : ""}><span></span> Feature on home</label></div>
      ${field("Short excerpt", inp("tEx", t.excerpt), "full")}${field("Introduction", area("tIntro", t.intro), "full")}
      ${field("Materials — one per line: <code>name | Shop</code>", area("tMat", t.materials.map((m) => m.name + " | " + m.shop).join("\n"), "Quilting cotton | Etsy"), "full")}
      ${field("Steps — one per line: <code>Step title | description</code>", area("tSteps", t.steps.map((s) => s.t + " | " + s.d).join("\n")), "full")}
      ${field("Tips — one per line", area("tTips", t.tips.join("\n")), "full")}
      ${field("FAQ — one per line: <code>Question | Answer</code>", area("tFaq", t.faq.map((f) => f.q + " | " + f.a).join("\n")), "full")}
      ${field("Image URL (optional)", inp("tImg", t.image || "", "url", 'placeholder="https://…"'), "full")}
      ${seoBlock(t, { url: "/tutorials/" + (t.slug || "new-tutorial"), title: (t.title || "Tutorial title") + " (Beginner Sewing Tutorial) | " + S().siteName, desc: (t.excerpt || "Short excerpt of the tutorial") })}
    </div>`, `<button class="btn btn--ghost" data-close>Cancel</button><button class="btn btn--primary" id="sv"><i class="fa-solid fa-floppy-disk"></i> Save tutorial</button>`);
    bindSeoPreview({ title: (t.title || "Tutorial title") + " | " + S().siteName, desc: t.excerpt || "Short excerpt of the tutorial" });
    const pairs = (id, a, b) => val(id).split("\n").map((l) => l.split("|")).filter((x) => x[0].trim()).map((x) => ({ [a]: x[0].trim(), [b]: (x.slice(1).join("|") || "").trim() }));
    $("#sv").onclick = () => {
      if (!val("tTitle")) return toast("Please add a title", "err");
      const data = { title: val("tTitle"), category: val("tCatE"), level: val("tLevel"), time: +val("tTime") || 30, read: +val("tRead") || 5, cost: val("tCost"), size: val("tSize"), status: val("tStat"), featured: $("#tFeat").checked, excerpt: val("tEx"), intro: val("tIntro"),
        materials: pairs("tMat", "name", "shop").map((m) => ({ name: m.name, shop: m.shop || "Amazon" })), steps: pairs("tSteps", "t", "d"), tips: val("tTips").split("\n").map((x) => x.trim()).filter(Boolean), faq: pairs("tFaq", "q", "a"), image: val("tImg"), ...readSeo() };
      if (isNew) { let s = slugify(data.title), n = 2; while (DB.tutorials.some((x) => x.slug === s)) s = slugify(data.title) + "-" + n++; DB.tutorials.unshift(Object.assign(t, data, { slug: s })); } else Object.assign(t, data);
      save(isNew ? "Tutorial published" : "Tutorial saved"); closeModal(); done();
    };
  }
  function editFree(i, done) {
    const isNew = i < 0; const f = isNew ? { name: "", slug: "", category: (DB.categories[0] || {}).slug || "", status: "soon", file: "", description: "", downloads: 0 } : DB.freePatterns[i];
    openModal(isNew ? "Add free pattern" : "Edit free pattern", `<div class="form-grid">${field("Name", inp("fName", f.name), "full")}${field("Category", sel("fCat", catOpts(), f.category))}${field("Status", sel("fStat", [["free", "Free PDF (live)"], ["soon", "Coming soon"]], f.status))}${field("PDF file path or URL", inp("fFile", f.file, "text", 'placeholder="assets/pdf/my-pattern.pdf"'), "full")}${field("Description", area("fDesc", f.description), "full")}</div>`, `<button class="btn btn--ghost" data-close>Cancel</button><button class="btn btn--primary" id="sv">Save</button>`);
    $("#sv").onclick = () => { const d = { name: val("fName"), category: val("fCat"), status: val("fStat"), file: val("fFile"), description: val("fDesc") }; if (!d.name) return toast("Please add a name", "err");
      if (isNew) DB.freePatterns.push(Object.assign(f, d, { slug: slugify(d.name) })); else Object.assign(f, d); save("Saved"); closeModal(); done(); };
  }

  /* ---------------- Router ---------------- */
  function route() {
    if (!loggedIn()) return showLogin();
    $("#login").hidden = true; $("#app").hidden = false; $("#sideName").textContent = S().author;
    const key = (location.hash || "#overview").slice(1); const v = VIEWS[key] || VIEWS.overview;
    charts.splice(0).forEach((c) => c.destroy());
    $$(".side a[data-view]").forEach((a) => a.classList.toggle("on", a.dataset.view === (VIEWS[key] ? key : "overview")));
    $("#vTitle").textContent = v.title; $("#vSub").textContent = v.sub();
    const view = $("#view"); view.style.animation = "none"; void view.offsetWidth; view.style.animation = "";
    view.innerHTML = v.render(); v.after && v.after();
    document.title = v.title + " · PatternSewer Dashboard"; badges(); menu(false); scrollTo(0, 0);
  }
  addEventListener("hashchange", route);
  PS.boot(() => {
    DB = Store.all();
    $("#modeNote").innerHTML = API.online ? `<i class="fa-solid fa-database"></i> Connected to the MySQL database.` : `<i class="fa-solid fa-circle-info"></i> Demo mode — data is stored in this browser. Upload to PHP hosting with the database to save to MySQL.`;
    route();
  });
})();
