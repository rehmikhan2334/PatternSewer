<?php
/* =========================================================
   PatternSewer — reusable HTML partials
   ========================================================= */

/* Photo with an illustrated fabric swatch underneath (shows if the photo can't load) */
function art(array $item, string $cls = ''): string {
    static $patterns = ['dots', 'gingham', 'stripes', 'waves', 'cross', 'diamond'];
    $c = cat((string)($item['category'] ?? ''));
    $slug = (string)($item['slug'] ?? 'x');
    $seed = array_sum(array_map('ord', str_split($slug)));
    $p = $patterns[$seed % count($patterns)];
    $title = (string)($item['title'] ?? $item['name'] ?? '');
    $icon = $item['icon'] ?? $c['icon'];
    $img = !empty($item['image'])
        ? '<img class="art__photo" src="' . e(img_src($item['image'])) . '" alt="' . e($item['alt'] ?? $title) . '" loading="' . (!empty($item['eager']) ? 'eager' : 'lazy') . '" decoding="async" width="900" height="675" onload="this.parentNode.classList.add(\'art--photo-ok\')" onerror="this.remove()">'
        : '';
    return '<div class="art tone-' . e($c['tone']) . ' pat-' . $p . ' ' . e($cls) . '"' . ($img ? '' : ' role="img" aria-label="' . e($title) . '"') . '>'
        . '<span class="art__blob"></span><span class="art__ring"></span><i class="fa-solid ' . e($icon) . ' art__icon" aria-hidden="true"></i><span class="art__stitch"></span>'
        . $img . '</div>';
}

function tutorial_card(array $t): string {
    $c = cat($t['category']);
    $u = url('tutorials/' . $t['slug']);
    return '<article class="card tcard reveal">
      <a href="' . e($u) . '" class="card__media" aria-label="' . e($t['title']) . '">' . art($t) . '<span class="badge badge--' . strtolower($t['level']) . '">' . e($t['level']) . ' friendly</span></a>
      <div class="card__body">
        <a class="card__cat" href="' . e(url('category/' . $c['slug'])) . '"><i class="fa-solid ' . e($c['icon']) . '"></i> <span data-cat="' . e($c['slug']) . '" data-cat-field="name">' . e($c['name']) . '</span></a>
        <h3 class="card__title"><a href="' . e($u) . '">' . e($t['title']) . '</a></h3>
        <p class="card__text">' . e($t['excerpt']) . '</p>
        <div class="card__foot"><span class="meta"><i class="fa-regular fa-clock"></i> ' . fmt_time($t['time']) . ' project</span>
          <a class="link-arrow" href="' . e($u) . '">' . ($t['status'] === 'full' ? 'Read tutorial' : 'Read preview') . ' <i class="fa-solid fa-arrow-right"></i></a></div>
      </div></article>';
}

function product_card(array $p): string {
    $u = url('shop/' . $p['slug']);
    return '<article class="card pcard reveal">
      <a href="' . e($u) . '" class="card__media" aria-label="' . e($p['name']) . '">' . art($p) . '<span class="chip-pdf"><i class="fa-solid fa-file-pdf"></i> PDF pattern</span></a>
      <div class="card__body">
        <span class="badge badge--' . strtolower($p['level']) . ' badge--inline">' . e($p['level']) . '</span>
        <h3 class="card__title"><a href="' . e($u) . '">' . e($p['name']) . '</a></h3>
        <div class="card__foot"><span class="price">' . money($p['price']) . '</span>
          <button class="btn btn--sm btn--soft" type="button" data-add="' . e($p['slug']) . '" data-name="' . e($p['name']) . '"><i class="fa-solid fa-bag-shopping"></i> Add</button></div>
      </div></article>';
}

function newsletter(string $source, bool $compact = false): string {
    return '<form class="newsletter ' . ($compact ? 'newsletter--compact' : '') . '" method="post" action="' . e(url('subscribe')) . '" data-newsletter="' . e($source) . '">'
        . csrf_field() . '<input type="hidden" name="source" value="' . e($source) . '"><input type="hidden" name="back" value="' . e($_SERVER['REQUEST_URI'] ?? url()) . '">
      <div class="newsletter__row"><input type="email" name="email" required placeholder="Your email address" aria-label="Email address">
      <button class="btn btn--primary" type="submit">Count me in <i class="fa-solid fa-paper-plane"></i></button></div>
      <label class="consent"><input type="checkbox" required> I agree to receive sewing emails and can unsubscribe anytime. <a href="' . e(url('privacy-policy')) . '">Privacy Policy</a></label>
    </form>';
}

/* $items: [[label, url|null], ...] — also returns JSON-LD BreadcrumbList */
function breadcrumb(array $items): string {
    $h = '<nav class="crumbs" aria-label="Breadcrumb"><a href="' . e(url()) . '"><i class="fa-solid fa-house"></i> Home</a>';
    foreach ($items as [$l, $u]) $h .= '<i class="fa-solid fa-chevron-right"></i>' . ($u ? '<a href="' . e($u) . '">' . e($l) . '</a>' : '<span aria-current="page">' . e($l) . '</span>');
    return $h . '</nav>';
}
function breadcrumb_ld(array $items): array {
    $all = array_merge([['Home', url()]], $items);
    $list = [];
    foreach ($all as $i => [$l, $u]) $list[] = ['@type' => 'ListItem', 'position' => $i + 1, 'name' => $l, 'item' => $u ? abs_url(ltrim(preg_replace('~^index\.php/?~', '', substr($u, strlen(BASE))), '/')) : current_url()];
    return ['@type' => 'BreadcrumbList', 'itemListElement' => $list];
}
function current_url(): string {
    $path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
    $rel = ltrim(substr($path, strlen(BASE)), '/');
    if (strpos($rel, 'index.php') === 0) $rel = ltrim(substr($rel, 9), '/');
    return abs_url($rel);
}
