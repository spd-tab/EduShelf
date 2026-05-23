<?php
// ============================================================
// Auth Middleware
// ============================================================

require_once __DIR__ . '/../config/Config.php';

class AuthMiddleware {

    /**
     * Require authenticated session. Exits with 401 if not.
     */
    public static function require(): array {
        if (session_status() === PHP_SESSION_NONE) session_start();

        // Session timeout check
        if (isset($_SESSION['last_activity'])) {
            if (time() - $_SESSION['last_activity'] > SESSION_TIMEOUT) {
                session_unset();
                session_destroy();
                jsonError('Session expired. Please log in again.', 401);
            }
        }

        if (empty($_SESSION['user_id'])) {
            jsonError('Unauthenticated. Please log in.', 401);
        }

        $_SESSION['last_activity'] = time();

        return [
            'id'       => $_SESSION['user_id'],
            'name'     => $_SESSION['user_name'],
            'email'    => $_SESSION['user_email'],
            'role'     => $_SESSION['user_role'],
            'branch'   => $_SESSION['user_branch'],
            'semester' => $_SESSION['user_semester'],
        ];
    }

    /**
     * Require authenticated session AND specific role(s).
     */
    public static function requireRole(string|array $roles): array {
        $user = self::require();

        $roles = (array) $roles;
        if (!in_array($user['role'], $roles, true)) {
            jsonError('Access denied. Insufficient permissions.', 403);
        }

        return $user;
    }

    /**
     * Require admin role specifically.
     */
    public static function requireAdmin(): array {
        return self::requireRole('admin');
    }
}
