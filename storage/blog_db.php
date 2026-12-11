<?php
declare(strict_types=1);

require_once __DIR__ . '/admin_lib.php';

define('SOMBIT_BLOG_DB_FILE', SOMBIT_STORAGE_DIR . '/chronicles.sqlite');

function get_blog_db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $isNew = !is_file(SOMBIT_BLOG_DB_FILE);
    $pdo = new PDO('sqlite:' . SOMBIT_BLOG_DB_FILE, null, null, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);

    $pdo->exec('PRAGMA foreign_keys = ON;');
    $pdo->exec('PRAGMA journal_mode = WAL;');
    $pdo->exec('PRAGMA busy_timeout = 5000;');

    run_blog_migrations($pdo);

    if ($isNew) {
        @chmod(SOMBIT_BLOG_DB_FILE, 0640);
    }

    return $pdo;
}

function run_blog_migrations(PDO $pdo): void
{
    $pdo->exec(<<<'SQL'
        CREATE TABLE IF NOT EXISTS blog_categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            slug TEXT NOT NULL UNIQUE,
            description TEXT NOT NULL DEFAULT '',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS blogs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            slug TEXT NOT NULL UNIQUE,
            excerpt TEXT NOT NULL,
            content TEXT NOT NULL,
            cover_image TEXT NOT NULL DEFAULT '',
            cover_image_alt TEXT NOT NULL DEFAULT '',
            cover_image_caption TEXT NOT NULL DEFAULT '',
            author_name TEXT NOT NULL DEFAULT 'Sombit Biswas',
            category_id INTEGER REFERENCES blog_categories(id) ON DELETE SET NULL,
            status TEXT NOT NULL CHECK(status IN ('DRAFT', 'PUBLISHED', 'SCHEDULED', 'ARCHIVED')) DEFAULT 'DRAFT',
            is_featured INTEGER NOT NULL DEFAULT 0,
            reading_time_minutes INTEGER NOT NULL DEFAULT 1,
            seo_title TEXT NOT NULL DEFAULT '',
            seo_description TEXT NOT NULL DEFAULT '',
            seo_keywords TEXT NOT NULL DEFAULT '',
            published_at TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS blog_tags (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            slug TEXT NOT NULL UNIQUE
        );

        CREATE TABLE IF NOT EXISTS blog_tag_relations (
            blog_id INTEGER NOT NULL REFERENCES blogs(id) ON DELETE CASCADE,
            tag_id INTEGER NOT NULL REFERENCES blog_tags(id) ON DELETE CASCADE,
            PRIMARY KEY (blog_id, tag_id)
        );

        CREATE TABLE IF NOT EXISTS blog_media (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            blog_id INTEGER REFERENCES blogs(id) ON DELETE SET NULL,
            file_path TEXT NOT NULL UNIQUE,
            thumbnail_path TEXT NOT NULL DEFAULT '',
            original_filename TEXT NOT NULL,
            mime_type TEXT NOT NULL,
            file_size INTEGER NOT NULL,
            alt_text TEXT NOT NULL DEFAULT '',
            caption TEXT NOT NULL DEFAULT '',
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS blog_settings (
            id INTEGER PRIMARY KEY CHECK(id = 1),
            book_title TEXT NOT NULL,
            book_subtitle TEXT NOT NULL,
            author_name TEXT NOT NULL,
            journal_heading TEXT NOT NULL,
            journal_subtitle TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS blog_comments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            blog_id INTEGER NOT NULL REFERENCES blogs(id) ON DELETE CASCADE,
            author_name TEXT NOT NULL,
            comment_text TEXT NOT NULL,
            status TEXT NOT NULL CHECK(status IN ('APPROVED', 'HIDDEN')) DEFAULT 'APPROVED',
            ip_hash TEXT NOT NULL DEFAULT '',
            created_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_blogs_status_pub ON blogs(status, published_at DESC);
        CREATE INDEX IF NOT EXISTS idx_blogs_category ON blogs(category_id);
        CREATE INDEX IF NOT EXISTS idx_blogs_featured ON blogs(is_featured);
        CREATE INDEX IF NOT EXISTS idx_blog_media_blog ON blog_media(blog_id);
        CREATE INDEX IF NOT EXISTS idx_blog_comments_blog_created ON blog_comments(blog_id, status, created_at DESC);
SQL);

    ensure_table_columns($pdo, 'blogs', [
        'focus_keyword' => "TEXT NOT NULL DEFAULT ''",
        'canonical_url' => "TEXT NOT NULL DEFAULT ''",
        'og_image'      => "TEXT NOT NULL DEFAULT ''",
        'meta_robots'   => "TEXT NOT NULL DEFAULT 'index, follow'",
    ]);

    ensure_table_columns($pdo, 'blog_settings', [
        'google_site_verification' => "TEXT NOT NULL DEFAULT ''",
        'bing_site_verification'   => "TEXT NOT NULL DEFAULT ''",
        'ga4_measurement_id'       => "TEXT NOT NULL DEFAULT ''",
    ]);

    // Seed default book settings row if missing (no fake blog articles!)
    $stmt = $pdo->query('SELECT COUNT(*) FROM blog_settings WHERE id = 1');
    if ((int)$stmt->fetchColumn() === 0) {
        $now = gmdate('Y-m-d H:i:s');
        $ins = $pdo->prepare(
            'INSERT INTO blog_settings (id, book_title, book_subtitle, author_name, journal_heading, journal_subtitle, updated_at)
             VALUES (1, ?, ?, ?, ?, ?, ?)'
        );
        $ins->execute([
            'THE CHRONICLES OF SOMBIT',
            'THOUGHTS, IDEAS, KNOWLEDGE & EXPERIENCES',
            'SOMBIT BISWAS',
            'THE JOURNAL',
            'Explore the thoughts and stories written over time.',
            $now,
        ]);
    }

    // Seed initial categories only when category table is completely empty
    $catCount = (int)$pdo->query('SELECT COUNT(*) FROM blog_categories')->fetchColumn();
    if ($catCount === 0) {
        $now = gmdate('Y-m-d H:i:s');
        $defaults = [
            ['Technology & Code', 'technology-code', 'Reflections on web engineering, servers, and software craft.'],
            ['Full-Stack Craft', 'full-stack-craft', 'Lessons from building frontend, backend, and database systems.'],
            ['Teaching & Learning', 'teaching-learning', 'Insights from mentoring students and simplifying complex concepts.'],
            ['Personal Reflections', 'personal-reflections', 'Notes on curiosity, creativity, and the journey beyond code.'],
        ];
        $insCat = $pdo->prepare(
            'INSERT INTO blog_categories (name, slug, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
        );
        foreach ($defaults as $row) {
            $insCat->execute([$row[0], $row[1], $row[2], $now, $now]);
        }
    }
}

function ensure_table_columns(PDO $pdo, string $table, array $columns): void
{
    $existing = [];
    foreach ($pdo->query("PRAGMA table_info({$table})")->fetchAll() as $col) {
        if (isset($col['name'])) {
            $existing[(string)$col['name']] = true;
        }
    }
    foreach ($columns as $name => $definition) {
        if (!isset($existing[$name])) {
            $pdo->exec("ALTER TABLE {$table} ADD COLUMN {$name} {$definition}");
        }
    }
}

function sanitize_meta_robots(?string $input): string
{
    $val = strtolower(trim((string)$input));
    $allowed = ['index, follow', 'noindex, follow', 'index, nofollow', 'noindex, nofollow'];
    return in_array($val, $allowed, true) ? $val : 'index, follow';
}

function sanitize_canonical_url(?string $input): string
{
    $trimmed = mb_substr(trim((string)$input), 0, 400);
    if ($trimmed === '') {
        return '';
    }
    if (str_starts_with($trimmed, '/')) {
        return 'https://sombit.itztec.com' . $trimmed;
    }
    $lower = strtolower($trimmed);
    if (str_starts_with($lower, 'https://') || str_starts_with($lower, 'http://')) {
        return filter_var($trimmed, FILTER_VALIDATE_URL) ? $trimmed : '';
    }
    return '';
}

function resolve_absolute_url(string $pathOrUrl, string $fallbackPath = '/images/sombit.png'): string
{
    $trimmed = trim($pathOrUrl);
    if ($trimmed === '') {
        $trimmed = $fallbackPath;
    }
    if (str_starts_with($trimmed, 'https://') || str_starts_with($trimmed, 'http://')) {
        return $trimmed;
    }
    $clean = str_starts_with($trimmed, '/') ? $trimmed : '/' . $trimmed;
    return 'https://sombit.itztec.com' . $clean;
}

function fetch_approved_comments(PDO $pdo, int $blogId, int $limit = 100): array
{
    $stmt = $pdo->prepare(
        "SELECT id, blog_id, author_name, comment_text, created_at
         FROM blog_comments
         WHERE blog_id = ? AND status = 'APPROVED'
         ORDER BY datetime(created_at) DESC, id DESC
         LIMIT ?"
    );
    $stmt->execute([$blogId, max(1, min(200, $limit))]);
    return array_map(static fn($r) => [
        'id'          => (int)$r['id'],
        'blogId'      => (int)$r['blog_id'],
        'authorName'  => $r['author_name'],
        'commentText' => $r['comment_text'],
        'createdAt'   => $r['created_at'],
    ], $stmt->fetchAll());
}

function fetch_related_articles(PDO $pdo, int $blogId, ?int $categoryId, int $limit = 3): array
{
    $visWhere = public_visibility_where('b');
    $sql = "SELECT b.id, b.title, b.slug, b.excerpt, b.cover_image, b.cover_image_alt,
                   b.published_at, b.created_at, c.name AS category_name
            FROM blogs b
            LEFT JOIN blog_categories c ON c.id = b.category_id
            WHERE {$visWhere}
              AND b.id != ?
              AND COALESCE(b.meta_robots, 'index, follow') NOT LIKE '%noindex%'
            ORDER BY (CASE WHEN b.category_id = ? THEN 0 ELSE 1 END) ASC,
                     COALESCE(b.published_at, b.created_at) DESC,
                     b.id DESC
            LIMIT ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$blogId, $categoryId ?? -1, max(1, min(6, $limit))]);
    return array_map(static fn($r) => [
        'id'            => (int)$r['id'],
        'title'         => $r['title'],
        'slug'          => $r['slug'],
        'excerpt'       => $r['excerpt'],
        'coverImage'    => $r['cover_image'],
        'coverImageAlt' => $r['cover_image_alt'],
        'publishedAt'   => $r['published_at'] ?: $r['created_at'],
        'categoryName'  => $r['category_name'] ?? '',
    ], $stmt->fetchAll());
}

