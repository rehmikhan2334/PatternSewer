<?php
/* =========================================================
   PatternSewer — REST-style JSON API (PHP + MySQLi)
   All requests: api/index.php?action=NAME
   Public:  bootstrap, subscribe, contact, order, view, download
   Admin:   login, logout, save_content, order_status, order_delete,
            message_read, message_delete, subscriber_delete, admin_update
   ========================================================= */
declare(strict_types=1);
require_once __DIR__ . '/db.php';

session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax',
    'secure' => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')]);
session_name('ps_admin');
session_start();

$action = $_GET['action'] ?? '';
$isAdmin = !empty($_SESSION['admin_id']);

function require_admin() {
    if (empty($_SESSION['admin_id'])) fail('Please log in first', 401);
}
function require_post() {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('POST required', 405);
}
function valid_email($e) { return (bool)filter_var($e, FILTER_VALIDATE_EMAIL); }
function today() { return date('Y-m-d'); }

try {
    switch ($action) {

    /* ---------------- PUBLIC ---------------- */
    case 'bootstrap':
        json_out(['ok' => true, 'admin' => $isAdmin, 'data' => load_all($isAdmin)]);

    case 'subscribe':
        require_post();
        $in = input();
        $email = str($in['email'] ?? '', 190);
        if (!valid_email($email)) fail('Please enter a valid email');
        q('INSERT IGNORE INTO subscribers (email, source, created_at) VALUES (?, ?, ?)', 'sss', [$email, str($in['source'] ?? 'Website', 60), today()]);
        json_out(['ok' => true]);

    case 'contact':
        require_post();
        $in = input();
        $name = str($in['name'] ?? '', 120); $email = str($in['email'] ?? '', 190);
        $subject = str($in['subject'] ?? '', 200); $message = str($in['message'] ?? '', 5000);
        if ($name === '' || !valid_email($email) || $message === '') fail('Please fill in all fields');
        q('INSERT INTO messages (name, email, subject, message, is_read, created_at) VALUES (?, ?, ?, ?, 0, ?)', 'sssss', [$name, $email, $subject, $message, today()]);
        notify('PatternSewer contact: ' . $subject, "From: $name <$email>\n\n$message", $email);
        json_out(['ok' => true]);

    case 'order':
        require_post();
        $in = input();
        $name = str($in['name'] ?? '', 120); $email = str($in['email'] ?? '', 190); $country = str($in['country'] ?? '', 80);
        $items = is_array($in['items'] ?? null) ? $in['items'] : [];
        if ($name === '' || !valid_email($email) || !$items) fail('Missing order details');
        $conn = db(); $conn->begin_transaction();
        $total = 0.0; $lines = [];
        foreach ($items as $it) {
            $slug = str($it[0] ?? '', 120); $qty = max(1, min(99, (int)($it[1] ?? 1)));
            $p = row('SELECT slug, name, price FROM products WHERE slug = ? AND active = 1', 's', [$slug]);
            if (!$p) continue;
            $lines[] = [$p['slug'], $p['name'], $qty, (float)$p['price']];
            $total += $qty * (float)$p['price'];
        }
        if (!$lines) { $conn->rollback(); fail('No valid patterns in this order'); }
        $next = (int)(row('SELECT COALESCE(MAX(id), 0) + 24032 AS n FROM orders')['n']);
        $orderNo = 'PS-' . $next;
        q('INSERT INTO orders (order_no, order_date, customer_name, email, country, total, status) VALUES (?, ?, ?, ?, ?, ?, "Processing")',
          'sssssd', [$orderNo, today(), $name, $email, $country, $total]);
        $oid = $conn->insert_id;
        foreach ($lines as [$slug, $pname, $qty, $price]) {
            q('INSERT INTO order_items (order_id, product_slug, product_name, qty, unit_price) VALUES (?, ?, ?, ?, ?)', 'issid', [$oid, $slug, $pname, $qty, $price]);
            q('UPDATE products SET sales = sales + ? WHERE slug = ?', 'is', [$qty, $slug]);
        }
        $cnt = (int)row('SELECT COUNT(*) AS c FROM customers')['c'];
        q('INSERT IGNORE INTO customers (code, name, email, country, joined) VALUES (?, ?, ?, ?, ?)', 'sssss', ['C-' . (1001 + $cnt), $name, $email, $country, today()]);
        $m = date('M');
        $r = row('SELECT id FROM revenue_monthly WHERE month_label = ? ORDER BY sort_order DESC LIMIT 1', 's', [$m]);
        if ($r) q('UPDATE revenue_monthly SET amount = amount + ? WHERE id = ?', 'di', [$total, (int)$r['id']]);
        else q('INSERT INTO revenue_monthly (month_label, amount, sort_order) VALUES (?, ?, (SELECT COALESCE(MAX(s.sort_order),0)+1 FROM (SELECT sort_order FROM revenue_monthly) s))', 'sd', [$m, $total]);
        $conn->commit();
        notify('New PatternSewer order ' . $orderNo, "Customer: $name <$email> ($country)\nTotal: $" . number_format($total, 2) . "\n\n" .
            implode("\n", array_map(fn($l) => "{$l[1]} x {$l[2]}", $lines)), $email);
        json_out(['ok' => true, 'order' => $orderNo, 'total' => $total]);

    case 'view':
        require_post();
        q('UPDATE tutorials SET views = views + 1 WHERE slug = ?', 's', [str(input()['slug'] ?? '', 120)]);
        json_out(['ok' => true]);

    case 'download':
        require_post();
        q('UPDATE free_patterns SET downloads = downloads + 1 WHERE slug = ?', 's', [str(input()['slug'] ?? '', 120)]);
        json_out(['ok' => true]);

    /* ---------------- ADMIN AUTH ---------------- */
    case 'login':
        require_post();
        $in = input();
        $login = strtolower(str($in['email'] ?? '', 190)); $pass = (string)($in['password'] ?? '');
        $a = row('SELECT * FROM admins WHERE LOWER(email) = ? OR LOWER(username) = ? LIMIT 1', 'ss', [$login, $login]);
        if (!$a || !password_verify($pass, $a['password_hash'])) { usleep(400000); fail('Incorrect email or password', 401); }
        session_regenerate_id(true);
        $_SESSION['admin_id'] = (int)$a['id'];
        q('UPDATE admins SET last_login = NOW() WHERE id = ?', 'i', [(int)$a['id']]);
        json_out(['ok' => true, 'name' => $a['name']]);

    case 'logout':
        $_SESSION = []; session_destroy();
        json_out(['ok' => true]);

    case 'me':
        json_out(['ok' => true, 'admin' => $isAdmin]);

    /* ---------------- ADMIN DATA ---------------- */
    case 'save_content':
        require_post(); require_admin();
        save_content(input());
        json_out(['ok' => true]);

    case 'order_status':
        require_post(); require_admin(); $in = input();
        $st = in_array($in['status'] ?? '', ['Processing', 'Completed', 'Refunded', 'Cancelled'], true) ? $in['status'] : 'Processing';
        q('UPDATE orders SET status = ? WHERE order_no = ?', 'ss', [$st, str($in['id'] ?? '', 40)]);
        json_out(['ok' => true]);

    case 'order_delete':
        require_post(); require_admin();
        q('DELETE FROM orders WHERE order_no = ?', 's', [str(input()['id'] ?? '', 40)]);
        json_out(['ok' => true]);

    case 'message_read':
        require_post(); require_admin(); $in = input();
        q('UPDATE messages SET is_read = ? WHERE id = ?', 'ii', [!empty($in['read']) ? 1 : 0, (int)($in['id'] ?? 0)]);
        json_out(['ok' => true]);

    case 'message_delete':
        require_post(); require_admin();
        q('DELETE FROM messages WHERE id = ?', 'i', [(int)(input()['id'] ?? 0)]);
        json_out(['ok' => true]);

    case 'subscriber_delete':
        require_post(); require_admin();
        q('DELETE FROM subscribers WHERE email = ?', 's', [str(input()['email'] ?? '', 190)]);
        json_out(['ok' => true]);

    case 'admin_update':
        require_post(); require_admin(); $in = input();
        $email = str($in['email'] ?? '', 190);
        if (!valid_email($email)) fail('Please enter a valid email');
        q('UPDATE admins SET email = ? WHERE id = ?', 'si', [$email, $_SESSION['admin_id']]);
        if (!empty($in['password'])) {
            if (strlen((string)$in['password']) < 6) fail('Use at least 6 characters');
            q('UPDATE admins SET password_hash = ? WHERE id = ?', 'si', [password_hash((string)$in['password'], PASSWORD_DEFAULT), $_SESSION['admin_id']]);
        }
        json_out(['ok' => true]);

    default:
        fail('Unknown action', 404);
    }
} catch (mysqli_sql_exception $e) {
    error_log('PatternSewer DB error: ' . $e->getMessage());
    fail('Database error — check api/config.php and that the SQL file was imported.', 500);
}

