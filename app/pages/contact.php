<?php
$errors = []; $old = ['name' => '', 'email' => '', 'subject' => '', 'message' => ''];
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    $old = array_map(fn($k) => (string)($_POST[$k] ?? ''), array_combine(array_keys($old), array_keys($old)));
    if (!csrf_ok()) $errors[] = 'Your session expired — please send the form again.';
    elseif (!empty($_POST['website'])) { flash('Thank you! Your note is on its way ♡'); redirect(url('contact')); } // honeypot
    elseif (!add_message($old['name'], $old['email'], $old['subject'], $old['message'])) $errors[] = 'Please fill in your name, a valid email and a message.';
    else { flash('Thank you! Your note is on its way to ' . $S['author'] . ' ♡'); redirect(url('contact') . '?sent=1'); }
}
layout_head(['page' => 'contact', 'jsonld' => [breadcrumb_ld([['Contact', null]]), ['@type' => 'ContactPage', 'name' => 'Contact ' . $S['siteName'], 'url' => abs_url('contact')]]], 'contact', 'contact');
?>
<section class="page-hero"><div class="container"><?= breadcrumb([['Contact', null]]) ?>
  <div class="reveal"><span class="eyebrow">A note for <?= e($S['author']) ?></span><h1>Let's talk <em class="hl">sewing</em></h1><p class="lead">A question, a kind note, or a pattern you need help with? I'd love to hear from you.</p></div>
</div></section>
<section class="section"><div class="container contact">
  <form class="form-card reveal reveal-l" method="post" action="<?= e(url('contact')) ?>">
    <?= csrf_field() ?>
    <?php if (isset($_GET['sent'])): ?><div class="note note--info" style="margin-top:0"><i class="fa-solid fa-circle-check"></i><div><b>Message sent.</b> Thank you — I'll reply within a few working days.</div></div><?php endif; ?>
    <?php foreach ($errors as $er): ?><div class="note" style="margin-top:0"><i class="fa-solid fa-triangle-exclamation"></i><div><?= e($er) ?></div></div><?php endforeach; ?>
    <div class="form-grid">
      <div><label for="cn">Your name</label><input class="input" id="cn" name="name" required autocomplete="name" value="<?= e($old['name']) ?>"></div>
      <div><label for="ce">Email address</label><input class="input" id="ce" name="email" type="email" required autocomplete="email" value="<?= e($old['email']) ?>"></div>
      <div class="full"><label for="cs">Subject</label><input class="input" id="cs" name="subject" required value="<?= e($old['subject']) ?>"></div>
      <div class="full"><label for="cm">Your message</label><textarea class="input" id="cm" name="message" required><?= e($old['message']) ?></textarea></div>
      <div class="hp" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></div>
      <div class="full"><p class="muted" style="font-size:14px;margin:0"><i class="fa-solid fa-shield-halved"></i> Your details are used to answer your message. <a href="<?= e(url('privacy-policy')) ?>" style="text-decoration:underline">Privacy Policy</a></p></div>
      <div class="full"><button class="btn btn--primary" type="submit">Send message <i class="fa-solid fa-paper-plane"></i></button></div>
    </div>
  </form>
  <div class="reveal reveal-r">
    <h2 class="h3" style="margin-bottom:20px">At the other end of the thread</h2>
    <div class="info-card"><i class="fa-solid fa-envelope"></i><div><b>Email</b><p><a href="mailto:<?= e($S['contactEmail']) ?>"><?= e($S['contactEmail']) ?></a></p></div></div>
    <div class="info-card"><i class="fa-regular fa-clock"></i><div><b>Reply time</b><p>Replies usually take a few working days.</p></div></div>
    <div class="info-card"><i class="fa-solid fa-receipt"></i><div><b>Order questions</b><p>Include your order reference — but never send card details.</p></div></div>
    <div class="info-card"><i class="fa-solid fa-scissors"></i><div><b>Sewing questions</b><p>Tell me which project you're making and which step has you puzzled.</p></div></div>
    <a href="<?= e(url('refund-policy')) ?>" class="link-arrow">Delivery &amp; order questions <i class="fa-solid fa-arrow-right"></i></a>
  </div>
</div></section>
<?php layout_foot(); ?>
