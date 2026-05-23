<?php
// ============================================================
// Subject Model
// ============================================================

require_once __DIR__ . '/../config/Database.php';

class Subject {
    private PDO $db;

    public function __construct() {
        $this->db = Database::getInstance();
    }

    public function getAll(?string $branch = null, ?int $semester = null): array {
        $where  = ['1=1'];
        $params = [];

        if ($branch) {
            $where[]          = 'branch = :branch';
            $params[':branch'] = $branch;
        }
        if ($semester) {
            $where[]            = 'semester = :semester';
            $params[':semester'] = $semester;
        }

        $whereClause = implode(' AND ', $where);
        $stmt = $this->db->prepare(
            "SELECT * FROM subjects WHERE $whereClause ORDER BY branch, semester, name"
        );
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    public function findById(int $id): array|false {
        $stmt = $this->db->prepare('SELECT * FROM subjects WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        return $stmt->fetch();
    }

    public function create(array $data): int {
        $stmt = $this->db->prepare(
            'INSERT INTO subjects (name, branch, semester) VALUES (:name, :branch, :semester)'
        );
        $stmt->execute([
            ':name'     => $data['name'],
            ':branch'   => $data['branch'],
            ':semester' => (int) $data['semester'],
        ]);
        return (int) $this->db->lastInsertId();
    }

    public function delete(int $id): bool {
        // Check if notes exist for this subject
        $stmt = $this->db->prepare('SELECT COUNT(*) FROM notes WHERE subject_id = ?');
        $stmt->execute([$id]);
        if ((int) $stmt->fetchColumn() > 0) {
            return false; // Cannot delete – notes exist
        }

        $stmt = $this->db->prepare('DELETE FROM subjects WHERE id = ?');
        return $stmt->execute([$id]);
    }

    public function exists(string $name, string $branch, int $semester, ?int $excludeId = null): bool {
        $sql = 'SELECT 1 FROM subjects WHERE name = ? AND branch = ? AND semester = ?';
        $params = [$name, $branch, $semester];
        if ($excludeId) {
            $sql .= ' AND id != ?';
            $params[] = $excludeId;
        }
        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        return (bool) $stmt->fetchColumn();
    }

    public function getGroupedByBranchSemester(): array {
        $stmt = $this->db->query(
            'SELECT * FROM subjects ORDER BY branch, semester, name'
        );
        $rows = $stmt->fetchAll();
        $tree = [];
        foreach ($rows as $row) {
            $tree[$row['branch']][$row['semester']][] = $row;
        }
        return $tree;
    }
}
