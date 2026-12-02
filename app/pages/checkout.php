<?php layout_head(['page' => 'checkout', 'noindex' => true], 'checkout', 'shop'); ?>
<section class="page-hero"><div class="container"><?= breadcrumb([['Your bag', url('cart')], ['Checkout', null]]) ?><span class="eyebrow"><i class="fa-solid fa-lock"></i> Secure checkout</span><h1>Checkout</h1></div></section>
<section class="section"><div class="container" id="coWrap">
  <div class="cart">
    <form class="form-card" id="coForm">
      <h2 class="h3">Your details</h2>
      <div class="form-grid">
        <div><label for="kn">Full name</label><input class="input" id="kn" name="name" required autocomplete="name"></div>
        <div><label for="ke">Email for your files</label><input class="input" id="ke" name="email" type="email" required autocomplete="email"></div>
        <div class="full"><label for="kc">Country</label><select class="select input" id="kc" name="country" required><option value="">Select…</option><?php foreach (['Pakistan', 'United States', 'United Kingdom', 'Canada', 'Australia', 'UAE', 'Saudi Arabia', 'India', 'Germany', 'France', 'Other'] as $x): ?><option><?= $x ?></option><?php endforeach; ?></select></div>
        <div class="full"><div class="note note--info" style="margin:0"><i class="fa-solid fa-circle-info"></i><div><b>Demo checkout.</b> Payments aren't connected yet, so no card is needed and nothing is charged.</div></div></div>
        <div class="full"><label class="consent"><input type="checkbox" required> I agree to the <a href="<?= e(url('terms')) ?>">Terms</a> and <a href="<?= e(url('pattern-license')) ?>">Pattern License</a>, and understand digital files are non-returnable.</label></div>
        <div class="full"><button class="btn btn--primary btn--block" type="submit"><i class="fa-solid fa-lock"></i> Place order</button></div>
      </div>
    </form>
    <aside class="box summary"><h2 class="h3">Order summary</h2><div id="coSummary"></div></aside>
  </div>
</div></section>
<?php layout_foot(['no_newsletter' => true]); ?>
