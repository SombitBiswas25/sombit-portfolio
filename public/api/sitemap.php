<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/storage/blog_db.php';

header('Content-Type: application/xml; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: public, max-age=300');

$pdo = get_blog_db();
$visWhere = public_visibility_where('b');
$rows = $pdo->query(
    "SELECT slug, canonical_url, updated_at, published_at
     FROM blogs b
     WHERE {$visWhere}
       AND COALESCE(b.meta_robots, 'index, follow') NOT LIKE '%noindex%'
     ORDER BY COALESCE(b.published_at, b.created_at) DESC"
)->fetchAll();

$today = gmdate('Y-m-d');
$journeyChapters = [
    'about-sombit',
    'education-and-timeline',
    'work-experience',
    'skills-and-craft',
    'projects',
    'services',
    'teaching',
    'beyond-the-pages',
    'contact',
];

echo "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n";
echo "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n";
echo "  <url>\n    <loc>https://sombit.itztec.com/</loc>\n    <lastmod>{$today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n";
echo "  <url>\n    <loc>https://sombit.itztec.com/journey</loc>\n    <lastmod>{$today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.9</priority>\n  </url>\n";

foreach ($journeyChapters as $chapterSlug) {
    echo "  <url>\n    <loc>https://sombit.itztec.com/journey/{$chapterSlug}</loc>\n    <lastmod>{$today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>\n";
}

echo "  <url>\n    <loc>https://sombit.itztec.com/blog</loc>\n    <lastmod>{$today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.9</priority>\n  </url>\n";

foreach ($rows as $r) {
    $slug = (string)$r['slug'];
    $defaultLoc = 'https://sombit.itztec.com/blog/' . $slug;
    $customCanonical = trim((string)($r['canonical_url'] ?? ''));
    $loc = $defaultLoc;
    if ($customCanonical !== '' && str_starts_with($customCanonical, 'https://sombit.itztec.com/')) {
        $loc = $customCanonical;
    }
    $locXml = htmlspecialchars($loc, ENT_XML1, 'UTF-8');
    $mod = substr((string)($r['updated_at'] ?: $r['published_at'] ?: $today), 0, 10);
    echo "  <url>\n    <loc>{$locXml}</loc>\n    <lastmod>{$mod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>\n";
}

echo "</urlset>\n";