function slugify_text(string $text): string
{
    $lower = mb_strtolower(trim($text), 'UTF-8');
    $slug = preg_replace('/[^a-z0-9]+/u', '-', $lower) ?? '';
    $slug = trim($slug, '-');
    return mb_substr($slug, 0, 120);
}

function estimate_reading_time(string $html): int
{
    $plain = trim(strip_tags($html));
    if ($plain === '') {
        return 1;
    }
    $words = preg_split('/\s+/u', $plain, -1, PREG_SPLIT_NO_EMPTY);
    $count = is_array($words) ? count($words) : 0;
    return max(1, (int)ceil($count / 200));
}

function normalize_published_at(?string $input, string $status): ?string
{
    $trimmed = trim((string)$input);
    if ($trimmed !== '') {
        try {
            $dt = new DateTimeImmutable($trimmed);
            return $dt->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d H:i:s');
        } catch (Throwable) {
            return null;
        }
    }
    if ($status === 'PUBLISHED') {
        return gmdate('Y-m-d H:i:s');
    }
    return null;
}

function public_visibility_where(string $alias = 'b'): string
{
    $p = $alias !== '' ? $alias . '.' : '';
    return "({$p}status = 'PUBLISHED' OR ({$p}status = 'SCHEDULED' AND {$p}published_at IS NOT NULL AND datetime({$p}published_at) <= datetime('now')))";
}

