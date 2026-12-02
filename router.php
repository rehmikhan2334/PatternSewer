<?php
/* For PHP's built-in server only (Codespaces / local testing):
     php -S 0.0.0.0:8000 router.php
   Real files are served directly; everything else goes to index.php. */
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if (preg_match('~^/(app|database)(/|$)~', $path)) { http_response_code(403); exit('Forbidden'); }
$file = __DIR__ . $path;
if ($path !== '/' && is_file($file)) return false;
if (is_dir($file) && is_file(rtrim($file, '/') . '/index.php')) {
    if (substr($path, -1) !== '/') { header('Location: ' . $path . '/'); exit; }
    $_SERVER['SCRIPT_NAME'] = rtrim($path, '/') . '/index.php';
    require rtrim($file, '/') . '/index.php'; return true;
}
$_SERVER['SCRIPT_NAME'] = '/index.php';
require __DIR__ . '/index.php';
