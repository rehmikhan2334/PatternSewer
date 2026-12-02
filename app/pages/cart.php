<?php layout_head(['page' => 'cart', 'noindex' => true], 'cart', 'shop'); ?>
<section class="page-hero"><div class="container"><?= breadcrumb([['Shop', url('shop')], ['Your bag', null]]) ?><span class="eyebrow">Almost there</span><h1>Your <em class="hl">bag</em></h1></div></section>
<section class="section"><div class="container" id="cartWrap"><div class="empty"><i class="fa-solid fa-spinner fa-spin"></i>Loading your bag…</div></div></section>
<?php layout_foot(); ?>
