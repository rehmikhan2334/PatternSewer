<?php
$slugify = fn($s) => trim(strtolower(preg_replace('/[^a-z0-9]+/i', '-', $s)), '-');
layout_head(['page' => 'supplies', 'image' => $D['supplies'][0]['items'][0]['image'] ?? '', 'jsonld' => [breadcrumb_ld([['Supplies We Love', null]])]], 'supplies', 'supplies');
?>
<section class="page-hero"><div class="container"><?= breadcrumb([['Supplies We Love', null]]) ?>
  <div class="reveal"><span class="eyebrow">Supplies We Love</span><h1>Good tools. <em class="hl">Happy stitches.</em></h1><p class="lead">A beginner's guide to sewing supplies — fabric, thread, needles, machines and more. Buy only what your project needs; a few good basics go a long way.</p></div>
  <div class="note reveal" style="max-width:760px"><i class="fa-solid fa-handshake"></i><div><?= e($S['siteName']) ?> may earn a commission on purchases at no extra cost to you. These are buying considerations, not claims of personal product testing. <a href="<?= e(url('affiliate-disclosure')) ?>"><u>Affiliate disclosure</u></a></div></div>
  <div class="jump"><?php foreach ($D['supplies'] as $g): ?><a class="chip" href="#<?= e($slugify($g['group'])) ?>"><i class="fa-solid <?= e($g['icon']) ?>"></i> <?= e($g['group']) ?></a><?php endforeach; ?></div>
</div></section>
<section class="section" style="padding-top:20px"><div class="container">
<?php foreach ($D['supplies'] as $gi => $g): ?>
  <div class="supply-group" id="<?= e($slugify($g['group'])) ?>">
    <div class="supply-group__head reveal"><i class="fa-solid <?= e($g['icon']) ?>"></i><h2 style="font-size:30px"><?= e($g['group']) ?></h2><p class="muted"><?= count($g['items']) ?> pick<?= count($g['items']) > 1 ? 's' : '' ?> for your sewing basket</p></div>
    <div><?php foreach ($g['items'] as $ii => $it): ?>
      <div class="supply-item reveal"><div class="supply-item__media"><?= art(['slug' => $it['name'], 'category' => $D['categories'][($gi + $ii) % count($D['categories'])]['slug'], 'name' => $it['name'], 'icon' => $g['icon'], 'image' => $it['image']]) ?></div>
        <div><h3><?= e($it['name']) ?></h3><small>Illustrative image</small><p class="muted"><?= e($it['text']) ?></p>
          <?php if (!empty($it['link'])): ?><a class="btn btn--soft btn--sm" href="<?= e($it['link']) ?>" target="_blank" rel="nofollow sponsored noopener"><i class="fa-brands fa-amazon"></i> Buy on <?= e($it['shop']) ?></a>
          <?php else: ?><button type="button" class="btn btn--soft btn--sm" data-toast="Affiliate link not connected yet"><i class="fa-brands fa-amazon"></i> Buy on <?= e($it['shop']) ?></button><?php endif; ?></div></div>
    <?php endforeach; ?></div>
  </div>
<?php endforeach; ?>
</div></section>
<?php layout_foot(); ?>
