<?php
$f = find_by($D['freePatterns'], 'slug', $slug);
if (!$f || $f['status'] !== 'free' || !$f['file']) { render('404'); return; }
q('UPDATE free_patterns SET downloads = downloads + 1 WHERE slug = ?', 's', [$f['slug']]);
header('X-Robots-Tag: noindex');
redirect(preg_match('~^https?://~', $f['file']) ? $f['file'] : url($f['file']));
