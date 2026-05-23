import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { notesAPI, subjectsAPI } from '../services/api';
import Sidebar from '../components/Sidebar';
import Toast from '../components/Toast';

const BRANCHES  = ['Computer Science', 'Electronics', 'Mechanical'];
const SEMESTERS = [1,2,3,4,5,6,7,8];

export default function UploadNotes() {
  const navigate   = useNavigate();
  const fileRef    = useRef();
  const [form, setForm] = useState({ title: '', branch: '', semester: '', subject_id: '' });
  const [file,     setFile]     = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploading,setUploading]= useState(false);
  const [toast,    setToast]    = useState(null);

  useEffect(() => {
    if (form.branch && form.semester) {
      subjectsAPI.list({ branch: form.branch, semester: form.semester })
        .then(r => setSubjects(r.data.subjects || []))
        .catch(() => {});
    } else {
      setSubjects([]);
    }
  }, [form.branch, form.semester]);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const pickFile = f => {
    if (!f) return;
    if (f.type !== 'application/pdf') { setToast({ message: 'Only PDF files allowed.', type: 'error' }); return; }
    if (f.size > 10 * 1024 * 1024)   { setToast({ message: 'File exceeds 10 MB limit.', type: 'error' });  return; }
    setFile(f);
  };

  const onDrop = e => {
    e.preventDefault();
    setDragging(false);
    pickFile(e.dataTransfer.files[0]);
  };

  const submit = async e => {
    e.preventDefault();
    if (!file) { setToast({ message: 'Please select a PDF file.', type: 'error' }); return; }

    const fd = new FormData();
    fd.append('title',      form.title);
    fd.append('subject_id', form.subject_id);
    fd.append('pdf',        file);

    setUploading(true);
    setProgress(0);

    try {
      const res = await notesAPI.upload(fd, {
        onUploadProgress: e => setProgress(Math.round((e.loaded * 100) / e.total)),
      });
      setToast({ message: res.data.message, type: 'success' });
      setTimeout(() => navigate('/my-uploads'), 1800);
    } catch (err) {
      setToast({ message: err.response?.data?.error || 'Upload failed.', type: 'error' });
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-container" style={{ maxWidth: 700 }}>
          <div style={{ marginBottom: 28 }}>
            <h1 style={{ fontSize: 26, marginBottom: 6 }}>📤 Upload Notes</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Share your PDF notes with the academic community.</p>
          </div>

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Drop Zone */}
            <div
              className={`drop-zone${dragging ? ' active' : ''}`}
              onDragOver={e => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              onClick={() => fileRef.current?.click()}
            >
              <input ref={fileRef} type="file" accept="application/pdf" style={{ display: 'none' }} onChange={e => pickFile(e.target.files[0])} />
              {file ? (
                <>
                  <div className="drop-zone-icon">📄</div>
                  <p style={{ fontWeight: 700, fontSize: 16, color: 'var(--primary)' }}>{file.name}</p>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{(file.size / 1024 / 1024).toFixed(2)} MB • Click to change</p>
                </>
              ) : (
                <>
                  <div className="drop-zone-icon">☁️</div>
                  <p style={{ fontWeight: 700, fontSize: 16 }}>Drag & drop your PDF here</p>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>or click to browse — max 10 MB</p>
                </>
              )}
            </div>

            {/* Metadata */}
            <div className="card-custom">
              <h3 style={{ marginBottom: 20, fontSize: 17 }}>Note Details</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ fontWeight: 700, fontSize: 14, marginBottom: 6, display: 'block' }}>Note Title *</label>
                  <input className="input-custom" name="title" placeholder="e.g. Algorithms – Unit 3 Notes" value={form.title} onChange={handle} required />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div>
                    <label style={{ fontWeight: 700, fontSize: 14, marginBottom: 6, display: 'block' }}>Branch *</label>
                    <select className="input-custom" name="branch" value={form.branch} onChange={handle} required>
                      <option value="">Select Branch</option>
                      {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontWeight: 700, fontSize: 14, marginBottom: 6, display: 'block' }}>Semester *</label>
                    <select className="input-custom" name="semester" value={form.semester} onChange={handle} required>
                      <option value="">Select Semester</option>
                      {SEMESTERS.map(s => <option key={s} value={s}>Semester {s}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ fontWeight: 700, fontSize: 14, marginBottom: 6, display: 'block' }}>Subject *</label>
                  <select className="input-custom" name="subject_id" value={form.subject_id} onChange={handle} required disabled={!subjects.length}>
                    <option value="">{subjects.length ? 'Select Subject' : 'Select branch & semester first'}</option>
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Progress */}
            {uploading && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 14, fontWeight: 700 }}>
                  <span>Uploading…</span><span>{progress}%</span>
                </div>
                <div style={{ background: 'var(--border)', borderRadius: 8, height: 8, overflow: 'hidden' }}>
                  <div style={{ background: 'var(--primary)', width: `${progress}%`, height: '100%', borderRadius: 8, transition: 'width .3s' }} />
                </div>
              </div>
            )}

            <button type="submit" className="btn-primary-custom" style={{ justifyContent: 'center', padding: '14px', fontSize: 16 }} disabled={uploading}>
              {uploading ? `⏳ Uploading ${progress}%…` : '📤 Upload Note'}
            </button>
          </form>
        </div>
      </main>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
