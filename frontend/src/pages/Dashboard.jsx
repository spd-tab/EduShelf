import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notesAPI } from '../services/api';
import Sidebar from '../components/Sidebar';
import LoadingSpinner from '../components/LoadingSpinner';
import NoteCard from '../components/NoteCard';

function StatWidget({ icon, value, label, colorClass }) {
  return (
    <div className="stat-widget">
      <div className={`stat-icon ${colorClass}`}>{icon}</div>
      <div>
        <div className="stat-value">{value ?? '—'}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats,   setStats]   = useState(null);
  const [recent,  setRecent]  = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    notesAPI.myStats()
      .then(r => { setStats(r.data.stats); setRecent(r.data.recent); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-container">
          {/* Header */}
          <div style={{ marginBottom: 32 }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: 15, marginBottom: 4 }}>{greeting} 👋</p>
            <h1 style={{ fontSize: 28, marginBottom: 8 }}>{user?.name}</h1>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: '4px 14px', borderRadius: 20, fontSize: 13, fontWeight: 700 }}>
                {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
              </span>
              {user?.branch && (
                <span style={{ background: 'var(--soft)', color: 'var(--text-secondary)', padding: '4px 14px', borderRadius: 20, fontSize: 13, fontWeight: 600 }}>
                  {user.branch} • Sem {user.semester}
                </span>
              )}
            </div>
          </div>

          {loading ? <LoadingSpinner /> : (
            <>
              {/* Stat Widgets */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 20, marginBottom: 36 }}>
                <StatWidget icon="📋" value={stats?.total}    label="Total Uploads"    colorClass="blue"  />
                <StatWidget icon="⏳" value={stats?.pending}  label="Pending Approval" colorClass="amber" />
                <StatWidget icon="✅" value={stats?.approved} label="Approved Notes"   colorClass="green" />
                <StatWidget icon="❌" value={stats?.rejected} label="Rejected Notes"   colorClass="red"   />
              </div>

              {/* Quick Actions */}
              <div className="card-custom" style={{ marginBottom: 32, background: 'linear-gradient(135deg,var(--primary),#1D4ED8)', border: 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
                  <div>
                    <h3 style={{ color: '#fff', marginBottom: 4 }}>Ready to share your notes?</h3>
                    <p style={{ color: 'rgba(255,255,255,.7)', fontSize: 14 }}>Upload a PDF and contribute to the library.</p>
                  </div>
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    <Link to="/upload" className="btn-primary-custom" style={{ background: '#fff', color: 'var(--primary)', padding: '10px 22px' }}>📤 Upload Notes</Link>
                    <Link to="/browse" className="btn-outline-custom" style={{ borderColor: 'rgba(255,255,255,.5)', color: '#fff', padding: '10px 22px' }}>📚 Browse</Link>
                  </div>
                </div>
              </div>

              {/* Recent Uploads */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <h2 style={{ fontSize: 20 }}>Recent Uploads</h2>
                  <Link to="/my-uploads" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: 14 }}>View All →</Link>
                </div>
                {recent.length === 0 ? (
                  <div className="card-custom" style={{ textAlign: 'center', padding: 48 }}>
                    <div style={{ fontSize: 48, marginBottom: 12 }}>📂</div>
                    <h3 style={{ marginBottom: 8 }}>No uploads yet</h3>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>Start contributing to the academic library.</p>
                    <Link to="/upload" className="btn-primary-custom">📤 Upload Your First Note</Link>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 20 }}>
                    {recent.map(note => <NoteCard key={note.id} note={note} />)}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
