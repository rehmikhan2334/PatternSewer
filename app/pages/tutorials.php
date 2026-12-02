<?php
/* Shared listing for /tutorials and /shop — filters work without JavaScript (GET) */
$isShop = ($listing ?? 'tutorials') === 'shop';
$per = $isShop ? 9 : 6;
$q = trim((string)($_GET['q'] ?? ''));
$c = (string)($_GET['category'] ?? '');
$l = (string)($_GET['level'] ?? '');
$a = (string)($_GET['audience'] ?? '');
$sort = (string)($_GET['sort'] ?? 'featured');
$page = max(1, (int)($_GET['page'] ?? 1));

$list = $isShop ? active_products() : $D['tutorials'];
if ($q !== '') $list = array_filter($list, fn($x) => stripos(($x['title'] ?? $x['name']) . ' ' . ($x['excerpt'] ?? $x['description'] ?? ''), $q) !== false);
if ($c !== '') $list = array_filter($list, fn($x) => $c === 'beginners' ? ($x['level'] === 'Beginner' || $x['category'] === 'beginners') : $x['category'] === $c);
if ($l !== '') $list = array_filter($list, fn($x) => $x['level'] === $l);
if ($a !== '') $list = array_filter($list, fn($x) => audience($x['category']) === $a);
$list = array_values($list);
if ($isShop && $sort === 'low') usort($list, fn($x, $y) => $x['price'] <=> $y['price']);
if ($isShop && $sort === 'high') usort($list, fn($x, $y) => $y['price'] <=> $x['price']);

$total = count($list); $pages = max(1, (int)ceil($total / $per)); $page = min($page, $pages);
$slice = array_slice($list, ($page - 1) * $per, $per);
$base = $isShop ? 'shop' : 'tutorials';
$qs = fn($p) => url($base) . '?' . http_build_query(array_filter(['q' => $q, 'category' => $c, 'level' => $l, 'audience' => $a, 'sort' => $sort !== 'featured' ? $sort : '', 'page' => $p > 1 ? $p : ''], fn($v) => $v !== '' && $v !== null));
$filtered = $q !== '' || $c !== '' || $l !== '' || $a !== '' || $sort !== 'featured';

layout_head([
    'page' => $base,
    'canonical' => $page > 1 && !$filtered ? abs_url($base) . '?page=' . $page : abs_url($base),
    'noindex' => $filtered,
    'prev' => $page > 1 ? rtrim($qs($page - 1), '?') : null,
    'next' => $page < $pages ? $qs($page + 1) : null,
    'image' => $slice[0]['image'] ?? '',
    'jsonld' => [breadcrumb_ld([[$isShop ? 'Shop' : 'Tutorials', null]]),
        ['@type' => 'ItemList', 'itemListElement' => array_map(fn($x, $i) => ['@type' => 'ListItem', 'position' => $i + 1, 'url' => abs_url($base . '/' . $x['slug']), 'name' => $x['title'] ?? $x['name']], $slice, array_keys($slice))]],
], $base, $base);
?>
<section class="page-hero"><div class="container"><?= breadcrumb([[$isShop ? 'Shop' : 'Tutorials', null]]) ?>
  <div class="reveal">
    <?php if ($isShop): ?>
    <span class="eyebrow">The PatternSewer pattern shop</span><h1>Your next <em class="hl">favourite make</em></h1><p class="lead">Lovely little patterns, thoughtfully put together for your sewing days. Instant PDF downloads in A4 and US Letter.</p>
    <?php else: ?>
    <span class="eyebrow">Small steps. Beautiful stitches.</span><h1>A project for every <em class="hl">kind of maker.</em></h1><p class="lead">From your very first straight stitch to a favourite handmade piece you'll treasure — find a sewing tutorial that fits your day.</p>
    <?php endif; ?>
  </div>
