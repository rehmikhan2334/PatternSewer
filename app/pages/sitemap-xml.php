<?php
header('Content-Type: application/xml; charset=utf-8');
$u = [];
$add = function ($path, $pri, $freq, $mod = null, $img = null) use (&$u) { $u[] = [abs_url($path), $pri, $freq, $mod ?: date('Y-m-d'), $img]; };
$add('', '1.0', 'weekly');
foreach (['tutorials' => '0.9', 'shop' => '0.9', 'free-patterns' => '0.9', 'supplies' => '0.7', 'about' => '0.6', 'contact' => '0.5', 'sitemap' => '0.3'] as $p => $pr) $add($p, $pr, 'weekly');
foreach ($D['tutorials'] as $t) $add('tutorials/' . $t['slug'], '0.8', 'monthly', substr((string)$t['updated'], 0, 10), $t['image'] ? [img_abs($t['image']), $t['title']] : null);
foreach (active_products() as $p) $add('shop/' . $p['slug'], '0.8', 'monthly', substr((string)$p['updated'], 0, 10), $p['image'] ? [img_abs($p['image']), $p['name']] : null);
foreach ($D['categories'] as $c) $add('category/' . $c['slug'], '0.7', 'weekly');
foreach ($D['policies'] as $p) $add($p['slug'], '0.3', 'yearly');
echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">' . "\n";
foreach ($u as [$loc, $pri, $freq, $mod, $img]) {
    echo '  <url><loc>' . e($loc) . '</loc><lastmod>' . e($mod) . '</lastmod><changefreq>' . $freq . '</changefreq><priority>' . $pri . '</priority>';
    if ($img) echo '<image:image><image:loc>' . e($img[0]) . '</image:loc><image:title>' . e($img[1]) . '</image:title></image:image>';
    echo "</url>\n";
}
echo "</urlset>\n";
