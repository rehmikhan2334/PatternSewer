<?php
/* =========================================================
   PatternSewer — page layout (head, header, footer)
   ========================================================= */
/* Logo: icon + two-part name, all editable in Dashboard → Settings → Header */
function logo_inner(): string {
    return '<span class="logo__mark"><i class="fa-solid ' . e(opt('logoIcon')) . '" data-s-icon="logoIcon"></i></span><span class="logo__text"><span data-s="logoText1">' . e(opt('logoText1')) . '</span><b data-s="logoText2">' . e(opt('logoText2')) . '</b></span>';
}
function logo_text(): string {
    return '<span class="logo__text"><span data-s="logoText1">' . e(opt('logoText1')) . '</span><b data-s="logoText2">' . e(opt('logoText2')) . '</b></span>';
}

function layout_head(array $seo, string $page, string $active = ''): void {
    global $D, $S;
    $flash = flash();
    ?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?= seo_meta($seo) ?>

<meta name="theme-color" content="#5434c9">
<link rel="icon" href="<?= e(url('assets/img/favicon.svg')) ?>" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600;1,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">
<link rel="stylesheet" href="<?= e(asset('css/style.css')) ?>">
<?php if (!empty($seo['preload'])): ?><link rel="preload" as="image" href="<?= e(img_src($seo['preload'])) ?>"><?php endif; ?>
<script>try{document.documentElement.dataset.theme=localStorage.getItem('ps_theme')||'light'}catch(e){}</script>
</head>
<body data-page="<?= e($page) ?>">
<a class="skip" href="#main">Skip to content</a>
<?php if (!empty($S['announcement'])): ?>
<div class="announce" role="note"><div class="announce__track"><span><?= e($S['announcement']) ?></span><span aria-hidden="true"><?= e($S['announcement']) ?></span><span aria-hidden="true"><?= e($S['announcement']) ?></span></div></div>
<?php endif; ?>
<header class="nav" id="nav">
  <div class="container nav__inner">
    <a href="<?= e(url()) ?>" class="logo" aria-label="<?= e($S['siteName']) ?> home"><?= logo_inner() ?></a>
    <nav class="nav__links" aria-label="Main" data-menu="headerMenu">
      <?php foreach (menu_items('headerMenu') as [$l, $h, $path, $kids]): $on = $active === $path || in_array($active, array_column($kids, 2), true); ?>
      <?php if ($kids): ?><div class="nav__dd"><a href="<?= e(href($h)) ?>" class="<?= $on ? 'active' : '' ?>" aria-haspopup="true"><?= e($l) ?> <i class="fa-solid fa-chevron-down"></i></a><div class="nav__dd-menu"><?php foreach ($kids as [$cl, $ch]): ?><a href="<?= e(href($ch)) ?>"><?= e($cl) ?></a><?php endforeach; ?></div></div>
      <?php else: ?><a href="<?= e(href($h)) ?>" class="<?= $on ? 'active' : '' ?>"<?= $on ? ' aria-current="page"' : '' ?>><?= e($l) ?></a><?php endif; ?>
      <?php endforeach; ?>
    </nav>
    <div class="nav__actions">
      <button class="icon-btn" data-open-search aria-label="Search PatternSewer"><i class="fa-solid fa-magnifying-glass"></i></button>
      <button class="icon-btn" data-theme-toggle aria-label="Toggle dark mode"><i class="fa-solid fa-moon"></i></button>
      <a class="icon-btn admin-btn" href="<?= e(url('admin')) ?>" aria-label="Admin dashboard" title="Admin dashboard" rel="nofollow"><i class="fa-solid fa-user-shield"></i></a>
      <a class="icon-btn cart-btn" href="<?= e(url('cart')) ?>" aria-label="Your bag" rel="nofollow"><i class="fa-solid fa-bag-shopping"></i><span class="cart-count">0</span></a>
      <?php if (opt('headerCtaLabel') !== '-'): ?><a href="<?= e(href(opt('headerCtaUrl'))) ?>" class="btn btn--primary btn--sm hide-sm" data-s-href="headerCtaUrl"><i class="fa-solid fa-gift"></i> <span data-s="headerCtaLabel"><?= e(opt('headerCtaLabel')) ?></span></a><?php endif; ?>
      <button class="icon-btn burger" aria-label="Open menu" data-burger><span></span><span></span><span></span></button>
    </div>
  </div>
</header>
<div class="drawer" id="drawer" aria-hidden="true">
  <div class="drawer__panel">
    <div class="drawer__head"><?= logo_text() ?><button class="icon-btn" data-burger aria-label="Close menu"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="drawer__menu" data-menu="headerMenu" data-menu-style="drawer"><?php $i = 0; foreach (menu_items('headerMenu') as [$l, $h, $path, $kids]): ?><a href="<?= e(href($h)) ?>" style="--i:<?= $i++ ?>" class="<?= $active === $path ? 'active' : '' ?>"><?= e($l) ?><i class="fa-solid fa-chevron-right"></i></a><?php foreach ($kids as [$cl, $ch]): ?><a href="<?= e(href($ch)) ?>" style="--i:<?= $i++ ?>" class="drawer__sub"><?= e($cl) ?><i class="fa-solid fa-chevron-right"></i></a><?php endforeach; endforeach; ?></div>
    <?php if (opt('headerCtaLabel') !== '-'): ?><a href="<?= e(href(opt('headerCtaUrl'))) ?>" class="btn btn--primary btn--block" data-s-href="headerCtaUrl"><i class="fa-solid fa-gift"></i> <span data-s="headerCtaLabel"><?= e(opt('headerCtaLabel')) ?></span></a><?php endif; ?>
    <a href="<?= e(url('admin')) ?>" class="btn btn--ghost btn--block" rel="nofollow"><i class="fa-solid fa-user-shield"></i> Admin Dashboard</a>
  </div>
</div>
<div class="search-overlay" id="searchOverlay" aria-hidden="true">
  <div class="search-box" role="dialog" aria-label="Search">
    <form action="<?= e(url('search')) ?>" class="search-box__form"><i class="fa-solid fa-magnifying-glass"></i>
      <input name="q" placeholder="Search tutorials, patterns, supplies…" autocomplete="off" aria-label="Search">
      <button type="button" class="icon-btn" data-close-search aria-label="Close search"><i class="fa-solid fa-xmark"></i></button></form>
    <div class="search-box__results" id="liveResults"></div>
    <div class="search-box__tags"><?php foreach ($D['categories'] as $c): ?><a href="<?= e(url('category/' . $c['slug'])) ?>"><i class="fa-solid <?= e($c['icon']) ?>"></i> <span data-cat="<?= e($c['slug']) ?>" data-cat-field="short"><?= e($c['short']) ?></span></a><?php endforeach; ?></div>
  </div>
</div>
<?php if ($flash): ?><div class="flash" data-flash="<?= e($flash[1]) ?>" hidden><?= e($flash[0]) ?></div><?php endif; ?>
<main id="main">
<?php
}

