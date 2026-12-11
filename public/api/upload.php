<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/storage/blog_db.php';

send_json_headers();

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    json_fail(405, 'Method not allowed.');
}

require_authenticated_csrf();

function parse_ini_bytes(string|false $val): int
{
    if ($val === false) {
        return 0;
    }
    $trimmed = trim($val);
    if ($trimmed === '' || $trimmed === '0' || $trimmed === '-1') {
        return 0;
    }
    $unit = strtolower(substr($trimmed, -1));
    $num = (int)$trimmed;
    return match ($unit) {
        'g'     => $num * 1024 * 1024 * 1024,
        'm'     => $num * 1024 * 1024,
        'k'     => $num * 1024,
        default => $num,
    };
}

$contentLength = isset($_SERVER['CONTENT_LENGTH']) ? (int)$_SERVER['CONTENT_LENGTH'] : 0;
$postMaxBytes = parse_ini_bytes(ini_get('post_max_size'));
if ($postMaxBytes > 0 && $contentLength > $postMaxBytes) {
    json_fail(413, 'Upload request exceeded server post_max_size limit.');
}

function ensure_upload_dir(): string
{
    if (!is_dir(SOMBIT_UPLOAD_DIR) && !@mkdir(SOMBIT_UPLOAD_DIR, 0750, true)) {
        json_fail(500, 'Upload directory unavailable.');
    }
    $destBase = realpath(SOMBIT_UPLOAD_DIR);
    if ($destBase === false) {
        json_fail(500, 'Upload directory resolution failed.');
    }
    return $destBase;
}

function ensure_chunk_tmp_dir(string $uploadBase): string
{
    $tmpDir = $uploadBase . DIRECTORY_SEPARATOR . '.tmp';
    if (!is_dir($tmpDir) && !@mkdir($tmpDir, 0750, true)) {
        json_fail(500, 'Chunk staging directory unavailable.');
    }
    $tmpBase = realpath($tmpDir);
    if ($tmpBase === false || !str_starts_with($tmpBase, $uploadBase . DIRECTORY_SEPARATOR)) {
        json_fail(500, 'Chunk staging directory resolution failed.');
    }
    $htaccessPath = $tmpBase . DIRECTORY_SEPARATOR . '.htaccess';
    if (!is_file($htaccessPath)) {
        @file_put_contents($htaccessPath, "Deny from all\n");
    }
    return $tmpBase;
}

function cleanup_stale_chunks(string $tmpBase): void
{
    $cutoff = time() - 3600;
    $entries = @scandir($tmpBase);
    if (!is_array($entries)) {
        return;
    }
    foreach ($entries as $entry) {
        if (!preg_match('/^[a-f0-9]{32}\.(part|json)$/', $entry)) {
            continue;
        }
        $path = $tmpBase . DIRECTORY_SEPARATOR . $entry;
        if (is_file($path) && (@filemtime($path) ?: 0) < $cutoff) {
            @unlink($path);
        }
    }
}

function remove_chunk_artifacts(string $partPath, string $metaPath): void
{
    if (is_file($partPath)) {
        @unlink($partPath);
    }
    if (is_file($metaPath)) {
        @unlink($metaPath);
    }
}

