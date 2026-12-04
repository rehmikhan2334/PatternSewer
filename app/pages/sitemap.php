<?php
layout_head(['page' => 'sitemap'], 'sitemap', '');
$col = fn($h, $links) => '<div class="reveal"><h2 class="h3">' . e($h) . '</h2>' . implode('', array_map(fn($l) => '<a href="' . e($l[1]) . '">' . e($l[0]) . '</a>', $links)) . '</div>';
?>
<section class="page-hero"><div class="container"><?= breadcrumb([['Site map', null]]) ?><span class="eyebrow">Everything in one place</span><h1>Site map</h1></div></section>
<section class="section"><div class="container sitemap">
<?= $col('Pages', array_merge(array_map(fn($n) => [$n[0], href($n[1])], menu_items('headerMenu')), [['Search', url('search')], ['Your bag', url('cart')]])) ?>
<?= $col('Tutorials', array_map(fn($t) => [$t['title'], url('tutorials/' . $t['slug'])], $D['tutorials'])) ?>
<?= $col('Shop & categories', array_merge(array_map(fn($p) => [$p['name'], url('shop/' . $p['slug'])], active_products()), array_map(fn($c) => [$c['name'], url('category/' . $c['slug'])], $D['categories']))) ?>
<?= $col('Policies', array_map(fn($p) => [$p['title'], url($p['slug'])], $D['policies'])) ?>
</div></section>
<?php layout_foot(); ?>
