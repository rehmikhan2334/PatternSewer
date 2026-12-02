<?php
/* =========================================================
   PatternSewer — database settings
   Change these to match the database you created on your
   hosting (Hostinger / cPanel / XAMPP).
   ========================================================= */

/* Optional local override (created by .devcontainer/start.sh,
   never committed) — lets Codespaces use its own DB user. */
if (file_exists(__DIR__ . '/config.local.php')) {
    require __DIR__ . '/config.local.php';
}

defined('DB_HOST') || define('DB_HOST', 'localhost');
defined('DB_USER') || define('DB_USER', 'root');          // e.g. u123456789_patternsewer
defined('DB_PASS') || define('DB_PASS', '');              // your database password
defined('DB_NAME') || define('DB_NAME', 'patternsewer_db');
defined('DB_PORT') || define('DB_PORT', 3306);
