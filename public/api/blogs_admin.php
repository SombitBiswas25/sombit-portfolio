<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/storage/blog_db.php';

send_json_headers();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = (string)($_GET['action'] ?? 'list');
$pdo = get_blog_db();

if ($method === 'GET') {
    $session = get_authenticated_session();
    if ($session === null) {
        json_fail(401, 'Authentication required.');
    }

    if ($action === 'meta') {
        $cats = $pdo->query(
            'SELECT c.*, COUNT(b.id) AS post_count
             FROM blog_categories c
             LEFT JOIN blogs b ON b.category_id = c.id
             GROUP BY c.id
             ORDER BY c.name ASC'
        )->fetchAll();

        $tags = $pdo->query(
            'SELECT t.*, COUNT(r.blog_id) AS post_count
             FROM blog_tags t
             LEFT JOIN blog_tag_relations r ON r.tag_id = t.id
             GROUP BY t.id
             ORDER BY t.name ASC'
        )->fetchAll();

        echo json_encode([
            'ok'         => true,
            'settings'   => get_blog_settings($pdo),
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

    if ($action === 'list') {
        $q = trim((string)($_GET['q'] ?? ''));
        $status = trim((string)($_GET['status'] ?? ''));
        $categoryId = trim((string)($_GET['category'] ?? ''));
        $dateFrom = trim((string)($_GET['date_from'] ?? ''));
        $dateTo = trim((string)($_GET['date_to'] ?? ''));
        $sort = (string)($_GET['sort'] ?? 'updated_desc');
        $page = max(1, (int)($_GET['page'] ?? 1));
        $limit = min(50, max(1, (int)($_GET['limit'] ?? 12)));
        $offset = ($page - 1) * $limit;

        $where = ['1=1'];
        $params = [];

        if ($q !== '') {
            $where[] = '(b.title LIKE ? OR b.slug LIKE ? OR b.excerpt LIKE ?)';
            $like = '%' . $q . '%';
            $params[] = $like;
            $params[] = $like;
            $params[] = $like;
        }
        if (in_array($status, ['DRAFT', 'PUBLISHED', 'SCHEDULED', 'ARCHIVED'], true)) {
            $where[] = 'b.status = ?';
            $params[] = $status;
        }
        if ($categoryId !== '' && ctype_digit($categoryId)) {
            $where[] = 'b.category_id = ?';
            $params[] = (int)$categoryId;
        }
        if ($dateFrom !== '' && preg_match('/^\d{4}-\d{2}-\d{2}$/', $dateFrom)) {
            $where[] = 'date(COALESCE(b.published_at, b.created_at)) >= ?';
            $params[] = $dateFrom;
        }
        if ($dateTo !== '' && preg_match('/^\d{4}-\d{2}-\d{2}$/', $dateTo)) {
            $where[] = 'date(COALESCE(b.published_at, b.created_at)) <= ?';
            $params[] = $dateTo;
        }

        $orderSql = match ($sort) {
            'published_desc' => 'COALESCE(b.published_at, b.created_at) DESC, b.id DESC',
            'published_asc'  => 'COALESCE(b.published_at, b.created_at) ASC, b.id ASC',
            'title_asc'      => 'b.title COLLATE NOCASE ASC',
            default          => 'b.updated_at DESC, b.id DESC',
        };

        $whereSql = implode(' AND ', $where);
        $cnt = $pdo->prepare("SELECT COUNT(*) FROM blogs b WHERE {$whereSql}");
        $cnt->execute($params);
        $total = (int)$cnt->fetchColumn();

        $sql = "SELECT b.id, b.title, b.slug, b.excerpt, b.cover_image, b.cover_image_alt, b.author_name,
                       b.category_id, b.status, b.is_featured, b.reading_time_minutes, b.published_at, b.created_at, b.updated_at,
                       c.name AS category_name, c.slug AS category_slug
                FROM blogs b
                LEFT JOIN blog_categories c ON c.id = b.category_id
                WHERE {$whereSql}
                ORDER BY {$orderSql}
                LIMIT {$limit} OFFSET {$offset}";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll();

        $ids = array_map(static fn($r) => (int)$r['id'], $rows);
        $tagsMap = fetch_blog_tags_map($pdo, $ids);

        // Status counts summary
        $statusRows = $pdo->query('SELECT status, COUNT(*) AS cnt FROM blogs GROUP BY status')->fetchAll();
        $counts = ['DRAFT' => 0, 'PUBLISHED' => 0, 'SCHEDULED' => 0, 'ARCHIVED' => 0];
        foreach ($statusRows as $sr) {
            $counts[$sr['status']] = (int)$sr['cnt'];
        }

        echo json_encode([
            'ok'         => true,
            'total'      => $total,
            'page'       => $page,
            'totalPages' => max(1, (int)ceil($total / $limit)),
            'counts'     => $counts,
            'blogs'      => array_map(static function ($r) use ($tagsMap) {
                $id = (int)$r['id'];
                return [
                    'id'                 => $id,
                    'title'              => $r['title'],
                    'slug'               => $r['slug'],
                    'excerpt'            => $r['excerpt'],
                    'coverImage'         => $r['cover_image'],
                    'coverImageAlt'      => $r['cover_image_alt'],
                    'authorName'         => $r['author_name'],
                    'categoryId'         => $r['category_id'] ? (int)$r['category_id'] : null,
                    'categoryName'       => $r['category_name'] ?? 'Uncategorized',
                    'status'             => $r['status'],
                    'isFeatured'         => ((int)$r['is_featured']) === 1,
                    'readingTimeMinutes' => (int)$r['reading_time_minutes'],
                    'publishedAt'        => $r['published_at'],
                    'createdAt'          => $r['created_at'],
                    'updatedAt'          => $r['updated_at'],
                    'tags'               => $tagsMap[$id] ?? [],
                ];
            }, $rows),
        ]);
        exit;
    }

    if ($action === 'comments') {
        $cRows = $pdo->query(
            'SELECT c.id, c.blog_id, c.author_name, c.comment_text, c.status, c.created_at,
                    b.title AS blog_title, b.slug AS blog_slug
             FROM blog_comments c
             JOIN blogs b ON b.id = c.blog_id
             ORDER BY datetime(c.created_at) DESC, c.id DESC
             LIMIT 200'
        )->fetchAll();

        echo json_encode([
            'ok'       => true,
            'comments' => array_map(static fn($c) => [
                'id'          => (int)$c['id'],
                'blogId'      => (int)$c['blog_id'],
                'blogTitle'   => $c['blog_title'],
                'blogSlug'    => $c['blog_slug'],
                'authorName'  => $c['author_name'],
                'commentText' => $c['comment_text'],
                'status'      => $c['status'],
                'createdAt'   => $c['created_at'],
            ], $cRows),
        ]);
        exit;
    }

    if ($action === 'check_slug') {
        $rawSlug = trim((string)($_GET['slug'] ?? ''));
        $slug = slugify_text($rawSlug);
        $excludeId = (int)($_GET['exclude_id'] ?? 0);
        if ($slug === '' || !preg_match('/^[a-z0-9-]+$/', $slug)) {
            echo json_encode(['ok' => true, 'available' => false, 'slug' => $slug]);
            exit;
        }
        $chk = $pdo->prepare('SELECT id FROM blogs WHERE slug = ? AND id != ? LIMIT 1');
        $chk->execute([$slug, $excludeId]);
        $exists = (bool)$chk->fetchColumn();
        echo json_encode([
            'ok'        => true,
            'available' => !$exists,
            'slug'      => $slug,
        ]);
        exit;
    }

    if ($action === 'get' || $action === 'preview') {
        $id = (int)($_GET['id'] ?? 0);
        if ($id <= 0) {
            json_fail(404, 'Chronicle entry not found.');
        }
        $stmt = $pdo->prepare(
            'SELECT b.*, c.name AS category_name, c.slug AS category_slug
             FROM blogs b
             LEFT JOIN blog_categories c ON c.id = b.category_id
             WHERE b.id = ? LIMIT 1'
        );
        $stmt->execute([$id]);
        $r = $stmt->fetch();
        if (!$r) {
            json_fail(404, 'Chronicle entry not found.');
        }
        $tagsMap = fetch_blog_tags_map($pdo, [$id]);
        echo json_encode([
            'ok'       => true,
            'settings' => get_blog_settings($pdo),
            'blog'     => [
                'id'                 => $id,
                'title'              => $r['title'],
                'slug'               => $r['slug'],
                'excerpt'            => $r['excerpt'],
                'content'            => $r['content'],
                'coverImage'         => $r['cover_image'],
                'coverImageAlt'      => $r['cover_image_alt'],
                'coverImageCaption'  => $r['cover_image_caption'],
                'authorName'         => $r['author_name'],
                'categoryId'         => $r['category_id'] ? (int)$r['category_id'] : null,
                'category'           => $r['category_id'] ? [
                    'id'   => (int)$r['category_id'],
                    'name' => $r['category_name'],
                    'slug' => $r['category_slug'],
                ] : null,
                'status'             => $r['status'],
                'isFeatured'         => ((int)$r['is_featured']) === 1,
                'readingTimeMinutes' => (int)$r['reading_time_minutes'],
                'seoTitle'           => $r['seo_title'],
                'seoDescription'     => $r['seo_description'],
                'seoKeywords'        => $r['seo_keywords'],
                'focusKeyword'       => (string)($r['focus_keyword'] ?? ''),
                'canonicalUrl'       => (string)($r['canonical_url'] ?? ''),
                'ogImage'            => (string)($r['og_image'] ?? ''),
                'metaRobots'         => (string)($r['meta_robots'] ?? 'index, follow'),
                'publishedAt'        => $r['published_at'],
                'createdAt'          => $r['created_at'],
                'updatedAt'          => $r['updated_at'],
                'tags'               => $tagsMap[$id] ?? [],
            ],
        ]);
        exit;
    }

    json_fail(400, 'Unknown GET action.');
}

if ($method !== 'POST') {
    json_fail(405, 'Method not allowed.');
}

$session = require_authenticated_csrf();

$raw = file_get_contents('php://input');
if ($raw === false || strlen($raw) > 524288) {
    json_fail(400, 'Payload invalid or too large.');
}
$body = json_decode($raw, true);
if (!is_array($body)) {
    json_fail(400, 'Invalid JSON body.');
}

if ($action === 'save') {
    $id = isset($body['id']) && is_numeric($body['id']) ? (int)$body['id'] : 0;
    $title = mb_substr(trim((string)($body['title'] ?? '')), 0, 220);
    $rawSlug = trim((string)($body['slug'] ?? ''));
    $slug = slugify_text($rawSlug !== '' ? $rawSlug : $title);
    $excerpt = mb_substr(trim((string)($body['excerpt'] ?? '')), 0, 600);
    $rawContent = (string)($body['content'] ?? '');
    $content = sanitize_rich_html($rawContent);
    $coverImage = sanitize_safe_url((string)($body['coverImage'] ?? ''));
    $coverAlt = mb_substr(trim((string)($body['coverImageAlt'] ?? '')), 0, 240);
    $coverCaption = mb_substr(trim((string)($body['coverImageCaption'] ?? '')), 0, 400);
    $authorName = mb_substr(trim((string)($body['authorName'] ?? '')), 0, 120);
    if ($authorName === '') {
        $authorName = $session['username'] !== '' ? $session['username'] : 'Sombit Biswas';
    }
    $categoryId = isset($body['categoryId']) && is_numeric($body['categoryId']) && (int)$body['categoryId'] > 0
        ? (int)$body['categoryId']
        : null;
    $status = (string)($body['status'] ?? 'DRAFT');
    $isFeatured = !empty($body['isFeatured']) ? 1 : 0;
    $seoTitle = mb_substr(trim((string)($body['seoTitle'] ?? '')), 0, 180);
    $seoDesc = mb_substr(trim((string)($body['seoDescription'] ?? '')), 0, 320);
    $seoKeywords = mb_substr(trim((string)($body['seoKeywords'] ?? '')), 0, 300);
    $focusKeyword = mb_substr(trim((string)($body['focusKeyword'] ?? '')), 0, 120);
    $canonicalUrl = sanitize_canonical_url(isset($body['canonicalUrl']) ? (string)$body['canonicalUrl'] : '');
    $ogImage = sanitize_safe_url((string)($body['ogImage'] ?? ''));
    $metaRobots = sanitize_meta_robots(isset($body['metaRobots']) ? (string)$body['metaRobots'] : 'index, follow');
    $publishedAtInput = isset($body['publishedAt']) ? (string)$body['publishedAt'] : null;
    $tagsInput = is_array($body['tags'] ?? null) ? $body['tags'] : [];

    if (!in_array($status, ['DRAFT', 'PUBLISHED', 'SCHEDULED', 'ARCHIVED'], true)) {
        json_fail(422, 'Invalid publication status.');
    }
    if (mb_strlen($title) < 2) {
        json_fail(422, 'Blog title is required (at least 2 characters).');
    }
    if ($slug === '' || !preg_match('/^[a-z0-9-]+$/', $slug)) {
        json_fail(422, 'A valid URL-friendly slug is required.');
    }
    if ($status !== 'DRAFT') {
        if (mb_strlen($excerpt) < 5) {
            json_fail(422, 'Short description / excerpt is required (at least 5 characters).');
        }
        if ($content === '') {
            json_fail(422, 'Main blog content cannot be empty.');
        }
    }

    // Check category existence if provided
    if ($categoryId === null) {
        json_fail(422, 'Please choose a blog category.');
    }
    $catCheck = $pdo->prepare('SELECT id FROM blog_categories WHERE id = ?');
    $catCheck->execute([$categoryId]);
    if (!$catCheck->fetchColumn()) {
        json_fail(422, 'Selected category does not exist.');
    }

    // Enforce unique slug
    $slugStmt = $pdo->prepare('SELECT id FROM blogs WHERE slug = ? AND id != ? LIMIT 1');
    $slugStmt->execute([$slug, $id]);
    if ($slugStmt->fetchColumn()) {
        json_fail(409, "The slug '{$slug}' is already in use. Please choose another.");
    }

    $publishedAt = normalize_published_at($publishedAtInput, $status);
    if ($status === 'SCHEDULED' && $publishedAt === null) {
        json_fail(422, 'Please provide a valid scheduled publication date and time.');
    }

    $readingMinutes = estimate_reading_time($content);
    $now = gmdate('Y-m-d H:i:s');

    $pdo->beginTransaction();
    try {
        if ($id > 0) {
            $exists = $pdo->prepare('SELECT id, published_at FROM blogs WHERE id = ?');
            $exists->execute([$id]);
            $prevRow = $exists->fetch();
            if (!$prevRow) {
                $pdo->rollBack();
                json_fail(404, 'Blog entry not found.');
            }
            if ($publishedAt === null && $status === 'PUBLISHED' && !empty($prevRow['published_at'])) {
                $publishedAt = $prevRow['published_at'];
            }

            $upd = $pdo->prepare(
                'UPDATE blogs SET
                    title = ?, slug = ?, excerpt = ?, content = ?,
                    cover_image = ?, cover_image_alt = ?, cover_image_caption = ?,
                    author_name = ?, category_id = ?, status = ?, is_featured = ?,
                    reading_time_minutes = ?, seo_title = ?, seo_description = ?, seo_keywords = ?,
                    focus_keyword = ?, canonical_url = ?, og_image = ?, meta_robots = ?,
                    published_at = ?, updated_at = ?
                 WHERE id = ?'
            );
            $upd->execute([
                $title, $slug, $excerpt, $content,
                $coverImage, $coverAlt, $coverCaption,
                $authorName, $categoryId, $status, $isFeatured,
                $readingMinutes, $seoTitle, $seoDesc, $seoKeywords,
                $focusKeyword, $canonicalUrl, $ogImage, $metaRobots,
                $publishedAt, $now, $id,
            ]);
            $blogId = $id;
        } else {
            $ins = $pdo->prepare(
                'INSERT INTO blogs (
                    title, slug, excerpt, content,
                    cover_image, cover_image_alt, cover_image_caption,
                    author_name, category_id, status, is_featured,
                    reading_time_minutes, seo_title, seo_description, seo_keywords,
                    focus_keyword, canonical_url, og_image, meta_robots,
                    published_at, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $ins->execute([
                $title, $slug, $excerpt, $content,
                $coverImage, $coverAlt, $coverCaption,
                $authorName, $categoryId, $status, $isFeatured,
                $readingMinutes, $seoTitle, $seoDesc, $seoKeywords,
                $focusKeyword, $canonicalUrl, $ogImage, $metaRobots,
                $publishedAt, $now, $now,
            ]);
            $blogId = (int)$pdo->lastInsertId();
        }

        // Sync tags transactionally
        $pdo->prepare('DELETE FROM blog_tag_relations WHERE blog_id = ?')->execute([$blogId]);
        $findTag = $pdo->prepare('SELECT id FROM blog_tags WHERE slug = ? LIMIT 1');
        $insTag = $pdo->prepare('INSERT INTO blog_tags (name, slug) VALUES (?, ?)');
        $relTag = $pdo->prepare('INSERT OR IGNORE INTO blog_tag_relations (blog_id, tag_id) VALUES (?, ?)');

        foreach ($tagsInput as $rawTag) {
            $tName = mb_substr(trim((string)$rawTag), 0, 50);
            if ($tName === '') {
                continue;
            }
            $tSlug = slugify_text($tName);
            if ($tSlug === '') {
                continue;
            }
            $findTag->execute([$tSlug]);
            $tagId = $findTag->fetchColumn();
            if (!$tagId) {
                $insTag->execute([$tName, $tSlug]);
                $tagId = (int)$pdo->lastInsertId();
            }
            $relTag->execute([$blogId, (int)$tagId]);
        }

        // Link cover_image & inline images in blog_media where unattached
        if ($coverImage !== '') {
            $pdo->prepare('UPDATE blog_media SET blog_id = ? WHERE file_path = ? AND blog_id IS NULL')
                ->execute([$blogId, $coverImage]);
        }
        if (preg_match_all('/\/api\/media\.php\?f=(?:thumb_)?[a-f0-9]{32}\.(?:png|jpg|webp)/', $content, $matches)) {
            $updMedia = $pdo->prepare('UPDATE blog_media SET blog_id = ? WHERE file_path = ? AND blog_id IS NULL');
            foreach (array_unique($matches[0]) as $imgUrl) {
                $updMedia->execute([$blogId, $imgUrl]);
            }
        }

        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        json_fail(500, 'Unable to save blog entry.');
    }

    echo json_encode([
        'ok'      => true,
        'id'      => $blogId,
        'slug'    => $slug,
        'status'  => $status,
        'message' => $id > 0 ? 'Chronicle updated successfully.' : 'Chronicle created successfully.',
    ]);
    exit;
}

if ($action === 'status') {
    $id = (int)($body['id'] ?? 0);
    $status = (string)($body['status'] ?? '');
    if ($id <= 0 || !in_array($status, ['DRAFT', 'PUBLISHED', 'SCHEDULED', 'ARCHIVED'], true)) {
        json_fail(422, 'Invalid blog id or status.');
    }
    $now = gmdate('Y-m-d H:i:s');
    $stmt = $pdo->prepare('SELECT published_at FROM blogs WHERE id = ?');
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    if (!$row) {
        json_fail(404, 'Chronicle not found.');
    }
    $pubAt = $row['published_at'];
    if ($status === 'PUBLISHED' && empty($pubAt)) {
        $pubAt = $now;
    }

    $upd = $pdo->prepare('UPDATE blogs SET status = ?, published_at = ?, updated_at = ? WHERE id = ?');
    $upd->execute([$status, $pubAt, $now, $id]);

    echo json_encode(['ok' => true, 'status' => $status, 'message' => "Status updated to {$status}."]);
    exit;
}

if ($action === 'delete') {
    $id = (int)($body['id'] ?? 0);
    if ($id <= 0) {
        json_fail(422, 'Invalid blog id.');
    }
    $pdo->beginTransaction();
    try {
        $pdo->prepare('DELETE FROM blog_tag_relations WHERE blog_id = ?')->execute([$id]);
        $del = $pdo->prepare('DELETE FROM blogs WHERE id = ?');
        $del->execute([$id]);
        if ($del->rowCount() === 0) {
            $pdo->rollBack();
            json_fail(404, 'Chronicle not found.');
        }
        $pdo->commit();
    } catch (Throwable) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        json_fail(500, 'Unable to delete chronicle.');
    }

    echo json_encode(['ok' => true, 'message' => 'Chronicle deleted safely.']);
    exit;
}

if ($action === 'save_category') {
    $id = isset($body['id']) && is_numeric($body['id']) ? (int)$body['id'] : 0;
    $name = mb_substr(trim((string)($body['name'] ?? '')), 0, 80);
    $slug = slugify_text((string)($body['slug'] ?? '') ?: $name);
    $desc = mb_substr(trim((string)($body['description'] ?? '')), 0, 260);

    if (mb_strlen($name) < 2 || $slug === '') {
        json_fail(422, 'Category name is required.');
    }

    $dup = $pdo->prepare('SELECT id FROM blog_categories WHERE slug = ? AND id != ?');
    $dup->execute([$slug, $id]);
    if ($dup->fetchColumn()) {
        json_fail(409, "Category slug '{$slug}' already exists.");
    }

    $now = gmdate('Y-m-d H:i:s');
    if ($id > 0) {
        $pdo->prepare('UPDATE blog_categories SET name = ?, slug = ?, description = ?, updated_at = ? WHERE id = ?')
            ->execute([$name, $slug, $desc, $now, $id]);
    } else {
        $pdo->prepare('INSERT INTO blog_categories (name, slug, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?)')
            ->execute([$name, $slug, $desc, $now, $now]);
        $id = (int)$pdo->lastInsertId();
    }
    echo json_encode(['ok' => true, 'id' => $id, 'message' => 'Category saved.']);
    exit;
}

if ($action === 'delete_category') {
    $id = (int)($body['id'] ?? 0);
    if ($id <= 0) {
        json_fail(422, 'Invalid category id.');
    }
    $pdo->prepare('DELETE FROM blog_categories WHERE id = ?')->execute([$id]);
    echo json_encode(['ok' => true, 'message' => 'Category removed.']);
    exit;
}

if ($action === 'delete_tag') {
    $id = (int)($body['id'] ?? 0);
    if ($id <= 0) {
        json_fail(422, 'Invalid tag id.');
    }
    $pdo->prepare('DELETE FROM blog_tags WHERE id = ?')->execute([$id]);
    echo json_encode(['ok' => true, 'message' => 'Tag removed.']);
    exit;
}

if ($action === 'save_settings') {
    $bookTitle = mb_substr(trim((string)($body['bookTitle'] ?? '')), 0, 120);
    $bookSubtitle = mb_substr(trim((string)($body['bookSubtitle'] ?? '')), 0, 180);
    $authorName = mb_substr(trim((string)($body['authorName'] ?? '')), 0, 100);
    $journalHeading = mb_substr(trim((string)($body['journalHeading'] ?? '')), 0, 100);
    $journalSubtitle = mb_substr(trim((string)($body['journalSubtitle'] ?? '')), 0, 220);
    $googleSiteVerification = mb_substr(trim((string)($body['googleSiteVerification'] ?? '')), 0, 120);
    $bingSiteVerification = mb_substr(trim((string)($body['bingSiteVerification'] ?? '')), 0, 120);
    $ga4Raw = mb_substr(trim((string)($body['ga4MeasurementId'] ?? '')), 0, 40);
    $ga4MeasurementId = ($ga4Raw !== '' && preg_match('/^G-[A-Z0-9]+$/i', $ga4Raw)) ? strtoupper($ga4Raw) : '';

    if ($bookTitle === '' || $authorName === '' || $journalHeading === '') {
        json_fail(422, 'Book title, author name, and journal heading are required.');
    }

    $upd = $pdo->prepare(
        'UPDATE blog_settings SET book_title = ?, book_subtitle = ?, author_name = ?, journal_heading = ?, journal_subtitle = ?, google_site_verification = ?, bing_site_verification = ?, ga4_measurement_id = ?, updated_at = ? WHERE id = 1'
    );
    $upd->execute([
        $bookTitle,
        $bookSubtitle,
        $authorName,
        $journalHeading,
        $journalSubtitle,
        $googleSiteVerification,
        $bingSiteVerification,
        $ga4MeasurementId,
        gmdate('Y-m-d H:i:s'),
    ]);

    echo json_encode(['ok' => true, 'message' => 'Journal book settings saved.']);
    exit;
}

if ($action === 'toggle_comment') {
    $id = (int)($body['id'] ?? 0);
    $status = (string)($body['status'] ?? '');
    if ($id <= 0 || !in_array($status, ['APPROVED', 'HIDDEN'], true)) {
        json_fail(422, 'Invalid comment id or status.');
    }
    $pdo->prepare('UPDATE blog_comments SET status = ? WHERE id = ?')->execute([$status, $id]);
    echo json_encode(['ok' => true, 'status' => $status, 'message' => "Comment marked as {$status}."]);
    exit;
}

if ($action === 'delete_comment') {
    $id = (int)($body['id'] ?? 0);
    if ($id <= 0) {
        json_fail(422, 'Invalid comment id.');
    }
    $pdo->prepare('DELETE FROM blog_comments WHERE id = ?')->execute([$id]);
    echo json_encode(['ok' => true, 'message' => 'Comment deleted.']);
    exit;
}

json_fail(400, 'Unknown POST action.');