function finalize_uploaded_image(
    string $sourcePath,
    bool $isUploadedTmpFile,
    string $origName,
    string $altText,
    string $caption,
    ?int $blogId
): never {
    $cleanupSource = static function () use ($sourcePath, $isUploadedTmpFile): void {
        if (!$isUploadedTmpFile && is_file($sourcePath)) {
            @unlink($sourcePath);
        }
    };

    // TODO(security): Application-level max file size limit removed per user request.
    // Re-introduce a bounded size limit if untrusted users are ever allowed to upload.
    $size = (int)(@filesize($sourcePath) ?: 0);
    if ($size <= 0) {
        $cleanupSource();
        json_fail(422, 'Uploaded image file is empty.');
    }

    $imgInfo = @getimagesize($sourcePath);
    if ($imgInfo === false || empty($imgInfo[0]) || empty($imgInfo[1])) {
        $cleanupSource();
        json_fail(422, 'Uploaded file is not a valid image.');
    }

    $typeToMime = [
        IMAGETYPE_PNG  => 'image/png',
        IMAGETYPE_JPEG => 'image/jpeg',
        IMAGETYPE_WEBP => 'image/webp',
    ];
    $detectedType = (int)($imgInfo[2] ?? 0);
    $mime = $typeToMime[$detectedType] ?? '';

    if ($mime !== '' && function_exists('finfo_open')) {
        $finfo = @finfo_open(FILEINFO_MIME_TYPE);
        if ($finfo) {
            $finfoMime = finfo_file($finfo, $sourcePath);
            finfo_close($finfo);
            if (is_string($finfoMime) && $finfoMime !== $mime) {
                $mime = '';
            }
        }
    }

    $allowedMimes = [
        'image/png'  => 'png',
        'image/jpeg' => 'jpg',
        'image/webp' => 'webp',
    ];

    if ($mime === '' || !isset($allowedMimes[$mime])) {
        $cleanupSource();
        json_fail(422, 'Only PNG, JPG, and WebP images are permitted.');
    }

    // TODO(security): Integrate external malware antivirus scan API if deployed with ClamAV daemon.
    $destBase = ensure_upload_dir();
    $ext = $allowedMimes[$mime];
    $hash = bin2hex(random_bytes(16));
    $safeFilename = $hash . '.' . $ext;
    $destPath = $destBase . DIRECTORY_SEPARATOR . basename($safeFilename);
    if (!str_starts_with($destPath, $destBase . DIRECTORY_SEPARATOR)) {
        $cleanupSource();
        json_fail(400, 'Invalid destination path.');
    }

    $moved = $isUploadedTmpFile
        ? @move_uploaded_file($sourcePath, $destPath)
        : @rename($sourcePath, $destPath);
    if (!$moved) {
        $cleanupSource();
        json_fail(500, 'Unable to store uploaded image.');
    }
    @chmod($destPath, 0640);

    // Generate lightweight WebP thumbnail via GD for faster blog index rendering.
    // Skip GD decoding on extremely high-resolution images to avoid exhausting PHP memory_limit.
    $thumbnailUrl = '';
    $thumbFilename = 'thumb_' . $hash . '.webp';
    $thumbPath = $destBase . DIRECTORY_SEPARATOR . $thumbFilename;
    $pixelCount = (int)$imgInfo[0] * (int)$imgInfo[1];
    if (function_exists('imagewebp') && $pixelCount > 0 && $pixelCount <= 20000000) {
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
    $cleanOrigName = mb_substr(basename($origName !== '' ? $origName : $safeFilename), 0, 180);
    $cleanAltText = mb_substr(trim($altText), 0, 240);
    $cleanCaption = mb_substr(trim($caption), 0, 400);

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
            $cleanOrigName,
            $mime,
            $size,
            $cleanAltText,
            $cleanCaption,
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
        'altText'      => $cleanAltText,
        'caption'      => $cleanCaption,
    ]);
    exit;
}

$mode = (string)($_POST['mode'] ?? 'single');

if ($mode === 'init') {
    $totalChunks = isset($_POST['totalChunks']) && is_numeric($_POST['totalChunks'])
        ? (int)$_POST['totalChunks']
        : 0;
    if ($totalChunks < 1) {
        json_fail(422, 'Invalid chunk count.');
    }

    $uploadBase = ensure_upload_dir();
    $tmpBase = ensure_chunk_tmp_dir($uploadBase);
    cleanup_stale_chunks($tmpBase);

    $uploadId = bin2hex(random_bytes(16));
    $partPath = $tmpBase . DIRECTORY_SEPARATOR . $uploadId . '.part';
    $metaPath = $tmpBase . DIRECTORY_SEPARATOR . $uploadId . '.json';

    if (@file_put_contents($partPath, '') === false) {
        json_fail(500, 'Unable to initialize staged upload.');
    }
    @chmod($partPath, 0640);

    $meta = [
        'totalChunks' => $totalChunks,
        'nextIndex'   => 0,
        'origName'    => mb_substr(basename((string)($_POST['fileName'] ?? '')), 0, 180),
        'altText'     => mb_substr(trim((string)($_POST['altText'] ?? '')), 0, 240),
        'caption'     => mb_substr(trim((string)($_POST['caption'] ?? '')), 0, 400),
        'blogId'      => isset($_POST['blogId']) && is_numeric($_POST['blogId']) ? (int)$_POST['blogId'] : null,
        'createdAt'   => time(),
    ];
    if (!write_json_file($metaPath, $meta, 0600)) {
        @unlink($partPath);
        json_fail(500, 'Unable to persist upload metadata.');
    }

    echo json_encode([
        'ok'       => true,
        'uploadId' => $uploadId,
    ]);
    exit;
}

