<?php
declare(strict_types=1);

define('SOMBIT_STORAGE_DIR', __DIR__);
define('SOMBIT_UPLOAD_DIR', SOMBIT_STORAGE_DIR . '/uploads');
define('SOMBIT_AUTH_FILE', SOMBIT_STORAGE_DIR . '/admin_auth.json');
define('SOMBIT_SESSION_FILE', SOMBIT_STORAGE_DIR . '/sessions.json');
define('SOMBIT_PORTFOLIO_FILE', SOMBIT_STORAGE_DIR . '/portfolio_override.json');
define('SOMBIT_SESSION_TTL', 7200); // 2 hours

function send_json_headers(): void
{
    header('Content-Type: application/json; charset=UTF-8');
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    header('X-Robots-Tag: noindex, nofollow');
    header('Cache-Control: no-store, no-cache, must-revalidate, private');
}

function json_fail(int $code, string $message): void
{
    http_response_code($code);
    echo json_encode(['ok' => false, 'error' => $message]);
    exit;
}

function is_https_request(): bool
{
    if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') {
        return true;
    }
    if (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https') {
        return true;
    }
    return ((int)($_SERVER['SERVER_PORT'] ?? 80)) === 443;
}

function admin_cookie_name(): string
{
    return is_https_request() ? '__Host-sombit_admin' : 'sombit_admin';
}

