import { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import Sidebar from '../components/Sidebar';
import NoteCard from '../components/NoteCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';
import Toast from '../components/Toast';

function StatWidget({ icon, value, label, colorClass }) {
  return (
    <div className="stat-widget">
      <div className={`stat-icon ${colorClass}`}>{icon}</div>
      <div><div className="stat-value">{value ?? '—'}</div><div className="stat-label">{label}</div></div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats,    setStats]    = useState(null);
  const [pending,  setPending]  = useState([]);
  const [total,    setTotal]    = useState(0);
  const [page,     setPage]     = useState(1);
  const [loading,  setLoading]  = useState(true);
  const [selected, setSelected] = useState([]);
  const [modal,    setModal]    = useState(null);
  const [toast,    setToast]    = useState(null);
  const LIMIT = 10;

  const loadStats = () => adminAPI.stats().then(r => setStats(r.data)).catch(() => {});

  const loadPending = () => {
    setLoading(true);
    adminAPI.pending({ page, limit: LIMIT })
      .then(r => { setPending(r.data.data || []); setTotal(r.data.total || 0); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadStats(); }, []);
  useEffect(() => { loadPending(); }, [page]);

  const action = async (fn, successMsg) => {
    try { await fn(); setToast({ message: successMsg, type: 'success' }); loadPending(); loadStats(); setSelected([]); }
    catch { setToast({ message: 'Action failed. Please try again.', type: 'error' }); }
    setModal(null);
  };

  const approve = id => setModal({ title: 'Approve Note', message: 'Approve this note and make it available for download?', onConfirm: () => action(() => adminAPI.approve(id), 'Note approved!') });
  const reject  = id => setModal({ title: 'Reject Note',  message: 'Reject this note? The uploader will see it as rejected.', danger: true, confirmLabel: 'Reject', onConfirm: () => action(() => adminAPI.reject(id), 'Note rejected.') });

  const bulkApprove = () => setModal({ title: `Approve ${selected.length} Notes`, message: `Approve all ${selected.length} selected notes?`, onConfirm: () => action(() => adminAPI.bulkAction({ ids: selected, action: 'approve' }), `${selected.length} notes approved!`) });
  const bulkReject  = () => setModal({ title: `Reject ${selected.length} Notes`,  message: `Reject all ${selected.length} selected notes?`, danger: true, confirmLabel: 'Reject All', onConfirm: () => action(() => adminAPI.bulkAction({ ids: selected, action: 'reject' }), `${selected.length} notes rejected.`) });

  const toggleSelect = id => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  const toggleAll    = () => setSelected(s => s.length === pending.length ? [] : pending.map(n => n.id));

  const pages = Math.ceil(total / LIMIT);

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-container">
          <div style={{ marginBottom: 28 }}>
            <h1 style={{ fontSize: 26, marginBottom: 4 }}>🛡️ Admin Dashboard</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Review and manage all uploaded notes.</p>
          </div>

          {/* Stats */}
          {stats && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 20, marginBottom: 36 }}>
              <StatWidget icon="⏳" value={stats.notes?.pending}       label="Pending Review"  colorClass="amber" />
              <StatWidget icon="✅" value={stats.notes?.approved}      label="Total Approved"  colorClass="green" />
              <StatWidget icon="❌" value={stats.notes?.rejected}      label="Total Rejected"  colorClass="red"   />
              <StatWidget icon="📋" value={stats.notes?.total}         label="Total Notes"     colorClass="blue"  />
              <StatWidget icon="👥" value={stats.total_users}          label="Total Users"     colorClass="blue"  />
              <StatWidget icon="🌅" value={stats.notes?.approved_today} label="Approved Today"  colorClass="green" />
            </div>
          )}

          {/* Pending Queue */}
          <div className="card-custom">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
              <h2 style={{ fontSize: 18 }}>⏳ Pending Queue ({total})</h2>
              {selected.length > 0 && (
                <div style={{ display: 'flex', gap: 10 }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: 14, alignSelf: 'center' }}>{selected.length} selected</span>
                  <button className="btn-success-custom" onClick={bulkApprove}>✓ Approve All</button>
                  <button className="btn-danger-custom"  onClick={bulkReject}>✗ Reject All</button>
                </div>
              )}
            </div>

            {loading ? <LoadingSpinner /> : pending.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-secondary)' }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
                <h3>All caught up!</h3>
                <p>No notes pending review.</p>
              </div>
            ) : (
              <>
                {/* Select all */}
                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontWeight: 700, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input type="checkbox" checked={selected.length === pending.length} onChange={toggleAll} />
                    Select All on This Page
                  </label>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {pending.map(note => (
                    <div key={note.id} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                      <input type="checkbox" checked={selected.includes(note.id)} onChange={() => toggleSelect(note.id)} style={{ marginTop: 6, width: 18, height: 18 }} />
                      <div style={{ flex: 1 }}>
                        <NoteCard note={note} showActions onApprove={approve} onReject={reject} />
                      </div>
                    </div>
                  ))}
                </div>

                {pages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 24 }}>
                    <button className="btn-outline-custom" style={{ padding: '8px 18px' }} disabled={page === 1} onClick={() => setPage(p => p-1)}>← Prev</button>
                    <span style={{ padding: '8px 16px', fontWeight: 700, color: 'var(--text-secondary)' }}>{page} / {pages}</span>
                    <button className="btn-outline-custom" style={{ padding: '8px 18px' }} disabled={page === pages} onClick={() => setPage(p => p+1)}>Next →</button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Recent Notes */}
          {stats?.recent_notes?.length > 0 && (
            <div style={{ marginTop: 32 }}>
              <h2 style={{ fontSize: 18, marginBottom: 16 }}>🕐 Recent Activity</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 20 }}>
                {stats.recent_notes.map(n => <NoteCard key={n.id} note={n} />)}
              </div>
            </div>
          )}
        </div>
      </main>

      {modal && <ConfirmModal {...modal} onCancel={() => setModal(null)} />}
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