function sanitize_rich_html(string $html): string
{
    $html = trim($html);
    if ($html === '') {
        return '';
    }

    $allowedTags = [
        'h1', 'h2', 'h3', 'h4', 'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's',
        'code', 'pre', 'blockquote', 'ul', 'ol', 'li', 'a', 'img', 'figure',
        'figcaption', 'hr', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'div', 'span',
    ];

    $prevErrors = libxml_use_internal_errors(true);
    $doc = new DOMDocument('1.0', 'UTF-8');
    // Wrap in UTF-8 marker and parse safely without network/entity expansion
    $wrapped = '<?xml encoding="utf-8" ?><div id="__root__">' . $html . '</div>';
    $doc->loadHTML($wrapped, LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD | LIBXML_NONET | LIBXML_NOENT);
    libxml_clear_errors();
    libxml_use_internal_errors($prevErrors);

    $root = $doc->getElementById('__root__');
    if (!$root) {
        return htmlspecialchars(strip_tags($html), ENT_QUOTES, 'UTF-8');
    }

    $walk = static function (DOMNode $node) use (&$walk, $allowedTags): void {
        $children = [];
        foreach ($node->childNodes as $child) {
            $children[] = $child;
        }

        foreach ($children as $child) {
            if ($child instanceof DOMComment) {
                $node->removeChild($child);
                continue;
            }
            if (!($child instanceof DOMElement)) {
                continue;
            }

            $tag = strtolower($child->tagName);
            if (!in_array($tag, $allowedTags, true)) {
                // Drop dangerous tag + children completely for active tags
                if (in_array($tag, ['script', 'style', 'iframe', 'object', 'embed', 'svg', 'math', 'form', 'input', 'textarea', 'button'], true)) {
                    $node->removeChild($child);
                    continue;
                }
                // Otherwise unwrap unknown formatting wrappers
                $walk($child);
                while ($child->firstChild) {
                    $node->insertBefore($child->firstChild, $child);
                }
                $node->removeChild($child);
                continue;
            }

            // Clean attributes strictly
            $attrs = [];
            foreach ($child->attributes as $attr) {
                $attrs[] = $attr->name;
            }

            foreach ($attrs as $attrName) {
                $lowerAttr = strtolower($attrName);
                $val = $child->getAttribute($attrName);

                if (str_starts_with($lowerAttr, 'on')) {
                    $child->removeAttribute($attrName);
                    continue;
                }

                if ($tag === 'a' && $lowerAttr === 'href') {
                    $trimHref = trim($val);
                    $ok = str_starts_with($trimHref, '/')
                        || str_starts_with(strtolower($trimHref), 'https://')
                        || str_starts_with(strtolower($trimHref), 'http://')
                        || str_starts_with(strtolower($trimHref), 'mailto:');
                    if (!$ok) {
                        $child->removeAttribute($attrName);
                    } else {
                        $child->setAttribute('href', $trimHref);
                        if (str_starts_with(strtolower($trimHref), 'http')) {
                            $child->setAttribute('target', '_blank');
                            $child->setAttribute('rel', 'noopener noreferrer');
                        }
                    }
                    continue;
                }

                if ($tag === 'img' && $lowerAttr === 'src') {
                    $safeSrc = sanitize_safe_url($val);
                    if ($safeSrc === '') {
                        $child->removeAttribute($attrName);
                    } else {
                        $child->setAttribute('src', $safeSrc);
                    }
                    continue;
                }

                if ($lowerAttr === 'style') {
                    // Only permit safe text-align or width rules
                    $safeStyles = [];
                    foreach (explode(';', $val) as $decl) {
                        $parts = explode(':', $decl, 2);
                        if (count($parts) !== 2) {
                            continue;
                        }
                        $prop = strtolower(trim($parts[0]));
                        $pval = strtolower(trim($parts[1]));
                        if ($prop === 'text-align' && in_array($pval, ['left', 'center', 'right', 'justify'], true)) {
                            $safeStyles[] = "text-align: {$pval}";
                        } elseif ($prop === 'width' && preg_match('/^\d{1,4}(%|px)$/', $pval)) {
                            $safeStyles[] = "width: {$pval}";
                        }
                    }
                    if (!empty($safeStyles)) {
                        $child->setAttribute('style', implode('; ', $safeStyles));
                    } else {
                        $child->removeAttribute('style');
                    }
                    continue;
                }

                $allowedAttrsByTag = [
                    'a'          => ['href', 'target', 'rel', 'title'],
                    'img'        => ['src', 'alt', 'title', 'width', 'height', 'style'],
                    'th'         => ['colspan', 'rowspan', 'style'],
                    'td'         => ['colspan', 'rowspan', 'style'],
                    'code'       => ['class'],
                    'pre'        => ['class'],
                    'p'          => ['style'],
                    'h1'         => ['style'],
                    'h2'         => ['style'],
                    'h3'         => ['style'],
                    'h4'         => ['style'],
                    'figure'     => ['class', 'style'],
                    'figcaption' => ['class'],
                ];

                $allowedForTag = $allowedAttrsByTag[$tag] ?? [];
                if (!in_array($lowerAttr, $allowedForTag, true)) {
                    $child->removeAttribute($attrName);
                } elseif ($lowerAttr === 'class') {
                    // Allow only safe language-* or align-* class tokens
                    $tokens = preg_split('/\s+/', $val, -1, PREG_SPLIT_NO_EMPTY) ?: [];
                    $safeTokens = array_filter($tokens, static fn($t) => (bool)preg_match('/^(language-[a-z0-9-]+|tiptap-[a-z0-9-]+|blog-[a-z0-9-]+)$/i', $t));
                    if (!empty($safeTokens)) {
                        $child->setAttribute('class', implode(' ', $safeTokens));
                    } else {
                        $child->removeAttribute('class');
                    }
                }
            }

            if ($tag === 'img' && $child->getAttribute('src') === '') {
                $node->removeChild($child);
                continue;
            }

            $walk($child);
        }
    };

    $walk($root);

    $output = '';
    foreach ($root->childNodes as $child) {
        $output .= $doc->saveHTML($child);
    }
    return trim($output);
}

