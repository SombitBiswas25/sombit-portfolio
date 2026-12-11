<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/storage/blog_db.php';

header('Content-Type: text/html; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('Permissions-Policy: camera=(), microphone=(), geolocation=()');

$outDir = dirname(__DIR__);
$mode = (string)($_GET['mode'] ?? 'index');
$slug = trim((string)($_GET['slug'] ?? ''));

$pdo = get_blog_db();
$visWhere = public_visibility_where('b');
$settings = get_blog_settings($pdo);

// Keep CSP hashes in sync with root .htaccess (single source of truth)
$htaccessPath = dirname(__DIR__, 2) . '/.htaccess';
$htaccessRaw = is_file($htaccessPath) ? @file_get_contents($htaccessPath) : false;
$cspHeader = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; media-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self';";
if (is_string($htaccessRaw) && preg_match('/Header\s+always\s+set\s+Content-Security-Policy\s+"([^"]+)"/i', $htaccessRaw, $m)) {
    $cspHeader = $m[1];
}

$ga4Id = trim((string)($settings['ga4MeasurementId'] ?? ''));
if ($ga4Id !== '' && preg_match('/^G-[A-Z0-9]+$/i', $ga4Id)) {
    $cspHeader = str_replace(
        ["script-src 'self'", "connect-src 'self'", "img-src 'self'"],
        [
            "script-src 'self' https://www.googletagmanager.com 'unsafe-inline'",
            "connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com",
            "img-src 'self' https://www.google-analytics.com",
        ],
        $cspHeader
    );
}
header('Content-Security-Policy: ' . $cspHeader);

function h(string $str): string
{
    return htmlspecialchars($str, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function iso8601_utc(?string $dt): string
{
    $raw = trim((string)$dt);
    if ($raw === '') {
        return gmdate('c');
    }
    try {
        return (new DateTimeImmutable($raw, new DateTimeZone('UTC')))->format('c');
    } catch (Throwable) {
        return $raw;
    }
}

function fallback_description(string $seoDesc, string $excerpt, string $contentHtml): string
{
    if (trim($seoDesc) !== '') {
        return mb_substr(trim($seoDesc), 0, 160);
    }
    if (trim($excerpt) !== '') {
        return mb_substr(trim($excerpt), 0, 160);
    }
    $plain = trim(preg_replace('/\s+/', ' ', strip_tags($contentHtml)) ?? '');
    if ($plain === '') {
        return 'Read this article from The Chronicles of Sombit by Sombit Biswas.';
    }
    return mb_strlen($plain) > 157 ? mb_substr($plain, 0, 157) . '...' : $plain;
}

function inject_seo_and_data(
    string $html,
    array $meta,
    array $ssrPayload,
    array $settings,
    string $ssrContainerId,
    string $ssrBodyHtml
): string {
    $titleTag = '<title>' . h($meta['title']) . '</title>';
    $html = preg_replace('/<title>.*?<\/title>/is', $titleTag, $html, 1) ?? $html;

    // Strip static shell meta tags before injecting per-page metadata
    $patterns = [
        '/<meta[^>]+name=["\']description["\'][^>]*>/i',
        '/<meta[^>]+name=["\']keywords["\'][^>]*>/i',
        '/<meta[^>]+name=["\']robots["\'][^>]*>/i',
        '/<meta[^>]+name=["\']author["\'][^>]*>/i',
        '/<meta[^>]+name=["\']google-site-verification["\'][^>]*>/i',
        '/<meta[^>]+name=["\']msvalidate\.01["\'][^>]*>/i',
        '/<meta[^>]+property=["\']og:[^"\']+["\'][^>]*>/i',
        '/<meta[^>]+property=["\']article:[^"\']+["\'][^>]*>/i',
        '/<meta[^>]+name=["\']twitter:[^"\']+["\'][^>]*>/i',
        '/<link[^>]+rel=["\']canonical["\'][^>]*>/i',
        '/<script[^>]+type=["\']application\/ld\+json["\'][^>]*>.*?<\/script>/is',
    ];
    foreach ($patterns as $pat) {
        $html = preg_replace($pat, '', $html) ?? $html;
    }

    $headTags = [
        '<meta name="description" content="' . h($meta['description']) . '" />',
        '<meta name="author" content="' . h($meta['authorName'] ?? 'Sombit Biswas') . '" />',
        '<link rel="canonical" href="' . h($meta['canonical']) . '" />',
        '<meta property="og:locale" content="en_US" />',
        '<meta property="og:type" content="' . h($meta['ogType']) . '" />',
        '<meta property="og:url" content="' . h($meta['canonical']) . '" />',
        '<meta property="og:title" content="' . h($meta['title']) . '" />',
        '<meta property="og:description" content="' . h($meta['description']) . '" />',
        '<meta property="og:site_name" content="' . h($meta['siteName']) . '" />',
        '<meta property="og:image" content="' . h($meta['image']) . '" />',
        '<meta property="og:image:alt" content="' . h($meta['imageAlt'] ?? $meta['title']) . '" />',
        '<meta name="twitter:card" content="summary_large_image" />',
        '<meta name="twitter:title" content="' . h($meta['title']) . '" />',
        '<meta name="twitter:description" content="' . h($meta['description']) . '" />',
        '<meta name="twitter:image" content="' . h($meta['image']) . '" />',
        '<meta name="robots" content="' . h($meta['robots'] ?? 'index, follow') . '" />',
    ];

    if (!empty($meta['keywords'])) {
        $headTags[] = '<meta name="keywords" content="' . h($meta['keywords']) . '" />';
    }
    if (!empty($meta['publishedIso'])) {
        $headTags[] = '<meta property="article:published_time" content="' . h($meta['publishedIso']) . '" />';
    }
    if (!empty($meta['modifiedIso'])) {
        $headTags[] = '<meta property="article:modified_time" content="' . h($meta['modifiedIso']) . '" />';
    }
    if (!empty($settings['googleSiteVerification'])) {
        $headTags[] = '<meta name="google-site-verification" content="' . h((string)$settings['googleSiteVerification']) . '" />';
    }
    if (!empty($settings['bingSiteVerification'])) {
        $headTags[] = '<meta name="msvalidate.01" content="' . h((string)$settings['bingSiteVerification']) . '" />';
    }
    if (!empty($meta['jsonLd'])) {
        $ldJson = json_encode($meta['jsonLd'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP);
        if ($ldJson !== false) {
            $headTags[] = '<script type="application/ld+json">' . $ldJson . '</script>';
        }
    }

    $ga4Id = trim((string)($settings['ga4MeasurementId'] ?? ''));
    if ($ga4Id !== '' && preg_match('/^G-[A-Z0-9]+$/i', $ga4Id)) {
        $safeGa = h($ga4Id);
        $headTags[] = '<script async src="https://www.googletagmanager.com/gtag/js?id=' . $safeGa . '"></script>';
        $headTags[] = "<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','{$safeGa}',{anonymize_ip:true});</script>";
    }

    $ssrJson = json_encode($ssrPayload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP);
    $ssrScript = '<script id="chronicles-ssr-data" type="application/json">' . ($ssrJson ?: '{}') . '</script>';

    $inject = implode("\n", $headTags) . "\n" . $ssrScript . "\n</head>";
    $html = preg_replace('/<\/head>/i', $inject, $html, 1) ?? $html;

    if ($ssrBodyHtml !== '' && $ssrContainerId !== '') {
        $pattern = '/<div\b[^>]*\bid="' . preg_quote($ssrContainerId, '/') . '"[^>]*><\/div>/i';
        $replacement = '<div id="' . h($ssrContainerId) . '" class="sr-only">' . $ssrBodyHtml . '</div>';
        $html = preg_replace($pattern, str_replace(['\\', '$'], ['\\\\', '\\$'], $replacement), $html, 1) ?? $html;
    }

    return $html;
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

    $relatedArticles = fetch_related_articles($pdo, $id, $row['category_id'] ? (int)$row['category_id'] : null, 3);
    $comments = fetch_approved_comments($pdo, $id, 100);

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
        'focusKeyword'       => (string)($row['focus_keyword'] ?? ''),
        'canonicalUrl'       => (string)($row['canonical_url'] ?? ''),
        'ogImage'            => (string)($row['og_image'] ?? ''),
        'metaRobots'         => sanitize_meta_robots((string)($row['meta_robots'] ?? 'index, follow')),
        'publishedAt'        => $pubDate,
        'updatedAt'          => $row['updated_at'],
        'category'           => $row['category_id'] ? [
            'id'   => (int)$row['category_id'],
            'name' => $row['category_name'],
            'slug' => $row['category_slug'],
        ] : null,
        'tags'            => $tagsMap[$id] ?? [],
        'prevArticle'     => $prevArticle,
        'nextArticle'     => $nextArticle,
        'relatedArticles' => $relatedArticles,
        'comments'        => $comments,
    ];

    $shellPath = $outDir . '/blog/read.html';
    if (!is_file($shellPath)) {
        http_response_code(500);
        echo 'Reader template unavailable.';
        exit;
    }

    $defaultCanonical = 'https://sombit.itztec.com/blog/' . $article['slug'];
    $canonical = $article['canonicalUrl'] !== '' ? $article['canonicalUrl'] : $defaultCanonical;
    $seoTitle = ($article['seoTitle'] !== '' ? $article['seoTitle'] : $article['title']) . ' | ' . $settings['bookTitle'];
    $seoDesc = fallback_description($article['seoDescription'], $article['excerpt'], $article['content']);
    $ogImg = resolve_absolute_url($article['ogImage'] !== '' ? $article['ogImage'] : $article['coverImage']);
    $metaRobots = $article['metaRobots'];

    if (str_contains($metaRobots, 'noindex')) {
        header('X-Robots-Tag: ' . $metaRobots);
    }

    // Merge focusKeyword + seoKeywords cleanly without duplicates
    $kwParts = [];
    foreach (array_merge([$article['focusKeyword']], explode(',', (string)$article['seoKeywords'])) as $kw) {
        $cleanKw = trim($kw);
        if ($cleanKw !== '' && !in_array(mb_strtolower($cleanKw), array_map('mb_strtolower', $kwParts), true)) {
            $kwParts[] = $cleanKw;
        }
    }
    $mergedKeywords = implode(', ', $kwParts);

    $pubIso = iso8601_utc($pubDate);
    $modIso = iso8601_utc($article['updatedAt'] ?: $pubDate);
    $wordCount = str_word_count(trim(strip_tags($article['content'])));

    $breadcrumbs = [
        ['@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => 'https://sombit.itztec.com/'],
        ['@type' => 'ListItem', 'position' => 2, 'name' => 'My Blog', 'item' => 'https://sombit.itztec.com/blog'],
        ['@type' => 'ListItem', 'position' => 3, 'name' => $article['title'], 'item' => $canonical],
    ];

    $graph = [
        [
            '@type'            => 'BlogPosting',
            '@id'              => $canonical . '#article',
            'headline'         => $article['title'],
            'description'      => $seoDesc,
            'image'            => [$ogImg],
            'datePublished'    => $pubIso,
            'dateModified'     => $modIso,
            'inLanguage'       => 'en',
            'wordCount'        => max(1, $wordCount),
            'author'           => [
                '@type' => 'Person',
                '@id'   => 'https://sombit.itztec.com/#person',
                'name'  => $article['authorName'],
                'url'   => 'https://sombit.itztec.com/',
            ],
            'publisher'        => [
                '@type' => 'Person',
                '@id'   => 'https://sombit.itztec.com/#person',
                'name'  => 'Sombit Biswas',
                'url'   => 'https://sombit.itztec.com/',
            ],
            'mainEntityOfPage' => [
                '@type' => 'WebPage',
                '@id'   => $canonical,
            ],
            'isPartOf'         => [
                '@type' => 'Blog',
                '@id'   => 'https://sombit.itztec.com/blog#blog',
                'name'  => $settings['bookTitle'],
            ],
        ],
        [
            '@type'           => 'BreadcrumbList',
            'itemListElement' => $breadcrumbs,
        ],
    ];

    if ($article['category']) {
        $graph[0]['articleSection'] = $article['category']['name'];
    }
    if ($mergedKeywords !== '') {
        $graph[0]['keywords'] = $mergedKeywords;
    }

    // Build crawlable semantic HTML for initial SSR HTML payload
    $ssrHtmlParts = [];
    $ssrHtmlParts[] = '<nav aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/blog">My Blog</a></li><li>' . h($article['title']) . '</li></ol></nav>';
    $ssrHtmlParts[] = '<article>';
    $ssrHtmlParts[] = '<header><h1>' . h($article['title']) . '</h1>';
    $ssrHtmlParts[] = '<p>By <span>' . h($article['authorName']) . '</span> · Published <time datetime="' . h($pubIso) . '">' . h(substr($pubDate, 0, 10)) . '</time> · Updated <time datetime="' . h($modIso) . '">' . h(substr((string)$article['updatedAt'], 0, 10)) . '</time></p>';
    if ($article['category']) {
        $ssrHtmlParts[] = '<p>Category: ' . h($article['category']['name']) . '</p>';
    }
    if ($article['excerpt'] !== '') {
        $ssrHtmlParts[] = '<p>' . h($article['excerpt']) . '</p>';
    }
    $ssrHtmlParts[] = '</header>';
    if ($article['coverImage'] !== '') {
        $ssrHtmlParts[] = '<figure><img src="' . h($article['coverImage']) . '" alt="' . h($article['coverImageAlt'] ?: $article['title']) . '" />';
        if ($article['coverImageCaption'] !== '') {
            $ssrHtmlParts[] = '<figcaption>' . h($article['coverImageCaption']) . '</figcaption>';
        }
        $ssrHtmlParts[] = '</figure>';
    }
    $ssrHtmlParts[] = '<div>' . $article['content'] . '</div>';
    if (!empty($article['tags'])) {
        $tagNames = array_map(static fn($t) => h($t['name']), $article['tags']);
        $ssrHtmlParts[] = '<p>Tags: ' . implode(', ', $tagNames) . '</p>';
    }
    if (!empty($relatedArticles) || $prevArticle || $nextArticle) {
        $ssrHtmlParts[] = '<aside aria-label="Related Chronicles"><h2>Continue Reading</h2><ul>';
        if ($nextArticle) {
            $ssrHtmlParts[] = '<li><a href="/blog/' . h($nextArticle['slug']) . '">Newer: ' . h($nextArticle['title']) . '</a></li>';
        }
        if ($prevArticle) {
            $ssrHtmlParts[] = '<li><a href="/blog/' . h($prevArticle['slug']) . '">Earlier: ' . h($prevArticle['title']) . '</a></li>';
        }
        foreach ($relatedArticles as $rel) {
            $ssrHtmlParts[] = '<li><a href="/blog/' . h($rel['slug']) . '">' . h($rel['title']) . '</a></li>';
        }
        $ssrHtmlParts[] = '</ul></aside>';
    }
    if (!empty($comments)) {
        $ssrHtmlParts[] = '<section aria-label="Reader Comments"><h2>Reader Notes (' . count($comments) . ')</h2><ul>';
        foreach ($comments as $c) {
            $ssrHtmlParts[] = '<li><p><strong>' . h($c['authorName']) . '</strong> · <time>' . h(substr($c['createdAt'], 0, 10)) . '</time></p><p>' . h($c['commentText']) . '</p></li>';
        }
        $ssrHtmlParts[] = '</ul></section>';
    }
    $ssrHtmlParts[] = '</article>';

    $html = file_get_contents($shellPath);
    header('Cache-Control: public, max-age=60');
    echo inject_seo_and_data($html, [
        'title'        => $seoTitle,
        'description'  => $seoDesc,
        'keywords'     => $mergedKeywords,
        'authorName'   => $article['authorName'],
        'canonical'    => $canonical,
        'ogType'       => 'article',
        'siteName'     => $settings['bookTitle'],
        'image'        => $ogImg,
        'imageAlt'     => $article['coverImageAlt'] ?: $article['title'],
        'robots'       => $metaRobots,
        'publishedIso' => $pubIso,
        'modifiedIso'  => $modIso,
        'jsonLd'       => [
            '@context' => 'https://schema.org',
            '@graph'   => $graph,
        ],
    ], [
        'mode'     => 'article',
        'settings' => $settings,
        'article'  => $article,
    ], $settings, 'chronicles-ssr-article', implode("\n", $ssrHtmlParts));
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
            b.is_featured, b.reading_time_minutes, b.published_at, b.created_at, b.updated_at,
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
        'updatedAt'          => $r['updated_at'],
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

$blogIndexUrl = 'https://sombit.itztec.com/blog';
$blogIndexDesc = $settings['journalSubtitle'] . ' — Articles, thoughts, and technical chronicles by ' . $settings['authorName'] . '.';

$blogPostSchemas = array_map(static fn($b) => [
    '@type'         => 'BlogPosting',
    'headline'      => $b['title'],
    'url'           => 'https://sombit.itztec.com/blog/' . $b['slug'],
    'datePublished' => iso8601_utc($b['publishedAt']),
    'author'        => [
        '@type' => 'Person',
        'name'  => $b['authorName'],
    ],
], $blogs);

$indexGraph = [
    [
        '@type'       => 'Blog',
        '@id'         => $blogIndexUrl . '#blog',
        'url'         => $blogIndexUrl,
        'name'        => $settings['bookTitle'],
        'description' => $blogIndexDesc,
        'inLanguage'  => 'en',
        'author'      => [
            '@type' => 'Person',
            '@id'   => 'https://sombit.itztec.com/#person',
            'name'  => 'Sombit Biswas',
            'url'   => 'https://sombit.itztec.com/',
        ],
        'blogPost'    => $blogPostSchemas,
    ],
    [
        '@type'           => 'BreadcrumbList',
        'itemListElement' => [
            ['@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => 'https://sombit.itztec.com/'],
            ['@type' => 'ListItem', 'position' => 2, 'name' => 'My Blog', 'item' => $blogIndexUrl],
        ],
    ],
];

$indexSsrParts = [];
$indexSsrParts[] = '<nav aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li>My Blog</li></ol></nav>';
$indexSsrParts[] = '<section><h2>' . h($settings['bookTitle']) . ' — ' . h($settings['journalHeading']) . '</h2>';
$indexSsrParts[] = '<p>' . h($blogIndexDesc) . '</p>';
$indexSsrParts[] = '<p><a href="/">Back to My Journey</a> · <a href="/journey">Explore Portfolio Chapters</a></p>';
$indexSsrParts[] = '<ul>';
foreach ($blogs as $b) {
    $indexSsrParts[] = '<li><article><h3><a href="/blog/' . h($b['slug']) . '">' . h($b['title']) . '</a></h3><p>' . h($b['excerpt']) . '</p></article></li>';
}
$indexSsrParts[] = '</ul></section>';

$html = file_get_contents($shellPath);
header('Cache-Control: public, max-age=60');
echo inject_seo_and_data($html, [
    'title'       => $settings['bookTitle'] . ' — ' . $settings['authorName'],
    'description' => $blogIndexDesc,
    'keywords'    => 'Sombit Biswas blog, The Chronicles of Sombit, web development blog, full-stack articles',
    'authorName'  => 'Sombit Biswas',
    'canonical'   => $blogIndexUrl,
    'ogType'      => 'website',
    'siteName'    => $settings['bookTitle'],
    'image'       => 'https://sombit.itztec.com/images/sombit.png',
    'imageAlt'    => $settings['bookTitle'] . ' — ' . $settings['authorName'],
    'robots'      => 'index, follow',
    'jsonLd'      => [
        '@context' => 'https://schema.org',
        '@graph'   => $indexGraph,
    ],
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
], $settings, 'chronicles-ssr-index', implode("\n", $indexSsrParts));
