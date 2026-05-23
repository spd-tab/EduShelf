import { useState, useEffect } from 'react';
import { subjectsAPI } from '../services/api';
import Sidebar from '../components/Sidebar';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';
import Toast from '../components/Toast';

const BRANCHES  = ['Computer Science', 'Electronics', 'Mechanical'];
const SEMESTERS = [1,2,3,4,5,6,7,8];

export default function ManageSubjects() {
  const [subjects, setSubjects] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [form, setForm] = useState({ name: '', branch: '', semester: '1' });
  const [adding,  setAdding]  = useState(false);
  const [modal,   setModal]   = useState(null);
  const [toast,   setToast]   = useState(null);
  const [filterB, setFilterB] = useState('');
  const [filterS, setFilterS] = useState('');

  const load = () => {
    setLoading(true);
    subjectsAPI.list().then(r => setSubjects(r.data.subjects || [])).catch(() => []).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const addSubject = async e => {
    e.preventDefault();
    setAdding(true);
    try {
      await subjectsAPI.add(form);
      setToast({ message: 'Subject added successfully!', type: 'success' });
      setForm({ name: '', branch: '', semester: '1' });
      load();
    } catch (err) {
      setToast({ message: err.response?.data?.error || 'Failed to add subject.', type: 'error' });
    } finally { setAdding(false); }
  };

  const confirmDelete = (sub) => setModal({
    title: 'Delete Subject',
    message: `Delete "${sub.name}"? This cannot be undone.`,
    danger: true, confirmLabel: 'Delete',
    onConfirm: async () => {
      try {
        await subjectsAPI.remove(sub.id);
        setToast({ message: 'Subject deleted.', type: 'success' });
        load();
      } catch (err) {
        setToast({ message: err.response?.data?.error || 'Cannot delete subject.', type: 'error' });
      }
      setModal(null);
    },
  });

  const filtered = subjects.filter(s => {
    if (filterB && s.branch !== filterB)        return false;
    if (filterS && String(s.semester) !== filterS) return false;
    return true;
  });

  // Group for display
  const grouped = filtered.reduce((acc, s) => {
    const key = `${s.branch} — Sem ${s.semester}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(s);
    return acc;
  }, {});

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-container">
          <div style={{ marginBottom: 28 }}>
            <h1 style={{ fontSize: 26, marginBottom: 4 }}>📋 Manage Subjects</h1>
            <p style={{ color: 'var(--text-secondary)' }}>{subjects.length} subjects configured across all branches.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 28, alignItems: 'start' }}>
            {/* Subject Table */}
            <div className="card-custom" style={{ padding: 0, overflow: 'hidden' }}>
              {/* Filters */}
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <select className="input-custom" style={{ flex: 1, minWidth: 160, padding: '8px 12px', fontSize: 13 }} value={filterB} onChange={e => setFilterB(e.target.value)}>
                  <option value="">All Branches</option>
                  {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
                <select className="input-custom" style={{ flex: 1, minWidth: 130, padding: '8px 12px', fontSize: 13 }} value={filterS} onChange={e => setFilterS(e.target.value)}>
                  <option value="">All Semesters</option>
                  {SEMESTERS.map(s => <option key={s} value={s}>Semester {s}</option>)}
                </select>
              </div>

              {loading ? <div style={{ padding: 40 }}><LoadingSpinner /></div> : (
                <div style={{ maxHeight: '65vh', overflowY: 'auto' }}>
                  {Object.entries(grouped).length === 0 ? (
                    <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>No subjects found.</div>
                  ) : (
                    Object.entries(grouped).map(([groupLabel, subs]) => (
                      <div key={groupLabel}>
                        <div style={{ padding: '10px 20px', background: 'var(--soft)', fontSize: 12, fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '.5px', borderBottom: '1px solid var(--border)' }}>
                          {groupLabel}
                        </div>
                        {subs.map(s => (
                          <div key={s.id} style={{ display: 'flex', alignItems: 'center', padding: '12px 20px', borderBottom: '1px solid var(--border)' }}>
                            <span style={{ flex: 1, fontWeight: 600, fontSize: 14 }}>📘 {s.name}</span>
                            <button className="btn-danger-custom" style={{ padding: '5px 14px', fontSize: 12 }} onClick={() => confirmDelete(s)}>Delete</button>
                          </div>
                        ))}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Add Subject Form */}
            <div className="card-custom" style={{ position: 'sticky', top: 24 }}>
              <h3 style={{ marginBottom: 20, fontSize: 17 }}>➕ Add New Subject</h3>
              <form onSubmit={addSubject} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ fontWeight: 700, fontSize: 13, marginBottom: 6, display: 'block' }}>Subject Name *</label>
                  <input className="input-custom" name="name" placeholder="e.g. Data Structures" value={form.name} onChange={handle} required />
                </div>
                <div>
                  <label style={{ fontWeight: 700, fontSize: 13, marginBottom: 6, display: 'block' }}>Branch *</label>
                  <select className="input-custom" name="branch" value={form.branch} onChange={handle} required>
                    <option value="">Select Branch</option>
                    {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontWeight: 700, fontSize: 13, marginBottom: 6, display: 'block' }}>Semester *</label>
                  <select className="input-custom" name="semester" value={form.semester} onChange={handle} required>
                    {SEMESTERS.map(s => <option key={s} value={s}>Semester {s}</option>)}
                  </select>
                </div>
                <button type="submit" className="btn-primary-custom" style={{ justifyContent: 'center', marginTop: 4 }} disabled={adding}>
                  {adding ? '⏳ Adding…' : '➕ Add Subject'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>

      {modal && <ConfirmModal {...modal} onCancel={() => setModal(null)} />}
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