function set_session_cookie(string $sessionId, int $expires): void
{
    $secure = is_https_request();
    setcookie(admin_cookie_name(), $sessionId, [
        'expires'  => $expires,
        'path'     => '/',
        'secure'   => $secure,
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
}

function clear_session_cookie(): void
{
    $secure = is_https_request();
    setcookie(admin_cookie_name(), '', [
        'expires'  => time() - 3600,
        'path'     => '/',
        'secure'   => $secure,
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
}

function read_json_file(string $path): ?array
{
    if (!is_file($path)) {
        return null;
    }
    $raw = @file_get_contents($path);
    if ($raw === false) {
        return null;
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : null;
}

function write_json_file(string $path, array $data, int $mode = 0600): bool
{
    $encoded = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    if ($encoded === false) {
        return false;
    }
    $tmp = $path . '.tmp.' . bin2hex(random_bytes(6));
    if (@file_put_contents($tmp, $encoded, LOCK_EX) === false) {
        return false;
    }
    @chmod($tmp, $mode);
    return @rename($tmp, $path);
}

function load_active_sessions(): array
{
    $sessions = read_json_file(SOMBIT_SESSION_FILE) ?? [];
    $now = time();
    $filtered = [];
    foreach ($sessions as $id => $entry) {
        if (is_string($id) && is_array($entry) && (int)($entry['exp'] ?? 0) > $now) {
            $filtered[$id] = $entry;
        }
    }
    if (count($filtered) !== count($sessions)) {
        write_json_file(SOMBIT_SESSION_FILE, $filtered, 0600);
    }
    return $filtered;
}

function get_authenticated_session(): ?array
{
    $cookieName = admin_cookie_name();
    $sid = $_COOKIE[$cookieName] ?? '';
    if (!is_string($sid) || !preg_match('/^[a-f0-9]{64}$/', $sid)) {
        return null;
    }
    $sessions = load_active_sessions();
    if (!isset($sessions[$sid])) {
        return null;
    }
    $entry = $sessions[$sid];
    return [
        'id'        => $sid,
        'username'  => (string)($entry['username'] ?? ''),
        'csrfToken' => (string)($entry['csrfToken'] ?? ''),
        'exp'       => (int)($entry['exp'] ?? 0),
    ];
}

function create_admin_session(string $username): array
{
    $sessions = load_active_sessions();
    $sid = bin2hex(random_bytes(32));
    $csrf = bin2hex(random_bytes(32));
    $exp = time() + SOMBIT_SESSION_TTL;

    $sessions[$sid] = [
        'username'  => $username,
        'csrfToken' => $csrf,
        'exp'       => $exp,
    ];
    write_json_file(SOMBIT_SESSION_FILE, $sessions, 0600);
    set_session_cookie($sid, $exp);

    return [
        'id'        => $sid,
        'username'  => $username,
        'csrfToken' => $csrf,
        'exp'       => $exp,
    ];
}

function destroy_admin_session(string $sid): void
{
    $sessions = load_active_sessions();
    unset($sessions[$sid]);
    write_json_file(SOMBIT_SESSION_FILE, $sessions, 0600);
    clear_session_cookie();
}

function require_authenticated_csrf(): array
{
    $session = get_authenticated_session();
    if ($session === null) {
        json_fail(401, 'Authentication required.');
    }
    $headerCsrf = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (!is_string($headerCsrf) || $headerCsrf === '' || !hash_equals($session['csrfToken'], $headerCsrf)) {
        json_fail(403, 'Invalid or missing CSRF token.');
    }
    return $session;
}

function check_login_rate_limit(): string
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $key = hash('sha256', 'login_' . $ip);
    $file = sys_get_temp_dir() . '/sombit_admin_rl_' . $key . '.json';
    $now = time();
    $window = 900;
    $attempts = read_json_file($file) ?? [];
    $attempts = array_values(array_filter($attempts, static fn($ts) => is_int($ts) && ($now - $ts) < $window));
    if (count($attempts) >= 5) {
        json_fail(429, 'Too many failed sign-in attempts. Please wait 15 minutes.');
    }
    return $file;
}

function record_failed_login(string $rlFile): void
{
    $now = time();
    $attempts = read_json_file($rlFile) ?? [];
    $attempts[] = $now;
    @file_put_contents($rlFile, json_encode($attempts), LOCK_EX);
}

function clear_failed_logins(string $rlFile): void
{
    if (is_file($rlFile)) {
        @unlink($rlFile);
    }
}

function sanitize_safe_url(string $url): string
{
    $trimmed = trim($url);
    if ($trimmed === '') {
        return '';
    }
    if (preg_match('/^\/api\/media\.php\?f=(?:thumb_)?[a-f0-9]{32}\.(png|jpg|webp)$/', $trimmed)) {
        return $trimmed;
    }
    if (str_starts_with($trimmed, '/images/') || str_starts_with($trimmed, '/textures/')) {
        if (str_contains($trimmed, '..')) {
            return '';
        }
        return $trimmed;
    }
    $parsed = parse_url($trimmed);
    if (!is_array($parsed) || empty($parsed['scheme'])) {
        return '';
    }
    $scheme = strtolower($parsed['scheme']);
    if ($scheme !== 'https' && $scheme !== 'http') {
        return '';
    }
    return filter_var($trimmed, FILTER_SANITIZE_URL) ?: '';
}

function sanitize_portfolio_payload(mixed $value, string $keyHint = ''): mixed
{
    if (is_string($value)) {
        $cleaned = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/', '', $value) ?? '';
        $cleaned = trim($cleaned);
        if (mb_strlen($cleaned) > 4000) {
            $cleaned = mb_substr($cleaned, 0, 4000);
        }
        $lowerKey = strtolower($keyHint);
        if (
            in_array($lowerKey, ['portrait', 'signature', 'image', 'website', 'github', 'liveurl', 'githuburl'], true)
        ) {
            // Allow placeholder text like "[ADD PROFILE URL]" ONLY for linkedin, never for liveUrl/githubUrl/image
            return sanitize_safe_url($cleaned);
        }
        if ($lowerKey === 'linkedin') {
            if (str_starts_with($cleaned, '[')) {
                return $cleaned;
            }
            return sanitize_safe_url($cleaned) ?: $cleaned;
        }
        return $cleaned;
    }
    if (is_bool($value) || is_int($value) || is_float($value) || $value === null) {
        return $value;
    }
    if (is_array($value)) {
        $isAssoc = array_keys($value) !== range(0, count($value) - 1);
        $out = [];
        foreach ($value as $k => $v) {
            $safeKey = is_string($k) ? preg_replace('/[^a-zA-Z0-9_]/', '', $k) : $k;
            if ($isAssoc && $safeKey === '') {
                continue;
            }
            $out[$safeKey] = sanitize_portfolio_payload($v, is_string($safeKey) ? $safeKey : $keyHint);
        }
        return $out;
    }
    return '';
}
