-- =========================================================
--  PatternSewer — MySQL / MariaDB database
--  Database name: patternsewer_db
--  Import with phpMyAdmin (select the database, then Import tab) or:
--     mysql -u root -p patternsewer_db < patternsewer.sql
--  Site: PHP 8.0+ · MySQL 5.7+ / MariaDB 10.3+
--  Admin login after import:  admin@patternsewer.com / admin123
--  (change it in Dashboard -> Settings right away)
-- =========================================================

-- STEP 1: create a database named patternsewer_db (phpMyAdmin > New,
-- or Hostinger hPanel > Databases). STEP 2: select it and Import this file.
-- Running from the MySQL command line instead? Remove the "-- " in front
-- of the next two lines.
-- CREATE DATABASE IF NOT EXISTS `patternsewer_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE `patternsewer_db`;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `order_items`, `orders`, `customers`, `subscribers`, `messages`, `revenue_monthly`,
  `supply_items`, `supply_groups`, `policies`, `slides`, `page_seo`, `free_patterns`, `products`, `tutorials`,
  `categories`, `admins`, `settings`;

-- ---------------------------------------------------------
-- Site settings (key / value)
-- ---------------------------------------------------------
CREATE TABLE `settings` (
  `setting_key`   VARCHAR(60)  NOT NULL,
  `setting_value` TEXT         NULL,
  PRIMARY KEY (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------
-- Dashboard administrators
-- ---------------------------------------------------------
CREATE TABLE `admins` (
  `id`            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`          VARCHAR(120) NOT NULL,
  `username`      VARCHAR(60)  NOT NULL,
  `email`         VARCHAR(190) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `last_login`    DATETIME     NULL,
  `created_at`    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_admin_email` (`email`),
  UNIQUE KEY `uq_admin_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------
