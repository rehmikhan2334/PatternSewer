# PatternSewer ✂️ — PHP + MySQL

A modern sewing tutorials and PDF pattern shop. Every page is **rendered by PHP from the MySQL database**, with server-side SEO, clean URLs and an admin dashboard.

| | |
|---|---|
| **Database** | `patternsewer_db` |
| **SQL file** | `database/patternsewer.sql` (17 tables plus demo data) |
| **DB settings** | `api/config.php` |
| **Admin** | `/admin` → `admin@patternsewer.com` (or `admin`) / `admin123` |
| **Requirements** | PHP 8.0+ (mysqli), MySQL 5.7+ / MariaDB 10.3+, Apache/LiteSpeed with mod_rewrite |

## 🚀 Install

### Hostinger / cPanel
1. Create a MySQL database and user in hPanel → **Databases**.
2. In **phpMyAdmin**, select the database → **Import** → `database/patternsewer.sql` → **Go**.
3. Put the DB name, user and password in `api/config.php`.
4. Upload everything to `public_html` (the `.htaccess` file must be included).
5. Open your domain, then `/admin` → change the password in **Settings**.

### XAMPP / Laragon
1. Copy the folder to `C:\xampp\htdocs\PatternSewer`.
2. Start **Apache** and **MySQL** in the XAMPP Control Panel.
3. Open `http://localhost/phpmyadmin` → **New** → create `patternsewer_db` (utf8mb4_unicode_ci) → **Import** `database/patternsewer.sql`.
4. Open `http://localhost/PatternSewer/`. The `.htaccess` detects the folder automatically, and `api/config.php` already uses XAMPP's `root` user with an empty password.

### GitHub Codespaces / built-in PHP server
```bash
sudo apt-get update && sudo apt-get install -y mariadb-server
sudo service mariadb start
sudo mysql -e "CREATE DATABASE IF NOT EXISTS patternsewer_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; ALTER USER 'root'@'localhost' IDENTIFIED VIA mysql_native_password USING PASSWORD('');"
sudo mysql patternsewer_db < database/patternsewer.sql
php -S 0.0.0.0:8000 router.php
```

### Optional: host the images yourself
```bash
bash tools/download-images.sh
```
This saves every image into `assets/img/remote/`, and the site then uses those copies automatically.

## 🔗 Clean URLs
`/` · `/tutorials` · `/tutorials/fabric-hair-bow` · `/shop` · `/shop/scrunchie-set` · `/category/bundle-patterns` · `/free-patterns` · `/supplies` · `/about` · `/contact` · `/search?q=` · `/sitemap` · `/privacy-policy` (and the other 7 policies) · `/cart` · `/checkout` · `/sitemap.xml` · `/robots.txt` · `/admin`
Old `.html` links redirect with a 301.

## 🔎 SEO (server-side)
- Unique `<title>`, meta description and keywords on every page, generated from the database
- **Editable in the dashboard:** every tutorial, pattern and category has SEO title, description and keyword fields, with a live Google preview and character counter. The **SEO** page covers static pages and global settings: site URL, default keywords, share image, Google/Bing verification, Google Analytics and social links.
- Canonical URLs, Open Graph, Twitter Cards, `rel=prev/next` on paginated lists, `noindex` on cart/checkout/filtered/search pages
- JSON-LD: Organization, WebSite + SearchAction, HowTo + Article + FAQPage (tutorials), Product + Offer (patterns), CollectionPage, ItemList, BreadcrumbList, AboutPage, ContactPage
- Dynamic `sitemap.xml` with image entries, plus a dynamic `robots.txt`
- Filters, pagination and forms work without JavaScript, so crawlers see all content

## 🗂 Structure
```
index.php            front controller (routes every page)
router.php           router for `php -S` (Codespaces/local)
.htaccess            clean URLs + security/caching headers
app/                 bootstrap, data layer, SEO, layout, partials
app/pages/           one PHP template per page
api/                 JSON API for dashboard, checkout, live search (config.php = DB login)
dashboard/           admin dashboard (index.php)
database/            patternsewer.sql
assets/              css, js (site.js = front-end, app.js + data.js = dashboard), pdf, img
tools/               download-images.sh
```
