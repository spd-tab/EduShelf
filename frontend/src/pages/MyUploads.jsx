import { useState, useEffect } from 'react';
import { notesAPI } from '../services/api';
import Sidebar from '../components/Sidebar';
import NoteCard from '../components/NoteCard';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';

export default function MyUploads() {
  const [notes,   setNotes]   = useState([]);
  const [total,   setTotal]   = useState(0);
  const [page,    setPage]    = useState(1);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState('');
  const LIMIT = 12;

  const fetch = () => {
    setLoading(true);
    notesAPI.myUploads({ page, limit: LIMIT })
      .then(r => { setNotes(r.data.data || []); setTotal(r.data.total || 0); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, [page]);

  const filtered = filter ? notes.filter(n => n.status === filter) : notes;
  const pages = Math.ceil(total / LIMIT);

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h1 style={{ fontSize: 26, marginBottom: 4 }}>📁 My Uploads</h1>
              <p style={{ color: 'var(--text-secondary)' }}>{total} total upload{total !== 1 ? 's' : ''}</p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {['', 'pending', 'approved', 'rejected'].map(s => (
                <button key={s} onClick={() => setFilter(s)}
                  style={{ padding: '7px 16px', borderRadius: 20, border: '2px solid', fontWeight: 700, fontSize: 13, cursor: 'pointer',
                    borderColor: filter === s ? 'var(--primary)' : 'var(--border)',
                    background: filter === s ? 'var(--primary)' : 'var(--surface)',
                    color: filter === s ? '#fff' : 'var(--text-secondary)',
                  }}>
                  {s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All'}
                </button>
              ))}
            </div>
          </div>

          {loading ? <LoadingSpinner /> : filtered.length === 0 ? (
            <div className="card-custom" style={{ textAlign: 'center', padding: 60 }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>📂</div>
              <h3>No uploads {filter ? `with status "${filter}"` : 'yet'}</h3>
            </div>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 20 }}>
                {filtered.map(n => <NoteCard key={n.id} note={n} />)}
              </div>
              {pages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 32 }}>
                  <button className="btn-outline-custom" style={{ padding: '8px 18px' }} disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
                  <span style={{ padding: '8px 16px', fontWeight: 700, color: 'var(--text-secondary)' }}>{page} / {pages}</span>
                  <button className="btn-outline-custom" style={{ padding: '8px 18px' }} disabled={page === pages} onClick={() => setPage(p => p + 1)}>Next →</button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
