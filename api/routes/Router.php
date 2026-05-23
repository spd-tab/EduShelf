<?php
// ============================================================
// Router – URL Dispatcher
// ============================================================

require_once __DIR__ . '/../config/Config.php';
require_once __DIR__ . '/../controllers/AuthController.php';
require_once __DIR__ . '/../controllers/NoteController.php';
require_once __DIR__ . '/../controllers/AdminController.php';
require_once __DIR__ . '/../controllers/SubjectController.php';

class Router {
    private string $method;
    private string $path;

    public function __construct() {
        $this->method = $_SERVER['REQUEST_METHOD'];
        // Strip base path: /EduShelf/api/  →  everything after
        $uri        = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
        $base       = '/EduShelf/api';
        $this->path = '/' . ltrim(substr($uri, strlen($base)), '/');
    }

    public function dispatch(): void {
        $method = $this->method;
        $path   = $this->path;

        // --------------------------------------------------------
        // AUTH routes
        // --------------------------------------------------------
        if ($method === 'POST' && $path === '/auth/register') {
            (new AuthController())->register();
        } elseif ($method === 'POST' && $path === '/auth/login') {
            (new AuthController())->login();
        } elseif ($method === 'POST' && $path === '/auth/logout') {
            (new AuthController())->logout();
        } elseif ($method === 'GET' && $path === '/auth/me') {
            (new AuthController())->me();

        // --------------------------------------------------------
        // NOTES routes
        // --------------------------------------------------------
        } elseif ($method === 'GET' && $path === '/notes') {
            (new NoteController())->browse();
        } elseif ($method === 'GET' && $path === '/notes/my') {
            (new NoteController())->myUploads();
        } elseif ($method === 'GET' && $path === '/notes/stats') {
            (new NoteController())->myStats();
        } elseif ($method === 'POST' && $path === '/notes/upload') {
            (new NoteController())->upload();
        } elseif ($method === 'GET' && preg_match('#^/notes/download/(\d+)$#', $path, $m)) {
            (new NoteController())->download((int) $m[1]);
        } elseif ($method === 'GET' && preg_match('#^/notes/preview/(\d+)$#', $path, $m)) {
            (new NoteController())->preview((int) $m[1]);
        } elseif ($method === 'GET' && preg_match('#^/notes/(\d+)$#', $path, $m)) {
            (new NoteController())->detail((int) $m[1]);

        // --------------------------------------------------------
        // ADMIN routes
        // --------------------------------------------------------
        } elseif ($method === 'GET' && $path === '/admin/pending') {
            (new AdminController())->pendingList();
        } elseif ($method === 'GET' && $path === '/admin/stats') {
            (new AdminController())->stats();
        } elseif ($method === 'GET' && $path === '/admin/users') {
            (new AdminController())->users();
        } elseif ($method === 'POST' && $path === '/admin/bulk-action') {
            (new AdminController())->bulkAction();
        } elseif ($method === 'POST' && preg_match('#^/admin/approve/(\d+)$#', $path, $m)) {
            (new AdminController())->approve((int) $m[1]);
        } elseif ($method === 'POST' && preg_match('#^/admin/reject/(\d+)$#', $path, $m)) {
            (new AdminController())->reject((int) $m[1]);

        // --------------------------------------------------------
        // SUBJECT routes
        // --------------------------------------------------------
        } elseif ($method === 'GET' && $path === '/subjects') {
            (new SubjectController())->list();
        } elseif ($method === 'POST' && $path === '/subjects') {
            (new SubjectController())->add();
        } elseif ($method === 'DELETE' && preg_match('#^/subjects/(\d+)$#', $path, $m)) {
            (new SubjectController())->remove((int) $m[1]);

        // --------------------------------------------------------
        // 404
        // --------------------------------------------------------
        } else {
            jsonError("Route not found: $method $path", 404);
        }
    }
}
