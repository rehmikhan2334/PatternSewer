<?php
$q = trim((string)($_GET['q'] ?? ''));
$results = $q === '' ? [] : site_search($q);
if (isset($_GET['json'])) { header('Content-Type: application/json'); echo json_encode(array_slice($results, 0, 6), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE); return; }
layout_head(['page' => 'search', 'title' => $q !== '' ? 'Search results for “' . $q . '” | ' . $S['siteName'] : null, 'noindex' => $q !== ''], 'search', '');
$hl = function ($s) use ($q) { $s = e($s); return $q === '' ? $s : preg_replace('/(' . preg_quote(e($q), '/') . ')/i', '<mark>$1</mark>', $s); };
?>
<section class="page-hero"><div class="container"><?= breadcrumb([['Search', null]]) ?>
  <span class="eyebrow">Search <?= e($S['siteName']) ?></span><h1>Find your next <em class="hl">project</em></h1>
  <form action="<?= e(url('search')) ?>" class="field" style="max-width:680px;margin-top:20px"><i class="fa-solid fa-magnifying-glass"></i><input class="input" name="q" value="<?= e($q) ?>" placeholder="Try “bow”, “tote” or “cotton”" style="padding:18px 18px 18px 46px;font-size:18px;border-radius:99px;background:var(--surface)" aria-label="Search"></form>
</div></section>
<section class="section"><div class="container" style="max-width:900px">
  <p class="muted"><?= $q === '' ? 'Type a word above to search tutorials, patterns and supplies.' : count($results) . ' result' . (count($results) !== 1 ? 's' : '') . ' for “' . e($q) . '”' ?></p>
  <?php foreach ($results as $x): ?><a class="result" href="<?= e($x['url']) ?>"><i class="fa-solid <?= e($x['icon']) ?>"></i><div><small><?= e($x['type']) ?></small><h2 class="h3" style="margin:2px 0 0"><?= $hl($x['title']) ?></h2><p><?= $hl($x['text']) ?></p></div></a><?php endforeach; ?>
  <?php if ($q !== '' && !$results): ?><div class="empty"><i class="fa-solid fa-magnifying-glass"></i>No matches. Try “bow”, “tote” or “cotton”.</div><?php endif; ?>
</div></section>
<?php layout_foot(); ?>
