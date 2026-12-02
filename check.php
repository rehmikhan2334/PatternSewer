<?php
/* =========================================================
   PatternSewer — setup check  (open: /check.php)
   Shows what is working and what is missing on this server.
   Only available on localhost / Codespaces.
   ========================================================= */
$host = $_SERVER['HTTP_HOST'] ?? '';
if (!preg_match('/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$|github\.dev$|gitpod\.io$/', $host)) { http_response_code(404); exit('Not found'); }

$checks = [];
$ok = fn($label, $pass, $help = '') => $GLOBALS['checks'][] = [$label, $pass, $help];

$ok('PHP version 7.4 or newer (you have ' . PHP_VERSION . ')', version_compare(PHP_VERSION, '7.4', '>='), 'Update XAMPP / PHP.');
$ok('PHP extension: mysqli', extension_loaded('mysqli'), 'In C:\\xampp\\php\\php.ini remove the ; in front of extension=mysqli, then restart Apache.');
$ok('PHP extension: mbstring', extension_loaded('mbstring'), 'In php.ini remove the ; in front of extension=mbstring, then restart Apache.');
$ok('PHP extension: json', function_exists('json_encode'));

$rewrite = getenv('PS_REWRITE') ?: ($_SERVER['PS_REWRITE'] ?? ($_SERVER['REDIRECT_PS_REWRITE'] ?? ''));
$ok('.htaccess clean URLs active (optional)', (bool)$rewrite,
    'Not required — links automatically use index.php/page. For clean URLs: in C:\\xampp\\apache\\conf\\httpd.conf enable "LoadModule rewrite_module" and set "AllowOverride All" for htdocs, then restart Apache.');
$ok('.htaccess file present', is_file(__DIR__ . '/.htaccess'), 'Copy the .htaccess file from GitHub into this folder.');

$dbOk = false; $tables = 0; $dbErr = '';
if (extension_loaded('mysqli')) {
    require __DIR__ . '/api/config.php';
    mysqli_report(MYSQLI_REPORT_OFF);
    $c = @new mysqli(DB_HOST, DB_USER, DB_PASS, '', DB_PORT);
    if ($c->connect_errno) $dbErr = $c->connect_error;
    else {
        $ok('Connect to MySQL as "' . DB_USER . '"@' . DB_HOST, true);
        $dbOk = (bool)$c->select_db(DB_NAME);
        $ok('Database "' . DB_NAME . '" exists', $dbOk, 'phpMyAdmin → New → create "' . DB_NAME . '" (utf8mb4_unicode_ci).');
        if ($dbOk) {
            $r = $c->query("SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = '" . $c->real_escape_string(DB_NAME) . "'");
            $tables = (int)$r->fetch_row()[0];
            $ok("Tables imported ($tables of 17)", $tables >= 17, 'phpMyAdmin → select ' . DB_NAME . ' → Import → database/patternsewer.sql → Go.');
            if ($tables >= 17) {
                $n = (int)$c->query('SELECT COUNT(*) FROM tutorials')->fetch_row()[0];
                $ok("Demo content loaded ($n tutorials)", $n > 0, 'Re-import database/patternsewer.sql.');
            }
        }
    }
    if ($dbErr) $ok('Connect to MySQL as "' . DB_USER . '"@' . DB_HOST, false, 'Error: ' . $dbErr . ' — start MySQL in the XAMPP Control Panel and check api/config.php (XAMPP: user root, empty password).');
}
$all = !array_filter($checks, fn($c) => !$c[1] && strpos($c[0], 'optional') === false);
$base = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])), '/') . '/';
$home = $rewrite ? $base : $base . 'index.php/';
?>
<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>PatternSewer setup check</title>
<style>body{font-family:system-ui,Segoe UI,sans-serif;background:#faf8f6;color:#141226;max-width:820px;margin:40px auto;padding:0 20px;line-height:1.5}h1{font-size:28px}.c{display:flex;gap:14px;padding:14px 18px;border-radius:14px;background:#fff;border:1px solid #ece8f2;margin:10px 0}.c b{display:block}.i{font-size:20px}.h{color:#6b6880;font-size:14px;margin-top:4px}.ok{border-left:5px solid #22b3a6}.no{border-left:5px solid #ec6a7d}.opt{border-left:5px solid #f2b54a}.btn{display:inline-block;margin:6px 8px 0 0;padding:12px 20px;border-radius:99px;background:#5434c9;color:#fff;text-decoration:none;font-weight:700}.btn.g{background:#fff;color:#5434c9;border:2px solid #5434c9}</style></head><body>
<h1>✂️ PatternSewer — setup check</h1>
<p><?= $all ? '<b style="color:#0c8a7f">Everything needed is working.</b>' : '<b style="color:#d63b3b">Fix the red items below, then reload this page.</b>' ?></p>
<?php foreach ($checks as [$l, $p, $h]): $cls = $p ? 'ok' : (strpos($l, 'optional') !== false ? 'opt' : 'no'); ?>
<div class="c <?= $cls ?>"><span class="i"><?= $p ? '✅' : ($cls === 'opt' ? '⚠️' : '❌') ?></span><div><b><?= htmlspecialchars($l) ?></b><?php if (!$p && $h): ?><div class="h"><?= htmlspecialchars($h) ?></div><?php endif; ?></div></div>
<?php endforeach; ?>
<p style="margin-top:24px">
  <a class="btn" href="<?= htmlspecialchars($base) ?>">Open website</a>
  <a class="btn g" href="<?= htmlspecialchars($home) ?>tutorials">Test a page (Tutorials)</a>
  <a class="btn g" href="<?= htmlspecialchars($base) ?>dashboard/">Admin dashboard</a>
</p>
</body></html>
