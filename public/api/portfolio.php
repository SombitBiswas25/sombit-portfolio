<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/storage/admin_lib.php';

send_json_headers();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = (string)($_GET['action'] ?? '');

if ($method === 'GET') {
    $override = read_json_file(SOMBIT_PORTFOLIO_FILE);
    echo json_encode([
        'ok'   => true,
        'data' => $override,
    ]);
    exit;
}

if ($method !== 'POST') {
    json_fail(405, 'Method not allowed.');
}

require_authenticated_csrf();

if ($action === 'reset') {
    if (is_file(SOMBIT_PORTFOLIO_FILE)) {
        @unlink(SOMBIT_PORTFOLIO_FILE);
    }
    echo json_encode([
        'ok'      => true,
        'message' => 'Manuscript restored to default archive.',
    ]);
    exit;
}

$raw = file_get_contents('php://input');
if ($raw === false || strlen($raw) > 262144) {
    json_fail(400, 'Payload exceeds allowed manuscript size.');
}

$body = json_decode($raw, true);
if (!is_array($body) || !isset($body['portfolio']) || !is_array($body['portfolio'])) {
    json_fail(422, 'Missing valid portfolio data object.');
}

if (!isset($body['projects']) || !is_array($body['projects'])) {
    json_fail(422, 'Missing valid projects array.');
}

$cleanPortfolio = sanitize_portfolio_payload($body['portfolio']);
$cleanProjects  = sanitize_portfolio_payload($body['projects']);

$payload = [
    'portfolio' => $cleanPortfolio,
    'projects'  => array_values($cleanProjects),
    'updatedAt' => gmdate('c'),
];

if (!write_json_file(SOMBIT_PORTFOLIO_FILE, $payload, 0640)) {
    json_fail(500, 'Unable to save manuscript changes.');
}

echo json_encode([
    'ok'        => true,
    'updatedAt' => $payload['updatedAt'],
    'message'   => 'Manuscript changes saved and published.',
]);
