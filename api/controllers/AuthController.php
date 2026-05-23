<?php
// ============================================================
// Auth Controller
// ============================================================

require_once __DIR__ . '/../models/User.php';
require_once __DIR__ . '/../config/Config.php';

class AuthController {
    private User $user;

    public function __construct() {
        $this->user = new User();
    }

    // POST /api/auth/register
    public function register(): void {
        $data = json_decode(file_get_contents('php://input'), true);

        $required = ['name', 'email', 'password', 'branch', 'semester', 'role'];
        foreach ($required as $field) {
            if (empty($data[$field])) {
                jsonError("Field '$field' is required.");
            }
        }

        // Validate email
        if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            jsonError('Invalid email address.');
        }

        // Check uniqueness
        if ($this->user->emailExists($data['email'])) {
            jsonError('An account with this email already exists.', 409);
        }

        // Validate role
        if (!in_array($data['role'], ['student', 'faculty'], true)) {
            jsonError('Invalid role. Must be student or faculty.');
        }

        // Validate password strength
        if (strlen($data['password']) < 8) {
            jsonError('Password must be at least 8 characters.');
        }

        // Validate branch
        if (!in_array($data['branch'], BRANCHES, true)) {
            jsonError('Invalid branch selected.');
        }

        // Validate semester
        $sem = (int) $data['semester'];
        if ($data['role'] === 'student' && ($sem < 1 || $sem > 8)) {
            jsonError('Semester must be between 1 and 8.');
        }

        $id = $this->user->create([
            'name'     => trim($data['name']),
            'email'    => strtolower(trim($data['email'])),
            'password' => $data['password'],
            'branch'   => $data['branch'],
            'semester' => $sem,
            'role'     => $data['role'],
        ]);

        jsonResponse([
            'message' => 'Account created successfully. Please log in.',
            'user_id' => $id,
        ], 201);
    }

    // POST /api/auth/login
    public function login(): void {
        if (session_status() === PHP_SESSION_NONE) session_start();

        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['email']) || empty($data['password'])) {
            jsonError('Email and password are required.');
        }

        $user = $this->user->findByEmail(strtolower(trim($data['email'])));

        if (!$user || !password_verify($data['password'], $user['password'])) {
            jsonError('Invalid email or password.', 401);
        }

        // Set session
        $_SESSION['user_id']       = $user['id'];
        $_SESSION['user_name']     = $user['name'];
        $_SESSION['user_email']    = $user['email'];
        $_SESSION['user_role']     = $user['role'];
        $_SESSION['user_branch']   = $user['branch'];
        $_SESSION['user_semester'] = $user['semester'];
        $_SESSION['last_activity'] = time();

        jsonResponse([
            'message' => 'Login successful.',
            'user'    => [
                'id'       => $user['id'],
                'name'     => $user['name'],
                'email'    => $user['email'],
                'role'     => $user['role'],
                'branch'   => $user['branch'],
                'semester' => $user['semester'],
            ],
        ]);
    }

    // POST /api/auth/logout
    public function logout(): void {
        if (session_status() === PHP_SESSION_NONE) session_start();
        session_unset();
        session_destroy();
        jsonResponse(['message' => 'Logged out successfully.']);
    }

    // GET /api/auth/me
    public function me(): void {
        require_once __DIR__ . '/../middleware/AuthMiddleware.php';
        $auth = AuthMiddleware::require();
        $user = $this->user->findById($auth['id']);
        if (!$user) jsonError('User not found.', 404);
        jsonResponse(['user' => $user]);
    }
}
