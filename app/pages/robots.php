<?php
header('Content-Type: text/plain; charset=utf-8');
$b = BASE;
echo "User-agent: *\nAllow: /\nDisallow: {$b}dashboard/\nDisallow: {$b}admin\nDisallow: {$b}api/\nDisallow: {$b}app/\nDisallow: {$b}database/\nDisallow: {$b}cart\nDisallow: {$b}checkout\nDisallow: {$b}download/\nDisallow: {$b}search?\n\nSitemap: " . abs_url('sitemap.xml') . "\n";
