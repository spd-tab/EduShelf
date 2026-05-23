import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = {
  student: [
    { to: '/dashboard',   icon: '🏠', label: 'Dashboard' },
    { to: '/upload',      icon: '📤', label: 'Upload Notes' },
    { to: '/browse',      icon: '📚', label: 'Browse Notes' },
    { to: '/my-uploads',  icon: '📁', label: 'My Uploads' },
  ],
  faculty: [
    { to: '/dashboard',   icon: '🏠', label: 'Dashboard' },
    { to: '/upload',      icon: '📤', label: 'Upload Material' },
    { to: '/browse',      icon: '📚', label: 'Browse Notes' },
    { to: '/my-uploads',  icon: '📁', label: 'My Uploads' },
  ],
  admin: [
    { to: '/admin',           icon: '🛡️',  label: 'Admin Dashboard' },
    { to: '/admin/subjects',  icon: '📋', label: 'Manage Subjects' },
    { to: '/browse',          icon: '📚', label: 'Browse Notes' },
  ],
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const links = user ? (NAV[user.role] || []) : [];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const roleLabel = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : '';

  return (
    <>
      {/* Mobile hamburger */}
      <button
        className="d-md-none"
        onClick={() => setOpen(o => !o)}
        style={{
          position: 'fixed', top: 16, left: 16, zIndex: 200,
          background: 'var(--nav-dark)', color: '#fff',
          border: 'none', borderRadius: 8, padding: '8px 12px', fontSize: 20, cursor: 'pointer',
        }}
      >☰</button>

      {/* Overlay */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.4)', zIndex:99 }}
        />
      )}

      <aside className={`sidebar${open ? ' open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-text">📖 EduShelf</div>
          <div className="logo-sub">Digital Academic Library</div>
        </div>

        {user && (
          <div style={{ padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,.08)' }}>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 15, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user.name}
            </div>
            <div style={{ color: 'rgba(255,255,255,.5)', fontSize: 12, marginTop: 2 }}>
              {roleLabel} {user.branch ? `• ${user.branch}` : ''}
            </div>
          </div>
        )}

        <nav className="sidebar-nav">
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/dashboard' || l.to === '/admin'}
              onClick={() => setOpen(false)}
            >
              <span className="nav-icon">{l.icon}</span>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            onClick={handleLogout}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              width: '100%', padding: '11px 16px',
              background: 'rgba(186,26,26,.15)',
              border: '1px solid rgba(186,26,26,.35)',
              borderRadius: 12,
              color: '#FCA5A5',
              fontFamily: 'Manrope, sans-serif',
              fontSize: 14, fontWeight: 700,
              cursor: 'pointer',
              transition: 'all .2s',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'rgba(186,26,26,.35)';
              e.currentTarget.style.borderColor = 'rgba(186,26,26,.6)';
              e.currentTarget.style.color = '#fff';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'rgba(186,26,26,.15)';
              e.currentTarget.style.borderColor = 'rgba(186,26,26,.35)';
              e.currentTarget.style.color = '#FCA5A5';
            }}
          >
            <span style={{ fontSize: 18 }}>🚪</span>
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
