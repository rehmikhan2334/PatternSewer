<?php
$t = find_by($D['tutorials'], 'slug', $slug);
if (!$t) { render('404'); return; }
$c = cat($t['category']);
if (!preg_match('/bot|crawl|spider|slurp|preview/i', $_SERVER['HTTP_USER_AGENT'] ?? '')) q('UPDATE tutorials SET views = views + 1 WHERE slug = ?', 's', [$t['slug']]);

$fp = null;
foreach ($D['freePatterns'] as $f) if ($f['slug'] === $t['slug'] && $f['status'] === 'free') $fp = $f;
$related = array_values(array_filter($D['tutorials'], fn($x) => $x['slug'] !== $t['slug']));
usort($related, fn($a, $b) => ($b['category'] === $t['category']) <=> ($a['category'] === $t['category']));
$related = array_slice($related, 0, 3);
$crumbs = [['Tutorials', url('tutorials')], [$c['name'], url('category/' . $c['slug'])], [$t['title'], null]];
$noun = strtolower(preg_replace('/^(How to Sew an?|How to Sew|Sew an?|Your First|Your|The|An?)\s+/i', '', $t['title']));

$title = $t['seoTitle'] ?: $t['title'] . ($t['level'] === 'Beginner' ? ' (Beginner Sewing Tutorial)' : ' — Step-by-Step Sewing Tutorial') . ' | ' . $S['siteName'];
$desc = $t['metaDescription'] ?: $t['excerpt'] . ' ' . $t['level'] . ' sewing tutorial: ' . fmt_time($t['time']) . ' project, ' . count($t['steps']) . ' easy steps, materials list, tips and FAQ.';
$kw = $t['metaKeywords'] ?: implode(', ', [strtolower($t['title']), 'how to sew ' . $noun, $noun . ' tutorial', $noun . ' sewing pattern', strtolower($c['name']) . ' sewing tutorial', strtolower($t['level']) . ' sewing project', 'DIY ' . $noun]);
$share = urlencode(abs_url('tutorials/' . $t['slug'])); $stitle = urlencode($t['title']);

layout_head(['title' => $title, 'description' => $desc, 'keywords' => $kw, 'image' => $t['image'], 'preload' => $t['image'], 'type' => 'article', 'jsonld' => [
    ['@type' => 'HowTo', 'name' => $t['title'], 'description' => $t['excerpt'], 'image' => img_abs($t['image']), 'totalTime' => 'PT' . $t['time'] . 'M',
     'estimatedCost' => ['@type' => 'MonetaryAmount', 'currency' => 'USD', 'value' => $t['cost']],
     'supply' => array_map(fn($m) => ['@type' => 'HowToSupply', 'name' => $m['name']], $t['materials']),
     'step' => array_map(fn($s, $i) => ['@type' => 'HowToStep', 'position' => $i + 1, 'name' => $s['t'], 'text' => $s['d'], 'url' => abs_url('tutorials/' . $t['slug']) . '#step-' . ($i + 1)], $t['steps'], array_keys($t['steps']))],
    ['@type' => 'Article', 'headline' => $t['title'], 'description' => $t['excerpt'], 'image' => img_abs($t['image']), 'author' => ['@type' => 'Person', 'name' => $S['author']],
     'publisher' => ['@id' => abs_url('#org')], 'dateModified' => date('c', strtotime((string)$t['updated'])), 'mainEntityOfPage' => abs_url('tutorials/' . $t['slug'])],
    ['@type' => 'FAQPage', 'mainEntity' => array_map(fn($f) => ['@type' => 'Question', 'name' => $f['q'], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f['a']]], $t['faq'])],
    breadcrumb_ld($crumbs),
]], 'tutorial', 'tutorials');
?>
<article>
<section class="page-hero"><div class="container">
  <?= breadcrumb($crumbs) ?>
  <div class="article-head">
    <div class="reveal">
      <span class="eyebrow"><?= e($t['level']) ?> tutorial · <?= e($c['name']) ?></span>
      <h1><?= e($t['title']) ?></h1>
      <p class="lead"><?= e($t['excerpt']) ?></p>
      <div class="article-meta">
        <span class="pill"><i class="fa-regular fa-clock"></i> <?= fmt_time($t['time']) ?> project</span>
        <span class="pill"><i class="fa-solid fa-book-open"></i> <?= (int)$t['read'] ?> min read</span>
        <?php if ($t['cost']): ?><span class="pill"><i class="fa-solid fa-coins"></i> <?= e($t['cost']) ?> materials</span><?php endif; ?>
        <?php if ($t['size']): ?><span class="pill"><i class="fa-solid fa-ruler"></i> <?= e($t['size']) ?></span><?php endif; ?>
      </div>
      <div class="author"><span class="author__av"><?= e(mb_substr($S['author'], 0, 1)) ?></span><div><b>By <?= e($S['author']) ?></b><br><small class="muted">Maker &amp; pattern designer</small></div></div>
    </div>
    <div class="article-media reveal reveal-z"><?= art($t + ['eager' => true]) ?></div>
  </div>
