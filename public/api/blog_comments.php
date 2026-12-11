<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/storage/blog_db.php';

send_json_headers();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$pdo = get_blog_db();
$visWhere = public_visibility_where('b');

if ($method === 'GET') {
    $slug = trim((string)($_GET['slug'] ?? ''));
    $blogId = (int)($_GET['blog_id'] ?? 0);

    if ($slug !== '' && preg_match('/^[a-z0-9-]+$/', $slug)) {
        $stmt = $pdo->prepare("SELECT id FROM blogs b WHERE b.slug = ? AND {$visWhere} LIMIT 1");
        $stmt->execute([$slug]);
        $blogId = (int)($stmt->fetchColumn() ?: 0);
    } elseif ($blogId > 0) {
        $stmt = $pdo->prepare("SELECT id FROM blogs b WHERE b.id = ? AND {$visWhere} LIMIT 1");
        $stmt->execute([$blogId]);
        $blogId = (int)($stmt->fetchColumn() ?: 0);
    }

    if ($blogId <= 0) {
        json_fail(404, 'Chronicle entry not found.');
    }

    echo json_encode([
        'ok'       => true,
        'comments' => fetch_approved_comments($pdo, $blogId, 100),
    ]);
    exit;
}

if ($method !== 'POST') {
    json_fail(405, 'Method not allowed.');
}

$raw = file_get_contents('php://input');
if ($raw === false || strlen($raw) > 16384) {
    json_fail(400, 'Invalid comment payload.');
}

$body = json_decode($raw, true);
if (!is_array($body)) {
    json_fail(400, 'Invalid JSON body.');
}

// Honeypot field: silently accept spam bots without writing to database
if (trim((string)($body['website'] ?? '')) !== '') {
    echo json_encode([
        'ok'      => true,
        'message' => 'Your note has been inscribed.',
    ]);
    exit;
}

$slug = trim((string)($body['slug'] ?? ''));
$blogId = (int)($body['blogId'] ?? 0);

if ($slug !== '' && preg_match('/^[a-z0-9-]+$/', $slug)) {
    $stmt = $pdo->prepare("SELECT id FROM blogs b WHERE b.slug = ? AND {$visWhere} LIMIT 1");
    $stmt->execute([$slug]);
    $blogId = (int)($stmt->fetchColumn() ?: 0);
} elseif ($blogId > 0) {
    $stmt = $pdo->prepare("SELECT id FROM blogs b WHERE b.id = ? AND {$visWhere} LIMIT 1");
    $stmt->execute([$blogId]);
    $blogId = (int)($stmt->fetchColumn() ?: 0);
}

if ($blogId <= 0) {
    json_fail(404, 'Chronicle entry not found or not published.');
}

$stripControl = static function (string $val): string {
    return trim(str_replace(["\r", "\n", "\0"], ' ', $val));
};

$authorName = $stripControl((string)($body['authorName'] ?? ''));
$commentText = trim(str_replace("\0", '', (string)($body['commentText'] ?? '')));
$commentText = preg_replace("/\n{3,}/", "\n\n", $commentText) ?? $commentText;

if (mb_strlen($authorName) < 2 || mb_strlen($authorName) > 60) {
    json_fail(422, 'Please enter your name (2–60 characters).');
}

if (mb_strlen($commentText) < 2 || mb_strlen($commentText) > 1000) {
    json_fail(422, 'Comment must be between 2 and 1000 characters.');
}

// Rate limit: max 6 comments per 10 minutes per IP
$clientIp = (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown');
$ipHash = hash('sha256', 'comment_' . $clientIp);
$windowCutoff = gmdate('Y-m-d H:i:s', time() - 600);

$rateStmt = $pdo->prepare(
    'SELECT COUNT(*) FROM blog_comments WHERE ip_hash = ? AND created_at >= ?'
);
$rateStmt->execute([$ipHash, $windowCutoff]);
if ((int)$rateStmt->fetchColumn() >= 6) {
    json_fail(429, 'Too many comments submitted recently. Please wait a few minutes.');
}

$now = gmdate('Y-m-d H:i:s');
$ins = $pdo->prepare(
    "INSERT INTO blog_comments (blog_id, author_name, comment_text, status, ip_hash, created_at)
     VALUES (?, ?, ?, 'APPROVED', ?, ?)"
);
$ins->execute([$blogId, $authorName, $commentText, $ipHash, $now]);
$newId = (int)$pdo->lastInsertId();

echo json_encode([
    'ok'      => true,
    'message' => 'Your comment has been added to the chronicle.',
    'comment' => [
        'id'          => $newId,
        'blogId'      => $blogId,
        'authorName'  => $authorName,
        'commentText' => $commentText,
        'createdAt'   => $now,
    ],
]);
