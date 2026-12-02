<?php
/* =========================================================
   PatternSewer — database settings
   Change these to match the database you created on your
   hosting (Hostinger / cPanel / XAMPP).
   ========================================================= */
define('DB_HOST', 'localhost');
define('DB_USER', 'root');          // e.g. u123456789_patternsewer
define('DB_PASS', '');              // your database password
define('DB_NAME', 'patternsewer_db');
define('DB_PORT', 3306);

/* Optional: a local file that overrides the values above
   (handy so your real password never goes to GitHub). */
if (file_exists(__DIR__ . '/config.local.php')) {
    require __DIR__ . '/config.local.php';
}
