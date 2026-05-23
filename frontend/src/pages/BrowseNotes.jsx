import { useState, useEffect, useCallback } from 'react';
import { notesAPI, subjectsAPI } from '../services/api';
import Sidebar from '../components/Sidebar';
import NoteCard from '../components/NoteCard';
import LoadingSpinner from '../components/LoadingSpinner';

const BRANCHES  = ['Computer Science', 'Electronics', 'Mechanical'];
const SEMESTERS = [1,2,3,4,5,6,7,8];

export default function BrowseNotes() {
  const [notes,    setNotes]    = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [total,    setTotal]    = useState(0);
  const [page,     setPage]     = useState(1);
  const [filters,  setFilters]  = useState({ search: '', branch: '', semester: '', subject_id: '' });
  const LIMIT = 12;

  const fetchSubjects = () => {
    const params = {};
    if (filters.branch)   params.branch   = filters.branch;
    if (filters.semester) params.semester = filters.semester;
    subjectsAPI.list(params).then(r => setSubjects(r.data.subjects || [])).catch(() => {});
  };

  const fetchNotes = useCallback(() => {
    setLoading(true);
    const params = { ...filters, page, limit: LIMIT };
    notesAPI.browse(params)
      .then(r => { setNotes(r.data.data || []); setTotal(r.data.total || 0); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filters, page]);

  useEffect(() => { fetchNotes(); }, [fetchNotes]);
  useEffect(() => { fetchSubjects(); }, [filters.branch, filters.semester]);

  const updateFilter = (key, val) => {
    setFilters(f => {
      const next = { ...f, [key]: val };
      if (key === 'branch')   { next.semester = ''; next.subject_id = ''; }
      if (key === 'semester') { next.subject_id = ''; }
      return next;
    });
    setPage(1);
  };

  const pages = Math.ceil(total / LIMIT);

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-container">
          <div style={{ marginBottom: 28 }}>
            <h1 style={{ fontSize: 26, marginBottom: 6 }}>📚 Browse Notes</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Discover and download approved academic notes.</p>
          </div>

          {/* Search */}
          <div className="search-bar" style={{ marginBottom: 24 }}>
            <span className="search-icon">🔍</span>
            <input
              className="input-custom"
              placeholder="Search by title or subject…"
              value={filters.search}
              onChange={e => updateFilter('search', e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: 24 }}>
            {/* ── Filters Sidebar ── */}
            <aside style={{ width: 220, flexShrink: 0 }}>
              <div className="card-custom" style={{ padding: 20, position: 'sticky', top: 24 }}>
                <h3 style={{ fontSize: 15, marginBottom: 16 }}>Filters</h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div>
                    <label style={{ fontWeight: 700, fontSize: 12, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 6, display: 'block' }}>Branch</label>
                    <select className="input-custom" style={{ fontSize: 13, padding: '8px 12px' }} value={filters.branch} onChange={e => updateFilter('branch', e.target.value)}>
                      <option value="">All Branches</option>
                      {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>

                  <div>
                    <label style={{ fontWeight: 700, fontSize: 12, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 6, display: 'block' }}>Semester</label>
                    <select className="input-custom" style={{ fontSize: 13, padding: '8px 12px' }} value={filters.semester} onChange={e => updateFilter('semester', e.target.value)}>
                      <option value="">All Semesters</option>
                      {SEMESTERS.map(s => <option key={s} value={s}>Semester {s}</option>)}
                    </select>
                  </div>

                  {subjects.length > 0 && (
                    <div>
                      <label style={{ fontWeight: 700, fontSize: 12, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 6, display: 'block' }}>Subject</label>
                      <select className="input-custom" style={{ fontSize: 13, padding: '8px 12px' }} value={filters.subject_id} onChange={e => updateFilter('subject_id', e.target.value)}>
                        <option value="">All Subjects</option>
                        {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                    </div>
                  )}

                  {(filters.branch || filters.semester || filters.subject_id || filters.search) && (
                    <button className="btn-outline-custom" style={{ padding: '8px 14px', fontSize: 13 }}
                      onClick={() => { setFilters({ search: '', branch: '', semester: '', subject_id: '' }); setPage(1); }}>
                      Clear Filters
                    </button>
                  )}
                </div>
              </div>
            </aside>

            {/* ── Notes Grid ── */}
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{total} note{total !== 1 ? 's' : ''} found</p>
              </div>

              {loading ? <LoadingSpinner /> : notes.length === 0 ? (
                <div className="card-custom" style={{ textAlign: 'center', padding: 60 }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
                  <h3 style={{ marginBottom: 8 }}>No Notes Found</h3>
                  <p style={{ color: 'var(--text-secondary)' }}>Try adjusting your search or filters.</p>
                </div>
              ) : (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 20 }}>
                    {notes.map(n => <NoteCard key={n.id} note={n} />)}
                  </div>

                  {/* Pagination */}
                  {pages > 1 && (
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 32 }}>
                      <button className="btn-outline-custom" style={{ padding: '8px 18px' }} disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
                      {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                        <button key={p} onClick={() => setPage(p)}
                          style={{ padding: '8px 14px', borderRadius: 10, border: '2px solid', fontWeight: 700, cursor: 'pointer',
                            borderColor: p === page ? 'var(--primary)' : 'var(--border)',
                            background: p === page ? 'var(--primary)' : 'var(--surface)',
                            color: p === page ? '#fff' : 'var(--text-primary)',
                          }}>
                          {p}
                        </button>
                      ))}
                      <button className="btn-outline-custom" style={{ padding: '8px 18px' }} disabled={page === pages} onClick={() => setPage(p => p + 1)}>Next →</button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