if ($mode === 'chunk') {
    $uploadId = (string)($_POST['uploadId'] ?? '');
    if (!preg_match('/^[a-f0-9]{32}$/', $uploadId)) {
        json_fail(400, 'Invalid upload identifier.');
    }

    $chunkIndex = isset($_POST['chunkIndex']) && is_numeric($_POST['chunkIndex'])
        ? (int)$_POST['chunkIndex']
        : -1;

    $uploadBase = ensure_upload_dir();
    $tmpBase = ensure_chunk_tmp_dir($uploadBase);

    $partPath = $tmpBase . DIRECTORY_SEPARATOR . $uploadId . '.part';
    $metaPath = $tmpBase . DIRECTORY_SEPARATOR . $uploadId . '.json';
    if (
        !str_starts_with($partPath, $tmpBase . DIRECTORY_SEPARATOR) ||
        !str_starts_with($metaPath, $tmpBase . DIRECTORY_SEPARATOR)
    ) {
        json_fail(400, 'Invalid staged upload path.');
    }

    $meta = read_json_file($metaPath);
    if (!is_array($meta) || !is_file($partPath)) {
        json_fail(404, 'Upload session expired or not found.');
    }

    $expectedIndex = (int)($meta['nextIndex'] ?? -1);
    $totalChunks = (int)($meta['totalChunks'] ?? 0);
    if ($chunkIndex !== $expectedIndex || $chunkIndex < 0 || $chunkIndex >= $totalChunks) {
        remove_chunk_artifacts($partPath, $metaPath);
        json_fail(409, 'Unexpected upload chunk sequence.');
    }

    if (!isset($_FILES['chunk']) || !is_array($_FILES['chunk'])) {
        remove_chunk_artifacts($partPath, $metaPath);
        json_fail(400, 'No upload chunk received.');
    }

    $chunkFile = $_FILES['chunk'];
    $chunkErr = (int)($chunkFile['error'] ?? UPLOAD_ERR_NO_FILE);
    if ($chunkErr !== UPLOAD_ERR_OK) {
        remove_chunk_artifacts($partPath, $metaPath);
        if ($chunkErr === UPLOAD_ERR_INI_SIZE || $chunkErr === UPLOAD_ERR_FORM_SIZE) {
            json_fail(413, 'Upload chunk exceeds server PHP upload limit.');
        }
        json_fail(400, 'Chunk upload failed.');
    }

    $chunkTmp = (string)($chunkFile['tmp_name'] ?? '');
    if ($chunkTmp === '' || !is_uploaded_file($chunkTmp)) {
        remove_chunk_artifacts($partPath, $metaPath);
        json_fail(400, 'Invalid chunk upload source.');
    }

    $in = @fopen($chunkTmp, 'rb');
    $out = @fopen($partPath, 'ab');
    if ($in === false || $out === false) {
        if (is_resource($in)) {
            fclose($in);
        }
        if (is_resource($out)) {
            fclose($out);
        }
        remove_chunk_artifacts($partPath, $metaPath);
        json_fail(500, 'Unable to append uploaded chunk.');
    }

    $copied = stream_copy_to_stream($in, $out);
    fclose($in);
    fclose($out);
    if ($copied === false || $copied <= 0) {
        remove_chunk_artifacts($partPath, $metaPath);
        json_fail(500, 'Failed to write uploaded chunk.');
    }

    $nextIndex = $chunkIndex + 1;
    if ($nextIndex < $totalChunks) {
        $meta['nextIndex'] = $nextIndex;
        if (!write_json_file($metaPath, $meta, 0600)) {
            remove_chunk_artifacts($partPath, $metaPath);
            json_fail(500, 'Unable to update upload state.');
        }
        echo json_encode([
            'ok'         => true,
            'uploadId'   => $uploadId,
            'chunkIndex' => $chunkIndex,
            'complete'   => false,
        ]);
        exit;
    }

    @unlink($metaPath);
    finalize_uploaded_image(
        $partPath,
        false,
        (string)($meta['origName'] ?? ''),
        (string)($meta['altText'] ?? ''),
        (string)($meta['caption'] ?? ''),
        isset($meta['blogId']) && is_int($meta['blogId']) ? $meta['blogId'] : null
    );
}

if (!isset($_FILES['file']) || !is_array($_FILES['file'])) {
    json_fail(400, 'No image file received.');
}

$file = $_FILES['file'];
$uploadErr = (int)($file['error'] ?? UPLOAD_ERR_NO_FILE);
if ($uploadErr !== UPLOAD_ERR_OK) {
    if ($uploadErr === UPLOAD_ERR_INI_SIZE || $uploadErr === UPLOAD_ERR_FORM_SIZE) {
        json_fail(413, 'Image exceeds the server PHP upload limit (upload_max_filesize / post_max_size).');
    }
    json_fail(400, 'File upload failed.');
}

$tmpPath = (string)($file['tmp_name'] ?? '');
if ($tmpPath === '' || !is_uploaded_file($tmpPath)) {
    json_fail(400, 'Invalid upload source.');
}

finalize_uploaded_image(
    $tmpPath,
    true,
    (string)($file['name'] ?? ''),
    (string)($_POST['altText'] ?? ''),
    (string)($_POST['caption'] ?? ''),
    isset($_POST['blogId']) && is_numeric($_POST['blogId']) ? (int)$_POST['blogId'] : null
);
