import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoadingSpinner from './components/LoadingSpinner';

import Landing        from './pages/Landing';
import Login          from './pages/Login';
import Register       from './pages/Register';
import Dashboard      from './pages/Dashboard';
import UploadNotes    from './pages/UploadNotes';
import BrowseNotes    from './pages/BrowseNotes';
import NoteDetail     from './pages/NoteDetail';
import MyUploads      from './pages/MyUploads';
import AdminDashboard from './pages/AdminDashboard';
import ManageSubjects from './pages/ManageSubjects';

// ── Guards ──────────────────────────────────────────────────

function RequireAuth({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><LoadingSpinner text="Loading session…" /></div>;
  if (!user)   return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  return children;
}

function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user)    return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  return children;
}

// ── App ─────────────────────────────────────────────────────

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route path="/login"    element={<GuestOnly><Login    /></GuestOnly>} />
      <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />

      {/* Browse is semi-public (needs login for detail/download) */}
      <Route path="/browse"      element={<RequireAuth><BrowseNotes /></RequireAuth>} />
      <Route path="/notes/:id"   element={<RequireAuth><NoteDetail  /></RequireAuth>} />

      {/* Student / Faculty */}
      <Route path="/dashboard"   element={<RequireAuth><Dashboard   /></RequireAuth>} />
      <Route path="/upload"      element={<RequireAuth><UploadNotes /></RequireAuth>} />
      <Route path="/my-uploads"  element={<RequireAuth><MyUploads   /></RequireAuth>} />

      {/* Admin */}
      <Route path="/admin"          element={<RequireAuth role="admin"><AdminDashboard  /></RequireAuth>} />
      <Route path="/admin/subjects" element={<RequireAuth role="admin"><ManageSubjects  /></RequireAuth>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
