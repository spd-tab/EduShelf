<?php
// ============================================================
// Note Controller
// ============================================================

require_once __DIR__ . '/../models/Note.php';
require_once __DIR__ . '/../models/Subject.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../config/Config.php';

class NoteController {
    private Note    $note;
    private Subject $subject;

    public function __construct() {
        $this->note    = new Note();
        $this->subject = new Subject();
    }

    // GET /api/notes  – browse/search (public: approved only)
    public function browse(): void {
        $filters = [
            'search'     => $_GET['search']     ?? '',
            'branch'     => $_GET['branch']     ?? '',
            'semester'   => $_GET['semester']   ?? '',
            'subject_id' => $_GET['subject_id'] ?? '',
        ];
        $page  = max(1, (int) ($_GET['page']  ?? 1));
        $limit = max(1, min(50, (int) ($_GET['limit'] ?? 12)));

        jsonResponse($this->note->browse($filters, $page, $limit));
    }

    // GET /api/notes/{id}
    public function detail(int $id): void {
        AuthMiddleware::require();
        $note = $this->note->findById($id);
        if (!$note) jsonError('Note not found.', 404);
        if ($note['status'] !== 'approved') {
            // Only uploader or admin can view non-approved
            $auth = AuthMiddleware::require();
            if ($auth['role'] !== 'admin' && $auth['id'] !== $note['uploader_id']) {
                jsonError('Access denied.', 403);
            }
        }
        jsonResponse(['note' => $note]);
    }

    // POST /api/notes/upload  (multipart/form-data)
    public function upload(): void {
        $auth = AuthMiddleware::requireRole(['student', 'faculty']);

        // Validate metadata fields
        $title      = trim($_POST['title']      ?? '');
        $subject_id = (int) ($_POST['subject_id'] ?? 0);

        if (empty($title))      jsonError('Title is required.');
        if ($subject_id <= 0)   jsonError('Subject is required.');

        // Verify subject exists
        $subject = $this->subject->findById($subject_id);
        if (!$subject) jsonError('Invalid subject selected.');

        // Validate file upload
        if (empty($_FILES['pdf'])) jsonError('PDF file is required.');
        $file = $_FILES['pdf'];

        if ($file['error'] !== UPLOAD_ERR_OK) {
            jsonError('File upload failed. Error code: ' . $file['error']);
        }

        if ($file['size'] > MAX_FILE_SIZE) {
            jsonError('File exceeds maximum size of 10 MB.');
        }

        // MIME validation via finfo
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime  = $finfo->file($file['tmp_name']);
        if (!in_array($mime, ALLOWED_MIME, true)) {
            jsonError('Only PDF files are allowed.');
        }

        // Also check extension
        $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        if (!in_array($ext, ALLOWED_EXT, true)) {
            jsonError('Only PDF files are allowed.');
        }

        // Create upload directory if needed
        if (!is_dir(UPLOAD_DIR)) {
            mkdir(UPLOAD_DIR, 0755, true);
        }

        // Generate unique filename
        $filename = uniqid('note_', true) . '.pdf';
        $destPath = UPLOAD_DIR . $filename;

        if (!move_uploaded_file($file['tmp_name'], $destPath)) {
            jsonError('Failed to store uploaded file.', 500);
        }

        // Faculty uploads are auto-approved; students need admin review
        $status = ($auth['role'] === 'faculty') ? 'approved' : 'pending';

        // Create DB record
        $noteId = $this->note->create([
            'title'       => $title,
            'file_path'   => $filename,
            'file_size'   => $file['size'],
            'uploader_id' => $auth['id'],
            'subject_id'  => $subject_id,
            'status'      => $status,
        ]);

        $message = $status === 'approved'
            ? 'Note uploaded and published successfully.'
            : 'Note uploaded successfully. Awaiting admin approval.';

        jsonResponse(['message' => $message, 'note_id' => $noteId, 'status' => $status], 201);
    }

    // GET /api/notes/my
    public function myUploads(): void {
        $auth  = AuthMiddleware::require();
        $page  = max(1, (int) ($_GET['page']  ?? 1));
        $limit = max(1, min(50, (int) ($_GET['limit'] ?? 12)));
        jsonResponse($this->note->myUploads($auth['id'], $page, $limit));
    }

    // GET /api/notes/download/{id}
    public function download(int $id): void {
        $auth = AuthMiddleware::require();
        $note = $this->note->findById($id);

        if (!$note) jsonError('Note not found.', 404);
        if ($note['status'] !== 'approved') jsonError('This note is not yet approved for download.', 403);

        $filePath = UPLOAD_DIR . $note['file_path'];
        if (!file_exists($filePath)) jsonError('File not found on server.', 404);

        // Log download
        $this->note->logDownload($id, $auth['id']);

        // Send file
        $safeTitle = preg_replace('/[^a-zA-Z0-9_\-]/', '_', $note['title']);
        header('Content-Type: application/pdf');
        header('Content-Disposition: attachment; filename="' . $safeTitle . '.pdf"');
        header('Content-Length: ' . filesize($filePath));
        header('Cache-Control: private, no-cache');
        readfile($filePath);
        exit;
    }

    // GET /api/notes/stats  (user dashboard)
    public function myStats(): void {
        $auth  = AuthMiddleware::require();
        $stats  = $this->note->getUserStats($auth['id']);
        $recent = $this->note->getRecent(5, $auth['id']);
        jsonResponse(['stats' => $stats, 'recent' => $recent]);
    }

    // GET /api/notes/preview/{id}  – stream PDF inline for browser viewing
    // Admins can preview any status; others only approved notes
    public function preview(int $id): void {
        $auth = AuthMiddleware::require();
        $note = $this->note->findById($id);

        if (!$note) jsonError('Note not found.', 404);

        // Admins can preview pending/rejected, others only approved
        if ($note['status'] !== 'approved' && $auth['role'] !== 'admin') {
            jsonError('This note is not yet approved.', 403);
        }

        $filePath = UPLOAD_DIR . $note['file_path'];
        if (!file_exists($filePath)) jsonError('File not found on server.', 404);

        // Stream inline so browser renders the PDF (not a download)
        header('Content-Type: application/pdf');
        header('Content-Disposition: inline; filename="preview.pdf"');
        header('Content-Length: ' . filesize($filePath));
        header('Cache-Control: private, no-cache');
        header('X-Content-Type-Options: nosniff');
        readfile($filePath);
        exit;
    }
}
