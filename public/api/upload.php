<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/storage/admin_lib.php';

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
$maxBytes = 3 * 1024 * 1024; // 3 MB limit
if ($size <= 0 || $size > $maxBytes) {
    json_fail(422, 'Image size must be between 1 byte and 3 MB.');
}

$tmpPath = (string)($file['tmp_name'] ?? '');
if ($tmpPath === '' || !is_uploaded_file($tmpPath)) {
    json_fail(400, 'Invalid upload source.');
}

// Inspect magic bytes via finfo AND verify actual image structure via getimagesize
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
$safeFilename = bin2hex(random_bytes(16)) . '.' . $ext;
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

echo json_encode([
    'ok'  => true,
    'url' => '/api/media.php?f=' . $safeFilename,
]);