/* =========================================================
   Load everything in the same shape the front-end uses
   ========================================================= */
function load_all(bool $admin): array {
    $settings = [];
    foreach (rows('SELECT setting_key, setting_value FROM settings') as $s) $settings[$s['setting_key']] = $s['setting_value'];

    $d = ['settings' => $settings];
    $d['categories'] = array_map(fn($c) => ['slug' => $c['slug'], 'name' => $c['name'], 'short' => $c['short_name'], 'icon' => $c['icon'], 'tone' => $c['tone'], 'blurb' => $c['blurb']],
        rows('SELECT * FROM categories ORDER BY sort_order, id'));
    $d['tutorials'] = array_map(fn($t) => [
        'slug' => $t['slug'], 'title' => $t['title'], 'category' => $t['category_slug'], 'level' => $t['level'],
        'time' => (int)$t['time_minutes'], 'read' => (int)$t['read_minutes'], 'cost' => $t['cost'], 'size' => $t['size'],
        'status' => $t['status'], 'featured' => (bool)$t['featured'], 'views' => (int)$t['views'], 'image' => $t['image'],
        'excerpt' => $t['excerpt'], 'intro' => $t['intro'], 'materials' => jdec($t['materials']), 'steps' => jdec($t['steps']),
        'tips' => jdec($t['tips']), 'faq' => jdec($t['faq'])], rows('SELECT * FROM tutorials ORDER BY sort_order, id'));
    $d['products'] = array_map(fn($p) => [
        'slug' => $p['slug'], 'name' => $p['name'], 'category' => $p['category_slug'], 'level' => $p['level'],
        'price' => (float)$p['price'], 'pages' => (int)$p['pages'], 'featured' => (int)$p['featured'], 'active' => (bool)$p['active'],
        'sales' => (int)$p['sales'], 'tagline' => $p['tagline'], 'description' => $p['description'], 'image' => $p['image'],
        'included' => jdec($p['included'])], rows('SELECT * FROM products ORDER BY featured, id'));
    $d['freePatterns'] = array_map(fn($f) => ['slug' => $f['slug'], 'name' => $f['name'], 'category' => $f['category_slug'], 'status' => $f['status'],
        'file' => $f['file'], 'downloads' => (int)$f['downloads'], 'description' => $f['description']], rows('SELECT * FROM free_patterns ORDER BY sort_order, id'));
    $groups = rows('SELECT * FROM supply_groups ORDER BY sort_order, id');
    $items = rows('SELECT * FROM supply_items ORDER BY sort_order, id');
    $d['supplies'] = array_map(fn($g) => ['group' => $g['name'], 'icon' => $g['icon'],
        'items' => array_values(array_map(fn($i) => ['name' => $i['name'], 'text' => $i['text'], 'shop' => $i['shop'], 'image' => $i['image']],
            array_filter($items, fn($i) => (int)$i['group_id'] === (int)$g['id'])))], $groups);
    $d['policies'] = array_map(fn($p) => ['slug' => $p['slug'], 'title' => $p['title'], 'sections' => jdec($p['sections'])], rows('SELECT * FROM policies ORDER BY sort_order, id'));
    $d['slides'] = array_map(fn($s) => ['image' => $s['image'], 'eyebrow' => $s['eyebrow'], 'title' => $s['title'], 'text' => $s['text'],
        'cta' => [$s['cta_label'], $s['cta_url']], 'cta2' => $s['cta2_label'] ? [$s['cta2_label'], $s['cta2_url']] : null], rows('SELECT * FROM slides ORDER BY sort_order, id'));

    if ($admin) {
        $a = row('SELECT name, email FROM admins WHERE id = ?', 'i', [$_SESSION['admin_id']]);
        $d['settings']['adminEmail'] = $a['email'] ?? '';
        $d['customers'] = array_map(fn($c) => ['id' => $c['code'], 'name' => $c['name'], 'email' => $c['email'], 'country' => $c['country'], 'joined' => $c['joined']],
            rows('SELECT * FROM customers ORDER BY joined DESC, id DESC'));
        $oi = [];
        foreach (rows('SELECT order_id, product_slug, qty FROM order_items ORDER BY id') as $i) $oi[$i['order_id']][] = [$i['product_slug'], (int)$i['qty']];
        $d['orders'] = array_map(fn($o) => ['id' => $o['order_no'], 'date' => $o['order_date'], 'customer' => $o['customer_name'], 'email' => $o['email'],
            'country' => $o['country'], 'items' => $oi[$o['id']] ?? [], 'total' => (float)$o['total'], 'status' => $o['status']],
            rows('SELECT * FROM orders ORDER BY order_date DESC, id DESC'));
        $d['subscribers'] = array_map(fn($s) => ['email' => $s['email'], 'date' => $s['created_at'], 'source' => $s['source']], rows('SELECT * FROM subscribers ORDER BY created_at DESC, id DESC'));
        $d['messages'] = array_map(fn($m) => ['id' => (int)$m['id'], 'date' => $m['created_at'], 'name' => $m['name'], 'email' => $m['email'],
            'subject' => $m['subject'], 'message' => $m['message'], 'read' => (bool)$m['is_read']], rows('SELECT * FROM messages ORDER BY created_at DESC, id DESC'));
        $d['revenue'] = array_map(fn($r) => ['m' => $r['month_label'], 'v' => (float)$r['amount']], rows('SELECT * FROM revenue_monthly ORDER BY sort_order DESC, id DESC LIMIT 6'));
        $d['revenue'] = array_reverse($d['revenue']);
    } else {
        // never send private data to the public site
        $d['customers'] = []; $d['orders'] = []; $d['subscribers'] = []; $d['messages'] = []; $d['revenue'] = [];
    }
    return $d;
}

