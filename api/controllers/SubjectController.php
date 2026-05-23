<?php
// ============================================================
// Subject Controller
// ============================================================

require_once __DIR__ . '/../models/Subject.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../config/Config.php';

class SubjectController {
    private Subject $subject;

    public function __construct() {
        $this->subject = new Subject();
    }

    // GET /api/subjects
    public function list(): void {
        AuthMiddleware::require();
        $branch   = $_GET['branch']   ?? null;
        $semester = isset($_GET['semester']) ? (int) $_GET['semester'] : null;
        $grouped  = isset($_GET['grouped']) && $_GET['grouped'] === '1';

        if ($grouped) {
            jsonResponse(['tree' => $this->subject->getGroupedByBranchSemester()]);
        } else {
            jsonResponse(['subjects' => $this->subject->getAll($branch, $semester)]);
        }
    }

    // POST /api/subjects
    public function add(): void {
        AuthMiddleware::requireAdmin();
        $data = json_decode(file_get_contents('php://input'), true);

        $required = ['name', 'branch', 'semester'];
        foreach ($required as $field) {
            if (empty($data[$field])) {
                jsonError("Field '$field' is required.");
            }
        }

        if (!in_array($data['branch'], BRANCHES, true)) {
            jsonError('Invalid branch.');
        }

        $sem = (int) $data['semester'];
        if ($sem < 1 || $sem > 8) jsonError('Semester must be 1–8.');

        if ($this->subject->exists($data['name'], $data['branch'], $sem)) {
            jsonError('This subject already exists for the selected branch and semester.', 409);
        }

        $id = $this->subject->create([
            'name'     => trim($data['name']),
            'branch'   => $data['branch'],
            'semester' => $sem,
        ]);

        jsonResponse(['message' => 'Subject added successfully.', 'subject_id' => $id], 201);
    }

    // DELETE /api/subjects/{id}
    public function remove(int $id): void {
        AuthMiddleware::requireAdmin();
        $subject = $this->subject->findById($id);
        if (!$subject) jsonError('Subject not found.', 404);

        $deleted = $this->subject->delete($id);
        if (!$deleted) {
            jsonError('Cannot delete this subject because notes are associated with it.', 409);
        }

        jsonResponse(['message' => 'Subject deleted successfully.']);
    }
}
