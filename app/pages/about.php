<?php
$hero = $D['slides'][0]['image'] ?? '';
layout_head(['page' => 'about', 'image' => $hero, 'type' => 'profile', 'jsonld' => [breadcrumb_ld([['About', null]]),
    ['@type' => 'AboutPage', 'name' => 'About ' . $S['siteName'], 'url' => abs_url('about'), 'mainEntity' => ['@type' => 'Person', 'name' => $S['author'], 'jobTitle' => 'Maker & pattern designer', 'worksFor' => ['@id' => abs_url('#org')]]]]], 'about', 'about');
?>
<section class="page-hero"><div class="container"><?= breadcrumb([['About', null]]) ?>
  <div class="article-head">
    <div class="reveal"><span class="eyebrow">Meet the maker behind <?= e($S['siteName']) ?></span><h1>Hello, I'm <em class="hl"><?= e($S['author']) ?>.</em></h1><p class="lead">A love of fabric. A little patience. Something beautiful made by you.</p><a href="<?= e(url('tutorials')) ?>" class="btn btn--primary">Find your first project <i class="fa-solid fa-arrow-right"></i></a></div>
    <div class="article-media reveal reveal-z"><?= art(['slug' => 'about-studio', 'category' => 'kids', 'title' => 'A light-filled sewing workspace with fabrics and a sage-coloured machine', 'icon' => 'fa-house-chimney-window', 'image' => $hero, 'eager' => true]) ?></div>
  </div>
</div></section>
<section class="section"><div class="container split">
  <div class="reveal reveal-l"><span class="eyebrow">Our story</span><h2>A welcoming place to make</h2>
    <p class="muted" style="font-size:18px"><?= e($S['siteName']) ?> is a place where sewing feels approachable, thoughtful and rewarding. A simple hair bow or an everyday bag can be every bit as satisfying as an ambitious project.</p>
    <p class="muted" style="font-size:18px">The goal is simple: clear starting points, gentle explanations of the small decisions that matter, and encouragement to find your own pace.</p></div>
  <div class="reveal reveal-r"><div class="timeline">
    <div><h3>Start small</h3><p class="muted">One project, one new skill — a bow, a scrunchie, a pouch.</p></div>
    <div><h3>Build confidence</h3><p class="muted">Patchwork blocks, lined bags and neat finishing techniques.</p></div>
    <div><h3>Make it yours</h3><p class="muted">Garments and gifts you'll be proud to wear and share.</p></div>
  </div></div>
</div></section>
<section class="section section--tint"><div class="container">
  <div class="sec-head reveal"><div><span class="eyebrow">How we sew</span><h2>Our sewing philosophy</h2></div><p>Finishing quickly isn't the goal — patience is.</p></div>
  <div class="values">
    <div class="value reveal"><i class="fa-solid fa-seedling"></i><h3>One skill at a time</h3><p class="muted">Learn a technique well before stacking the next.</p></div>
    <div class="value reveal"><i class="fa-solid fa-fire-flame-curved"></i><h3>Press as you go</h3><p class="muted">A pressed seam is the secret to a professional finish.</p></div>
    <div class="value reveal"><i class="fa-solid fa-flask"></i><h3>Test on scraps</h3><p class="muted">Try stitches on spare fabric before your good material.</p></div>
    <div class="value reveal"><i class="fa-solid fa-hourglass-half"></i><h3>Patience over speed</h3><p class="muted">Slow, careful stitching makes things that last.</p></div>
  </div>
</div></section>
<section class="section"><div class="container split">
  <div class="reveal reveal-l"><span class="eyebrow">What you can expect</span><h2>Clear, honest, helpful</h2>
    <ul class="checks"><li><i class="fa-solid fa-check"></i>Beginner-friendly explanations</li><li><i class="fa-solid fa-check"></i>Measured supply lists</li><li><i class="fa-solid fa-check"></i>Downloadable cutting guides</li><li><i class="fa-solid fa-check"></i>Clear digital pattern details</li><li><i class="fa-solid fa-check"></i>Previews clearly labelled until full instructions are published</li></ul></div>
  <div class="promo reveal reveal-r" style="grid-template-columns:1fr;padding:50px"><div><span class="eyebrow eyebrow--light">Our mission</span><h2>Sewing as creativity, not pressure.</h2><p>We help you turn a small piece of fabric into something you can use, share or give.</p><a href="<?= e(url('tutorials')) ?>" class="btn btn--white">Find your first project <i class="fa-solid fa-arrow-right"></i></a></div></div>
</div></section>
<?php layout_foot(); ?>
