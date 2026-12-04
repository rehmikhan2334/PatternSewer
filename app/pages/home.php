<?php
$slides = $D['slides'];
$featured = array_slice(array_values(array_filter($D['tutorials'], fn($t) => $t['featured'])), 0, 6);
$shop = array_slice(active_products(), 0, 4);
$free = find_by($D['freePatterns'], 'status', 'free');
$hero = $slides[0]['image'] ?? '';

layout_head(['page' => 'home', 'image' => $hero, 'preload' => $hero, 'jsonld' => [
    ['@type' => 'ItemList', 'name' => 'Featured sewing tutorials', 'itemListElement' => array_map(fn($t, $i) => ['@type' => 'ListItem', 'position' => $i + 1, 'url' => abs_url('tutorials/' . $t['slug']), 'name' => $t['title']], $featured, array_keys($featured))],
]], 'home', '');
?>
<section class="hero-slider" id="heroSlider" aria-roledescription="carousel" aria-label="Featured">
  <?php foreach ($slides as $i => $s): $tag = $i === 0 ? 'h1' : 'h2'; ?>
  <div class="slide <?= $i === 0 ? 'on' : '' ?>" role="group" aria-roledescription="slide" aria-label="<?= $i + 1 ?> of <?= count($slides) ?>" aria-hidden="<?= $i === 0 ? 'false' : 'true' ?>">
    <div class="slide__bg" style="background-image:url('<?= e(img_src($s['image'])) ?>')"></div>
    <div class="container slide__inner"><div class="slide__content">
      <span class="eyebrow eyebrow--light"><?= e($s['eyebrow']) ?></span>
      <<?= $tag ?> class="slide__title"><?= str_replace('<em>', '<em class="hl hl--light">', strip_tags($s['title'], '<em>')) ?></<?= $tag ?>>
      <p class="slide__text"><?= e($s['text']) ?></p>
      <div class="hero__cta">
        <a class="btn btn--primary" href="<?= e(href($s['cta'][1])) ?>"><?= e($s['cta'][0]) ?> <i class="fa-solid fa-arrow-right"></i></a>
        <?php if ($s['cta2']): ?><a class="btn btn--glass" href="<?= e(href($s['cta2'][1])) ?>"><?= e($s['cta2'][0]) ?></a><?php endif; ?>
      </div>
      <?php if ($i === 0): ?><div class="hero__note"><div class="avatars"><span style="background:#ec6a7d">E</span><span style="background:#5434c9">S</span><span style="background:#22b3a6">A</span><span style="background:#f2b54a">H</span></div><div>Made for beginners, dreamers, and everyday makers.<br><span class="hero__heart">a little handmade happiness ♡</span></div></div><?php endif; ?>
    </div></div>
  </div>
  <?php endforeach; ?>
  <?php if (count($slides) > 1): ?>
  <button class="slider__arrow slider__arrow--prev" aria-label="Previous slide"><i class="fa-solid fa-chevron-left"></i></button>
  <button class="slider__arrow slider__arrow--next" aria-label="Next slide"><i class="fa-solid fa-chevron-right"></i></button>
  <div class="slider__dots"><?php foreach ($slides as $i => $s): ?><button aria-label="Go to slide <?= $i + 1 ?>" class="<?= $i === 0 ? 'on' : '' ?>" data-i="<?= $i ?>"><span></span></button><?php endforeach; ?></div>
  <?php endif; ?>
</section>

<div class="container">
  <div class="stats">
    <div class="stat reveal"><i class="fa-solid fa-book-open"></i><div><b data-count="<?= count($D['tutorials']) ?>"><?= count($D['tutorials']) ?></b><span>Step-by-step tutorials</span></div></div>
    <div class="stat reveal"><i class="fa-solid fa-file-pdf"></i><div><b data-count="<?= count($D['products']) + count($D['freePatterns']) ?>"><?= count($D['products']) + count($D['freePatterns']) ?></b><span>PDF patterns</span></div></div>
    <div class="stat reveal"><i class="fa-solid fa-users"></i><div><b data-count="12500" data-suffix="+">12,500+</b><span>Makers in our community</span></div></div>
    <div class="stat reveal"><i class="fa-solid fa-heart"></i><div><b data-count="98" data-suffix="%">98%</b><span>Would recommend</span></div></div>
  </div>
</div>

<section class="section">
  <div class="container">
    <div class="sec-head reveal"><div><span class="eyebrow">Find your project</span><h2>What would you love to make?</h2></div><p>Pick a category and start with something small and lovely.</p></div>
    <div class="cats"><?php foreach ($D['categories'] as $c): ?><a class="cat-tile reveal" href="<?= e(url('category/' . $c['slug'])) ?>"><i class="fa-solid <?= e($c['icon']) ?>"></i><b data-cat="<?= e($c['slug']) ?>" data-cat-field="name"><?= e($c['name']) ?></b></a><?php endforeach; ?></div>
  </div>
</section>

