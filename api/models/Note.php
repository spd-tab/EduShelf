<?php
// ============================================================
// Note Model
// ============================================================

require_once __DIR__ . '/../config/Database.php';

class Note {
    private PDO $db;

    public function __construct() {
        $this->db = Database::getInstance();
    }

    // ----------------------------------------------------------
    // Build shared SELECT with JOINs
    // ----------------------------------------------------------
    private function baseSelect(): string {
        return "SELECT n.id, n.title, n.file_path, n.file_size, n.upload_date, n.status,
                       u.id AS uploader_id, u.name AS uploader_name, u.role AS uploader_role,
                       s.id AS subject_id,  s.name AS subject_name,
                       s.branch, s.semester
                  FROM notes n
                  JOIN users    u ON u.id = n.uploader_id
                  JOIN subjects s ON s.id = n.subject_id";
    }

    // ----------------------------------------------------------
    // Browse / Search with filters
    // ----------------------------------------------------------
    public function browse(array $filters = [], int $page = 1, int $limit = 12): array {
        $where  = ['1=1'];
        $params = [];

        if (!empty($filters['status'])) {
            $where[]          = 'n.status = :status';
            $params[':status'] = $filters['status'];
        } else {
            // Public browse shows only approved
            $where[]          = "n.status = 'approved'";
        }

        if (!empty($filters['branch'])) {
            $where[]          = 's.branch = :branch';
            $params[':branch'] = $filters['branch'];
        }

        if (!empty($filters['semester'])) {
            $where[]            = 's.semester = :semester';
            $params[':semester'] = (int) $filters['semester'];
        }

        if (!empty($filters['subject_id'])) {
            $where[]              = 'n.subject_id = :subject_id';
            $params[':subject_id'] = (int) $filters['subject_id'];
        }

        if (!empty($filters['search'])) {
            $where[]           = '(n.title LIKE :search OR s.name LIKE :search2)';
            $params[':search']  = '%' . $filters['search'] . '%';
            $params[':search2'] = '%' . $filters['search'] . '%';
        }

        $whereClause = implode(' AND ', $where);
        $offset      = ($page - 1) * $limit;

        // Count total
        $countSql = "SELECT COUNT(*) FROM notes n
                     JOIN users    u ON u.id = n.uploader_id
                     JOIN subjects s ON s.id = n.subject_id
                    WHERE $whereClause";
        $countStmt = $this->db->prepare($countSql);
        $countStmt->execute($params);
        $total = (int) $countStmt->fetchColumn();

        // Fetch page
        $sql  = $this->baseSelect() . " WHERE $whereClause ORDER BY n.upload_date DESC LIMIT :limit OFFSET :offset";
        $stmt = $this->db->prepare($sql);
        foreach ($params as $k => $v) $stmt->bindValue($k, $v);
        $stmt->bindValue(':limit',  $limit,  PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();

        return ['data' => $stmt->fetchAll(), 'total' => $total, 'page' => $page, 'limit' => $limit];
    }

    // ----------------------------------------------------------
    // Get single note by ID
    // ----------------------------------------------------------
    public function findById(int $id): array|false {
        $stmt = $this->db->prepare($this->baseSelect() . ' WHERE n.id = ?');
        $stmt->execute([$id]);
        return $stmt->fetch();
    }

    // ----------------------------------------------------------
    // My Uploads (by uploader)
    // ----------------------------------------------------------
    public function myUploads(int $uploaderId, int $page = 1, int $limit = 12): array {
        $offset = ($page - 1) * $limit;

        $countStmt = $this->db->prepare('SELECT COUNT(*) FROM notes WHERE uploader_id = ?');
        $countStmt->execute([$uploaderId]);
        $total = (int) $countStmt->fetchColumn();

        $stmt = $this->db->prepare(
            $this->baseSelect() . ' WHERE n.uploader_id = :uid ORDER BY n.upload_date DESC LIMIT :limit OFFSET :offset'
        );
        $stmt->bindValue(':uid',    $uploaderId, PDO::PARAM_INT);
        $stmt->bindValue(':limit',  $limit,      PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset,     PDO::PARAM_INT);
        $stmt->execute();

        return ['data' => $stmt->fetchAll(), 'total' => $total, 'page' => $page, 'limit' => $limit];
    }

    // ----------------------------------------------------------
    // Create a new note record
    // ----------------------------------------------------------
    public function create(array $data): int {
        $status = $data['status'] ?? 'pending';
        $stmt = $this->db->prepare(
            'INSERT INTO notes (title, file_path, file_size, uploader_id, subject_id, status)
             VALUES (:title, :file_path, :file_size, :uploader_id, :subject_id, :status)'
        );
        $stmt->execute([
            ':title'       => $data['title'],
            ':file_path'   => $data['file_path'],
            ':file_size'   => $data['file_size'],
            ':uploader_id' => $data['uploader_id'],
            ':subject_id'  => $data['subject_id'],
            ':status'      => $status,
        ]);
        return (int) $this->db->lastInsertId();
    }

    // ----------------------------------------------------------
    // Update status
    // ----------------------------------------------------------
    public function updateStatus(int $id, string $status): bool {
        $stmt = $this->db->prepare("UPDATE notes SET status = ? WHERE id = ?");
        return $stmt->execute([$status, $id]);
    }

    // ----------------------------------------------------------
    // Pending notes (admin)
    // ----------------------------------------------------------
    public function getPending(int $page = 1, int $limit = 15): array {
        return $this->browse(['status' => 'pending'], $page, $limit);
    }

    // ----------------------------------------------------------
    // Stats for admin dashboard
    // ----------------------------------------------------------
    public function getStats(): array {
        $stmt = $this->db->query(
            "SELECT
               SUM(status = 'pending')  AS pending,
               SUM(status = 'approved') AS approved,
               SUM(status = 'rejected') AS rejected,
               COUNT(*) AS total
             FROM notes"
        );
        $noteStats = $stmt->fetch();

        $stmt2 = $this->db->query(
            "SELECT SUM(status = 'approved') AS approved_today
               FROM notes
              WHERE DATE(upload_date) = CURDATE()"
        );
        $todayStats = $stmt2->fetch();

        return array_merge($noteStats, $todayStats);
    }

    // ----------------------------------------------------------
    // User stats (for dashboard widgets)
    // ----------------------------------------------------------
    public function getUserStats(int $uploaderId): array {
        $stmt = $this->db->prepare(
            "SELECT
               SUM(status = 'pending')  AS pending,
               SUM(status = 'approved') AS approved,
               SUM(status = 'rejected') AS rejected,
               COUNT(*) AS total
             FROM notes WHERE uploader_id = ?"
        );
        $stmt->execute([$uploaderId]);
        return $stmt->fetch();
    }

    // ----------------------------------------------------------
    // Log a download
    // ----------------------------------------------------------
    public function logDownload(int $noteId, int $userId): void {
        $stmt = $this->db->prepare(
            'INSERT INTO download_logs (note_id, user_id) VALUES (?, ?)'
        );
        $stmt->execute([$noteId, $userId]);
    }

    // ----------------------------------------------------------
    // Bulk status update
    // ----------------------------------------------------------
    public function bulkUpdateStatus(array $ids, string $status): int {
        if (empty($ids)) return 0;
        $placeholders = implode(',', array_fill(0, count($ids), '?'));
        $params = $ids;
        $params[] = $status;
        $stmt = $this->db->prepare(
            "UPDATE notes SET status = ? WHERE id IN ($placeholders)"
        );
        // Reorder: status first, then ids
        $stmt->execute(array_merge([$status], $ids));
        return $stmt->rowCount();
    }

    // ----------------------------------------------------------
    // Get recent uploads
    // ----------------------------------------------------------
    public function getRecent(int $limit = 5, ?int $uploaderId = null): array {
        $where = $uploaderId ? 'WHERE n.uploader_id = ?' : '';
        $stmt  = $this->db->prepare(
            $this->baseSelect() . " $where ORDER BY n.upload_date DESC LIMIT ?"
        );
        if ($uploaderId) {
            $stmt->execute([$uploaderId, $limit]);
        } else {
            $stmt->execute([$limit]);
        }
        return $stmt->fetchAll();
    }
}
