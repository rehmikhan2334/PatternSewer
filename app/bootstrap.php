<?php
/* =========================================================
   PatternSewer — site bootstrap: session, data, helpers
   ========================================================= */
declare(strict_types=1);
require_once __DIR__ . '/data.php';

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax',
        'secure' => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')]);
    session_name('ps_admin');
    session_start();
}
if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(16));

/* Base path, e.g. "/" or "/patternsewer/" when the site lives in a folder */
$__base = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/')), '/') . '/';
define('BASE', $__base === '//' ? '/' : $__base);

/* Load all public content once per request */
$D = load_all(false);
$S = $D['settings'];

/* ---------------- helpers ---------------- */
function e($s): string { return htmlspecialchars((string)($s ?? ''), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
/* Clean URLs need .htaccess (mod_rewrite). If it isn't active (e.g. XAMPP with
   AllowOverride None) links fall back to /index.php/page, which always works. */
define('REWRITE', (bool)(getenv('PS_REWRITE') ?: ($_SERVER['PS_REWRITE'] ?? ($_SERVER['REDIRECT_PS_REWRITE'] ?? ''))));
define('ROUTE_BASE', REWRITE ? BASE : BASE . 'index.php/');
function url(string $path = ''): string {
    $path = ltrim($path, '/');
    if ($path === '' || preg_match('~^(assets|api|dashboard|phpmyadmin)(/|$)~', $path)) return BASE . $path;
    return ROUTE_BASE . $path;
}
function asset(string $path): string {
    $f = __DIR__ . '/../assets/' . $path;
    return url('assets/' . $path) . (is_file($f) ? '?v=' . filemtime($f) : '');
}
function site_url(): string {
    global $S;
    if (!empty($S['siteUrl'])) return rtrim($S['siteUrl'], '/') . '/';
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    return ($https ? 'https' : 'http') . '://' . ($_SERVER['HTTP_HOST'] ?? 'localhost') . BASE;
}
function abs_url(string $path = ''): string { return site_url() . ltrim($path, '/'); }
function money($n): string { return '$' . number_format((float)$n, 2); }
function fmt_time(int $m): string {
    if ($m >= 60) return $m % 60 ? intdiv($m, 60) . ' h ' . ($m % 60) . ' min' : intdiv($m, 60) . ' h';
    return $m . ' min';
}
function audience(string $c): string { return ['women' => 'Women', 'kids' => 'Kids', 'men' => 'Men'][$c] ?? 'Everyone'; }
function cat(string $slug): array {
    global $D;
    foreach ($D['categories'] as $c) if ($c['slug'] === $slug) return $c;
    return ['slug' => $slug, 'name' => ucfirst($slug), 'short' => ucfirst($slug), 'icon' => 'fa-shapes', 'tone' => 'violet', 'blurb' => ''];
}
function find_by(array $list, string $key, string $val): ?array {
    foreach ($list as $x) if (($x[$key] ?? null) === $val) return $x;
    return null;
}
function active_products(): array {
    global $D;
    $p = array_values(array_filter($D['products'], fn($x) => $x['active']));
    usort($p, fn($a, $b) => ($a['featured'] ?: 99) <=> ($b['featured'] ?: 99));
    return $p;
}
/* Use a local copy of an image if it was downloaded into assets/img/remote/ */
function img_src(?string $src): string {
    $src = (string)$src;
    if ($src === '') return '';
    if (preg_match('~^https?://~', $src)) {
        $local = 'img/remote/' . basename(parse_url($src, PHP_URL_PATH));
        if (is_file(__DIR__ . '/../assets/' . $local)) return url('assets/' . $local);
        return $src;
    }
    return url($src);
}
function csrf_field(): string { return '<input type="hidden" name="csrf" value="' . e($_SESSION['csrf']) . '">'; }
function csrf_ok(): bool { return hash_equals($_SESSION['csrf'] ?? '', (string)($_POST['csrf'] ?? '')); }
function redirect(string $to): void { header('Location: ' . $to, true, 303); exit; }
function flash(?string $msg = null, string $type = 'ok') {
    if ($msg !== null) { $_SESSION['flash'] = [$msg, $type]; return null; }
    $f = $_SESSION['flash'] ?? null; unset($_SESSION['flash']); return $f;
}
function plain(string $html): string { return trim(preg_replace('/\s+/', ' ', strip_tags($html))); }
function excerpt(string $s, int $n = 158): string { $s = plain($s); return mb_strlen($s) > $n ? rtrim(mb_substr($s, 0, $n - 1)) . '…' : $s; }
function page_seo(string $key): array {
    global $D;
    foreach ($D['pageSeo'] as $p) if ($p['key'] === $key) return $p;
    return [];
}
function render(string $page, array $vars = []): void {
    global $D, $S;
    extract($vars);
    require __DIR__ . '/pages/' . $page . '.php';
}

function site_search(string $q): array {
    global $D;
    $hit = fn(...$f) => (bool)array_filter($f, fn($x) => stripos((string)$x, $q) !== false);
    $out = [];
    foreach ($D['tutorials'] as $t) if ($hit($t['title'], $t['excerpt'], cat($t['category'])['name'])) $out[] = ['type' => 'Tutorial', 'title' => $t['title'], 'text' => $t['excerpt'], 'url' => url('tutorials/' . $t['slug']), 'icon' => 'fa-book-open'];
    foreach (active_products() as $p) if ($hit($p['name'], $p['description'], cat($p['category'])['name'])) $out[] = ['type' => 'Pattern · ' . money($p['price']), 'title' => $p['name'], 'text' => $p['description'], 'url' => url('shop/' . $p['slug']), 'icon' => 'fa-file-pdf'];
    foreach ($D['freePatterns'] as $f) if ($hit($f['name'], $f['description'])) $out[] = ['type' => 'Free pattern', 'title' => $f['name'], 'text' => $f['description'], 'url' => url('free-patterns'), 'icon' => 'fa-gift'];
    foreach ($D['supplies'] as $g) foreach ($g['items'] as $i) if ($hit($i['name'], $i['text'], $g['group'])) $out[] = ['type' => 'Supplies · ' . $g['group'], 'title' => $i['name'], 'text' => $i['text'], 'url' => url('supplies'), 'icon' => $g['icon']];
    foreach ($D['categories'] as $c) if ($hit($c['name'])) $out[] = ['type' => 'Category', 'title' => $c['name'], 'text' => $c['blurb'], 'url' => url('category/' . $c['slug']), 'icon' => $c['icon']];
    return $out;
}
/* Internal path or full URL from the dashboard → link */
function href(string $u): string { return preg_match('~^(https?:|mailto:|tel:|#)~', $u) ? $u : url(preg_replace('/\.html$/', '', $u)); }

/* Header / footer content (editable in Dashboard → Settings, with defaults) */
function layout_defaults(): array { static $d = null; return $d ??= require __DIR__ . '/layout-defaults.php'; }
function opt(string $key): string {
    global $S;
    $v = trim((string)($S[$key] ?? ''));
    return $v !== '' ? $v : (string)(layout_defaults()[$key] ?? '');
}
/* "Label | url" lines → [[label, url, path, children]]
   A line starting with "-" is a dropdown item under the link above it. */
function menu_items(string $key): array {
    $out = [];
    foreach (preg_split('/\r\n|\r|\n/', opt($key)) as $line) {
        if (trim($line) === '') continue;
        $child = (bool)preg_match('/^\s*-\s*/', $line);
        $line = preg_replace('/^\s*-\s*/', '', $line);
        [$label, $link] = array_map('trim', array_pad(explode('|', $line, 2), 2, ''));
        if ($label === '') continue;
        $item = [$label, $link === '' ? '#' : $link, trim(preg_replace('/\.html$/', '', $link), '/'), []];
        if ($child && $out) $out[count($out) - 1][3][] = $item; else $out[] = $item;
    }
    return $out;
}
/* Same menu as a flat list (footer, sitemap) */
function menu_flat(string $key): array {
    $flat = [];
    foreach (menu_items($key) as $m) { if ($m[1] !== '#') $flat[] = $m; foreach ($m[3] as $c) $flat[] = $c; }
    return $flat;
}

require __DIR__ . '/partials.php';
require __DIR__ . '/seo.php';
