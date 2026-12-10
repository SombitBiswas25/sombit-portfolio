<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/storage/admin_lib.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    http_response_code(405);
    exit;
}

$fileParam = (string)($_GET['f'] ?? '');
$cleanName = basename($fileParam);

if (!preg_match('/^(?:thumb_)?[a-f0-9]{32}\.(png|jpg|webp)$/', $cleanName, $matches)) {
    http_response_code(400);
    exit;
}

$baseDir = realpath(SOMBIT_UPLOAD_DIR);
if ($baseDir === false) {
    http_response_code(404);
    exit;
}

$targetPath = realpath($baseDir . DIRECTORY_SEPARATOR . $cleanName);
if (
    $targetPath === false ||
    !str_starts_with($targetPath, $baseDir . DIRECTORY_SEPARATOR) ||
    !is_file($targetPath)
) {
    http_response_code(404);
    exit;
}

$mimeMap = [
    'png'  => 'image/png',
    'jpg'  => 'image/jpeg',
    'webp' => 'image/webp',
];
$ext = $matches[1];
$contentType = $mimeMap[$ext] ?? 'application/octet-stream';

header('Content-Type: ' . $contentType);
header('Content-Length: ' . (string)filesize($targetPath));
header('X-Content-Type-Options: nosniff');
header('Content-Disposition: inline; filename="' . $cleanName . '"');
header('Cache-Control: public, max-age=86400');

readfile($targetPath);
