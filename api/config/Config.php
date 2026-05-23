<?php
// ============================================================
// Application Configuration Constants
// ============================================================

define('UPLOAD_DIR',   __DIR__ . '/../uploads/');
define('UPLOAD_URL',   '/EduShelf/api/uploads/');
define('MAX_FILE_SIZE', 10 * 1024 * 1024); // 10 MB
define('SESSION_TIMEOUT', 1800);            // 30 minutes

define('ALLOWED_MIME', ['application/pdf']);
define('ALLOWED_EXT',  ['pdf']);

define('BRANCHES', [
    'Computer Science',
    'Electronics',
    'Mechanical',
]);

define('SEMESTERS', [1, 2, 3, 4, 5, 6, 7, 8]);

// CORS helper
function setCorsHeaders(): void {
    $allowed = $_SERVER['HTTP_ORIGIN'] ?? '*';
    header("Access-Control-Allow-Origin: $allowed");
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
    header('Content-Type: application/json; charset=UTF-8');
}

// Send JSON response and exit
function jsonResponse(mixed $data, int $code = 200): void {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

// Send error response and exit
function jsonError(string $message, int $code = 400): void {
    jsonResponse(['error' => $message], $code);
}
