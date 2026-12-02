<?php
$p = find_by($D['products'], 'slug', $slug);
if (!$p || !$p['active']) { render('404'); return; }
$c = cat($p['category']);
$related = array_slice(array_values(array_filter(active_products(), fn($x) => $x['slug'] !== $p['slug'])), 0, 4);
$tut = find_by($D['tutorials'], 'category', $p['category']);
$crumbs = [['Shop', url('shop')], [$c['name'], url('category/' . $c['slug'])], [$p['name'], null]];
$title = $p['seoTitle'] ?: $p['name'] . ' — PDF Sewing Pattern (' . $p['level'] . ') | ' . $S['siteName'];
$desc = $p['metaDescription'] ?: $p['tagline'] . ' ' . $p['description'] . ' Instant PDF download, A4 & US Letter. ' . money($p['price']) . '.';
$kw = $p['metaKeywords'] ?: implode(', ', [strtolower($p['name']), strtolower($p['name']) . ' pattern', strtolower($c['name']) . ' PDF pattern', strtolower($c['name']) . ' sewing pattern', 'printable sewing pattern', 'instant download sewing pattern', strtolower($p['level']) . ' sewing pattern']);

layout_head(['title' => $title, 'description' => $desc, 'keywords' => $kw, 'image' => $p['image'], 'preload' => $p['image'], 'type' => 'product', 'price' => $p['price'], 'jsonld' => [
    ['@type' => 'Product', 'name' => $p['name'], 'description' => $p['description'], 'image' => [img_abs($p['image'])], 'sku' => $p['slug'], 'category' => $c['name'],
     'brand' => ['@type' => 'Brand', 'name' => $S['siteName']],
     'offers' => ['@type' => 'Offer', 'url' => abs_url('shop/' . $p['slug']), 'price' => number_format($p['price'], 2, '.', ''), 'priceCurrency' => 'USD',
                  'availability' => 'https://schema.org/InStock', 'itemCondition' => 'https://schema.org/NewCondition', 'priceValidUntil' => date('Y-12-31'),
                  'seller' => ['@id' => abs_url('#org')]]],
    breadcrumb_ld($crumbs),
]], 'product', 'shop');
?>
<section class="section" style="padding-top:40px"><div class="container">
  <?= breadcrumb($crumbs) ?>
  <div class="product">
    <div class="gallery reveal reveal-l">
      <div class="gallery__main" id="gMain"><?= art($p + ['eager' => true]) ?></div>
      <div class="gallery__thumbs">
        <button type="button" class="on" data-g><?= art($p) ?><small>Finished project</small></button>
        <button type="button" data-g><?= art(['slug' => $p['slug'] . 'x', 'category' => $p['category'], 'name' => $p['name'], 'image' => $p['image']], 'art--zoom') ?><small>Fabric detail</small></button>
        <button type="button" data-g><?= art(['slug' => $p['slug'] . 'yy', 'category' => $p['category'], 'name' => $p['name'] . ' PDF pages', 'icon' => 'fa-file-pdf']) ?><small>PDF pages</small></button>
      </div>
    </div>
    <div class="reveal reveal-r">
      <span class="eyebrow"><?= e($p['tagline'] ?: 'A thoughtful little PDF pattern') ?></span>
      <h1><?= e($p['name']) ?></h1>
      <div class="article-meta"><span class="pill"><i class="fa-solid fa-signal"></i> <?= e($p['level']) ?></span><a class="pill" href="<?= e(url('category/' . $c['slug'])) ?>"><i class="fa-solid <?= e($c['icon']) ?>"></i> <?= e($c['name']) ?></a><span class="pill"><i class="fa-solid fa-file-pdf"></i> <?= (int)$p['pages'] ?> pages</span></div>
      <div class="product__price"><b><?= money($p['price']) ?></b><small>USD · sample price</small></div>
      <p class="lead muted"><?= e($p['description']) ?></p>
      <h2 class="h4">What's included</h2>
      <ul class="included"><?php foreach ($p['included'] as $i): ?><li><i class="fa-solid fa-circle-check"></i><?= e($i) ?></li><?php endforeach; ?></ul>
      <div class="buy-row">
        <div class="qty"><button type="button" data-q="-1" aria-label="Decrease">−</button><input id="qty" value="1" aria-label="Quantity" inputmode="numeric"><button type="button" data-q="1" aria-label="Increase">+</button></div>
        <button type="button" class="btn btn--primary" data-add-qty="<?= e($p['slug']) ?>" data-name="<?= e($p['name']) ?>"><i class="fa-solid fa-bag-shopping"></i> Add to bag</button>
        <a class="btn btn--ghost" href="<?= e(url('checkout')) ?>" data-buy-now="<?= e($p['slug']) ?>" rel="nofollow">Buy now</a>
      </div>
      <div class="perks"><div><i class="fa-solid fa-bolt"></i>Instant digital download</div><div><i class="fa-solid fa-print"></i>A4 &amp; US Letter</div><div><i class="fa-solid fa-truck-fast"></i>Nothing shipped</div></div>
      <p class="muted" style="font-size:14px"><i class="fa-solid fa-circle-info"></i> Checkout is in demo mode — no payment is taken. See <a href="<?= e(url('refund-policy')) ?>" style="text-decoration:underline">Refund &amp; Delivery</a>.</p>
    </div>
  </div>
  <div class="tabs">
    <div class="tabs__nav" role="tablist"><button type="button" class="on" data-tab="0" role="tab">Made for your next making day</button><button type="button" data-tab="1" role="tab">Reviews</button><button type="button" data-tab="2" role="tab">Pattern license</button></div>
    <div class="tabs__panel on prose" role="tabpanel"><p>Read all instructions before you begin, choose a fabric that suits the project, and print the test square first to check your printer settings. The photographed project is illustrative — fabric, tools and hardware are not included.</p>
      <?php if ($tut): ?><p>New to this kind of project? Start with the free tutorial: <a href="<?= e(url('tutorials/' . $tut['slug'])) ?>" style="color:var(--primary);font-weight:700"><?= e($tut['title']) ?></a>.</p><?php endif; ?></div>
    <div class="tabs__panel" role="tabpanel"><div class="empty"><i class="fa-regular fa-star"></i><b>No reviews yet</b><p>Verified feedback will be published here once the pattern is available.</p></div></div>
    <div class="tabs__panel prose" role="tabpanel"><p>Use this pattern for personal sewing and gifts, and sell up to 50 finished items you make yourself. Please don't share or resell the files. <a href="<?= e(url('pattern-license')) ?>" style="color:var(--primary);font-weight:700">Read the full license</a>.</p></div>
  </div>
</div></section>
<section class="section section--tint"><div class="container">
  <div class="sec-head"><div><span class="eyebrow">You may also love</span><h2>Related patterns</h2></div></div>
  <div class="grid grid--4"><?php foreach ($related as $x) echo product_card($x); ?></div>
</div></section>
<?php layout_foot(); ?>
