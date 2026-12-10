<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store, no-cache, must-revalidate');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed.']);
    exit;
}

$raw = file_get_contents('php://input');
if ($raw === false || strlen($raw) > 16384) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Invalid request payload.']);
    exit;
}

$data = json_decode($raw, true);
if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Invalid JSON payload.']);
    exit;
}

// Honeypot field: silently reject bots without revealing details
$honeypot = trim((string)($data['companyWebsite'] ?? ''));
if ($honeypot !== '') {
    http_response_code(200);
    echo json_encode(['ok' => true, 'message' => 'Your letter has been received.']);
    exit;
}

// Simple per-IP rate limiting (max 5 submissions per 15 minutes)
$clientIp = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rateKey = hash('sha256', $clientIp);
$rateFile = sys_get_temp_dir() . '/sombit_contact_' . $rateKey . '.json';
$now = time();
$window = 900;
$attempts = [];

if (is_file($rateFile)) {
    $stored = json_decode((string)@file_get_contents($rateFile), true);
    if (is_array($stored)) {
        $attempts = array_values(array_filter($stored, static function ($ts) use ($now, $window) {
            return is_int($ts) && ($now - $ts) < $window;
        }));
    }
}

if (count($attempts) >= 5) {
    http_response_code(429);
    echo json_encode([
        'ok' => false,
        'error' => 'Too many inquiries sent recently. Please wait a few minutes or email helpitztec@gmail.com directly.'
    ]);
    exit;
}

// Sanitize against email header injection
$stripControl = static function (string $val): string {
    return trim(str_replace(["\r", "\n", "\0", "%0a", "%0d", "%0A", "%0D"], ' ', $val));
};

$fullName = $stripControl((string)($data['fullName'] ?? ''));
$email    = $stripControl((string)($data['email'] ?? ''));
$subject  = $stripControl((string)($data['subject'] ?? ''));
$message  = trim((string)($data['message'] ?? ''));

if (mb_strlen($fullName) < 2 || mb_strlen($fullName) > 100) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'error' => 'Please enter a valid full name (2–100 characters).']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 140) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'error' => 'Please enter a valid email address.']);
    exit;
}

if (mb_strlen($subject) < 3 || mb_strlen($subject) > 160) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'error' => 'Please enter a subject (3–160 characters).']);
    exit;
}

if (mb_strlen($message) < 10 || mb_strlen($message) > 3000) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'error' => 'Message must be between 10 and 3000 characters.']);
    exit;
}

$recipient = 'helpitztec@gmail.com';
$mailSubject = '[Portfolio Manuscript] ' . $subject;
$body = "New correspondence received from The Story of Sombit (sombit.itztec.com)\n"
      . "------------------------------------------------------------\n"
      . "From: {$fullName}\n"
      . "Email: {$email}\n"
      . "Subject: {$subject}\n"
      . "------------------------------------------------------------\n\n"
      . $message . "\n";

$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'From: Sombit Portfolio <noreply@sombit.itztec.com>',
    'Reply-To: ' . $fullName . ' <' . $email . '>',
    'X-Mailer: PHP/' . phpversion(),
];

$sent = @mail($recipient, $mailSubject, $body, implode("\r\n", $headers));

if (!$sent) {
    http_response_code(502);
    echo json_encode([
        'ok' => false,
        'error' => 'Mail server could not dispatch at this moment. Please reach out directly at helpitztec@gmail.com.'
    ]);
    exit;
}

$attempts[] = $now;
@file_put_contents($rateFile, json_encode($attempts), LOCK_EX);

echo json_encode([
    'ok' => true,
    'message' => 'Your letter has been sealed and dispatched to Sombit Biswas.'
]);
