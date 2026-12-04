<?php
/* =========================================================
   PatternSewer — shared data layer (used by the site + API)
   ========================================================= */
require_once __DIR__ . '/../api/db.php';

function valid_email($e) { return (bool)filter_var($e, FILTER_VALIDATE_EMAIL); }
function today() { return date('Y-m-d'); }

const SEO_FIELDS = ['seoTitle' => 'seo_title', 'metaDescription' => 'meta_description', 'metaKeywords' => 'meta_keywords'];
const SETTING_KEYS = ['siteName', 'tagline', 'author', 'contactEmail', 'formEmail', 'currency', 'announcement', 'siteUrl', 'keywords',
    'ogImage', 'googleVerification', 'bingVerification', 'gaId', 'twitterHandle', 'instagram', 'pinterest', 'youtube', 'tiktok',
    // header & footer (Dashboard → Settings)
    'logoText1', 'logoText2', 'logoIcon', 'headerMenu', 'headerCtaLabel', 'headerCtaUrl', 'nlBandTitle', 'nlBandText',
    'footerAbout', 'footerCatTitle', 'footerMenuTitle', 'footerMenu', 'footerPolicyTitle', 'footerNlTitle', 'footerNlText', 'footerNote', 'footerCopyright'];

function seo_of(array $row): array {
    $o = [];
    foreach (SEO_FIELDS as $js => $col) $o[$js] = (string)($row[$col] ?? '');
    return $o;
}

/* Load everything in the shape the front-end + dashboard use */
function load_all(bool $admin): array {
    $settings = array_fill_keys(SETTING_KEYS, '');
    foreach (rows('SELECT setting_key, setting_value FROM settings') as $s) $settings[$s['setting_key']] = $s['setting_value'];

    $d = ['settings' => $settings];
    $d['categories'] = array_map(fn($c) => ['slug' => $c['slug'], 'name' => $c['name'], 'short' => $c['short_name'], 'icon' => $c['icon'], 'tone' => $c['tone'], 'blurb' => $c['blurb']] + seo_of($c),
        rows('SELECT * FROM categories ORDER BY sort_order, id'));
    $d['tutorials'] = array_map(fn($t) => [
        'slug' => $t['slug'], 'title' => $t['title'], 'category' => $t['category_slug'], 'level' => $t['level'],
        'time' => (int)$t['time_minutes'], 'read' => (int)$t['read_minutes'], 'cost' => $t['cost'], 'size' => $t['size'],
        'status' => $t['status'], 'featured' => (bool)$t['featured'], 'views' => (int)$t['views'], 'image' => $t['image'],
        'excerpt' => $t['excerpt'], 'intro' => $t['intro'], 'materials' => jdec($t['materials']), 'steps' => jdec($t['steps']),
        'tips' => jdec($t['tips']), 'faq' => jdec($t['faq']), 'updated' => $t['updated_at']] + seo_of($t), rows('SELECT * FROM tutorials ORDER BY sort_order, id'));
    $d['products'] = array_map(fn($p) => [
        'slug' => $p['slug'], 'name' => $p['name'], 'category' => $p['category_slug'], 'level' => $p['level'],
        'price' => (float)$p['price'], 'pages' => (int)$p['pages'], 'featured' => (int)$p['featured'], 'active' => (bool)$p['active'],
        'sales' => (int)$p['sales'], 'tagline' => $p['tagline'], 'description' => $p['description'], 'image' => $p['image'],
        'included' => jdec($p['included']), 'updated' => $p['updated_at']] + seo_of($p), rows('SELECT * FROM products ORDER BY featured, id'));
    $d['freePatterns'] = array_map(fn($f) => ['slug' => $f['slug'], 'name' => $f['name'], 'category' => $f['category_slug'], 'status' => $f['status'],
        'file' => $f['file'], 'downloads' => (int)$f['downloads'], 'description' => $f['description']], rows('SELECT * FROM free_patterns ORDER BY sort_order, id'));
    $groups = rows('SELECT * FROM supply_groups ORDER BY sort_order, id');
    $items = rows('SELECT * FROM supply_items ORDER BY sort_order, id');
    $d['supplies'] = array_map(fn($g) => ['group' => $g['name'], 'icon' => $g['icon'],
        'items' => array_values(array_map(fn($i) => ['name' => $i['name'], 'text' => $i['text'], 'shop' => $i['shop'], 'image' => $i['image'], 'link' => $i['link'] ?? ''],
            array_filter($items, fn($i) => (int)$i['group_id'] === (int)$g['id'])))], $groups);
    $d['policies'] = array_map(fn($p) => ['slug' => $p['slug'], 'title' => $p['title'], 'sections' => jdec($p['sections'])], rows('SELECT * FROM policies ORDER BY sort_order, id'));
    $d['slides'] = array_map(fn($s) => ['image' => $s['image'], 'eyebrow' => $s['eyebrow'], 'title' => $s['title'], 'text' => $s['text'],
        'cta' => [$s['cta_label'], $s['cta_url']], 'cta2' => $s['cta2_label'] ? [$s['cta2_label'], $s['cta2_url']] : null], rows('SELECT * FROM slides ORDER BY sort_order, id'));
    $d['pageSeo'] = [];
    foreach (rows('SELECT * FROM page_seo ORDER BY sort_order, page_key') as $p)
        $d['pageSeo'][] = ['key' => $p['page_key'], 'label' => $p['label'], 'seoTitle' => $p['seo_title'], 'metaDescription' => $p['meta_description'], 'metaKeywords' => $p['meta_keywords'], 'ogImage' => $p['og_image']];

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
        $d['revenue'] = array_reverse(array_map(fn($r) => ['m' => $r['month_label'], 'v' => (float)$r['amount']], rows('SELECT * FROM revenue_monthly ORDER BY sort_order DESC, id DESC LIMIT 6')));
    } else {
        // never send private data to the public site
        $d['customers'] = []; $d['orders'] = []; $d['subscribers'] = []; $d['messages'] = []; $d['revenue'] = [];
    }
    return $d;
}

