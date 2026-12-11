<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/storage/blog_db.php';

header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: public, max-age=60');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    json_fail(405, 'Method not allowed.');
}

$pdo = get_blog_db();
$action = (string)($_GET['action'] ?? 'list');
$visWhere = public_visibility_where('b');
$settings = get_blog_settings($pdo);

if ($action === 'list') {
    $q = trim((string)($_GET['q'] ?? ''));
    $categorySlug = trim((string)($_GET['category'] ?? ''));
    $tagSlug = trim((string)($_GET['tag'] ?? ''));
    $featuredOnly = (($_GET['featured'] ?? '') === '1');
    $page = max(1, (int)($_GET['page'] ?? 1));
    $limit = min(30, max(1, (int)($_GET['limit'] ?? 10)));
    $offset = ($page - 1) * $limit;

    $whereParts = [$visWhere];
    $params = [];

    if ($q !== '') {
        $whereParts[] = '(b.title LIKE ? OR b.excerpt LIKE ? OR b.content LIKE ?)';
        $like = '%' . $q . '%';
        $params[] = $like;
        $params[] = $like;
        $params[] = $like;
    }

    if ($categorySlug !== '') {
        $whereParts[] = 'c.slug = ?';
        $params[] = $categorySlug;
    }

    if ($tagSlug !== '') {
        $whereParts[] = 'EXISTS (SELECT 1 FROM blog_tag_relations r JOIN blog_tags t ON t.id = r.tag_id WHERE r.blog_id = b.id AND t.slug = ?)';
        $params[] = $tagSlug;
    }

    if ($featuredOnly) {
        $whereParts[] = 'b.is_featured = 1';
    }

    $whereSql = implode(' AND ', $whereParts);

    $countStmt = $pdo->prepare(
        "SELECT COUNT(*) FROM blogs b LEFT JOIN blog_categories c ON c.id = b.category_id WHERE {$whereSql}"
    );
    $countStmt->execute($params);
    $total = (int)$countStmt->fetchColumn();

    $listSql = "SELECT b.id, b.title, b.slug, b.excerpt, b.cover_image, b.cover_image_alt, b.author_name,
                       b.is_featured, b.reading_time_minutes, b.published_at, b.created_at,
                       c.id AS category_id, c.name AS category_name, c.slug AS category_slug
                FROM blogs b
                LEFT JOIN blog_categories c ON c.id = b.category_id
                WHERE {$whereSql}
                ORDER BY COALESCE(b.published_at, b.created_at) DESC, b.id DESC
                LIMIT {$limit} OFFSET {$offset}";
    $stmt = $pdo->prepare($listSql);
    $stmt->execute($params);
    $rows = $stmt->fetchAll();

    $blogIds = array_map(static fn($r) => (int)$r['id'], $rows);
    $tagsMap = fetch_blog_tags_map($pdo, $blogIds);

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

    // Categories with published counts
    $cats = $pdo->query(
        "SELECT c.id, c.name, c.slug, c.description, COUNT(b.id) AS post_count
         FROM blog_categories c
         LEFT JOIN blogs b ON b.category_id = c.id AND {$visWhere}
         GROUP BY c.id
         ORDER BY c.name ASC"
    )->fetchAll();

    // Active tags used by published posts
    $tags = $pdo->query(
        "SELECT t.id, t.name, t.slug, COUNT(DISTINCT b.id) AS post_count
         FROM blog_tags t
         JOIN blog_tag_relations r ON r.tag_id = t.id
         JOIN blogs b ON b.id = r.blog_id AND {$visWhere}
         GROUP BY t.id
         ORDER BY t.name ASC"
    )->fetchAll();

    echo json_encode([
        'ok'         => true,
        'settings'   => $settings,
        'blogs'      => $blogs,
        'total'      => $total,
        'page'       => $page,
        'totalPages' => max(1, (int)ceil($total / $limit)),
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
    exit;
}

if ($action === 'detail') {
    $slug = trim((string)($_GET['slug'] ?? ''));
    if ($slug === '' || !preg_match('/^[a-z0-9-]+$/', $slug)) {
        json_fail(404, 'Chronicle entry not found.');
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
        json_fail(404, 'Chronicle entry not found.');
    }

    $id = (int)$row['id'];
    $tagsMap = fetch_blog_tags_map($pdo, [$id]);
    $pubDate = $row['published_at'] ?: $row['created_at'];

    // Previous (older) and Next (newer) published articles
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

    echo json_encode([
        'ok'       => true,
        'settings' => $settings,
        'article'  => [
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
            'metaRobots'         => (string)($row['meta_robots'] ?? 'index, follow'),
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
            'comments'        => fetch_approved_comments($pdo, $id, 100),
        ],
    ]);
    exit;
}

json_fail(400, 'Unknown action.');
