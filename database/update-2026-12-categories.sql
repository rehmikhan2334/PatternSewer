-- =========================================================
--  PatternSewer — update for databases imported BEFORE Dec 2026
--  Renames the first two categories:
--     Hair Bows  -> Bundle Patterns   (hair-bows  -> bundle-patterns)
--     Scrunchies -> Quilted Patterns  (scrunchies -> quilted-patterns)
--  Run once in phpMyAdmin (select patternsewer_db -> SQL tab -> paste -> Go).
--  New installs that import patternsewer.sql do NOT need this.
-- =========================================================
UPDATE `categories` SET `slug` = 'bundle-patterns', `name` = 'Bundle Patterns', `short_name` = 'Bundle Patterns', `icon` = 'fa-layer-group',
  `blurb` = 'Money-saving pattern bundles: several printable PDF sewing projects in one download, ready to fill your sewing table.',
  `seo_title` = 'Sewing Pattern Bundles — PDF Pattern Packs | PatternSewer',
  `meta_description` = 'Save with PatternSewer pattern bundles: several printable PDF sewing patterns in one download, with clear step-by-step instructions for every project.',
  `meta_keywords` = 'sewing pattern bundle, PDF pattern pack, sewing pattern set, printable sewing patterns'
  WHERE `slug` = 'hair-bows';
UPDATE `categories` SET `slug` = 'quilted-patterns', `name` = 'Quilted Patterns', `short_name` = 'Quilted Patterns', `icon` = 'fa-border-all',
  `blurb` = 'Cosy quilted projects: padded, stitched layers for bags, cushions, blankets and gifts, with calm step-by-step guidance.',
  `seo_title` = 'Quilted Sewing Patterns & Quilting Tutorials | PatternSewer',
  `meta_description` = 'Quilted sewing patterns and tutorials from PatternSewer: cosy padded bags, cushions and blankets with easy quilting steps for every skill level.',
  `meta_keywords` = 'quilted sewing pattern, quilting pattern PDF, quilted bag pattern, easy quilting tutorial'
  WHERE `slug` = 'scrunchies';
UPDATE `tutorials`     SET `category_slug` = 'bundle-patterns'  WHERE `category_slug` = 'hair-bows';
UPDATE `tutorials`     SET `category_slug` = 'quilted-patterns' WHERE `category_slug` = 'scrunchies';
UPDATE `products`      SET `category_slug` = 'bundle-patterns'  WHERE `category_slug` = 'hair-bows';
UPDATE `products`      SET `category_slug` = 'quilted-patterns' WHERE `category_slug` = 'scrunchies';
UPDATE `free_patterns` SET `category_slug` = 'bundle-patterns'  WHERE `category_slug` = 'hair-bows';
UPDATE `free_patterns` SET `category_slug` = 'quilted-patterns' WHERE `category_slug` = 'scrunchies';