</div></section>
<section class="section" style="padding-top:0"><div class="container">
  <form class="filters reveal" method="get" action="<?= e(url($base)) ?>" data-autosubmit>
    <div class="field"><i class="fa-solid fa-magnifying-glass"></i><input class="input" name="q" value="<?= e($q) ?>" placeholder="Search projects" aria-label="Search projects"></div>
    <div class="field"><select class="select" name="category" aria-label="Category"><option value="">All categories</option><?php foreach ($D['categories'] as $x): ?><option value="<?= e($x['slug']) ?>" <?= $c === $x['slug'] ? 'selected' : '' ?>><?= e($x['name']) ?></option><?php endforeach; ?></select></div>
    <div class="field"><select class="select" name="level" aria-label="Skill level"><option value="">Any skill level</option><?php foreach (['Beginner', 'Intermediate', 'Advanced'] as $x): ?><option <?= $l === $x ? 'selected' : '' ?>><?= $x ?></option><?php endforeach; ?></select></div>
    <div class="field"><select class="select" name="audience" aria-label="Audience"><option value="">For everyone</option><?php foreach (['Women', 'Kids', 'Men'] as $x): ?><option <?= $a === $x ? 'selected' : '' ?>><?= $x ?></option><?php endforeach; ?></select></div>
    <?php if ($isShop): ?>
    <div class="field"><select class="select" name="sort" aria-label="Sort"><option value="featured">Featured first</option><option value="low" <?= $sort === 'low' ? 'selected' : '' ?>>Price: low to high</option><option value="high" <?= $sort === 'high' ? 'selected' : '' ?>>Price: high to low</option></select></div>
    <?php else: ?><button class="btn btn--primary" type="submit">Filter</button><?php endif; ?>
  </form>
  <div class="count-line"><span><?= $total ?> <?= $isShop ? 'pattern' . ($total !== 1 ? 's' : '') . ' · Sample prices · Purchases open after setup' : 'project' . ($total !== 1 ? 's' : '') ?></span>
    <?php if ($filtered): ?><a class="link-arrow" href="<?= e(url($base)) ?>"><i class="fa-solid fa-xmark"></i> Clear filters</a><?php elseif ($isShop): ?><a href="<?= e(url('cart')) ?>" class="link-arrow"><i class="fa-solid fa-bag-shopping"></i> View bag</a><?php endif; ?></div>
  <div class="grid grid--3">
    <?php foreach ($slice as $x) echo $isShop ? product_card($x) : tutorial_card($x); ?>
    <?php if (!$slice): ?><div class="empty" style="grid-column:1/-1"><i class="fa-solid fa-scissors"></i><b>Nothing matches those filters</b><p>Try a different category or skill level.</p><a class="btn btn--ghost btn--sm" href="<?= e(url($base)) ?>">Clear filters</a></div><?php endif; ?>
  </div>
  <?php if ($pages > 1): ?>
  <nav class="pager" aria-label="Pagination">
    <?php if ($page > 1): ?><a href="<?= e($qs($page - 1)) ?>" aria-label="Previous page"><i class="fa-solid fa-chevron-left"></i></a><?php else: ?><span class="pager__off"><i class="fa-solid fa-chevron-left"></i></span><?php endif; ?>
    <?php for ($i = 1; $i <= $pages; $i++): ?><a href="<?= e($qs($i)) ?>" class="<?= $i === $page ? 'active' : '' ?>"<?= $i === $page ? ' aria-current="page"' : '' ?>><?= $i ?></a><?php endfor; ?>
    <?php if ($page < $pages): ?><a href="<?= e($qs($page + 1)) ?>" aria-label="Next page"><i class="fa-solid fa-chevron-right"></i></a><?php else: ?><span class="pager__off"><i class="fa-solid fa-chevron-right"></i></span><?php endif; ?>
    <span class="pager__label">Page <?= $page ?> of <?= $pages ?></span>
  </nav>
  <?php endif; ?>
</div></section>
<?php layout_foot(); ?>
