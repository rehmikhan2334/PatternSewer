<?php
/* =========================================================
   PatternSewer — REST-style JSON API (PHP + MySQLi)
   All requests: api/index.php?action=NAME
   Public:  bootstrap, subscribe, contact, order, view, download
   Admin:   login, logout, save_content, order_status, order_delete,
            message_read, message_delete, subscriber_delete, admin_update
   ========================================================= */
declare(strict_types=1);
require_once __DIR__ . '/../app/data.php';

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
        add_subscriber($email, str($in['source'] ?? 'Website', 60));
        json_out(['ok' => true]);

    case 'contact':
        require_post();
        $in = input();
        $name = str($in['name'] ?? '', 120); $email = str($in['email'] ?? '', 190);
        $subject = str($in['subject'] ?? '', 200); $message = str($in['message'] ?? '', 5000);
        if ($name === '' || !valid_email($email) || $message === '') fail('Please fill in all fields');
        add_message($name, $email, $subject, $message);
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