-- Content
-- ---------------------------------------------------------
CREATE TABLE `categories` (
  `id`         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug`       VARCHAR(80)  NOT NULL,
  `name`       VARCHAR(255) NOT NULL,
  `short_name` VARCHAR(80)  NOT NULL,
  `icon`       VARCHAR(60)  NOT NULL DEFAULT 'fa-shapes',
  `tone`       VARCHAR(20)  NOT NULL DEFAULT 'violet',
  `blurb`      VARCHAR(1000) NULL,
  `seo_title`        VARCHAR(255) NULL COMMENT 'SEO: custom <title> (blank = automatic)',
  `meta_description` VARCHAR(320) NULL COMMENT 'SEO: meta description (blank = automatic)',
  `meta_keywords`    VARCHAR(500) NULL COMMENT 'SEO: meta keywords (blank = automatic)',
  `sort_order` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_category_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tutorials` (
  `id`            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug`          VARCHAR(120) NOT NULL,
  `title`         VARCHAR(255) NOT NULL,
  `category_slug` VARCHAR(80)  NOT NULL,
  `level`         ENUM('Beginner','Intermediate','Advanced') NOT NULL DEFAULT 'Beginner',
  `time_minutes`  INT NOT NULL DEFAULT 30,
  `read_minutes`  INT NOT NULL DEFAULT 5,
  `cost`          VARCHAR(60)  NULL,
  `size`          VARCHAR(80)  NULL,
  `status`        ENUM('full','preview') NOT NULL DEFAULT 'preview',
  `featured`      TINYINT(1) NOT NULL DEFAULT 0,
  `views`         INT UNSIGNED NOT NULL DEFAULT 0,
  `image`         VARCHAR(500) NULL,
  `excerpt`       VARCHAR(500) NULL,
  `intro`         TEXT NULL,
  `materials`     LONGTEXT NULL COMMENT 'JSON: [{name, shop}]',
  `steps`         LONGTEXT NULL COMMENT 'JSON: [{t, d}]',
  `tips`          LONGTEXT NULL COMMENT 'JSON: ["tip"]',
  `faq`           LONGTEXT NULL COMMENT 'JSON: [{q, a}]',
  `seo_title`        VARCHAR(255) NULL COMMENT 'SEO: custom <title> (blank = automatic)',
  `meta_description` VARCHAR(320) NULL COMMENT 'SEO: meta description (blank = automatic)',
  `meta_keywords`    VARCHAR(500) NULL COMMENT 'SEO: meta keywords (blank = automatic)',
  `sort_order`    INT NOT NULL DEFAULT 0,
  `created_at`    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_tutorial_slug` (`slug`),
  KEY `idx_tutorial_category` (`category_slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `products` (
  `id`            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug`          VARCHAR(120) NOT NULL,
  `name`          VARCHAR(255) NOT NULL,
  `category_slug` VARCHAR(80)  NOT NULL,
  `level`         ENUM('Beginner','Intermediate','Advanced') NOT NULL DEFAULT 'Beginner',
  `price`         DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `pages`         INT NOT NULL DEFAULT 1,
  `featured`      INT NOT NULL DEFAULT 99 COMMENT 'display order',
  `active`        TINYINT(1) NOT NULL DEFAULT 1,
  `sales`         INT UNSIGNED NOT NULL DEFAULT 0,
  `tagline`       VARCHAR(255) NULL,
  `description`   TEXT NULL,
  `included`      LONGTEXT NULL COMMENT 'JSON: ["line"]',
  `image`         VARCHAR(500) NULL,
  `seo_title`        VARCHAR(255) NULL COMMENT 'SEO: custom <title> (blank = automatic)',
  `meta_description` VARCHAR(320) NULL COMMENT 'SEO: meta description (blank = automatic)',
  `meta_keywords`    VARCHAR(500) NULL COMMENT 'SEO: meta keywords (blank = automatic)',
  `created_at`    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_product_slug` (`slug`),
  KEY `idx_product_category` (`category_slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `free_patterns` (
  `id`            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug`          VARCHAR(120) NOT NULL,
  `name`          VARCHAR(255) NOT NULL,
  `category_slug` VARCHAR(80)  NOT NULL,
  `status`        ENUM('free','soon') NOT NULL DEFAULT 'soon',
  `file`          VARCHAR(500) NULL,
  `downloads`     INT UNSIGNED NOT NULL DEFAULT 0,
  `description`   VARCHAR(1000) NULL,
  `sort_order`    INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_free_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `supply_groups` (
  `id`         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`       VARCHAR(255) NOT NULL,
  `icon`       VARCHAR(60)  NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `supply_items` (
  `id`         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `group_id`   INT UNSIGNED NOT NULL,
  `name`       VARCHAR(255) NOT NULL,
  `text`       VARCHAR(1000) NULL,
  `shop`       VARCHAR(60)  NULL,
  `image`      VARCHAR(500) NULL,
  `link`       VARCHAR(500) NULL COMMENT 'affiliate / shop link',
  `sort_order` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_supply_group` (`group_id`),
  CONSTRAINT `fk_supply_group` FOREIGN KEY (`group_id`) REFERENCES `supply_groups` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `policies` (
  `id`         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug`       VARCHAR(120) NOT NULL,
  `title`      VARCHAR(255) NOT NULL,
  `sections`   LONGTEXT NULL COMMENT 'JSON: [["Heading","Text"]]',
  `sort_order` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_policy_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `page_seo` (
  `page_key`         VARCHAR(60)  NOT NULL,
  `label`            VARCHAR(120) NOT NULL,
  `seo_title`        VARCHAR(255) NULL,
  `meta_description` VARCHAR(320) NULL,
  `meta_keywords`    VARCHAR(500) NULL,
  `og_image`         VARCHAR(500) NULL,
  `sort_order`       INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`page_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `slides` (
  `id`         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `image`      VARCHAR(500) NOT NULL,
  `eyebrow`    VARCHAR(255) NULL,
  `title`      VARCHAR(500) NOT NULL,
  `text`       VARCHAR(1000) NULL,
  `cta_label`  VARCHAR(255) NULL,
  `cta_url`    VARCHAR(255) NULL,
  `cta2_label` VARCHAR(255) NULL,
  `cta2_url`   VARCHAR(255) NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------
-- Shop & audience
-- ---------------------------------------------------------
CREATE TABLE `customers` (
  `id`      INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `code`    VARCHAR(20)  NOT NULL,
  `name`    VARCHAR(120) NOT NULL,
  `email`   VARCHAR(190) NOT NULL,
  `country` VARCHAR(80)  NULL,
  `joined`  DATE NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_customer_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `orders` (
  `id`            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_no`      VARCHAR(40)  NOT NULL,
  `order_date`    DATE NOT NULL,
  `customer_name` VARCHAR(120) NOT NULL,
  `email`         VARCHAR(190) NOT NULL,
  `country`       VARCHAR(80)  NULL,
  `total`         DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `status`        ENUM('Processing','Completed','Refunded','Cancelled') NOT NULL DEFAULT 'Processing',
  `created_at`    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_order_no` (`order_no`),
  KEY `idx_order_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `order_items` (
  `id`           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id`     INT UNSIGNED NOT NULL,
  `product_slug` VARCHAR(120) NOT NULL,
  `product_name` VARCHAR(255) NOT NULL,
  `qty`          INT NOT NULL DEFAULT 1,
  `unit_price`   DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  PRIMARY KEY (`id`),
  KEY `idx_item_order` (`order_id`),
  CONSTRAINT `fk_item_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `subscribers` (
  `id`         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `email`      VARCHAR(190) NOT NULL,
  `source`     VARCHAR(60)  NULL,
  `created_at` DATE NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_subscriber_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `messages` (
  `id`         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`       VARCHAR(120) NOT NULL,
  `email`      VARCHAR(190) NOT NULL,
  `subject`    VARCHAR(200) NULL,
  `message`    TEXT NOT NULL,
  `is_read`    TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATE NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `revenue_monthly` (
  `id`          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `month_label` VARCHAR(20) NOT NULL,
  `amount`      DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `sort_order`  INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================================
--  DATA
-- =========================================================
INSERT INTO `settings` (`setting_key`, `setting_value`) VALUES
('siteName', 'PatternSewer'),
('tagline', 'A little creativity. A lot of heart.'),
('author', 'Mathilda'),
('contactEmail', 'contact@patternsewer.com'),
('formEmail', 'rehmatuk.15@gmail.com'),
('siteUrl', ''),
('ogImage', 'https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/12c17209-5316-4a8a-b311-8a7ca8eac079/sewing-hero.webp'),
('googleVerification', ''),
('bingVerification', ''),
('gaId', ''),
('twitterHandle', ''),
('instagram', '#'),
('pinterest', '#'),
('youtube', '#'),
('tiktok', '#'),
('keywords', 'sewing patterns, PDF sewing patterns, free sewing patterns, sewing tutorials for beginners, how to sew, hair bow pattern, scrunchie pattern, patchwork quilt block, tote bag pattern, kids dress pattern, bow tie pattern, quilting, DIY sewing projects, handmade gifts, printable sewing patterns'),
('currency', 'USD'),
('announcement', '✨ New: free fabric bow cutting guide — download it today!');

INSERT INTO `admins` (`name`, `username`, `email`, `password_hash`) VALUES
('Mathilda', 'admin', 'admin@patternsewer.com', '$2y$10$FVHYtof4xOMHa4hhzqkiauVtWXYcWqpfQbz3hCaJUGZrEJSwG7Lfm');

INSERT INTO `categories` (`slug`, `name`, `short_name`, `icon`, `tone`, `blurb`, `sort_order`) VALUES
('bundle-patterns', 'Bundle Patterns', 'Bundle Patterns', 'fa-layer-group', 'rose', 'Money-saving pattern bundles: several printable PDF sewing projects in one download, ready to fill your sewing table.', 0),
('quilted-patterns', 'Quilted Patterns', 'Quilted Patterns', 'fa-border-all', 'violet', 'Cosy quilted projects: padded, stitched layers for bags, cushions, blankets and gifts, with calm step-by-step guidance.', 1),
('patchwork', 'Patchwork', 'Patchwork', 'fa-table-cells', 'gold', 'Cut, piece and press your way to blocks you''ll love stitching together.', 2),
('women', 'Women''s Patterns', 'Women''s', 'fa-bag-shopping', 'mint', 'Everyday bags, pouches and wearables with clear, calm instructions.', 3),
('kids', 'Kids'' Patterns', 'Kids''', 'fa-child-dress', 'sky', 'Comfortable little garments and accessories for growing makers to wear.', 4),
('men', 'Men''s Patterns', 'Men''s', 'fa-user-tie', 'ink', 'Classic ties, bow ties and pocket squares with neat, tailored finishes.', 5),
('beginners', 'Beginner Tutorials', 'Beginners', 'fa-graduation-cap', 'coral', 'Your first straight seam, first pressed corner, first finished project.', 6);
UPDATE `categories` SET `seo_title` = 'Sewing Pattern Bundles — PDF Pattern Packs | PatternSewer', `meta_description` = 'Save with PatternSewer pattern bundles: several printable PDF sewing patterns in one download, with clear step-by-step instructions for every project.', `meta_keywords` = 'sewing pattern bundle, PDF pattern pack, sewing pattern set, printable sewing patterns' WHERE `slug` = 'bundle-patterns';
UPDATE `categories` SET `seo_title` = 'Quilted Sewing Patterns & Quilting Tutorials | PatternSewer', `meta_description` = 'Quilted sewing patterns and tutorials from PatternSewer: cosy padded bags, cushions and blankets with easy quilting steps for every skill level.', `meta_keywords` = 'quilted sewing pattern, quilting pattern PDF, quilted bag pattern, easy quilting tutorial' WHERE `slug` = 'quilted-patterns';

INSERT INTO `tutorials` (`slug`, `title`, `category_slug`, `level`, `time_minutes`, `read_minutes`, `cost`, `size`, `status`, `featured`, `views`, `image`, `excerpt`, `intro`, `materials`, `steps`, `tips`, `faq`, `sort_order`) VALUES
('fabric-hair-bow', 'How to Sew a Fabric Hair Bow', 'bundle-patterns', 'Beginner', 20, 8, '$2–$5', 'About 4 in wide', 'full', 1, 4820, 'https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/b9e9c7a6-4e05-4fa1-8cdd-f51ab1ccb060/sewing-project-0.webp', 'A sweet, softly gathered bow from a little fabric and a few simple stitches.', 'This bow uses very little fabric, has a softly gathered centre and needs no stiff interfacing. You can sew it on a machine or completely by hand. Choose a stable quilting cotton — slippery satin is much harder to control for a first bow.', '[{"name":"Quilting cotton — 9 × 5 in rectangle (bow body)","shop":"Etsy"},{"name":"Cotton strip — 3 × 1½ in (centre wrap)","shop":"Etsy"},{"name":"Matching all-purpose thread","shop":"Amazon"},{"name":"Universal needle, size 80/12","shop":"Amazon"},{"name":"Fabric scissors and a ruler","shop":"Amazon"},{"name":"Pins or sewing clips","shop":"Amazon"},{"name":"Iron and a blunt turning tool","shop":"Amazon"},{"name":"Hand-sewing needle","shop":"Amazon"},{"name":"Barrette or sew-on clip (optional)","shop":"Etsy"}]', '[{"t":"Prepare and cut","d":"Pre-wash and press your fabric. Cut both rectangles straight along the grain. The measurements already include a ¼ in seam allowance."},{"t":"Fold and sew the body","d":"Fold the large rectangle in half lengthwise, right sides together. Sew the long edge, leaving a 2 in gap in the middle for turning. Backstitch at each end, then close both short ends."},{"t":"Trim, turn and press","d":"Clip the corners, turn the tube right side out through the gap and ease the corners out with a blunt tool. Press flat and close the gap with a ladder stitch."},{"t":"Shape the centre","d":"Fold an accordion pleat across the middle of the rectangle. Wrap thread tightly around the pleats several times and tack it in place."},{"t":"Make and attach the wrap","d":"Fold and stitch the narrow strip into a tube, wrap it around the centre so it hides the thread, and hand-stitch the overlap at the back."},{"t":"Finish and check hardware","d":"Attach a barrette or clip following the maker''s instructions. Tug-test the clip, trim loose threads and check the back. Small clips and bows are a choking hazard — never leave them with babies or young children."}]', '["Bow looks twisted? Check that your seam allowances are even and the pleats sit in the exact centre.","Stable quilting cotton gives the crispest shape — avoid bulky or loosely woven fabric.","Use a 2–2.5 mm stitch length and test on a scrap first.","Spot-clean only, keep away from heat and flame, and check the back for loose threads before wearing."]', '[{"q":"Can I sew this without a machine?","a":"Yes. A small, even backstitch by hand is strong enough for every seam in this bow."},{"q":"Do I need interfacing?","a":"No. Two layers of quilting cotton hold the shape well. Add lightweight fusible interfacing only if your fabric is very soft."},{"q":"Can I make other sizes?","a":"Keep the body rectangle at roughly a 9:5 ratio. Try 7 × 4 in for a mini bow or 11 × 6 in for a statement bow."},{"q":"My bow looks flat — how do I fix it?","a":"Make deeper pleats and wrap the centre more tightly. A firm press before pleating also helps."}]', 0),
('everyday-scrunchie', 'The Perfect Everyday Scrunchie', 'quilted-patterns', 'Beginner', 20, 6, '$1–$3', 'Adult size', 'preview', 1, 3910, 'https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/fafbf2e9-6846-46b3-8c85-f836787d91e4/sewing-project-1.webp', 'Turn fabric scraps into a soft, gentle hair accessory you''ll wear every day.', 'A scrunchie is one of the most satisfying first projects: one seam, a little elastic and an instant result. This version is gentle on hair and perfect for using up favourite scraps.', '[{"name":"Cotton or viscose — 20 × 4 in strip","shop":"Etsy"},{"name":"¼ in covered elastic — 8 in","shop":"Amazon"},{"name":"Matching thread","shop":"Amazon"},{"name":"Safety pin","shop":"Amazon"}]', '[{"t":"Cut your strip","d":"Cut a 20 × 4 in strip. Longer strips give a fuller scrunch."},{"t":"Sew the tube","d":"Fold right sides together lengthwise and sew the long edge with a ¼ in seam. Turn right side out."},{"t":"Thread the elastic","d":"Attach a safety pin to the elastic and feed it through the tube. Overlap the ends by ½ in and zigzag them together."},{"t":"Close the ring","d":"Tuck one raw end inside the other and slip-stitch the join closed. Spread the gathers evenly."}]', '["Silky fabrics are gentler on hair but slide more — use clips instead of pins.","Test the elastic length around your wrist before stitching."]', '[{"q":"Which fabric is best?","a":"Quilting cotton is easiest. Viscose and satin feel softer but need more care."},{"q":"Can I use regular elastic?","a":"Yes — covered hair elastic is simply softer and lasts longer."}]', 1),
('first-patchwork-block', 'Your First Patchwork Quilt Block', 'patchwork', 'Beginner', 45, 9, '$3–$8', '12½ in block', 'preview', 1, 3120, 'https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/b363e513-22cc-4d80-8c9a-dd9c457beffd/sewing-project-2.webp', 'Learn cutting, piecing and pressing with a classic nine-patch block.', 'The nine-patch is where many quilters begin. Nine squares, two rows of seams, and a lot of quiet satisfaction when the corners meet.', '[{"name":"Two contrasting cottons — fat quarters","shop":"Etsy"},{"name":"Rotary cutter, mat and ruler","shop":"Amazon"},{"name":"Neutral piecing thread","shop":"Amazon"},{"name":"Iron and pressing cloth","shop":"Amazon"}]', '[{"t":"Cut nine squares","d":"Cut five 4½ in squares from fabric A and four from fabric B."},{"t":"Lay out the block","d":"Arrange in a checkerboard: A-B-A / B-A-B / A-B-A."},{"t":"Sew the rows","d":"Sew each row with an accurate ¼ in seam. Press seams toward the darker fabric, alternating direction per row."},{"t":"Join the rows","d":"Nest the opposing seams so corners lock, pin and sew the rows together. Press the long seams open or to one side."}]', '["An accurate ¼ in seam matters more than speed.","Press, don''t iron — lift and lower to avoid stretching."]', '[{"q":"What size is the finished block?","a":"12½ in unfinished, 12 in once sewn into a quilt."},{"q":"Do I need to prewash?","a":"Prewash if mixing reds or darks with light fabrics to prevent bleeding."}]', 2),
('weekend-tote', 'Sew a Lovely Everyday Tote', 'women', 'Beginner', 90, 10, '$10–$20', '15 × 16 in', 'preview', 1, 2760, 'https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/7bfd292c-d48a-4f93-9fa4-674bb773534c/sewing-project-3.webp', 'A roomy cotton tote with a patch pocket and sturdy handles.', 'This tote is roomy enough for groceries or a laptop, with a handy inside pocket and handles reinforced to carry real weight.', '[{"name":"Canvas or heavy cotton — ½ yd outer","shop":"Etsy"},{"name":"Quilting cotton — ½ yd lining","shop":"Etsy"},{"name":"Medium fusible interfacing","shop":"Amazon"},{"name":"Heavy-duty thread and size 90/14 needle","shop":"Amazon"}]', '[{"t":"Cut the pieces","d":"Cut two outer panels, two lining panels, two handles and one pocket."},{"t":"Make the pocket and handles","d":"Hem the pocket and stitch it to one lining panel. Fold and edgestitch both handles."},{"t":"Assemble outer and lining","d":"Sew each pair of panels together along sides and bottom, then box the corners 2 in deep."},{"t":"Join and finish","d":"Baste handles to the outer bag, drop it inside the lining, sew the top edge, turn through a gap and topstitch."}]', '["Box stitch the handles for extra strength.","Use clips on thick canvas instead of pins."]', '[{"q":"Can I skip the lining?","a":"Yes, finish the seams with French seams or a zigzag instead."},{"q":"Is it machine washable?","a":"Yes, if your fabrics were prewashed."}]', 3),
('little-linen-dress', 'A Little Linen Dress', 'kids', 'Intermediate', 180, 12, '$15–$30', 'Ages 2–8', 'preview', 1, 2210, 'https://images.pexels.com/photos/6461152/pexels-photo-6461152.jpeg?auto=compress&cs=tinysrgb&w=900', 'A comfortable gathered dress for warm afternoons.', 'Breathable linen, a simple yoke and a gathered skirt make this a dress little ones actually want to wear. It''s a lovely step up once you''re comfortable with seams and hems.', '[{"name":"Linen or linen-cotton — 1–1½ yd","shop":"Etsy"},{"name":"Lightweight interfacing for the yoke","shop":"Amazon"},{"name":"Two buttons","shop":"Etsy"},{"name":"Matching thread","shop":"Amazon"}]', '[{"t":"Prepare the fabric","d":"Prewash linen twice — it shrinks. Press and cut the yoke, lining and skirt pieces."},{"t":"Sew the yoke","d":"Join front and back yokes at the shoulders, line them and turn."},{"t":"Gather the skirt","d":"Run two rows of basting along the skirt top and pull to fit the yoke."},{"t":"Attach and finish","d":"Sew skirt to yoke, finish seams, add buttonholes and hem the skirt."}]', '["Spread gathers evenly with pins every 2 in.","French seams keep linen from fraying."]', '[{"q":"Can I use cotton instead?","a":"Yes, lawn or double gauze both work beautifully."},{"q":"How do I size it?","a":"Measure chest and length, then pick the closest size from the chart."}]', 4),
('classic-bow-tie', 'The Classic Handmade Bow Tie', 'men', 'Intermediate', 60, 8, '$5–$10', 'Adjustable neck', 'preview', 1, 1980, 'https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/8126b0c1-785d-463a-9bd0-7a9489a59228/sewing-project-5.webp', 'Fabric choice and bow tie basics for a crisp, tailored finish.', 'A self-tie bow tie is a wonderful gift. Careful cutting on the bias and a light interfacing give it a sharp, tailored look.', '[{"name":"Cotton, silk or wool — fat quarter","shop":"Etsy"},{"name":"Lightweight fusible interfacing","shop":"Amazon"},{"name":"Bow tie hardware (optional, adjustable)","shop":"Etsy"},{"name":"Matching thread","shop":"Amazon"}]', '[{"t":"Cut on the bias","d":"Cut four bow tie pieces on the bias and two pieces of interfacing."},{"t":"Interface and join","d":"Fuse interfacing to two pieces and join the halves at the centre neck."},{"t":"Sew and turn","d":"Sew front to back, leaving a gap, trim, turn and press carefully."},{"t":"Close and tie","d":"Slip-stitch the gap closed and practise the tie!"}]', '["Bias cutting lets the tie knot smoothly.","Press with a cloth on silk."]', '[{"q":"Can I make a pre-tied version?","a":"Yes — fold a simple bow and add a neck band with hardware."},{"q":"What neck size?","a":"Measure the neck and add 1 in for comfort."}]', 5),
('mini-clip-bow', 'Tiny Clip Bows from Scraps', 'bundle-patterns', 'Beginner', 15, 5, 'Under $2', 'About 2½ in', 'preview', 0, 1540, 'https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/b9e9c7a6-4e05-4fa1-8cdd-f51ab1ccb060/sewing-project-0.webp', 'Pocket-size bows that turn the smallest scraps into something sweet.', 'Once you''ve made the full-size fabric bow, these little versions come together in minutes using the same method on a smaller rectangle.', '[{"name":"Cotton scrap — 6 × 3½ in","shop":"Etsy"},{"name":"Alligator clip","shop":"Amazon"},{"name":"Thread and hand needle","shop":"Amazon"}]', '[{"t":"Cut","d":"Cut a 6 × 3½ in rectangle and a 2 × 1 in strip."},{"t":"Sew and turn","d":"Sew as a tube, turn, press and close."},{"t":"Pleat and wrap","d":"Pleat the centre, bind with thread and wrap with the strip."},{"t":"Attach clip","d":"Stitch or glue to a lined clip and test it."}]', '["Use lightweight cotton so the small bow isn''t bulky."]', '[{"q":"Safe for toddlers?","a":"Not unsupervised — small clips are a choking hazard."}]', 6),
('skinny-scrunchie', 'A Skinny Scrunchie for Everyday Ponytails', 'quilted-patterns', 'Beginner', 15, 4, 'Under $2', 'Slim, adult', 'preview', 0, 1320, 'https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/fafbf2e9-6846-46b3-8c85-f836787d91e4/sewing-project-1.webp', 'A slimmer scrunchie that holds a ponytail firmly without bulk.', 'Narrower than the classic, this scrunchie is great for workouts and fine hair.', '[{"name":"Cotton strip — 18 × 2½ in","shop":"Etsy"},{"name":"⅛ in elastic — 7 in","shop":"Amazon"}]', '[{"t":"Sew a narrow tube","d":"Fold, sew with a ¼ in seam and turn using a loop turner."},{"t":"Add elastic","d":"Thread elastic through and overlap ends."},{"t":"Close","d":"Tuck and slip-stitch the opening."}]', '["A loop turner makes narrow tubes much easier."]', '[{"q":"Can I use satin?","a":"Yes, but cut it slightly wider to allow for fraying."}]', 7),
('half-square-triangles', 'Half-Square Triangles Made Simple', 'patchwork', 'Intermediate', 40, 7, '$3–$6', 'Makes 8 units', 'preview', 0, 1290, 'https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/b363e513-22cc-4d80-8c9a-dd9c457beffd/sewing-project-2.webp', 'The eight-at-a-time method for sharp, accurate HST units.', 'Half-square triangles are the building block of countless quilt designs. This method makes eight at once with very little waste.', '[{"name":"Two 8 in squares of cotton","shop":"Etsy"},{"name":"Rotary cutter and square ruler","shop":"Amazon"}]', '[{"t":"Mark","d":"Draw both diagonals on the lighter square."},{"t":"Sew","d":"Stack right sides together and sew ¼ in either side of each line."},{"t":"Cut","d":"Cut horizontally, vertically and along both lines."},{"t":"Press and trim","d":"Press open and trim each unit to 3½ in."}]', '["Starch fabric first to reduce bias stretch."]', '[{"q":"Why trim?","a":"Trimming gives perfectly square units so blocks line up."}]', 8),
('drawstring-pouch', 'A Simple Drawstring Pouch', 'beginners', 'Beginner', 30, 6, '$2–$5', '8 × 10 in', 'preview', 0, 2050, 'https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/7bfd292c-d48a-4f93-9fa4-674bb773534c/sewing-project-3.webp', 'Straight seams, a casing and a cord — the perfect first bag.', 'This pouch teaches three core skills — straight seams, a channel casing and boxed bottoms — in one quick project.', '[{"name":"Cotton — 2 pieces 9 × 12 in","shop":"Etsy"},{"name":"Cord — 1 yd","shop":"Amazon"},{"name":"Safety pin","shop":"Amazon"}]', '[{"t":"Sew sides","d":"Sew sides and bottom, stopping 2 in from the top."},{"t":"Make the casing","d":"Fold the top down twice and stitch to form a channel."},{"t":"Thread cord","d":"Thread cord through with a safety pin and knot the ends."}]', '["Two cords from opposite sides make it close evenly."]', '[{"q":"Can kids help?","a":"Yes, with adult supervision at the machine and iron."}]', 9),
('kids-bucket-hat', 'Reversible Kids'' Bucket Hat', 'kids', 'Intermediate', 120, 9, '$8–$15', 'Ages 1–10', 'preview', 0, 1180, 'https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/a92c6458-e4b9-4841-82a0-da83a4d853a0/sewing-project-4.webp', 'Two fabrics, one hat — sunny days sorted, both sides out.', 'Curved seams and topstitching make this a good confidence-builder. Reversible means double the outfits.', '[{"name":"Two cottons — ½ yd each","shop":"Etsy"},{"name":"Medium interfacing for the brim","shop":"Amazon"}]', '[{"t":"Cut","d":"Cut crown, sides and brim from both fabrics."},{"t":"Sew each hat","d":"Join side to crown, then brim to side, for both fabrics."},{"t":"Join hats","d":"Place right sides together, sew the brim edge, turn and topstitch rows around the brim."}]', '["Clip curves generously so the crown lies flat."]', '[{"q":"How do I size it?","a":"Measure around the head just above the ears."}]', 10),
('pocket-square', 'A Rolled-Hem Pocket Square', 'men', 'Beginner', 25, 5, '$3–$6', '12 × 12 in', 'preview', 0, 980, 'https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/8126b0c1-785d-463a-9bd0-7a9489a59228/sewing-project-5.webp', 'A finishing touch for any jacket, with a neat narrow hem.', 'A pocket square is a great way to practise narrow hems. Silk-look or cotton lawn both look lovely.', '[{"name":"Lawn or silk — 13 in square","shop":"Etsy"},{"name":"Fine thread","shop":"Amazon"}]', '[{"t":"Cut square","d":"Cut a perfect 13 in square on grain."},{"t":"Hem","d":"Press ¼ in twice and stitch, or use a rolled hem foot."},{"t":"Press","d":"Press with a cloth and fold your favourite style."}]', '["Mitre the corners for a neat finish."]', '[{"q":"Hand or machine?","a":"Either — a hand-rolled hem looks especially fine."}]', 11),
('patchwork-cushion', 'Quilted Patchwork Cushion Cover', 'patchwork', 'Advanced', 240, 14, '$15–$25', '18 × 18 in', 'preview', 0, 890, 'https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/b363e513-22cc-4d80-8c9a-dd9c457beffd/sewing-project-2.webp', 'Piece, quilt and bind a cushion front with an envelope back.', 'Bring your patchwork skills together: piecing, quilting through layers and an invisible zip or envelope closure.', '[{"name":"Assorted cotton scraps","shop":"Etsy"},{"name":"Batting — 20 in square","shop":"Amazon"},{"name":"Backing fabric — ½ yd","shop":"Etsy"},{"name":"18 in cushion insert","shop":"Amazon"}]', '[{"t":"Piece the front","d":"Sew four nine-patch blocks and join them into a 18½ in square."},{"t":"Quilt","d":"Layer with batting and muslin, then quilt straight lines with a walking foot."},{"t":"Make the back","d":"Hem two overlapping back panels."},{"t":"Assemble","d":"Sew front to back panels, clip corners, turn and insert the cushion."}]', '["A walking foot prevents layers shifting."]', '[{"q":"Zip or envelope?","a":"Envelope is easier; a zip looks neater."}]', 12);

INSERT INTO `products` (`slug`, `name`, `category_slug`, `level`, `price`, `pages`, `featured`, `active`, `sales`, `tagline`, `description`, `included`, `image`) VALUES
('scrunchie-set', 'Everyday Scrunchie Set', 'quilted-patterns', 'Beginner', 5, 8, 1, 1, 142, 'A thoughtful little PDF pattern.', 'A relaxed making project built on clear measurements and careful finishing — three widths, from skinny to statement.', '["Three widths: skinny, classic and statement","8 pages of instructions and pattern information","PDF files formatted for A4 and US Letter","Print-at-home test square and assembly notes","Materials list, seam allowances and step-by-step guidance"]', 'https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/fafbf2e9-6846-46b3-8c85-f836787d91e4/sewing-project-1.webp'),
('bow-pattern-pack', 'Little Bow Pattern Pack', 'bundle-patterns', 'Beginner', 6, 10, 2, 1, 118, 'Three bows, one lovely afternoon.', 'Mini, classic and statement bows with full-size cutting guides and a clear pleating diagram.', '["Mini, classic and statement bow templates","10 pages of illustrated instructions","A4 and US Letter PDFs","1 in test square","Hardware and safety notes"]', 'https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/b9e9c7a6-4e05-4fa1-8cdd-f51ab1ccb060/sewing-project-0.webp'),
('patchwork-quilt-block', 'Heirloom Patchwork Block', 'patchwork', 'Intermediate', 8, 14, 3, 1, 87, 'A block to pass down.', 'A 12 in heirloom block combining nine-patch and half-square triangles, with colouring sheet and cutting chart.', '["Cutting chart and colouring sheet","14 pages of step-by-step guidance","A4 and US Letter PDFs","Pressing diagrams","Quilt layout ideas"]', 'https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/b363e513-22cc-4d80-8c9a-dd9c457beffd/sewing-project-2.webp'),
('everyday-tote', 'The Everyday Tote', 'women', 'Beginner', 9, 16, 4, 1, 96, 'Roomy, sturdy and lined.', 'A fully lined tote with inside pocket, boxed corners and reinforced handles — two sizes included.', '["Two sizes: everyday and market","16 pages of instructions","A4, US Letter and A0 copy-shop files","Test square","Interfacing guide"]', 'https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/7bfd292c-d48a-4f93-9fa4-674bb773534c/sewing-project-3.webp'),
('little-linen-dress', 'Little Linen Dress', 'kids', 'Intermediate', 12, 24, 5, 1, 64, 'Made for warm afternoons.', 'A gathered yoke dress in sizes 2–8 with optional pockets and two sleeve options.', '["Sizes 2–8 with layers","24 pages of illustrated steps","A4, US Letter and A0 files","Size chart and finished measurements","Pocket and sleeve options"]', 'https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/a92c6458-e4b9-4841-82a0-da83a4d853a0/sewing-project-4.webp'),
('classic-tie-bow-tie', 'Classic Tie & Bow Tie', 'men', 'Intermediate', 7, 12, 6, 1, 53, 'Sharp, tailored and handmade.', 'A self-tie bow tie and a classic necktie with bias-cutting guides and interfacing templates.', '["Necktie and self-tie bow tie","12 pages of instructions","A4 and US Letter PDFs","Bias cutting layouts","Neck size guide"]', 'https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/8126b0c1-785d-463a-9bd0-7a9489a59228/sewing-project-5.webp');

INSERT INTO `free_patterns` (`slug`, `name`, `category_slug`, `status`, `file`, `downloads`, `description`, `sort_order`) VALUES
('fabric-hair-bow', 'The Fabric Hair Bow', 'bundle-patterns', 'free', 'assets/pdf/fabric-hair-bow-cutting-guide.pdf', 1268, 'Measured cutting guide, seam allowance notes and beginner-friendly instructions.', 0),
('everyday-scrunchie', 'Everyday Scrunchie', 'quilted-patterns', 'soon', '', 0, 'Pattern in progress. Read the project preview in the meantime.', 1),
('simple-nine-patch', 'A Simple Nine-Patch', 'patchwork', 'soon', '', 0, 'Pattern in progress. Read the project preview in the meantime.', 2);

INSERT INTO `supply_groups` (`id`, `name`, `icon`, `sort_order`) VALUES
(1, 'Fabrics', 'fa-layer-group', 0),
(2, 'Thread', 'fa-circle-dot', 1),
(3, 'Needles & Pins', 'fa-thumbtack', 2),
(4, 'Sewing Machines', 'fa-gear', 3),
(5, 'Scissors & Cutters', 'fa-scissors', 4),
(6, 'Clips, Elastic & Hardware', 'fa-paperclip', 5);

INSERT INTO `supply_items` (`group_id`, `name`, `text`, `shop`, `image`, `sort_order`) VALUES
(1, 'Quilting cotton', 'A stable, medium-weight cotton that suits first bows and bags. Prewash it and check the care label.', 'Amazon', 'https://images.pexels.com/photos/6580555/pexels-photo-6580555.jpeg?auto=compress&cs=tinysrgb&w=900', 0),
(1, 'Linen and cotton blends', 'Lovely for lightweight garments. Test seams and shrinkage on a sample before cutting a full project.', 'Amazon', 'https://images.pexels.com/photos/7998342/pexels-photo-7998342.jpeg?auto=compress&cs=tinysrgb&w=900', 1),
(2, 'All-purpose polyester thread', 'A practical choice for everyday cotton projects. Match the colour of your main fabric.', 'Amazon', 'https://images.pexels.com/photos/1212179/pexels-photo-1212179.jpeg?auto=compress&cs=tinysrgb&w=900', 0),
(3, 'Universal sewing needles', 'Start with size 80/12 for medium cotton. Replace bent or blunt needles straight away.', 'Amazon', 'https://images.pexels.com/photos/31070325/pexels-photo-31070325.jpeg?auto=compress&cs=tinysrgb&w=900', 0),
(4, 'A simple mechanical machine', 'Reliable straight stitching matters more than dozens of decorative stitches. Try the controls before you buy.', 'Amazon', 'https://images.pexels.com/photos/6461130/pexels-photo-6461130.jpeg?auto=compress&cs=tinysrgb&w=900', 0),
(5, 'Dedicated fabric shears', 'Comfortable handles and clean cuts. Keep them for fabric only — never paper.', 'Amazon', 'https://images.pexels.com/photos/461035/pexels-photo-461035.jpeg?auto=compress&cs=tinysrgb&w=900', 0),
(6, 'Covered elastic and sew-on clips', 'Check stretch, attachment strength and intended age range. Small clips are unsuitable for babies.', 'Amazon', 'https://images.pexels.com/photos/7256924/pexels-photo-7256924.jpeg?auto=compress&cs=tinysrgb&w=900', 0);

INSERT INTO `policies` (`slug`, `title`, `sections`, `sort_order`) VALUES
('privacy-policy', 'Privacy Policy', '[["What we collect","When you subscribe, contact us or buy a pattern we collect the details you give us — usually your name and email address — plus basic, anonymous site analytics."],["How we use it","We use your details to answer messages, deliver patterns and send the sewing emails you asked for. We never sell your information."],["Your choices","You can unsubscribe from any email with one click, and ask us to view, correct or delete your data at any time by contacting us."],["Cookies","We use a small number of cookies to keep the site working and, with your consent, to understand how it is used. See our Cookie Policy."]]', 0),
('terms', 'Terms of Service', '[["Using this site","By using PatternSewer you agree to these terms. Content is provided for personal, non-commercial sewing inspiration."],["Accounts and purchases","Prices are shown in USD. Digital patterns are licensed, not sold — see the Pattern License."],["Liability","Sewing involves sharp tools and heat. Follow safety guidance and use your own judgement; we can''t be responsible for results."],["Changes","We may update these terms. The latest version is always on this page."]]', 1),
('affiliate-disclosure', 'Affiliate Disclosure', '[["How affiliate links work","Some links to supplies are affiliate links. If you buy through them, PatternSewer may earn a small commission at no extra cost to you."],["Our promise","Recommendations are buying considerations based on what suits the projects, not paid placements."]]', 2),
('disclaimer', 'Disclaimer', '[["Information only","Tutorials and patterns are shared in good faith for general information. Results vary with fabric, tools and experience."],["Safety","Children''s accessories with small parts are a choking hazard. Always supervise children and check finished items carefully."]]', 3),
('refund-policy', 'Refund & Delivery', '[["Delivery","Patterns are instant digital downloads delivered after payment. No physical item is shipped."],["Refunds","Because files can''t be returned, sales are final. If a file is faulty or won''t open, contact us within 14 days and we''ll fix it or refund you."],["Order help","Include your order reference when you write. Never send card details by email."]]', 4),
('cookie-policy', 'Cookie Policy', '[["Essential cookies","Needed for basics like your cart and cookie choices."],["Analytics cookies","Only set if you accept them, to help us understand which tutorials are most useful."],["Managing cookies","Use the Cookie settings link in the footer at any time to change your choice."]]', 5),
('pattern-license', 'Pattern License', '[["Personal use","You may print and use patterns for your own personal sewing and gifts."],["Small-batch selling","You may sell up to 50 finished items per pattern made by your own hands. Please credit PatternSewer."],["Not allowed","Sharing, reselling or redistributing the pattern files, or mass production."]]', 6),
('editorial-policy', 'Editorial Policy', '[["How we write","Every tutorial is written to be clear, calm and accurate, with measurements checked before publishing."],["Previews","Projects marked ''preview'' are summaries; full instructions are published once tested."],["Corrections","Spotted a mistake? Tell us and we''ll correct it promptly and note the update."]]', 7);

INSERT INTO `page_seo` (`page_key`, `label`, `seo_title`, `meta_description`, `meta_keywords`, `og_image`, `sort_order`) VALUES
('home', 'Home', 'Sewing Patterns & Beginner Sewing Tutorials | PatternSewer', 'Learn to sew with simple step-by-step tutorials and printable PDF sewing patterns — hair bows, scrunchies, patchwork, tote bags, kids'' dresses and bow ties. Free bow pattern included.', 'sewing patterns, PDF sewing patterns, free sewing patterns, sewing tutorials for beginners, how to sew, DIY sewing projects, hair bow pattern, scrunchie pattern, tote bag pattern, patchwork quilt block', '', 0),
('tutorials', 'Tutorials', 'Easy Sewing Tutorials for Beginners | PatternSewer', 'Free step-by-step sewing tutorials for every kind of maker: hair bows, scrunchies, patchwork quilt blocks, tote bags, kids'' dresses and bow ties.', 'sewing tutorials, beginner sewing projects, how to sew, easy sewing projects, step by step sewing, sewing for beginners', '', 1),
('shop', 'Shop', 'PDF Sewing Patterns — Instant Download | PatternSewer', 'Digital PDF sewing patterns: hair bows, scrunchies, quilt blocks, tote bags, kids'' dresses and men''s accessories. A4 & US Letter, instant download.', 'PDF sewing patterns, buy sewing patterns, digital sewing patterns, printable sewing patterns, instant download sewing patterns', '', 2),
('free-patterns', 'Free Patterns', 'Free Sewing Patterns (Printable PDF) | PatternSewer', 'Download free printable sewing patterns from PatternSewer, starting with the fabric hair bow cutting guide with a 1 inch test square.', 'free sewing patterns, free PDF sewing pattern, free hair bow pattern, printable sewing pattern free', '', 3),
('supplies', 'Supplies We Love', 'Sewing Supplies for Beginners | PatternSewer', 'A beginner''s buying guide to sewing supplies: fabrics, thread, needles, sewing machines, scissors, clips and elastic.', 'sewing supplies, best fabric for beginners, quilting cotton, sewing thread, sewing needles, fabric scissors, beginner sewing machine', '', 4),
('about', 'About', 'Meet Mathilda — About PatternSewer', 'Meet the maker behind PatternSewer and our gentle, practical sewing philosophy: one skill at a time, press as you go, patience over speed.', 'about PatternSewer, sewing blog, sewing teacher, handmade sewing', '', 5),
('contact', 'Contact', 'Contact Mathilda | PatternSewer', 'Questions, kind notes or pattern help — get in touch with PatternSewer.', 'contact PatternSewer, sewing help, sewing pattern support', '', 6),
('search', 'Search', 'Search | PatternSewer', 'Search PatternSewer tutorials, PDF patterns and sewing supplies.', 'search sewing tutorials, find sewing patterns', '', 7),
('sitemap', 'Site map', 'Site Map | PatternSewer', 'Every page on PatternSewer: tutorials, patterns, categories and policies.', '', '', 8),
('cart', 'Bag', 'Your Bag | PatternSewer', 'Your PatternSewer shopping bag.', '', '', 9),
('checkout', 'Checkout', 'Checkout | PatternSewer', 'Secure checkout for PatternSewer digital patterns.', '', '', 10);

INSERT INTO `slides` (`image`, `eyebrow`, `title`, `text`, `cta_label`, `cta_url`, `cta2_label`, `cta2_url`, `sort_order`) VALUES
('https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/12c17209-5316-4a8a-b311-8a7ca8eac079/sewing-hero.webp', 'A little creativity. A lot of heart.', 'Sew Something <em>Beautiful,</em> One Stitch at a Time', 'Simple tutorials, lovely patterns, and inspiration for turning fabric into something you love.', 'Start Learning', 'tutorials', 'Browse Patterns', 'shop', 0),
('https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/b9e9c7a6-4e05-4fa1-8cdd-f51ab1ccb060/sewing-project-0.webp', 'Free PDF pattern', 'Your next lovely make starts <em>here.</em>', 'Download the free fabric hair bow cutting guide — measured, printable and beginner-friendly.', 'Get Free Pattern', 'free-patterns', 'Read the tutorial', 'tutorials/fabric-hair-bow', 1),
('https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/b363e513-22cc-4d80-8c9a-dd9c457beffd/sewing-project-2.webp', 'The pattern shop', 'Patterns to <em>fall in love</em> with', 'Scrunchies, bows, patchwork, totes, kids'' dresses and bow ties — instant PDF downloads.', 'Visit the shop', 'shop', 'Supplies we love', 'supplies', 2);

-- Demo shop data (safe to delete)
INSERT INTO `customers` (`code`, `name`, `email`, `country`, `joined`) VALUES
('C-1001', 'Ayesha Khan', 'ayesha@example.com', 'Pakistan', '2026-08-14'),
('C-1002', 'Emily Carter', 'emily@example.com', 'United Kingdom', '2026-08-29'),
('C-1003', 'Sofia Rossi', 'sofia@example.com', 'Italy', '2026-09-10'),
('C-1004', 'Hannah Lee', 'hannah@example.com', 'United States', '2026-09-22'),
('C-1005', 'Maria Gomez', 'maria@example.com', 'Spain', '2026-10-03'),
('C-1006', 'Olivia Brown', 'olivia@example.com', 'Canada', '2026-10-19'),
('C-1007', 'Fatima Noor', 'fatima@example.com', 'UAE', '2026-11-02'),
('C-1008', 'Chloe Martin', 'chloe@example.com', 'France', '2026-11-21');

INSERT INTO `orders` (`id`, `order_no`, `order_date`, `customer_name`, `email`, `country`, `total`, `status`) VALUES
(1, 'PS-24024', '2026-11-05', 'Maria Gomez', 'maria@example.com', 'Spain', 17, 'Completed'),
(2, 'PS-24025', '2026-11-12', 'Sofia Rossi', 'sofia@example.com', 'Italy', 9, 'Completed'),
(3, 'PS-24026', '2026-11-18', 'Ayesha Khan', 'ayesha@example.com', 'Pakistan', 5, 'Refunded'),
(4, 'PS-24027', '2026-11-22', 'Olivia Brown', 'olivia@example.com', 'Canada', 13, 'Completed'),
(5, 'PS-24028', '2026-11-25', 'Emily Carter', 'emily@example.com', 'United Kingdom', 8, 'Completed'),
(6, 'PS-24029', '2026-11-27', 'Hannah Lee', 'hannah@example.com', 'United States', 12, 'Processing'),
(7, 'PS-24030', '2026-11-29', 'Fatima Noor', 'fatima@example.com', 'UAE', 12, 'Completed'),
(8, 'PS-24031', '2026-11-30', 'Chloe Martin', 'chloe@example.com', 'France', 14, 'Completed');

INSERT INTO `order_items` (`order_id`, `product_slug`, `product_name`, `qty`, `unit_price`) VALUES
(1, 'little-linen-dress', 'Little Linen Dress', 1, 12),
(1, 'scrunchie-set', 'Everyday Scrunchie Set', 1, 5),
(2, 'everyday-tote', 'The Everyday Tote', 1, 9),
(3, 'scrunchie-set', 'Everyday Scrunchie Set', 1, 5),
(4, 'classic-tie-bow-tie', 'Classic Tie & Bow Tie', 1, 7),
(4, 'bow-pattern-pack', 'Little Bow Pattern Pack', 1, 6),
(5, 'patchwork-quilt-block', 'Heirloom Patchwork Block', 1, 8),
(6, 'bow-pattern-pack', 'Little Bow Pattern Pack', 2, 6),
(7, 'little-linen-dress', 'Little Linen Dress', 1, 12),
(8, 'everyday-tote', 'The Everyday Tote', 1, 9),
(8, 'scrunchie-set', 'Everyday Scrunchie Set', 1, 5);

INSERT INTO `subscribers` (`email`, `source`, `created_at`) VALUES
('ayesha@example.com', 'Home', '2026-08-14'),
('emily@example.com', 'Footer', '2026-08-29'),
('sofia@example.com', 'Free Patterns', '2026-09-10'),
('hannah@example.com', 'Home', '2026-09-22'),
('olivia@example.com', 'Footer', '2026-10-19'),
('chloe@example.com', 'About', '2026-11-21');

INSERT INTO `messages` (`name`, `email`, `subject`, `message`, `is_read`, `created_at`) VALUES
('Hannah Lee', 'hannah@example.com', 'Printer scaling question', 'My test square measures 0.9 in — what should I change?', 0, '2026-11-28'),
('Sofia Rossi', 'sofia@example.com', 'Lovely tote pattern!', 'Just finished the tote, the instructions were so clear. Thank you!', 1, '2026-11-20');

INSERT INTO `revenue_monthly` (`month_label`, `amount`, `sort_order`) VALUES
('Jun', 182, 0),
('Jul', 240, 1),
('Aug', 318, 2),
('Sep', 402, 3),
('Oct', 466, 4),
('Nov', 548, 5);

SET FOREIGN_KEY_CHECKS = 1;
