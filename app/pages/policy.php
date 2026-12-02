<?php
$p = find_by($D['policies'], 'slug', $slug);
layout_head(['title' => $p['title'] . ' | ' . $S['siteName'], 'description' => $p['title'] . ' for ' . $S['siteName'] . ': ' . plain(implode(' ', array_map(fn($s) => $s[1], $p['sections']))),
    'jsonld' => [breadcrumb_ld([[$p['title'], null]])]], 'policy', '');
?>
<section class="page-hero"><div class="container"><?= breadcrumb([[$p['title'], null]]) ?><span class="eyebrow">The thoughtful details</span><h1><?= e($p['title']) ?></h1><p class="lead">Last updated <?= date('F Y') ?></p></div></section>
<section class="section"><div class="container layout"><div class="policy prose">
  <?php foreach ($p['sections'] as [$h, $t]): ?><section class="reveal"><h2><?= e($h) ?></h2><p><?= e($t) ?></p></section><?php endforeach; ?>
  <div class="note note--info"><i class="fa-solid fa-envelope"></i><div>Questions about this policy? Email <a href="mailto:<?= e($S['contactEmail']) ?>"><b><?= e($S['contactEmail']) ?></b></a>.</div></div></div>
  <aside class="sidebar"><nav class="box toc" aria-label="All policies"><h4>All policies</h4><?php foreach ($D['policies'] as $x): ?><a href="<?= e(url($x['slug'])) ?>" class="<?= $x['slug'] === $p['slug'] ? 'on' : '' ?>"><i class="fa-solid fa-file-lines"></i> <?= e($x['title']) ?></a><?php endforeach; ?></nav></aside>
</div></section>
<?php layout_foot(); ?>