function fetch_blog_tags_map(PDO $pdo, array $blogIds): array
{
    if (empty($blogIds)) {
        return [];
    }
    $placeholders = implode(',', array_fill(0, count($blogIds), '?'));
    $stmt = $pdo->prepare(
        "SELECT r.blog_id, t.id, t.name, t.slug
         FROM blog_tag_relations r
         JOIN blog_tags t ON t.id = r.tag_id
         WHERE r.blog_id IN ({$placeholders})
         ORDER BY t.name ASC"
    );
    $stmt->execute(array_values($blogIds));
    $map = [];
    foreach ($stmt->fetchAll() as $row) {
        $bid = (int)$row['blog_id'];
        $map[$bid][] = [
            'id'   => (int)$row['id'],
            'name' => $row['name'],
            'slug' => $row['slug'],
        ];
    }
    return $map;
}

function get_blog_settings(PDO $pdo): array
{
    $row = $pdo->query('SELECT * FROM blog_settings WHERE id = 1')->fetch();
    if (!$row) {
        return [
            'bookTitle'              => 'THE CHRONICLES OF SOMBIT',
            'bookSubtitle'           => 'THOUGHTS, IDEAS, KNOWLEDGE & EXPERIENCES',
            'authorName'             => 'SOMBIT BISWAS',
            'journalHeading'         => 'THE JOURNAL',
            'journalSubtitle'        => 'Explore the thoughts and stories written over time.',
            'googleSiteVerification' => '',
            'bingSiteVerification'   => '',
            'ga4MeasurementId'       => '',
        ];
    }
    return [
        'bookTitle'              => $row['book_title'],
        'bookSubtitle'           => $row['book_subtitle'],
        'authorName'             => $row['author_name'],
        'journalHeading'         => $row['journal_heading'],
        'journalSubtitle'        => $row['journal_subtitle'],
        'googleSiteVerification' => (string)($row['google_site_verification'] ?? ''),
        'bingSiteVerification'   => (string)($row['bing_site_verification'] ?? ''),
        'ga4MeasurementId'       => (string)($row['ga4_measurement_id'] ?? ''),
    ];
}
