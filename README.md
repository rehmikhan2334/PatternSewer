# PatternSewer ✂️

A modern sewing tutorials and PDF pattern shop website, with a full admin dashboard.
It's a pure HTML, CSS and JavaScript site, so it runs on GitHub Pages and needs no build step.

**Live (after enabling Pages):** `https://rehmikhan2334.github.io/patternsewer/`

## Pages
| Page | File |
|---|---|
| Home | `index.html` |
| Tutorials (filters, search, pagination: 13 projects) | `tutorials.html` |
| Single tutorial (materials checklist, steps, tips, FAQ, TOC, share) | `tutorial.html?slug=…` |
| Free patterns (real downloadable PDF cutting guide) | `free-patterns.html` |
| Shop (filters + sort) | `shop.html` |
| Product (gallery, tabs, quantity, add to bag) | `product.html?slug=…` |
| Bag + demo checkout | `cart.html`, `checkout.html` |
| Supplies We Love | `supplies.html` |
| About, Contact | `about.html`, `contact.html` |
| Categories (7) | `category.html?c=…` |
| Policies (8) | `policy.html?p=…` |
| Search, Site map, 404 | `search.html`, `sitemap.html`, `404.html` |
| **Admin dashboard** | `dashboard/index.html` |

## Dashboard
Demo login: **admin@patternsewer.com / admin123** (you can change it in Settings).

- Overview: KPIs, revenue chart, sales by category, recent orders, top tutorials, messages
- Orders: search, status filter, status updates, order details, CSV export
- Shop patterns and Tutorials: add, edit, delete, hide, feature, image URL
- Free patterns, Categories, Customers, Subscribers (CSV export), Messages inbox
- Settings: site details, announcement bar, form email, admin login, backup/import, reset demo data

Data is stored in the browser (localStorage) and shared with the public site, so dashboard edits show on the site right away.
When you need a real multi-user backend, this layer (`assets/js/app.js` → `Store`) is the one to replace with an API.

## Emails
Contact messages, newsletter signups and orders are also sent to the email address in **Dashboard → Settings → "Send form submissions to"** using [FormSubmit](https://formsubmit.co).
The first time, FormSubmit sends an activation email that must be confirmed.

## Design
- Palette: midnight ink `#16142A`, royal violet `#5B3FD9`, coral rose `#FF6B6B`, honey gold `#FFB547`
- Fonts: Playfair Display + Plus Jakarta Sans · Icons: Font Awesome 6 (CDN)
- Animations: scroll reveal, animated hero, counters, marquees, card hovers, page progress bar, dark mode
- Responsive down to 320px; respects `prefers-reduced-motion`

## Deploy on GitHub Pages
Repo → **Settings → Pages** → Source: *Deploy from a branch* → `main` / root → Save.

## Structure
```
assets/css/style.css     site theme
assets/js/data.js        seed content (tutorials, patterns, policies, demo data)
assets/js/app.js         store, header/footer, cart, search, UI helpers
assets/js/pages.js       page renderers
assets/pdf/              free pattern PDFs
dashboard/               admin dashboard
```
