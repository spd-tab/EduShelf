<?php
// ============================================================
// EduShelf API Entry Point
// ============================================================

// Start session before any output
if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'secure'   => false,   // set true on HTTPS
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

require_once __DIR__ . '/config/Config.php';
require_once __DIR__ . '/routes/Router.php';

// Set CORS + Content-Type headers
setCorsHeaders();

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Dispatch
(new Router())->dispatch();
