-- ============================================================
-- EduShelf Database Schema
-- Academic Notes Sharing Platform
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS edushelf CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE edushelf;

-- ============================================================
-- USERS TABLE
-- ============================================================
DROP TABLE IF EXISTS download_logs;
DROP TABLE IF EXISTS notes;
DROP TABLE IF EXISTS subjects;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(150)        NOT NULL,
    email       VARCHAR(191)        NOT NULL UNIQUE,
    password    VARCHAR(255)        NOT NULL,
    branch      VARCHAR(100)        NOT NULL DEFAULT '',
    semester    TINYINT UNSIGNED    NOT NULL DEFAULT 1,
    role        ENUM('student','faculty','admin') NOT NULL DEFAULT 'student',
    created_at  TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- SUBJECTS TABLE
-- ============================================================
CREATE TABLE subjects (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(150)        NOT NULL,
    branch      VARCHAR(100)        NOT NULL,
    semester    TINYINT UNSIGNED    NOT NULL,
    created_at  TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_subject (name, branch, semester),
    INDEX idx_branch_sem (branch, semester)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- NOTES TABLE
-- ============================================================
CREATE TABLE notes (
    id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title        VARCHAR(255)        NOT NULL,
    file_path    VARCHAR(500)        NOT NULL,
    file_size    INT UNSIGNED        NOT NULL DEFAULT 0,
    upload_date  TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status       ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
    uploader_id  INT UNSIGNED        NOT NULL,
    subject_id   INT UNSIGNED        NOT NULL,
    INDEX idx_status      (status),
    INDEX idx_uploader    (uploader_id),
    INDEX idx_subject     (subject_id),
    INDEX idx_upload_date (upload_date),
    CONSTRAINT fk_notes_user    FOREIGN KEY (uploader_id) REFERENCES users(id)    ON DELETE CASCADE,
    CONSTRAINT fk_notes_subject FOREIGN KEY (subject_id)  REFERENCES subjects(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- DOWNLOAD LOGS TABLE
-- ============================================================
CREATE TABLE download_logs (
    id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    note_id         INT UNSIGNED        NOT NULL,
    user_id         INT UNSIGNED        NOT NULL,
    downloaded_at   TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_note (note_id),
    INDEX idx_user (user_id),
    CONSTRAINT fk_dl_note FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE,
    CONSTRAINT fk_dl_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- SEED DATA
-- ============================================================

-- Default Admin Account  (password: Admin@123)
-- Hash generated with password_hash('Admin@123', PASSWORD_BCRYPT, ['cost'=>12])
INSERT INTO users (name, email, password, branch, semester, role) VALUES
('EduShelf Admin', 'admin@edushelf.com',
 '$2y$12$LK9zShIx.UOywZOqYqmT4e.c.nF2oNz5GEQmXoVbpLH0n1OBmWJwi',
 'Administration', 0, 'admin');

-- ============================================================
-- SUBJECT SEED DATA
-- ============================================================
INSERT INTO subjects (name, branch, semester) VALUES
-- Computer Science – Sem 1
('Mathematics I',               'Computer Science', 1),
('Programming Fundamentals',    'Computer Science', 1),
('Digital Electronics',         'Computer Science', 1),
('English Communication',       'Computer Science', 1),
-- Computer Science – Sem 2
('Mathematics II',              'Computer Science', 2),
('Data Structures',             'Computer Science', 2),
('Object Oriented Programming', 'Computer Science', 2),
('Computer Organization',       'Computer Science', 2),
-- Computer Science – Sem 3
('Algorithms',                  'Computer Science', 3),
('Database Management Systems', 'Computer Science', 3),
('Operating Systems',           'Computer Science', 3),
('Computer Networks',           'Computer Science', 3),
-- Computer Science – Sem 4
('Software Engineering',        'Computer Science', 4),
('Web Technologies',            'Computer Science', 4),
('Theory of Computation',       'Computer Science', 4),
('Artificial Intelligence',     'Computer Science', 4),
-- Electronics – Sem 1
('Circuit Theory',              'Electronics', 1),
('Mathematics I',               'Electronics', 1),
('Electronic Devices',          'Electronics', 1),
-- Electronics – Sem 2
('Analog Electronics',          'Electronics', 2),
('Signals and Systems',         'Electronics', 2),
('Digital Electronics',         'Electronics', 2),
-- Electronics – Sem 3
('Microprocessors',             'Electronics', 3),
('Control Systems',             'Electronics', 3),
('Communication Systems',       'Electronics', 3),
-- Electronics – Sem 4
('VLSI Design',                 'Electronics', 4),
('Embedded Systems',            'Electronics', 4),
('Power Electronics',           'Electronics', 4),
-- Mechanical – Sem 1
('Engineering Mathematics',     'Mechanical', 1),
('Engineering Drawing',         'Mechanical', 1),
('Workshop Technology',         'Mechanical', 1),
-- Mechanical – Sem 2
('Thermodynamics',              'Mechanical', 2),
('Fluid Mechanics',             'Mechanical', 2),
('Strength of Materials',       'Mechanical', 2),
-- Mechanical – Sem 3
('Heat Transfer',               'Mechanical', 3),
('Machine Design',              'Mechanical', 3),
('Manufacturing Processes',     'Mechanical', 3),
-- Mechanical – Sem 4
('Theory of Machines',          'Mechanical', 4),
('Industrial Engineering',      'Mechanical', 4),
('Automobile Engineering',      'Mechanical', 4);
