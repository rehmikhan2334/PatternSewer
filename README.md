# PatternSewer ✂️

A modern sewing tutorials and PDF pattern shop website with an admin dashboard, plus a **PHP + MySQL backend**.

- **On static hosting** (GitHub Pages, Codespaces preview with `python -m http.server`), the site runs in demo mode and saves data in the browser.
- **On PHP hosting** (Hostinger, cPanel, XAMPP), the site detects `api/index.php` automatically and saves everything to MySQL.

---

## 🗄️ Backend setup (PHP + MySQL)

| | |
|---|---|
| **Database name** | `patternsewer_db` |
| **SQL file** | `database/patternsewer.sql` (16 tables plus all demo data) |
| **Config file** | `api/config.php` |
| **Admin login** | `admin@patternsewer.com` (or `admin`) / `admin123` |

### On Hostinger or cPanel
1. In **hPanel → Databases → MySQL Databases**, create a database and a user. Hostinger adds a prefix, e.g. `u123456789_patternsewer`.
2. Open **phpMyAdmin**, select that database, go to the **Import** tab, choose `database/patternsewer.sql` and click **Go**.
3. Edit `api/config.php` and fill in `DB_USER`, `DB_PASS` and `DB_NAME` from step 1.
4. Upload all the files to `public_html` (File Manager or Git).
5. Open `https://yourdomain.com/admin`, log in, and change the password in **Settings → Admin login**.

### On your own computer (XAMPP / WAMP / Laragon)
1. Copy the folder to `htdocs/patternsewer`.
2. In phpMyAdmin, click **New**, create `patternsewer_db` (collation `utf8mb4_unicode_ci`), then **Import** `database/patternsewer.sql`.
3. The default `api/config.php` already uses `root` with an empty password.
4. Open `http://localhost/patternsewer/`.

### From the command line
```bash
mysql -u root -p -e "CREATE DATABASE patternsewer_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
mysql -u root -p patternsewer_db < database/patternsewer.sql
php -S localhost:8000      # PHP built-in server for testing
```

### Tables
`settings`, `admins`, `categories`, `tutorials`, `products`, `free_patterns`, `supply_groups`, `supply_items`, `policies`, `slides`, `customers`, `orders`, `order_items`, `subscribers`, `messages`, `revenue_monthly`

### API (`api/index.php?action=…`)
| Public | Admin (session login) |
|---|---|
| `bootstrap` – all site content | `login`, `logout`, `me` |
| `subscribe` – newsletter | `save_content` – tutorials, patterns, categories, slides, settings… |
| `contact` – contact form | `order_status`, `order_delete` |
| `order` – checkout (prices are checked on the server) | `message_read`, `message_delete`, `subscriber_delete` |
| `view`, `download` – counters | `admin_update` – change admin email/password |

The API uses MySQLi with prepared statements and stores passwords with `password_hash`. Private data (orders, customers, subscribers, messages) is only returned to a logged-in admin. With the backend running, contact messages, new subscribers and orders are emailed to the "Send form submissions to" address using PHP `mail()`.

---

## 📄 Pages
Home (hero slider), Tutorials (13), Tutorial detail, Free Patterns (real PDF), Shop, Product, Bag and checkout, Supplies, About, Contact, 7 Categories, 8 Policies, Search, Site map, 404, **Dashboard** (`/admin` or `/dashboard/`).

## 🔎 SEO
- Keyword-rich titles, meta descriptions and meta keywords on every page
- Canonical, Open Graph and Twitter Card tags
- JSON-LD structured data: `WebSite` + `SearchAction`, `Organization`, `HowTo` + `FAQPage` (tutorials), `Product` + `Offer` (patterns), `BreadcrumbList`
- `sitemap.xml` (42 URLs) and `robots.txt`

Submit `sitemap.xml` in Google Search Console. If you move to your own domain, change `siteUrl` in Dashboard → Settings and the URLs in `sitemap.xml` / `robots.txt`.

## 🖼️ Images
Demo photos are free [Pexels](https://www.pexels.com) photos loaded from their CDN. If a photo can't load, the illustrated cover shows instead. To replace an image, paste a new image URL in the dashboard (patterns, tutorials, hero slider).

## Dashboard
Overview charts, orders, customers, shop patterns, tutorials, free patterns, categories, **hero slider**, subscribers, messages, settings, backup/import.

## Deploy on GitHub Pages (demo mode)
Repo → **Settings → Pages** → Branch `main`, folder `/ (root)`. GitHub Pages can't run PHP, so it stays in demo mode. Use Hostinger for the database version.

## Structure
```
api/            PHP backend (config.php, db.php, index.php)
database/       patternsewer.sql
assets/css      theme
assets/js       data.js (seed) · app.js (store, API, SEO, layout) · pages.js
assets/pdf      free pattern PDFs
dashboard/      admin dashboard
admin/          shortcut → dashboard
```