<section class="section section--tint">
  <div class="container">
    <div class="sec-head reveal"><div><span class="eyebrow">Fresh from the sewing table</span><h2>Little projects. <em class="hl">Lovely</em> possibilities.</h2></div><a href="<?= e(url('tutorials')) ?>" class="btn btn--ghost">All tutorials <i class="fa-solid fa-arrow-right"></i></a></div>
    <div class="grid grid--3"><?php foreach ($featured as $t) echo tutorial_card($t); ?></div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="promo reveal">
      <div>
        <span class="eyebrow eyebrow--light">A little gift for your next project</span>
        <h2>Your next lovely make starts here.</h2>
        <p>Try our free fabric bow pattern — a measured cutting guide, seam allowance notes and beginner-friendly instructions.</p>
        <ul class="promo__list"><li><i class="fa-solid fa-check"></i> Printable PDF with a 1 in test square</li><li><i class="fa-solid fa-check"></i> A4 &amp; US Letter friendly</li><li><i class="fa-solid fa-check"></i> Pairs with the full step-by-step tutorial</li></ul>
        <div class="hero__cta" style="margin:0"><a href="<?= e(url('free-patterns')) ?>" class="btn btn--primary">Explore Free Patterns <i class="fa-solid fa-gift"></i></a>
          <?php if ($free): ?><a href="<?= e(url('download/' . $free['slug'])) ?>" class="btn btn--white" rel="nofollow"><i class="fa-solid fa-download"></i> Quick download</a><?php endif; ?></div>
      </div>
      <div class="promo__art"><?= art(['slug' => 'fabric-hair-bow', 'category' => 'bundle-patterns', 'title' => 'Free fabric bow pattern', 'image' => (find_by($D['tutorials'], 'slug', 'fabric-hair-bow')['image'] ?? '')]) ?></div>
    </div>
  </div>
</section>

<section class="section section--tint">
  <div class="container">
    <div class="sec-head reveal"><div><span class="eyebrow">The pattern shop</span><h2>Patterns to <em class="hl">Fall in Love</em> With</h2><p>Thoughtfully designed. Ready for your next making day.</p></div><a href="<?= e(url('shop')) ?>" class="btn btn--ghost">Visit the shop <i class="fa-solid fa-arrow-right"></i></a></div>
    <div class="grid grid--4"><?php foreach ($shop as $p) echo product_card($p); ?></div>
  </div>
</section>

<section class="section">
  <div class="container split">
    <div class="split__media reveal reveal-l">
      <?= art(['slug' => 'about-studio', 'category' => 'kids', 'title' => 'A welcoming sewing space with cotton fabrics and a sage green machine', 'icon' => 'fa-house-chimney-window', 'image' => $hero]) ?>
      <div class="split__badge"><i class="fa-solid fa-mug-hot"></i><div><b>Pull up a chair</b><br><small class="muted">There's always room at the sewing table</small></div></div>
    </div>
    <div class="reveal reveal-r">
      <span class="eyebrow">Hello, fellow maker</span>
      <h2>I'm <?= e($S['author']) ?>. Let's make something <em class="hl">lovely.</em></h2>
      <p class="muted" style="font-size:18px">Welcome to <?= e($S['siteName']) ?> — a place to slow down, learn new stitches and appreciate the beauty of handmade things. Whether it's your very first seam or your fiftieth bow, you're in the right place.</p>
      <ul class="checks"><li><i class="fa-solid fa-check"></i>Beginner-friendly explanations, one skill at a time</li><li><i class="fa-solid fa-check"></i>Measured supply lists and printable cutting guides</li><li><i class="fa-solid fa-check"></i>Clear, honest digital pattern details</li></ul>
      <div class="signature">— <?= e($S['author']) ?></div>
      <a href="<?= e(url('about')) ?>" class="btn btn--primary">Pull up a chair <i class="fa-solid fa-chair"></i></a>
    </div>
  </div>
</section>

<section class="section section--tint" style="overflow:hidden">
  <div class="container"><div class="sec-head reveal"><div><span class="eyebrow">Kind words</span><h2>Notes from the sewing table</h2></div><p>What makers say after their first finished project.</p></div></div>
  <?php $quotes = [["Emily C.", "United Kingdom", "The hair bow tutorial was the first thing I ever finished on my machine. Clear, calm and genuinely lovely."],
    ["Sofia R.", "Italy", "I made the tote in an afternoon. The handle reinforcement tip alone was worth it!"],
    ["Ayesha K.", "Pakistan", "Beautifully written. It feels like sewing next to a patient friend."],
    ["Hannah L.", "United States", "My daughter and I made scrunchies together — we've now made eleven. Send help."],
    ["Olivia B.", "Canada", "The test square note saved me from printing at the wrong scale. Such thoughtful details."],
    ["Fatima N.", "UAE", "The little linen dress fits perfectly. Easy to follow even for a nervous beginner."]];
  $q = implode('', array_map(fn($x) => '<div class="quote"><div class="stars" aria-label="5 stars">★★★★★</div><p>“' . e($x[2]) . '”</p><b>' . e($x[0]) . '</b><small>' . e($x[1]) . '</small></div>', $quotes)); ?>
  <div class="marquee"><div class="marquee__track"><?= $q ?><div aria-hidden="true" style="display:contents"><?= $q ?></div></div></div>
</section>

<section class="section">
  <div class="container">
    <div class="supply-band reveal">
      <div><span class="eyebrow">Supplies we love</span><h2>Good tools. Happy stitches.</h2><p class="muted" style="font-size:18px">Notes on fabric, thread and the everyday supplies that make sewing easier — buy only what your project needs.</p><a href="<?= e(url('supplies')) ?>" class="btn btn--primary">Supplies We Love <i class="fa-solid fa-arrow-right"></i></a></div>
      <div class="supply-icons"><?php foreach ($D['supplies'] as $g): ?><a href="<?= e(url('supplies#' . strtolower(preg_replace('/[^a-z0-9]+/i', '-', $g['group'])))) ?>"><i class="fa-solid <?= e($g['icon']) ?>"></i><span><?= e($g['group']) ?></span></a><?php endforeach; ?></div>
    </div>
  </div>
</section>
<?php layout_foot(); ?>
