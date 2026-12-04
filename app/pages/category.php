<?php
$c = find_by($D['categories'], 'slug', $slug);
if (!$c) { render('404'); return; }
$tuts = array_values(array_filter($D['tutorials'], fn($t) => $c['slug'] === 'beginners' ? $t['level'] === 'Beginner' : $t['category'] === $c['slug']));
$prods = array_values(array_filter(active_products(), fn($p) => $p['category'] === $c['slug']));
$crumbs = [['Tutorials', url('tutorials')], [$c['name'], null]];
$name = strtolower($c['name']);
layout_head([
    'title' => $c['seoTitle'] ?: $c['name'] . ' Sewing Tutorials & PDF Patterns | ' . $S['siteName'],
    'description' => $c['metaDescription'] ?: $c['blurb'] . ' Browse ' . count($tuts) . ' ' . $name . ' tutorials' . ($prods ? ' and ' . count($prods) . ' PDF patterns' : '') . '.',
    'keywords' => $c['metaKeywords'] ?: implode(', ', [$name . ' sewing', $name . ' sewing pattern', $name . ' tutorial', 'how to sew ' . $name, 'free ' . $name . ' pattern', $name . ' PDF pattern']),
    'image' => $tuts[0]['image'] ?? ($prods[0]['image'] ?? ''),
    'jsonld' => [breadcrumb_ld($crumbs), ['@type' => 'CollectionPage', 'name' => $c['name'], 'description' => $c['blurb'], 'url' => abs_url('category/' . $c['slug']),
        'mainEntity' => ['@type' => 'ItemList', 'itemListElement' => array_map(fn($t, $i) => ['@type' => 'ListItem', 'position' => $i + 1, 'url' => abs_url('tutorials/' . $t['slug']), 'name' => $t['title']], $tuts, array_keys($tuts))]]],
], 'category', 'tutorials');
?>
<section class="page-hero"><div class="container"><?= breadcrumb($crumbs) ?>
  <div class="reveal"><span class="eyebrow"><i class="fa-solid <?= e($c['icon']) ?>"></i> Category</span><h1 data-cat="<?= e($c['slug']) ?>" data-cat-field="name"><?= e($c['name']) ?></h1><p class="lead" data-cat="<?= e($c['slug']) ?>" data-cat-field="blurb"><?= e($c['blurb']) ?></p></div>
  <div class="chips" style="margin-top:24px"><?php foreach ($D['categories'] as $x): ?><a class="chip <?= $x['slug'] === $c['slug'] ? 'active' : '' ?>" href="<?= e(url('category/' . $x['slug'])) ?>" data-cat="<?= e($x['slug']) ?>" data-cat-field="short"><?= e($x['short']) ?></a><?php endforeach; ?></div>
</div></section>
<section class="section"><div class="container">
  <div class="count-line"><span><?= count($tuts) ?> tutorial<?= count($tuts) !== 1 ? 's' : '' ?></span></div>
  <div class="grid grid--3"><?php foreach ($tuts as $t) echo tutorial_card($t); ?><?php if (!$tuts): ?><div class="empty" style="grid-column:1/-1"><i class="fa-solid fa-scissors"></i>New tutorials for this category are on the sewing table.</div><?php endif; ?></div>
  <?php if ($prods): ?><div class="sec-head" style="margin-top:80px"><div><span class="eyebrow">Patterns</span><h2><?= e($c['short']) ?> patterns in the shop</h2></div></div><div class="grid grid--4"><?php foreach ($prods as $p) echo product_card($p); ?></div><?php endif; ?>
</div></section>
<?php layout_foot(); ?>