/* =========================================================
   Save site content from the dashboard (one transaction)
   ========================================================= */
function save_content(array $in): void {
    $conn = db(); $conn->begin_transaction();
    try {
        if (isset($in['settings']) && is_array($in['settings'])) {
            $allowed = ['siteName', 'tagline', 'author', 'contactEmail', 'formEmail', 'currency', 'announcement', 'siteUrl', 'keywords'];
            foreach ($allowed as $k) if (array_key_exists($k, $in['settings'])) {
                q('INSERT INTO settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)', 'ss', [$k, str($in['settings'][$k], 2000)]);
            }
        }
        if (isset($in['categories']) && is_array($in['categories'])) {
            q('DELETE FROM categories');
            foreach (array_values($in['categories']) as $i => $c)
                q('INSERT INTO categories (slug, name, short_name, icon, tone, blurb, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)', 'ssssssi',
                  [str($c['slug'] ?? '', 80), str($c['name'] ?? ''), str($c['short'] ?? '', 80), str($c['icon'] ?? '', 60), str($c['tone'] ?? 'violet', 20), str($c['blurb'] ?? '', 1000), $i]);
        }
        if (isset($in['tutorials']) && is_array($in['tutorials'])) {
            q('DELETE FROM tutorials');
            foreach (array_values($in['tutorials']) as $i => $t)
                q('INSERT INTO tutorials (slug, title, category_slug, level, time_minutes, read_minutes, cost, size, status, featured, views, image, excerpt, intro, materials, steps, tips, faq, sort_order)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', 'ssssiisssiisssssssi',
                  [str($t['slug'] ?? '', 120), str($t['title'] ?? ''), str($t['category'] ?? '', 80), str($t['level'] ?? 'Beginner', 20), (int)($t['time'] ?? 30), (int)($t['read'] ?? 5),
                   str($t['cost'] ?? '', 60), str($t['size'] ?? '', 80), ($t['status'] ?? '') === 'full' ? 'full' : 'preview', !empty($t['featured']) ? 1 : 0, (int)($t['views'] ?? 0),
                   str($t['image'] ?? '', 500), str($t['excerpt'] ?? '', 500), str($t['intro'] ?? '', 5000), jenc($t['materials'] ?? []), jenc($t['steps'] ?? []), jenc($t['tips'] ?? []), jenc($t['faq'] ?? []), $i]);
        }
        if (isset($in['products']) && is_array($in['products'])) {
            q('DELETE FROM products');
            foreach (array_values($in['products']) as $p)
                q('INSERT INTO products (slug, name, category_slug, level, price, pages, featured, active, sales, tagline, description, included, image)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', 'ssssdiiiissss',
                  [str($p['slug'] ?? '', 120), str($p['name'] ?? ''), str($p['category'] ?? '', 80), str($p['level'] ?? 'Beginner', 20), (float)($p['price'] ?? 0), (int)($p['pages'] ?? 1),
                   (int)($p['featured'] ?? 99), ($p['active'] ?? true) ? 1 : 0, (int)($p['sales'] ?? 0), str($p['tagline'] ?? ''), str($p['description'] ?? '', 3000), jenc($p['included'] ?? []), str($p['image'] ?? '', 500)]);
        }
        if (isset($in['freePatterns']) && is_array($in['freePatterns'])) {
            q('DELETE FROM free_patterns');
            foreach (array_values($in['freePatterns']) as $i => $f)
                q('INSERT INTO free_patterns (slug, name, category_slug, status, file, downloads, description, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', 'sssssisi',
                  [str($f['slug'] ?? '', 120), str($f['name'] ?? ''), str($f['category'] ?? '', 80), ($f['status'] ?? '') === 'free' ? 'free' : 'soon', str($f['file'] ?? '', 500), (int)($f['downloads'] ?? 0), str($f['description'] ?? '', 1000), $i]);
        }
        if (isset($in['supplies']) && is_array($in['supplies'])) {
            q('DELETE FROM supply_items'); q('DELETE FROM supply_groups');
            foreach (array_values($in['supplies']) as $gi => $g) {
                q('INSERT INTO supply_groups (name, icon, sort_order) VALUES (?, ?, ?)', 'ssi', [str($g['group'] ?? ''), str($g['icon'] ?? '', 60), $gi]);
                $gid = db()->insert_id;
                foreach (array_values($g['items'] ?? []) as $ii => $it)
                    q('INSERT INTO supply_items (group_id, name, text, shop, image, sort_order) VALUES (?, ?, ?, ?, ?, ?)', 'issssi',
                      [$gid, str($it['name'] ?? ''), str($it['text'] ?? '', 1000), str($it['shop'] ?? 'Amazon', 60), str($it['image'] ?? '', 500), $ii]);
            }
        }
        if (isset($in['policies']) && is_array($in['policies'])) {
            q('DELETE FROM policies');
            foreach (array_values($in['policies']) as $i => $p)
                q('INSERT INTO policies (slug, title, sections, sort_order) VALUES (?, ?, ?, ?)', 'sssi', [str($p['slug'] ?? '', 120), str($p['title'] ?? ''), jenc($p['sections'] ?? []), $i]);
        }
        if (isset($in['slides']) && is_array($in['slides'])) {
            q('DELETE FROM slides');
            foreach (array_values($in['slides']) as $i => $s)
                q('INSERT INTO slides (image, eyebrow, title, text, cta_label, cta_url, cta2_label, cta2_url, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', 'ssssssssi',
                  [str($s['image'] ?? '', 500), str($s['eyebrow'] ?? ''), str($s['title'] ?? '', 500), str($s['text'] ?? '', 1000),
                   str($s['cta'][0] ?? ''), str($s['cta'][1] ?? ''), str($s['cta2'][0] ?? ''), str($s['cta2'][1] ?? ''), $i]);
        }
        $conn->commit();
    } catch (Throwable $e) {
        $conn->rollback();
        throw $e;
    }
}

/* Email the site owner (uses PHP mail(); works on most shared hosting) */
function notify(string $subject, string $body, string $replyTo = ''): void {
    $to = row("SELECT setting_value AS v FROM settings WHERE setting_key = 'formEmail'")['v'] ?? '';
    if (!$to || !valid_email($to) || !function_exists('mail')) return;
    $headers = "Content-Type: text/plain; charset=utf-8\r\n";
    if ($replyTo && valid_email($replyTo)) $headers .= "Reply-To: $replyTo\r\n";
    @mail($to, $subject, $body, $headers);
}
