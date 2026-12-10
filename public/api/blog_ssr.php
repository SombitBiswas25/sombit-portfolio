<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/storage/blog_db.php';

header('Content-Type: text/html; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('Permissions-Policy: camera=(), microphone=(), geolocation=()');

// Keep CSP hashes in sync with root .htaccess (single source of truth)
$htaccessPath = dirname(__DIR__, 2) . '/.htaccess';
$htaccessRaw = is_file($htaccessPath) ? @file_get_contents($htaccessPath) : false;
if (is_string($htaccessRaw) && preg_match('/Header\s+always\s+set\s+Content-Security-Policy\s+"([^"]+)"/i', $htaccessRaw, $m)) {
    header('Content-Security-Policy: ' . $m[1]);
} else {
    header("Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; media-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self';");
}

$outDir = dirname(__DIR__);
$mode = (string)($_GET['mode'] ?? 'index');
$slug = trim((string)($_GET['slug'] ?? ''));

$pdo = get_blog_db();
$visWhere = public_visibility_where('b');
$settings = get_blog_settings($pdo);

function h(string $str): string
{
    return htmlspecialchars($str, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function inject_seo_and_data(string $html, array $meta, array $ssrPayload): string
{
    $titleTag = '<title>' . h($meta['title']) . '</title>';
    $html = preg_replace('/<title>.*?<\/title>/is', $titleTag, $html, 1) ?? $html;

    // Strip duplicate existing meta description / canonical / og / twitter tags from static shell
    $html = preg_replace('/<meta[^>]+name=["\']description["\'][^>]*>/i', '', $html) ?? $html;
    $html = preg_replace('/<meta[^>]+name=["\']keywords["\'][^>]*>/i', '', $html) ?? $html;
    $html = preg_replace('/<meta[^>]+property=["\']og:[^"\']+["\'][^>]*>/i', '', $html) ?? $html;
    $html = preg_replace('/<meta[^>]+name=["\']twitter:[^"\']+["\'][^>]*>/i', '', $html) ?? $html;
    $html = preg_replace('/<link[^>]+rel=["\']canonical["\'][^>]*>/i', '', $html) ?? $html;

    $headTags = [
        '<meta name="description" content="' . h($meta['description']) . '" />',
        '<link rel="canonical" href="' . h($meta['canonical']) . '" />',
        '<meta property="og:type" content="' . h($meta['ogType']) . '" />',
        '<meta property="og:url" content="' . h($meta['canonical']) . '" />',
        '<meta property="og:title" content="' . h($meta['title']) . '" />',
        '<meta property="og:description" content="' . h($meta['description']) . '" />',
        '<meta property="og:site_name" content="' . h($meta['siteName']) . '" />',
        '<meta property="og:image" content="' . h($meta['image']) . '" />',
        '<meta name="twitter:card" content="summary_large_image" />',
        '<meta name="twitter:title" content="' . h($meta['title']) . '" />',
        '<meta name="twitter:description" content="' . h($meta['description']) . '" />',
        '<meta name="twitter:image" content="' . h($meta['image']) . '" />',
    ];

    if (!empty($meta['keywords'])) {
        $headTags[] = '<meta name="keywords" content="' . h($meta['keywords']) . '" />';
    }
    if (!empty($meta['robots'])) {
        $headTags[] = '<meta name="robots" content="' . h($meta['robots']) . '" />';
    }
    if (!empty($meta['jsonLd'])) {
        $ldJson = json_encode($meta['jsonLd'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP);
        if ($ldJson !== false) {
            $headTags[] = '<script type="application/ld+json">' . $ldJson . '</script>';
        }
    }

    $ssrJson = json_encode($ssrPayload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP);
    $ssrScript = '<script id="chronicles-ssr-data" type="application/json">' . ($ssrJson ?: '{}') . '</script>';

    $inject = implode("\n", $headTags) . "\n" . $ssrScript . "\n</head>";
    return preg_replace('/<\/head>/i', $inject, $html, 1) ?? $html;
}

if ($mode === 'article') {
    if ($slug === '' || !preg_match('/^[a-z0-9-]+$/', $slug)) {
        http_response_code(404);
        $notFound = $outDir . '/404.html';
        echo is_file($notFound) ? file_get_contents($notFound) : '<h1>404 - Chronicle Not Found</h1>';
        exit;
    }

    $stmt = $pdo->prepare(
        "SELECT b.*, c.id AS category_id, c.name AS category_name, c.slug AS category_slug
         FROM blogs b
         LEFT JOIN blog_categories c ON c.id = b.category_id
         WHERE b.slug = ? AND {$visWhere}
         LIMIT 1"
    );
    $stmt->execute([$slug]);
    $row = $stmt->fetch();

    if (!$row) {
        http_response_code(404);
        $notFound = $outDir . '/404.html';
        echo is_file($notFound) ? file_get_contents($notFound) : '<h1>404 - Chronicle Not Found</h1>';
        exit;
    }

    $id = (int)$row['id'];
    $tagsMap = fetch_blog_tags_map($pdo, [$id]);
    $pubDate = $row['published_at'] ?: $row['created_at'];

    $prevStmt = $pdo->prepare(
        "SELECT title, slug FROM blogs b
         WHERE {$visWhere} AND (COALESCE(b.published_at, b.created_at) < ? OR (COALESCE(b.published_at, b.created_at) = ? AND b.id < ?))
         ORDER BY COALESCE(b.published_at, b.created_at) DESC, b.id DESC LIMIT 1"
    );
    $prevStmt->execute([$pubDate, $pubDate, $id]);
    $prevArticle = $prevStmt->fetch() ?: null;

    $nextStmt = $pdo->prepare(
        "SELECT title, slug FROM blogs b
         WHERE {$visWhere} AND (COALESCE(b.published_at, b.created_at) > ? OR (COALESCE(b.published_at, b.created_at) = ? AND b.id > ?))
         ORDER BY COALESCE(b.published_at, b.created_at) ASC, b.id ASC LIMIT 1"
    );
    $nextStmt->execute([$pubDate, $pubDate, $id]);
    $nextArticle = $nextStmt->fetch() ?: null;

    $article = [
        'id'                 => $id,
        'title'              => $row['title'],
        'slug'               => $row['slug'],
        'excerpt'            => $row['excerpt'],
        'content'            => $row['content'],
        'coverImage'         => $row['cover_image'],
        'coverImageAlt'      => $row['cover_image_alt'],
        'coverImageCaption'  => $row['cover_image_caption'],
        'authorName'         => $row['author_name'],
        'isFeatured'         => ((int)$row['is_featured']) === 1,
        'readingTimeMinutes' => (int)$row['reading_time_minutes'],
        'seoTitle'           => $row['seo_title'],
        'seoDescription'     => $row['seo_description'],
        'seoKeywords'        => $row['seo_keywords'],
        'publishedAt'        => $pubDate,
        'updatedAt'          => $row['updated_at'],
        'category'           => $row['category_id'] ? [
            'id'   => (int)$row['category_id'],
            'name' => $row['category_name'],
            'slug' => $row['category_slug'],
        ] : null,
        'tags'        => $tagsMap[$id] ?? [],
        'prevArticle' => $prevArticle,
        'nextArticle' => $nextArticle,
    ];

    $shellPath = $outDir . '/blog/read.html';
    if (!is_file($shellPath)) {
        http_response_code(500);
        echo 'Reader template unavailable.';
        exit;
    }

    $canonical = 'https://sombit.itztec.com/blog/' . $article['slug'];
    $seoTitle = ($article['seoTitle'] !== '' ? $article['seoTitle'] : $article['title']) . ' | ' . $settings['bookTitle'];
    $seoDesc = $article['seoDescription'] !== '' ? $article['seoDescription'] : $article['excerpt'];
    $ogImg = $article['coverImage'] !== '' ? 'https://sombit.itztec.com' . $article['coverImage'] : 'https://sombit.itztec.com/images/sombit.png';

    $html = file_get_contents($shellPath);
    header('Cache-Control: public, max-age=60');
    echo inject_seo_and_data($html, [
        'title'       => $seoTitle,
        'description' => $seoDesc,
        'keywords'    => $article['seoKeywords'],
        'canonical'   => $canonical,
        'ogType'      => 'article',
        'siteName'    => $settings['bookTitle'],
        'image'       => $ogImg,
        'robots'      => 'index, follow',
        'jsonLd'      => [
            '@context'      => 'https://schema.org',
            '@type'         => 'BlogPosting',
            'headline'      => $article['title'],
            'description'   => $seoDesc,
            'image'         => $ogImg,
            'datePublished' => $pubDate,
            'dateModified'  => $article['updatedAt'],
            'author'        => [
                '@type' => 'Person',
                'name'  => $article['authorName'],
            ],
            'mainEntityOfPage' => $canonical,
        ],
    ], [
        'mode'     => 'article',
        'settings' => $settings,
        'article'  => $article,
    ]);
    exit;
}

// Default: Blog Book Index (/blog)
$shellPath = $outDir . '/blog.html';
if (!is_file($shellPath)) {
    http_response_code(500);
    echo 'Blog index template unavailable.';
    exit;
}

$rows = $pdo->query(
    "SELECT b.id, b.title, b.slug, b.excerpt, b.cover_image, b.cover_image_alt, b.author_name,
            b.is_featured, b.reading_time_minutes, b.published_at, b.created_at,
            c.id AS category_id, c.name AS category_name, c.slug AS category_slug
     FROM blogs b
     LEFT JOIN blog_categories c ON c.id = b.category_id
     WHERE {$visWhere}
     ORDER BY COALESCE(b.published_at, b.created_at) DESC, b.id DESC
     LIMIT 12"
)->fetchAll();

$ids = array_map(static fn($r) => (int)$r['id'], $rows);
$tagsMap = fetch_blog_tags_map($pdo, $ids);
$blogs = array_map(static function ($r) use ($tagsMap) {
    $id = (int)$r['id'];
    return [
        'id'                 => $id,
        'title'              => $r['title'],
        'slug'               => $r['slug'],
        'excerpt'            => $r['excerpt'],
        'coverImage'         => $r['cover_image'],
        'coverImageAlt'      => $r['cover_image_alt'],
        'authorName'         => $r['author_name'],
        'isFeatured'         => ((int)$r['is_featured']) === 1,
        'readingTimeMinutes' => (int)$r['reading_time_minutes'],
        'publishedAt'        => $r['published_at'] ?: $r['created_at'],
        'category'           => $r['category_id'] ? [
            'id'   => (int)$r['category_id'],
            'name' => $r['category_name'],
            'slug' => $r['category_slug'],
        ] : null,
        'tags' => $tagsMap[$id] ?? [],
    ];
}, $rows);

$cats = $pdo->query(
    "SELECT c.id, c.name, c.slug, c.description, COUNT(b.id) AS post_count
     FROM blog_categories c
     LEFT JOIN blogs b ON b.category_id = c.id AND {$visWhere}
     GROUP BY c.id
     ORDER BY c.name ASC"
)->fetchAll();

$tags = $pdo->query(
    "SELECT t.id, t.name, t.slug, COUNT(DISTINCT b.id) AS post_count
     FROM blog_tags t
     JOIN blog_tag_relations r ON r.tag_id = t.id
     JOIN blogs b ON b.id = r.blog_id AND {$visWhere}
     GROUP BY t.id
     ORDER BY t.name ASC"
)->fetchAll();

$totalCount = (int)$pdo->query("SELECT COUNT(*) FROM blogs b WHERE {$visWhere}")->fetchColumn();

$html = file_get_contents($shellPath);
header('Cache-Control: public, max-age=60');
echo inject_seo_and_data($html, [
    'title'       => $settings['bookTitle'] . ' — ' . $settings['authorName'],
    'description' => $settings['journalSubtitle'] . ' — Articles, thoughts, and technical chronicles by ' . $settings['authorName'] . '.',
    'canonical'   => 'https://sombit.itztec.com/blog',
    'ogType'      => 'website',
    'siteName'    => $settings['bookTitle'],
    'image'       => 'https://sombit.itztec.com/images/sombit.png',
    'robots'      => 'index, follow',
], [
    'mode'       => 'index',
    'settings'   => $settings,
    'blogs'      => $blogs,
    'total'      => $totalCount,
    'categories' => array_map(static fn($c) => [
        'id'          => (int)$c['id'],
        'name'        => $c['name'],
        'slug'        => $c['slug'],
        'description' => $c['description'],
        'postCount'   => (int)$c['post_count'],
    ], $cats),
    'tags' => array_map(static fn($t) => [
        'id'        => (int)$t['id'],
        'name'      => $t['name'],
        'slug'      => $t['slug'],
        'postCount' => (int)$t['post_count'],
    ], $tags),
]);
