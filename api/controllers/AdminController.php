<?php
// ============================================================
// Admin Controller
// ============================================================

require_once __DIR__ . '/../models/Note.php';
require_once __DIR__ . '/../models/User.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../config/Config.php';

class AdminController {
    private Note $note;
    private User $user;

    public function __construct() {
        $this->note = new Note();
        $this->user = new User();
    }

    // GET /api/admin/pending
    public function pendingList(): void {
        AuthMiddleware::requireAdmin();
        $page  = max(1, (int) ($_GET['page']  ?? 1));
        $limit = max(1, min(50, (int) ($_GET['limit'] ?? 15)));
        jsonResponse($this->note->getPending($page, $limit));
    }

    // POST /api/admin/approve/{id}
    public function approve(int $id): void {
        AuthMiddleware::requireAdmin();
        $note = $this->note->findById($id);
        if (!$note) jsonError('Note not found.', 404);
        $this->note->updateStatus($id, 'approved');
        jsonResponse(['message' => 'Note approved successfully.']);
    }

    // POST /api/admin/reject/{id}
    public function reject(int $id): void {
        AuthMiddleware::requireAdmin();
        $note = $this->note->findById($id);
        if (!$note) jsonError('Note not found.', 404);
        $this->note->updateStatus($id, 'rejected');
        jsonResponse(['message' => 'Note rejected successfully.']);
    }

    // POST /api/admin/bulk-action
    public function bulkAction(): void {
        AuthMiddleware::requireAdmin();
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['ids']) || !is_array($data['ids'])) {
            jsonError('No note IDs provided.');
        }
        if (empty($data['action']) || !in_array($data['action'], ['approve', 'reject'], true)) {
            jsonError('Invalid action. Must be approve or reject.');
        }

        $status = $data['action'] === 'approve' ? 'approved' : 'rejected';
        $ids    = array_map('intval', $data['ids']);
        $count  = $this->note->bulkUpdateStatus($ids, $status);

        jsonResponse(['message' => "$count note(s) {$data['action']}d successfully.", 'count' => $count]);
    }

    // GET /api/admin/stats
    public function stats(): void {
        AuthMiddleware::requireAdmin();
        $noteStats  = $this->note->getStats();
        $userCount  = $this->user->getCount();
        $recentNote = $this->note->getRecent(5);

        jsonResponse([
            'notes'        => $noteStats,
            'total_users'  => $userCount,
            'recent_notes' => $recentNote,
        ]);
    }

    // GET /api/admin/users
    public function users(): void {
        AuthMiddleware::requireAdmin();
        $page  = max(1, (int) ($_GET['page']  ?? 1));
        $limit = max(1, min(100, (int) ($_GET['limit'] ?? 20)));
        $users = $this->user->getAll($page, $limit);
        $total = $this->user->getCount();
        jsonResponse(['data' => $users, 'total' => $total]);
    }
}
