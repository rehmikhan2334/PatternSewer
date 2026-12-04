<?php
/* =========================================================
   PatternSewer — export the MySQL content as assets/js/data.js
   Used by the GitHub Pages build so the static demo dashboard
   starts with exactly the same data as the database.

     php tools/export-seed.php > assets/js/data.js
   ========================================================= */
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(403); exit('CLI only'); }

require __DIR__ . '/../app/data.php';

$admin = row('SELECT id FROM admins ORDER BY id LIMIT 1');
$_SESSION = ['admin_id' => (int)($admin['id'] ?? 0)];
$data = load_all(true);
/* The version only changes when the database content changes, so edits made in
   the demo dashboard are kept between deploys unless the real content was updated. */
$content = array_intersect_key($data, array_flip(['categories', 'tutorials', 'products', 'freePatterns', 'supplies', 'policies', 'slides']));
$data = ['version' => crc32(json_encode($content))] + $data;

echo "/* PatternSewer demo data — generated from the database by tools/export-seed.php */\n";
echo 'window.PS_SEED = ' . json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT) . ";\n";
