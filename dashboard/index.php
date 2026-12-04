<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Dashboard | PatternSewer</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#16142a">
<link rel="icon" href="../assets/img/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600;1,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">
<link rel="stylesheet" href="../assets/css/style.css">
<link rel="stylesheet" href="dashboard.css">
<script>try{document.documentElement.dataset.theme=localStorage.getItem('ps_theme')||'light'}catch(e){}</script>
</head>
<body class="dash">
<?php $psRewrite = getenv('PS_REWRITE') ?: ($_SERVER['PS_REWRITE'] ?? ($_SERVER['REDIRECT_PS_REWRITE'] ?? '')); ?>
<script>window.PS_ROUTE = <?= json_encode($psRewrite ? '../' : '../index.php/') ?>;</script>
<script>window.PS_LAYOUT = <?= json_encode(require __DIR__ . '/../app/layout-defaults.php', JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) ?>;</script>

<!-- Login -->
<section class="login" id="login" hidden>
  <div class="login__art">
    <a href="../" class="logo"><span class="logo__mark"><i class="fa-solid fa-scissors"></i></span><span class="logo__text">Pattern<b>Sewer</b></span></a>
    <div><span class="eyebrow eyebrow--light">Admin dashboard</span><h1>Run your sewing studio from one calm place.</h1><p style="opacity:.85;font-size:18px;max-width:460px">Manage patterns, tutorials, orders, subscribers and messages — every change shows on the site instantly.</p></div>
    <div class="login__stats"><div><b id="lsP">6</b>Patterns</div><div><b id="lsT">13</b>Tutorials</div><div><b id="lsO">8</b>Orders</div></div>
  </div>
  <div class="login__form">
    <form class="login__card" id="loginForm">
      <h2>Welcome back <span class="hl">♡</span></h2>
      <p class="muted">Sign in to the PatternSewer dashboard.</p>
      <label for="lu">Email</label><div class="field"><i class="fa-regular fa-envelope"></i><input class="input" id="lu" type="text" autocomplete="username" required value="admin@patternsewer.com"></div>
      <label for="lp">Password</label><div class="field"><i class="fa-solid fa-lock"></i><input class="input" id="lp" type="password" required placeholder="••••••••"></div>
      <button class="btn btn--primary btn--block" style="margin-top:24px" type="submit">Sign in <i class="fa-solid fa-arrow-right"></i></button>
      <div class="demo-cred"><i class="fa-solid fa-circle-info"></i> Default login: <code>admin@patternsewer.com</code> / <code>admin123</code><br><small class="muted" id="modeNote">Change the password in Settings.</small></div>
      <p style="margin-top:20px"><a href="../" class="link-arrow"><i class="fa-solid fa-arrow-left"></i> Back to the site</a></p>
    </form>
  </div>
</section>

<!-- App -->
<div class="app" id="app" hidden>
  <aside class="side" id="side">
    <a href="../" class="logo"><span class="logo__mark"><i class="fa-solid fa-scissors"></i></span><span class="logo__text">Pattern<b>Sewer</b></span></a>
    <div class="side__label">Overview</div>
    <a href="#overview" data-view="overview"><i class="fa-solid fa-chart-pie"></i> Dashboard</a>
    <a href="#orders" data-view="orders"><i class="fa-solid fa-receipt"></i> Orders <span class="pill-n" id="nOrders" hidden></span></a>
    <a href="#customers" data-view="customers"><i class="fa-solid fa-users"></i> Customers</a>
    <div class="side__label">Content</div>
    <a href="#products" data-view="products"><i class="fa-solid fa-file-pdf"></i> Shop patterns</a>
    <a href="#tutorials" data-view="tutorials"><i class="fa-solid fa-book-open"></i> Tutorials</a>
    <a href="#free" data-view="free"><i class="fa-solid fa-gift"></i> Free patterns</a>
    <a href="#categories" data-view="categories"><i class="fa-solid fa-shapes"></i> Categories</a>
    <a href="#slides" data-view="slides"><i class="fa-solid fa-images"></i> Hero slider</a>
    <a href="#seo" data-view="seo"><i class="fa-solid fa-magnifying-glass-chart"></i> SEO</a>
    <div class="side__label">Audience</div>
    <a href="#subscribers" data-view="subscribers"><i class="fa-solid fa-envelope-open-text"></i> Subscribers</a>
    <a href="#messages" data-view="messages"><i class="fa-solid fa-inbox"></i> Messages <span class="pill-n" id="nMsgs" hidden></span></a>
    <div class="side__label">System</div>
    <a href="#layout" data-view="layout"><i class="fa-solid fa-window-maximize"></i> Header &amp; Footer</a>
    <a href="#settings" data-view="settings"><i class="fa-solid fa-sliders"></i> Settings</a>
    <div class="side__foot">
      <a href="../" target="_blank"><i class="fa-solid fa-arrow-up-right-from-square"></i> View site</a>
      <button class="nav-btn" id="logout"><i class="fa-solid fa-right-from-bracket"></i> Log out</button>
      <div class="side__user"><span class="author__av">M</span><div><b id="sideName">Mathilda</b><small>Administrator</small></div></div>
    </div>
  </aside>
  <div class="backdrop" id="backdrop"></div>
  <div class="main">
    <header class="topbar">
      <button class="icon-btn menu-btn" id="menuBtn" aria-label="Open menu"><i class="fa-solid fa-bars"></i></button>
      <div><h2 id="vTitle">Dashboard</h2><div class="sub" id="vSub"></div></div>
      <div class="topbar__actions">
        <button class="icon-btn" data-theme-toggle aria-label="Toggle dark mode"><i class="fa-solid fa-moon"></i></button>
        <a class="icon-btn" href="#messages" aria-label="Messages"><i class="fa-regular fa-bell"></i></a>
        <a class="btn btn--primary btn--sm hide-xs" href="../" target="_blank"><i class="fa-solid fa-eye"></i> Live site</a>
      </div>
    </header>
    <div class="content" id="view"></div>
  </div>
</div>

<div class="modal" id="modal" aria-hidden="true"><div class="modal__card" role="dialog" aria-modal="true">
  <div class="modal__head"><h3 id="mTitle"></h3><button class="icon-btn" data-close aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div>
  <div class="modal__body" id="mBody"></div>
  <div class="modal__foot" id="mFoot"></div>
</div></div>

<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>
<script src="../assets/js/data.js"></script>
<script src="../assets/js/app.js"></script>
<script src="dashboard.js"></script>
</body>
</html>
