# EduShelf – Your Digital Academic Library

A full-stack academic notes-sharing platform.

## Tech Stack
- **Frontend**: React (Vite) + Bootstrap 5 + Manrope font
- **Backend**: PHP 8 REST API (MVC)
- **Database**: MySQL
- **Storage**: Local filesystem (XAMPP)

## Setup Instructions

### 1. Database
```sql
-- Run in phpMyAdmin or MySQL CLI
source database/edushelf.sql
```

### 2. Backend (XAMPP)
- Ensure Apache + MySQL are running in XAMPP
- Place project at `C:\xampp\htdocs\EduShelf\`
- API is available at: `http://localhost/EduShelf/api/`

### 3. Frontend (Development)
```bash
cd frontend
npm install
npm run dev
```
Opens at: `http://localhost:5173`

## Default Admin Login
- **Email**: `admin@edushelf.com`
- **Password**: `Admin@123`

## Project Structure
```
EduShelf/
├── api/              ← PHP backend
│   ├── config/       ← DB + constants
│   ├── controllers/  ← Auth, Notes, Admin, Subject
│   ├── middleware/   ← Auth guard
│   ├── models/       ← User, Note, Subject
│   ├── routes/       ← Router
│   └── uploads/      ← PDF storage
├── frontend/         ← React app (Vite)
│   └── src/
│       ├── pages/    ← All pages
│       ├── components/ ← Reusable UI
│       ├── context/  ← AuthContext
│       └── services/ ← API service
└── database/
    └── edushelf.sql  ← Schema + seed data
```

## API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/notes` | Browse approved notes |
| POST | `/api/notes/upload` | Upload PDF note |
| GET | `/api/notes/download/{id}` | Download PDF |
| GET | `/api/admin/pending` | Admin: pending queue |
| POST | `/api/admin/approve/{id}` | Admin: approve note |
| POST | `/api/admin/reject/{id}` | Admin: reject note |
| POST | `/api/admin/bulk-action` | Admin: bulk approve/reject |
| GET | `/api/subjects` | List subjects |
| POST | `/api/subjects` | Admin: add subject |
| DELETE | `/api/subjects/{id}` | Admin: delete subject |
