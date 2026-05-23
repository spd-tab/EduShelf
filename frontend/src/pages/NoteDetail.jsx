import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { notesAPI } from '../services/api';
import Sidebar from '../components/Sidebar';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';

function fmt(dt) { return new Date(dt).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }); }
function fmtSize(b) { return b > 1048576 ? (b/1048576).toFixed(1)+' MB' : (b/1024).toFixed(0)+' KB'; }

export default function NoteDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [note,    setNote]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast,   setToast]   = useState(null);
  const [dlLoading, setDlLoading] = useState(false);

  useEffect(() => {
    notesAPI.detail(id)
      .then(r => setNote(r.data.note))
      .catch(() => navigate('/browse'))
      .finally(() => setLoading(false));
  }, [id]);

  const download = async () => {
    setDlLoading(true);
    try {
      const res = await notesAPI.download(id);
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url; a.download = `${note.title}.pdf`; a.click();
      URL.revokeObjectURL(url);
      setToast({ message: 'Download started!', type: 'success' });
    } catch {
      setToast({ message: 'Download failed. Note may not be approved yet.', type: 'error' });
    } finally { setDlLoading(false); }
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-container" style={{ maxWidth: 760 }}>
          <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 700, fontSize: 14, cursor: 'pointer', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 6 }}>
            ← Back
          </button>

          {loading ? <LoadingSpinner /> : !note ? null : (
            <div className="fade-in">
              <div className="card-custom" style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
                  <h1 style={{ fontSize: 24, flex: 1 }}>{note.title}</h1>
                  <StatusBadge status={note.status} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 16, marginBottom: 24 }}>
                  {[
                    ['📚', 'Subject',   note.subject_name],
                    ['🎓', 'Branch',    note.branch],
                    ['📅', 'Semester',  `Semester ${note.semester}`],
                    ['👤', 'Uploaded by', `${note.uploader_name} (${note.uploader_role})`],
                    ['📆', 'Date',      fmt(note.upload_date)],
                    ['📦', 'File Size', fmtSize(note.file_size)],
                  ].map(([icon, label, val]) => (
                    <div key={label} style={{ background: 'var(--soft)', borderRadius: 12, padding: '14px 16px' }}>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.4px', marginBottom: 4 }}>{icon} {label}</div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{val}</div>
                    </div>
                  ))}
                </div>

                {note.status === 'approved' ? (
                  <button className="btn-primary-custom" style={{ fontSize: 16, padding: '13px 32px', width: '100%', justifyContent: 'center' }} onClick={download} disabled={dlLoading}>
                    {dlLoading ? '⏳ Downloading…' : '⬇️ Download PDF'}
                  </button>
                ) : (
                  <div style={{ background: note.status === 'pending' ? '#FEF3C7' : '#FEE2E2', borderRadius: 12, padding: '16px 20px', color: note.status === 'pending' ? '#92400E' : '#991B1B', fontWeight: 600, textAlign: 'center' }}>
                    {note.status === 'pending'
                      ? '⏳ This note is pending admin approval. Download will be available once approved.'
                      : '❌ This note was rejected and is not available for download.'}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
