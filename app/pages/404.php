<?php http_response_code(404); layout_head(['title' => 'Page not found | ' . $S['siteName'], 'noindex' => true], '404', ''); ?>
<section class="section"><div class="container success">
  <div class="success__icon"><i class="fa-solid fa-scissors"></i></div>
  <h1>Oops — a dropped stitch.</h1>
  <p class="lead muted">This page has wandered off the sewing table. Let's get you back to something lovely.</p>
  <div class="hero__cta" style="justify-content:center"><a href="<?= e(url()) ?>" class="btn btn--primary">Back home</a><a href="<?= e(url('tutorials')) ?>" class="btn btn--ghost">Browse tutorials</a></div>
</div></section>
<?php layout_foot(); ?>
