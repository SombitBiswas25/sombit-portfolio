<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/storage/blog_db.php';

send_json_headers();

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    json_fail(405, 'Method not allowed.');
}

require_authenticated_csrf();

if (!isset($_FILES['file']) || !is_array($_FILES['file'])) {
    json_fail(400, 'No image file received.');
}

$file = $_FILES['file'];
if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
    json_fail(400, 'File upload failed.');
}

$size = (int)($file['size'] ?? 0);
$maxBytes = 5 * 1024 * 1024; // 5 MB limit
if ($size <= 0 || $size > $maxBytes) {
    json_fail(422, 'Image size must be between 1 byte and 5 MB.');
}

$tmpPath = (string)($file['tmp_name'] ?? '');
if ($tmpPath === '' || !is_uploaded_file($tmpPath)) {
    json_fail(400, 'Invalid upload source.');
}

$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mime = $finfo ? finfo_file($finfo, $tmpPath) : false;
if ($finfo) {
    finfo_close($finfo);
}

$allowedMimes = [
    'image/png'  => 'png',
    'image/jpeg' => 'jpg',
    'image/webp' => 'webp',
];

if (!is_string($mime) || !isset($allowedMimes[$mime])) {
    json_fail(422, 'Only PNG, JPG, and WebP images are permitted.');
}

$imgInfo = @getimagesize($tmpPath);
if ($imgInfo === false || empty($imgInfo[0]) || empty($imgInfo[1])) {
    json_fail(422, 'Uploaded file is not a valid image.');
}

// TODO(security): Integrate external malware antivirus scan API if deployed with ClamAV daemon.
if (!is_dir(SOMBIT_UPLOAD_DIR) && !@mkdir(SOMBIT_UPLOAD_DIR, 0750, true)) {
    json_fail(500, 'Upload directory unavailable.');
}

$ext = $allowedMimes[$mime];
$hash = bin2hex(random_bytes(16));
$safeFilename = $hash . '.' . $ext;
$destBase = realpath(SOMBIT_UPLOAD_DIR);
if ($destBase === false) {
    json_fail(500, 'Upload directory resolution failed.');
}

$destPath = $destBase . DIRECTORY_SEPARATOR . basename($safeFilename);
if (!str_starts_with($destPath, $destBase . DIRECTORY_SEPARATOR)) {
    json_fail(400, 'Invalid destination path.');
}

if (!@move_uploaded_file($tmpPath, $destPath)) {
    json_fail(500, 'Unable to store uploaded image.');
}
@chmod($destPath, 0640);

// Generate lightweight WebP thumbnail via GD for faster blog index rendering
$thumbnailUrl = '';
$thumbFilename = 'thumb_' . $hash . '.webp';
$thumbPath = $destBase . DIRECTORY_SEPARATOR . $thumbFilename;
if (function_exists('imagewebp')) {
    $srcImg = match ($mime) {
        'image/png'  => @imagecreatefrompng($destPath),
        'image/jpeg' => @imagecreatefromjpeg($destPath),
        'image/webp' => @imagecreatefromwebp($destPath),
        default      => false,
    };
    if ($srcImg !== false) {
        $origW = imagesx($srcImg);
        $origH = imagesy($srcImg);
        $targetW = min(640, max(1, $origW));
        $scaled = $origW > 640 ? @imagescale($srcImg, $targetW) : $srcImg;
        if ($scaled !== false) {
            if ($mime === 'image/png') {
                imagepalettetotruecolor($scaled);
                imagealphablending($scaled, true);
                imagesavealpha($scaled, true);
            }
            if (@imagewebp($scaled, $thumbPath, 82)) {
                @chmod($thumbPath, 0640);
                $thumbnailUrl = '/api/media.php?f=' . $thumbFilename;
            }
            if ($scaled !== $srcImg) {
                imagedestroy($scaled);
            }
        }
        imagedestroy($srcImg);
    }
}

$url = '/api/media.php?f=' . $safeFilename;
$origName = mb_substr(basename((string)($file['name'] ?? $safeFilename)), 0, 180);
$altText = mb_substr(trim((string)($_POST['altText'] ?? '')), 0, 240);
$caption = mb_substr(trim((string)($_POST['caption'] ?? '')), 0, 400);
$blogId = isset($_POST['blogId']) && is_numeric($_POST['blogId']) ? (int)$_POST['blogId'] : null;

try {
    $pdo = get_blog_db();
    $ins = $pdo->prepare(
        'INSERT INTO blog_media (blog_id, file_path, thumbnail_path, original_filename, mime_type, file_size, alt_text, caption, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $ins->execute([
        $blogId ?: null,
        $url,
        $thumbnailUrl,
        $origName,
        $mime,
        $size,
        $altText,
        $caption,
        gmdate('Y-m-d H:i:s'),
    ]);
    $mediaId = (int)$pdo->lastInsertId();
} catch (Throwable) {
    $mediaId = 0;
}

echo json_encode([
    'ok'           => true,
    'id'           => $mediaId,
    'url'          => $url,
    'thumbnailUrl' => $thumbnailUrl ?: $url,
    'altText'      => $altText,
    'caption'      => $caption,
]);
