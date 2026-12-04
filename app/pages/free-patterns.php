<?php
$filter = (string)($_GET['category'] ?? '');
$list = array_values(array_filter($D['freePatterns'], fn($f) => $filter === '' || $f['category'] === $filter));
$cats = array_values(array_unique(array_column($D['freePatterns'], 'category')));
$bow = find_by($D['tutorials'], 'slug', 'fabric-hair-bow');
layout_head(['page' => 'free-patterns', 'image' => $bow['image'] ?? '', 'jsonld' => [breadcrumb_ld([['Free Patterns', null]]),
    ['@type' => 'ItemList', 'itemListElement' => array_map(fn($f, $i) => ['@type' => 'ListItem', 'position' => $i + 1, 'name' => $f['name']], $D['freePatterns'], array_keys($D['freePatterns']))]]], 'free', 'free-patterns');
?>
<section class="page-hero"><div class="container"><?= breadcrumb([['Free Patterns', null]]) ?>
  <div class="article-head">
    <div class="reveal"><span class="eyebrow">A thoughtful place to begin</span><h1>Free sewing patterns for your <em class="hl">sewing table</em></h1><p class="lead">Download the free fabric bow cutting guide — a printable PDF with seam allowances and a test square — and start your next lovely make today.</p>
      <div class="chips" style="margin-top:22px"><a class="chip <?= $filter === '' ? 'active' : '' ?>" href="<?= e(url('free-patterns')) ?>">All categories</a><?php foreach ($cats as $x): ?><a class="chip <?= $filter === $x ? 'active' : '' ?>" href="<?= e(url('free-patterns')) ?>?category=<?= e($x) ?>"><?= e(cat($x)['name']) ?></a><?php endforeach; ?></div></div>
    <div class="article-media reveal reveal-z"><?= art(['slug' => 'fabric-hair-bow', 'category' => 'bundle-patterns', 'title' => 'Pink floral cotton hair bow on a linen sewing table', 'image' => $bow['image'] ?? '', 'eager' => true]) ?></div>
  </div>
</div></section>
<section class="section"><div class="container">
  <div style="display:grid;gap:20px">
  <?php foreach ($list as $x): $tut = find_by($D['tutorials'], 'slug', $x['slug']) ?: find_by($D['tutorials'], 'category', $x['category']); ?>
    <div class="fp reveal"><div class="fp__media"><?= art(['slug' => $x['slug'], 'category' => $x['category'], 'name' => $x['name'], 'image' => $tut['image'] ?? '']) ?></div>
      <div><span class="fp__status fp__status--<?= e($x['status']) ?>"><i class="fa-solid <?= $x['status'] === 'free' ? 'fa-gift' : 'fa-hourglass-half' ?>"></i> <?= $x['status'] === 'free' ? 'Free PDF' : 'Coming soon' ?></span>
        <h2 class="h3"><?= e($x['name']) ?></h2><p class="muted" style="margin:0"><?= e($x['description']) ?></p></div>
      <div><?php if ($x['status'] === 'free'): ?><a class="btn btn--primary" href="<?= e(url('download/' . $x['slug'])) ?>" rel="nofollow"><i class="fa-solid fa-download"></i> Download pattern</a>
        <?php elseif ($tut): ?><a class="btn btn--ghost" href="<?= e(url('tutorials/' . $tut['slug'])) ?>">Read the preview</a><?php endif; ?></div></div>
  <?php endforeach; ?>
  <?php if (!$list): ?><div class="empty"><i class="fa-solid fa-gift"></i>No free patterns here yet.</div><?php endif; ?>
  </div>
  <div class="sec-head reveal" style="margin-top:90px"><div><span class="eyebrow">Before you cut</span><h2>Printing your pattern</h2></div></div>
  <div class="howto">
    <div class="reveal"><i class="fa-solid fa-print"></i><h3>Print at 100%</h3><p class="muted">Choose "actual size" in your printer settings — never "fit to page".</p></div>
    <div class="reveal"><i class="fa-solid fa-ruler-combined"></i><h3>Check the test square</h3><p class="muted">Measure the 1 in square before cutting any fabric. If it's off, adjust and reprint.</p></div>
    <div class="reveal"><i class="fa-solid fa-book-open"></i><h3>Follow the tutorial</h3><p class="muted">Pair your guide with the <a href="<?= e(url('tutorials/fabric-hair-bow')) ?>" style="color:var(--primary);font-weight:700">complete fabric bow tutorial</a>.</p></div>
  </div>
</div></section>
<?php layout_foot(); ?>
