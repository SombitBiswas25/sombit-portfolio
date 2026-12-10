<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/storage/blog_db.php';

send_json_headers();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = (string)($_GET['action'] ?? 'list');

$pdo = get_blog_db();

if ($method === 'GET' && $action === 'list') {
    require_authenticated_csrf_or_session();
    $rows = $pdo->query(
        'SELECT m.*, b.title AS blog_title
         FROM blog_media m
         LEFT JOIN blogs b ON b.id = m.blog_id
         ORDER BY m.id DESC'
    )->fetchAll();

    echo json_encode([
        'ok'    => true,
        'media' => array_map(static fn($r) => [
            'id'               => (int)$r['id'],
            'blogId'           => $r['blog_id'] ? (int)$r['blog_id'] : null,
            'blogTitle'        => $r['blog_title'] ?? null,
            'url'              => $r['file_path'],
            'thumbnailUrl'     => $r['thumbnail_path'] ?: $r['file_path'],
            'originalFilename' => $r['original_filename'],
            'mimeType'         => $r['mime_type'],
            'fileSize'         => (int)$r['file_size'],
            'altText'          => $r['alt_text'],
            'caption'          => $r['caption'],
            'createdAt'        => $r['created_at'],
        ], $rows),
    ]);
    exit;
}

if ($method !== 'POST') {
    json_fail(405, 'Method not allowed.');
}

require_authenticated_csrf();

$raw = file_get_contents('php://input');
$body = json_decode((string)$raw, true);
if (!is_array($body)) {
    json_fail(400, 'Invalid JSON body.');
}

if ($action === 'update') {
    $id = (int)($body['id'] ?? 0);
    if ($id <= 0) {
        json_fail(422, 'Invalid media id.');
    }
    $altText = mb_substr(trim((string)($body['altText'] ?? '')), 0, 240);
    $caption = mb_substr(trim((string)($body['caption'] ?? '')), 0, 400);

    $upd = $pdo->prepare('UPDATE blog_media SET alt_text = ?, caption = ? WHERE id = ?');
    $upd->execute([$altText, $caption, $id]);

    echo json_encode(['ok' => true, 'message' => 'Media metadata updated.']);
    exit;
}

if ($action === 'delete') {
    $id = (int)($body['id'] ?? 0);
    if ($id <= 0) {
        json_fail(422, 'Invalid media id.');
    }

    $stmt = $pdo->prepare('SELECT * FROM blog_media WHERE id = ?');
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    if (!$row) {
        json_fail(404, 'Media item not found.');
    }

    $fileUrl = (string)$row['file_path'];
    $thumbUrl = (string)$row['thumbnail_path'];

    // Ensure no blog post still references this image before deleting physical file
    $refStmt = $pdo->prepare(
        'SELECT COUNT(*) FROM blogs WHERE cover_image = ? OR content LIKE ?'
    );
    $refStmt->execute([$fileUrl, '%' . $fileUrl . '%']);
    $refs = (int)$refStmt->fetchColumn();

    if ($refs > 0) {
        json_fail(409, "Cannot delete: {$refs} chronicle(s) currently reference this image.");
    }

    $del = $pdo->prepare('DELETE FROM blog_media WHERE id = ?');
    $del->execute([$id]);

    $baseDir = realpath(SOMBIT_UPLOAD_DIR);
    if ($baseDir !== false) {
        foreach ([$fileUrl, $thumbUrl] as $u) {
            if ($u !== '' && preg_match('/\?f=((?:thumb_)?[a-f0-9]{32}\.(?:png|jpg|webp))$/', $u, $m)) {
                $target = realpath($baseDir . DIRECTORY_SEPARATOR . basename($m[1]));
                if ($target !== false && str_starts_with($target, $baseDir . DIRECTORY_SEPARATOR) && is_file($target)) {
                    @unlink($target);
                }
            }
        }
    }

    echo json_encode(['ok' => true, 'message' => 'Media deleted safely.']);
    exit;
}

json_fail(400, 'Unknown action.');

function require_authenticated_csrf_or_session(): void
{
    if (get_authenticated_session() === null) {
        json_fail(401, 'Authentication required.');
    }
}
