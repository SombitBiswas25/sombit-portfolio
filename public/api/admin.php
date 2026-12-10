<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/storage/admin_lib.php';

send_json_headers();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = (string)($_GET['action'] ?? 'status');

if ($method === 'GET' && $action === 'status') {
    $auth = read_json_file(SOMBIT_AUTH_FILE);
    $initialized = is_array($auth) && !empty($auth['passwordHash']);
    $session = $initialized ? get_authenticated_session() : null;

    echo json_encode([
        'ok'            => true,
        'initialized'   => $initialized,
        'authenticated' => $session !== null,
        'username'      => $session['username'] ?? null,
        'csrfToken'     => $session['csrfToken'] ?? null,
    ]);
    exit;
}

if ($method !== 'POST') {
    json_fail(405, 'Method not allowed.');
}

$raw = file_get_contents('php://input');
if ($raw === false || strlen($raw) > 16384) {
    json_fail(400, 'Invalid request payload.');
}
$body = json_decode($raw, true);
if (!is_array($body)) {
    json_fail(400, 'Invalid JSON body.');
}

if ($action === 'setup') {
    if (is_file(SOMBIT_AUTH_FILE)) {
        json_fail(409, 'Archivist credentials are already initialized.');
    }

    $username = trim((string)($body['username'] ?? ''));
    $password = (string)($body['password'] ?? '');

    if (!preg_match('/^[a-zA-Z0-9_.-]{3,32}$/', $username)) {
        json_fail(422, 'Username must be 3–32 characters (letters, numbers, ., _, -).');
    }
    if (mb_strlen($password) < 12 || mb_strlen($password) > 128) {
        json_fail(422, 'Passphrase must be between 12 and 128 characters.');
    }

    $algo = defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_DEFAULT;
    $hash = password_hash($password, $algo);
    if ($hash === false) {
        json_fail(500, 'Unable to initialize credentials.');
    }

    $saved = write_json_file(SOMBIT_AUTH_FILE, [
        'username'     => $username,
        'passwordHash' => $hash,
        'createdAt'    => gmdate('c'),
    ], 0600);

    if (!$saved) {
        json_fail(500, 'Unable to store credentials safely.');
    }

    $session = create_admin_session($username);
    echo json_encode([
        'ok'            => true,
        'initialized'   => true,
        'authenticated' => true,
        'username'      => $session['username'],
        'csrfToken'     => $session['csrfToken'],
    ]);
    exit;
}

if ($action === 'login') {
    $auth = read_json_file(SOMBIT_AUTH_FILE);
    if (!is_array($auth) || empty($auth['passwordHash'])) {
        json_fail(400, 'Admin account has not been initialized yet.');
    }

    $rlFile = check_login_rate_limit();
    $username = trim((string)($body['username'] ?? ''));
    $password = (string)($body['password'] ?? '');

    $validUser = hash_equals((string)$auth['username'], $username);
    $validPass = password_verify($password, (string)$auth['passwordHash']);

    if (!$validUser || !$validPass) {
        record_failed_login($rlFile);
        json_fail(401, 'Invalid username or passphrase.');
    }

    clear_failed_logins($rlFile);
    $session = create_admin_session($username);

    echo json_encode([
        'ok'            => true,
        'authenticated' => true,
        'username'      => $session['username'],
        'csrfToken'     => $session['csrfToken'],
    ]);
    exit;
}

if ($action === 'logout') {
    $session = require_authenticated_csrf();
    destroy_admin_session($session['id']);
    echo json_encode(['ok' => true]);
    exit;
}

if ($action === 'change_password') {
    $session = require_authenticated_csrf();
    $auth = read_json_file(SOMBIT_AUTH_FILE);
    if (!is_array($auth) || empty($auth['passwordHash'])) {
        json_fail(400, 'Credentials file missing.');
    }

    $currentPassword = (string)($body['currentPassword'] ?? '');
    $newPassword = (string)($body['newPassword'] ?? '');

    if (!password_verify($currentPassword, (string)$auth['passwordHash'])) {
        json_fail(401, 'Current passphrase is incorrect.');
    }
    if (mb_strlen($newPassword) < 12 || mb_strlen($newPassword) > 128) {
        json_fail(422, 'New passphrase must be between 12 and 128 characters.');
    }

    $algo = defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_DEFAULT;
    $newHash = password_hash($newPassword, $algo);
    if ($newHash === false) {
        json_fail(500, 'Unable to update passphrase.');
    }

    $auth['passwordHash'] = $newHash;
    $auth['updatedAt'] = gmdate('c');
    if (!write_json_file(SOMBIT_AUTH_FILE, $auth, 0600)) {
        json_fail(500, 'Unable to persist updated passphrase.');
    }

    // Rotate session after password change
    destroy_admin_session($session['id']);
    $newSession = create_admin_session($session['username']);

    echo json_encode([
        'ok'        => true,
        'csrfToken' => $newSession['csrfToken'],
        'message'   => 'Passphrase updated and session rotated.',
    ]);
    exit;
}

json_fail(400, 'Unknown action.');