</div></section>

<section class="section"><div class="container layout">
  <div class="prose">
    <?php if ($t['status'] !== 'full'): ?><div class="note note--info"><i class="fa-solid fa-circle-info"></i><div><b>Project preview.</b> This is a summary of the project — the complete, tested instructions will be published soon.</div></div><?php endif; ?>
    <p><?= e($t['intro']) ?></p>
    <div class="note"><i class="fa-solid fa-handshake"></i><div>Some links on this page are affiliate links. <?= e($S['siteName']) ?> may earn a small commission at no extra cost to you. <a href="<?= e(url('affiliate-disclosure')) ?>"><u>Learn more</u></a></div></div>

    <h2 id="materials">Materials &amp; tools</h2>
    <p class="muted">Tick items off as you gather them.</p>
    <ul class="materials" data-checklist="<?= e($t['slug']) ?>">
      <?php foreach ($t['materials'] as $i => $m): ?><li><label><input type="checkbox" data-mat="<?= $i ?>"><span><?= e($m['name']) ?></span></label><a href="<?= e(url('supplies')) ?>" rel="nofollow sponsored">Buy on <?= e($m['shop']) ?> <i class="fa-solid fa-arrow-up-right-from-square"></i></a></li><?php endforeach; ?>
    </ul>
    <div class="checker"><span id="matBar"></span></div>

    <?php if ($fp): ?>
    <h2 id="pattern">Free printable pattern</h2>
    <div class="box pattern-dl"><h3 class="h4"><i class="fa-solid fa-file-pdf"></i> <?= e($fp['name']) ?> — cutting guide</h3><p><?= e($fp['description']) ?> Includes a 1 in test square — print at 100% (actual size).</p><a class="btn btn--white btn--sm" href="<?= e(url('download/' . $fp['slug'])) ?>" rel="nofollow"><i class="fa-solid fa-download"></i> Download free PDF</a></div>
    <?php endif; ?>

    <h2 id="steps">Step by step</h2>
    <ol class="steps"><?php foreach ($t['steps'] as $i => $s): ?><li class="reveal" id="step-<?= $i + 1 ?>"><h3><?= e($s['t']) ?></h3><p><?= e($s['d']) ?></p></li><?php endforeach; ?></ol>

    <?php if ($t['tips']): ?>
    <h2 id="tips">Tips for a lovely finish</h2>
    <ul class="tips"><?php foreach ($t['tips'] as $x): ?><li class="reveal"><i class="fa-solid fa-lightbulb"></i><span><?= e($x) ?></span></li><?php endforeach; ?></ul>
    <?php endif; ?>

    <?php if ($t['faq']): ?>
    <h2 id="faq">Frequently asked questions</h2>
    <div class="faq"><?php foreach ($t['faq'] as $i => $f): ?><details <?= $i === 0 ? 'open' : '' ?>><summary><?= e($f['q']) ?></summary><p><?= e($f['a']) ?></p></details><?php endforeach; ?></div>
    <?php endif; ?>

    <h2 id="video">Video</h2>
    <div class="video-ph"><div><i class="fa-solid fa-circle-play"></i><b>Video coming soon</b><br><small>We're filming this one — subscribe to hear when it's ready.</small></div></div>

    <div class="box" style="margin-top:40px"><b><i class="fa-regular fa-comments"></i> Comments are closed</b><p class="muted" style="margin:6px 0 0">Have a question about this project? <a href="<?= e(url('contact')) ?>" style="color:var(--primary);font-weight:700">Send <?= e($S['author']) ?> a note</a>.</p></div>
  </div>
  <aside class="sidebar">
    <nav class="box toc" aria-label="On this page"><h4>On this page</h4>
      <a href="#materials"><i class="fa-solid fa-basket-shopping"></i> Materials</a>
      <?php if ($fp): ?><a href="#pattern"><i class="fa-solid fa-file-pdf"></i> Pattern download</a><?php endif; ?>
      <a href="#steps"><i class="fa-solid fa-list-ol"></i> Steps</a>
      <?php if ($t['tips']): ?><a href="#tips"><i class="fa-solid fa-lightbulb"></i> Tips</a><?php endif; ?>
      <?php if ($t['faq']): ?><a href="#faq"><i class="fa-solid fa-circle-question"></i> FAQ</a><?php endif; ?>
      <a href="#video"><i class="fa-solid fa-circle-play"></i> Video</a></nav>
    <div class="box"><h4>Share this project</h4><div class="share">
      <a href="https://pinterest.com/pin/create/button/?url=<?= $share ?>&media=<?= urlencode(img_abs($t['image'])) ?>&description=<?= $stitle ?>" target="_blank" rel="noopener nofollow" aria-label="Share on Pinterest"><i class="fa-brands fa-pinterest-p"></i></a>
      <a href="https://www.facebook.com/sharer/sharer.php?u=<?= $share ?>" target="_blank" rel="noopener nofollow" aria-label="Share on Facebook"><i class="fa-brands fa-facebook-f"></i></a>
      <a href="https://wa.me/?text=<?= $stitle ?>%20<?= $share ?>" target="_blank" rel="noopener nofollow" aria-label="Share on WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>
      <a href="mailto:?subject=<?= $stitle ?>&body=<?= $share ?>" aria-label="Share by email"><i class="fa-solid fa-envelope"></i></a>
      <button type="button" data-copy aria-label="Copy link"><i class="fa-solid fa-link"></i></button>
      <button type="button" data-print aria-label="Print"><i class="fa-solid fa-print"></i></button></div></div>
    <div class="box"><h4>Newsletter</h4><p class="muted" style="font-size:14px">New tutorials &amp; free patterns, twice a month.</p><?= newsletter('Tutorial sidebar', true) ?></div>
  </aside>
</div></section>
</article>

<section class="section section--tint"><div class="container">
  <div class="sec-head"><div><span class="eyebrow">Keep the inspiration going</span><h2>More projects to try</h2></div><a class="btn btn--ghost" href="<?= e(url('tutorials')) ?>">All tutorials <i class="fa-solid fa-arrow-right"></i></a></div>
  <div class="grid grid--3"><?php foreach ($related as $x) echo tutorial_card($x); ?></div>
</div></section>
<section class="section"><div class="container">
  <div class="sec-head"><div><span class="eyebrow">From the shop</span><h2>A pattern for your next project</h2></div><a class="btn btn--ghost" href="<?= e(url('shop')) ?>">Visit the shop <i class="fa-solid fa-arrow-right"></i></a></div>
  <div class="grid grid--4"><?php foreach (array_slice(active_products(), 0, 4) as $p) echo product_card($p); ?></div>
</div></section>
<?php layout_foot(); ?>