/* Save site content from the dashboard (one transaction) */
function save_content(array $in): void {
    $conn = db(); $conn->begin_transaction();
    $seo = fn($x) => [str($x['seoTitle'] ?? '', 255), str($x['metaDescription'] ?? '', 320), str($x['metaKeywords'] ?? '', 500)];
    try {
        if (isset($in['settings']) && is_array($in['settings'])) {
            foreach (SETTING_KEYS as $k) if (array_key_exists($k, $in['settings'])) {
                q('INSERT INTO settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)', 'ss', [$k, str($in['settings'][$k], 5000)]);
            }
        }
        if (isset($in['categories']) && is_array($in['categories'])) {
            q('DELETE FROM categories');
            foreach (array_values($in['categories']) as $i => $c)
                q('INSERT INTO categories (slug, name, short_name, icon, tone, blurb, seo_title, meta_description, meta_keywords, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', 'sssssssssi',
                  array_merge([str($c['slug'] ?? '', 80), str($c['name'] ?? ''), str($c['short'] ?? '', 80), str($c['icon'] ?? '', 60), str($c['tone'] ?? 'violet', 20), str($c['blurb'] ?? '', 1000)], $seo($c), [$i]));
        }
        if (isset($in['tutorials']) && is_array($in['tutorials'])) {
            q('DELETE FROM tutorials');
            foreach (array_values($in['tutorials']) as $i => $t)
                q('INSERT INTO tutorials (slug, title, category_slug, level, time_minutes, read_minutes, cost, size, status, featured, views, image, excerpt, intro, materials, steps, tips, faq, seo_title, meta_description, meta_keywords, sort_order)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', 'ssssiisssiissssssssssi',
                  array_merge([str($t['slug'] ?? '', 120), str($t['title'] ?? ''), str($t['category'] ?? '', 80), str($t['level'] ?? 'Beginner', 20), (int)($t['time'] ?? 30), (int)($t['read'] ?? 5),
                   str($t['cost'] ?? '', 60), str($t['size'] ?? '', 80), ($t['status'] ?? '') === 'full' ? 'full' : 'preview', !empty($t['featured']) ? 1 : 0, (int)($t['views'] ?? 0),
                   str($t['image'] ?? '', 500), str($t['excerpt'] ?? '', 500), str($t['intro'] ?? '', 5000), jenc($t['materials'] ?? []), jenc($t['steps'] ?? []), jenc($t['tips'] ?? []), jenc($t['faq'] ?? [])], $seo($t), [$i]));
        }
        if (isset($in['products']) && is_array($in['products'])) {
            q('DELETE FROM products');
            foreach (array_values($in['products']) as $p)
                q('INSERT INTO products (slug, name, category_slug, level, price, pages, featured, active, sales, tagline, description, included, image, seo_title, meta_description, meta_keywords)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', 'ssssdiiiisssssss',
                  array_merge([str($p['slug'] ?? '', 120), str($p['name'] ?? ''), str($p['category'] ?? '', 80), str($p['level'] ?? 'Beginner', 20), (float)($p['price'] ?? 0), (int)($p['pages'] ?? 1),
                   (int)($p['featured'] ?? 99), ($p['active'] ?? true) ? 1 : 0, (int)($p['sales'] ?? 0), str($p['tagline'] ?? ''), str($p['description'] ?? '', 3000), jenc($p['included'] ?? []), str($p['image'] ?? '', 500)], $seo($p)));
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
                    q('INSERT INTO supply_items (group_id, name, text, shop, image, link, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)', 'isssssi',
                      [$gid, str($it['name'] ?? ''), str($it['text'] ?? '', 1000), str($it['shop'] ?? 'Amazon', 60), str($it['image'] ?? '', 500), str($it['link'] ?? '', 500), $ii]);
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
        if (isset($in['pageSeo']) && is_array($in['pageSeo'])) {
            foreach ($in['pageSeo'] as $p) {
                q('UPDATE page_seo SET seo_title = ?, meta_description = ?, meta_keywords = ?, og_image = ? WHERE page_key = ?', 'sssss',
                  [str($p['seoTitle'] ?? '', 255), str($p['metaDescription'] ?? '', 320), str($p['metaKeywords'] ?? '', 500), str($p['ogImage'] ?? '', 500), str($p['key'] ?? '', 60)]);
            }
        }
        $conn->commit();
    } catch (Throwable $e) {
        $conn->rollback();
        throw $e;
    }
}

/* Email the site owner (PHP mail(); works on most shared hosting) */
function notify(string $subject, string $body, string $replyTo = ''): void {
    $to = row("SELECT setting_value AS v FROM settings WHERE setting_key = 'formEmail'")['v'] ?? '';
    if (!$to || !valid_email($to) || !function_exists('mail')) return;
    $headers = "Content-Type: text/plain; charset=utf-8\r\n";
    if ($replyTo && valid_email($replyTo)) $headers .= "Reply-To: $replyTo\r\n";
    @mail($to, $subject, $body, $headers);
}

/* Public writes shared by the API and the PHP forms */
function add_subscriber(string $email, string $source): bool {
    if (!valid_email($email)) return false;
    q('INSERT IGNORE INTO subscribers (email, source, created_at) VALUES (?, ?, ?)', 'sss', [str($email, 190), str($source, 60), today()]);
    if (db()->affected_rows > 0) notify('New PatternSewer subscriber', "Email: $email\nSource: $source");
    return true;
}
function add_message(string $name, string $email, string $subject, string $message): bool {
    $name = str($name, 120); $email = str($email, 190); $subject = str($subject, 200); $message = str($message, 5000);
    if ($name === '' || !valid_email($email) || $message === '') return false;
    q('INSERT INTO messages (name, email, subject, message, is_read, created_at) VALUES (?, ?, ?, ?, 0, ?)', 'sssss', [$name, $email, $subject, $message, today()]);
    notify('PatternSewer contact: ' . $subject, "From: $name <$email>\n\n$message", $email);
    return true;
}
