<?php
/* =========================================================
   PatternSewer — server-side SEO
   Every page passes its SEO data to layout_head(); values saved
   in the dashboard (page SEO / item SEO fields) take priority.
   ========================================================= */

function seo_meta(array $o): string {
    global $S;
    if (!empty($o['page'])) {
        $p = page_seo($o['page']);
        foreach (['seoTitle' => 'title', 'metaDescription' => 'description', 'metaKeywords' => 'keywords', 'ogImage' => 'image'] as $from => $to)
            if (!empty($p[$from])) $o[$to] = $p[$from];
    }
    $title = $o['title'] ?? ($S['siteName'] . ' | ' . $S['tagline']);
    $desc = excerpt($o['description'] ?? $S['tagline'], 160);
    $kw = trim(implode(', ', array_filter([$o['keywords'] ?? '', empty($o['keywords']) ? ($S['keywords'] ?? '') : ''])), ', ');
    $img = img_abs($o['image'] ?? '') ?: img_abs($S['ogImage'] ?? '');
    $canon = $o['canonical'] ?? current_url();
    $type = $o['type'] ?? 'website';
    $robots = !empty($o['noindex']) ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1';

    $h = [];
    $h[] = '<title>' . e($title) . '</title>';
    $h[] = '<meta name="description" content="' . e($desc) . '">';
    if ($kw) $h[] = '<meta name="keywords" content="' . e($kw) . '">';
    $h[] = '<meta name="robots" content="' . $robots . '">';
    $h[] = '<meta name="author" content="' . e($S['author'] ?: $S['siteName']) . '">';
    $h[] = '<link rel="canonical" href="' . e($canon) . '">';
    $h[] = '<meta property="og:site_name" content="' . e($S['siteName']) . '">';
    $h[] = '<meta property="og:locale" content="en_US">';
    $h[] = '<meta property="og:type" content="' . e($type) . '">';
    $h[] = '<meta property="og:title" content="' . e($title) . '">';
    $h[] = '<meta property="og:description" content="' . e($desc) . '">';
    $h[] = '<meta property="og:url" content="' . e($canon) . '">';
    if ($img) { $h[] = '<meta property="og:image" content="' . e($img) . '">'; $h[] = '<meta property="og:image:alt" content="' . e($title) . '">'; }
    if (!empty($o['price'])) { $h[] = '<meta property="product:price:amount" content="' . e(number_format((float)$o['price'], 2, '.', '')) . '">'; $h[] = '<meta property="product:price:currency" content="USD">'; }
    $h[] = '<meta name="twitter:card" content="summary_large_image">';
    if (!empty($S['twitterHandle'])) $h[] = '<meta name="twitter:site" content="' . e($S['twitterHandle']) . '">';
    $h[] = '<meta name="twitter:title" content="' . e($title) . '">';
    $h[] = '<meta name="twitter:description" content="' . e($desc) . '">';
    if ($img) $h[] = '<meta name="twitter:image" content="' . e($img) . '">';
    if (!empty($S['googleVerification'])) $h[] = '<meta name="google-site-verification" content="' . e($S['googleVerification']) . '">';
    if (!empty($S['bingVerification'])) $h[] = '<meta name="msvalidate.01" content="' . e($S['bingVerification']) . '">';
    if (!empty($o['prev'])) $h[] = '<link rel="prev" href="' . e($o['prev']) . '">';
    if (!empty($o['next'])) $h[] = '<link rel="next" href="' . e($o['next']) . '">';

    // Structured data: site-wide + page-specific
    $ld = [
        ['@type' => 'Organization', '@id' => abs_url('#org'), 'name' => $S['siteName'], 'url' => abs_url(), 'logo' => abs_url('assets/img/favicon.svg'),
         'email' => $S['contactEmail'], 'slogan' => $S['tagline'], 'sameAs' => array_values(array_filter([$S['instagram'] ?? '', $S['pinterest'] ?? '', $S['youtube'] ?? '', $S['tiktok'] ?? ''], fn($x) => $x && $x !== '#'))],
        ['@type' => 'WebSite', '@id' => abs_url('#website'), 'name' => $S['siteName'], 'url' => abs_url(), 'publisher' => ['@id' => abs_url('#org')],
         'potentialAction' => ['@type' => 'SearchAction', 'target' => ['@type' => 'EntryPoint', 'urlTemplate' => abs_url('search') . '?q={search_term_string}'], 'query-input' => 'required name=search_term_string']],
    ];
    foreach ($o['jsonld'] ?? [] as $x) $ld[] = $x;
    $h[] = '<script type="application/ld+json">' . json_encode(['@context' => 'https://schema.org', '@graph' => $ld], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . '</script>';

    if (!empty($S['gaId'])) {
        $h[] = '<script async src="https://www.googletagmanager.com/gtag/js?id=' . e($S['gaId']) . '"></script>';
        $h[] = "<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config'," . json_encode($S['gaId']) . ");</script>";
    }
    return implode("\n", $h);
}

function img_abs(?string $src): string {
    $src = img_src($src);
    if ($src === '') return '';
    return preg_match('~^https?://~', $src) ? $src : rtrim(site_url(), '/') . '/' . ltrim(substr($src, strlen(BASE)), '/');
}