function layout_foot(array $opts = []): void {
    global $D, $S;
    $social = ['instagram' => 'fa-instagram', 'pinterest' => 'fa-pinterest-p', 'youtube' => 'fa-youtube', 'tiktok' => 'fa-tiktok'];
    ?>
</main>
<?php if (empty($opts['no_newsletter'])): ?>
<section class="nl-band"><div class="container nl-band__inner reveal">
  <div><span class="eyebrow eyebrow--light">Newsletter</span><h2 data-s="nlBandTitle"><?= e(opt('nlBandTitle')) ?></h2>
  <p data-s="nlBandText"><?= e(opt('nlBandText')) ?></p></div>
  <?= newsletter('Newsletter band') ?>
</div></section>
<?php endif; ?>
<footer class="footer">
  <div class="container footer__grid">
    <div class="footer__brand">
      <a href="<?= e(url()) ?>" class="logo"><?= logo_inner() ?></a>
      <p data-s="footerAbout"><?= e(opt('footerAbout')) ?></p>
      <div class="socials"><?php foreach ($social as $k => $i): ?><a href="<?= e($S[$k] ?: '#') ?>" aria-label="<?= ucfirst($k) ?>" rel="noopener" target="_blank"><i class="fa-brands <?= $i ?>"></i></a><?php endforeach; ?></div>
    </div>
    <div><h4 data-s="footerCatTitle"><?= e(opt('footerCatTitle')) ?></h4><?php foreach ($D['categories'] as $c): ?><a href="<?= e(url('category/' . $c['slug'])) ?>" data-cat="<?= e($c['slug']) ?>" data-cat-field="name"><?= e($c['name']) ?></a><?php endforeach; ?></div>
    <div><h4 data-s="footerMenuTitle"><?= e(opt('footerMenuTitle')) ?></h4><div class="footer__menu" data-menu="footerMenu"><?php foreach (menu_flat('footerMenu') as [$l, $h]): ?><a href="<?= e(href($h)) ?>"><?= e($l) ?></a><?php endforeach; ?></div><button class="linklike" data-cookie-settings>Cookie settings</button></div>
    <div><h4 data-s="footerPolicyTitle"><?= e(opt('footerPolicyTitle')) ?></h4><?php foreach ($D['policies'] as $p): ?><a href="<?= e(url($p['slug'])) ?>"><?= e($p['title']) ?></a><?php endforeach; ?></div>
  </div>
  <div class="container footer__nl"><div><h4 data-s="footerNlTitle"><?= e(opt('footerNlTitle')) ?></h4><p data-s="footerNlText"><?= e(opt('footerNlText')) ?></p></div><?= newsletter('Footer', true) ?></div>
  <div class="container footer__bottom">
    <p><span data-s="footerNote"><?= e(opt('footerNote')) ?></span> <a href="<?= e(url('affiliate-disclosure')) ?>"><u>Affiliate Disclosure</u></a></p>
    <p>© <?= date('Y') ?> <span data-s="siteName"><?= e($S['siteName']) ?></span>. <span data-s="footerCopyright"><?= e(opt('footerCopyright')) ?></span> <i class="fa-solid fa-heart"></i></p>
  </div>
</footer>
<button class="to-top" aria-label="Back to top"><i class="fa-solid fa-arrow-up"></i></button>
<div class="cookie" id="cookie" hidden>
  <div><strong><i class="fa-solid fa-cookie-bite"></i> A little cookie note</strong><p>We use essential cookies to keep things working and, with your OK, analytics to improve tutorials. <a href="<?= e(url('cookie-policy')) ?>">Cookie Policy</a></p></div>
  <div class="cookie__btns"><button class="btn btn--ghost btn--sm" data-cookie="essential">Essential only</button><button class="btn btn--primary btn--sm" data-cookie="all">Accept all</button></div>
</div>
<script>window.PS_CFG = <?= json_encode(['base' => ROUTE_BASE, 'api' => url('api/index.php'),
    'cats' => array_map(fn($c) => ['slug' => $c['slug'], 'name' => $c['name'], 'short' => $c['short']], $D['categories']),
    'products' => array_map(fn($p) => ['slug' => $p['slug'], 'name' => $p['name'], 'price' => $p['price'], 'level' => $p['level'], 'image' => img_src($p['image']), 'category' => $p['category']], active_products())],
    JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) ?>;</script>
<script src="<?= e(asset('js/site.js')) ?>" defer></script>
</body>
</html>
<?php
}
