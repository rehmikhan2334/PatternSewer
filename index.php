<?php
/* =========================================================
   PatternSewer — front controller (all pages are rendered here)
   Clean URLs: /tutorials, /tutorials/{slug}, /shop/{slug},
   /category/{slug}, /privacy-policy, /sitemap.xml ...
   ========================================================= */
declare(strict_types=1);

try {
    require __DIR__ . '/app/bootstrap.php';
} catch (Throwable $e) {
    http_response_code(500);
    error_log('PatternSewer: ' . $e->getMessage());
    echo '<!DOCTYPE html><meta charset="utf-8"><title>Setup needed</title><body style="font-family:system-ui;max-width:640px;margin:80px auto;padding:0 20px;line-height:1.6">'
       . '<h1>PatternSewer needs its database</h1><p>Couldn\'t connect to MySQL. Please:</p><ol><li>Create the database <b>patternsewer_db</b> and import <code>database/patternsewer.sql</code>.</li>'
       . '<li>Put your database user and password in <code>api/config.php</code>.</li></ol>'
       . (preg_match('/localhost|127\.0\.0\.1|github\.dev|gitpod/', $_SERVER['HTTP_HOST'] ?? '') ? '<p style="background:#fff3f3;border:1px solid #f5c2c2;padding:12px 16px;border-radius:10px"><b>Error:</b> ' . htmlspecialchars($e->getMessage()) . '</p><p>In Codespaces run: <code>bash .devcontainer/start.sh</code></p>' : '')
       . '</body>';
    exit;
}
require __DIR__ . '/app/layout.php';

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$path = trim(rawurldecode(substr($path, strlen(BASE) - 1)), '/');
if ($path === 'index.php' || strpos($path, 'index.php/') === 0) $path = trim(substr($path, 9), '/');
$seg = $path === '' ? [] : explode('/', $path);
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

/* Old .html links → new clean URLs (keeps SEO from the static version) */
if (preg_match('~^(index|tutorials|shop|free-patterns|supplies|about|contact|search|sitemap|cart|checkout|tutorial|product|category|policy)\.(html|php)$~', $path, $m) && $path !== 'index.php') {
    $map = ['index' => '', 'tutorial' => 'tutorials/' . ($_GET['slug'] ?? ''), 'product' => 'shop/' . ($_GET['slug'] ?? ''),
            'category' => 'category/' . ($_GET['c'] ?? ''), 'policy' => (string)($_GET['p'] ?? '')];
    $to = $map[$m[1]] ?? $m[1];
    $qs = $m[1] === 'search' && isset($_GET['q']) ? '?q=' . urlencode((string)$_GET['q']) : '';
    header('Location: ' . url(rtrim($to, '/')) . $qs, true, 301); exit;
}

const OLD_CATEGORY_SLUGS = ['hair-bows' => 'bundle-patterns', 'scrunchies' => 'quilted-patterns'];
$first = $seg[0] ?? '';
$policySlugs = array_column($D['policies'], 'slug');

switch (true) {
    case $first === '':                          render('home'); break;
    case $first === 'tutorials' && !isset($seg[1]): render('tutorials'); break;
    case $first === 'tutorials':                 render('tutorial', ['slug' => $seg[1]]); break;
    case $first === 'shop' && !isset($seg[1]):   render('shop'); break;
    case $first === 'shop':                      render('product', ['slug' => $seg[1]]); break;
    case $first === 'category' && isset($seg[1]) && isset(OLD_CATEGORY_SLUGS[$seg[1]]):   // renamed categories keep their old links working
        header('Location: ' . url('category/' . OLD_CATEGORY_SLUGS[$seg[1]]), true, 301); exit;
    case $first === 'category' && isset($seg[1]): render('category', ['slug' => $seg[1]]); break;
    case in_array($first, ['free-patterns', 'supplies', 'about', 'contact', 'search', 'sitemap', 'cart', 'checkout'], true) && count($seg) === 1:
        render($first); break;
    case in_array($first, $policySlugs, true) && count($seg) === 1: render('policy', ['slug' => $first]); break;
    case $first === 'subscribe' && $method === 'POST': render('subscribe'); break;
    case $first === 'download' && isset($seg[1]): render('download', ['slug' => $seg[1]]); break;
    case $path === 'sitemap.xml':                render('sitemap-xml'); break;
    case $path === 'robots.txt':                 render('robots'); break;
    case $first === 'admin':                     header('Location: ' . url('dashboard/'), true, 302); exit;
    default:                                     render('404');
}
