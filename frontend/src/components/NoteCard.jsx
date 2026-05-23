import StatusBadge from './StatusBadge';
import { notesAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

function formatDate(dt) {
  return new Date(dt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}
function formatSize(bytes) {
  if (!bytes) return '';
  return bytes > 1048576 ? (bytes / 1048576).toFixed(1) + ' MB' : (bytes / 1024).toFixed(0) + ' KB';
}

export default function NoteCard({ note, showActions, onApprove, onReject }) {
  const navigate = useNavigate();

  const handleDownload = async () => {
    try {
      const res = await notesAPI.download(note.id);
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${note.title}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert('Download failed or note is not approved yet.');
    }
  };

  return (
    <div className="note-card fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <h4 className="note-card-title">{note.title}</h4>
        <StatusBadge status={note.status} />
      </div>

      <div className="note-card-meta">
        <span>📚 {note.subject_name}</span>
        <span>🎓 {note.branch} • Sem {note.semester}</span>
        <span>👤 {note.uploader_name} <span style={{ color: '#9CA3AF' }}>({note.uploader_role})</span></span>
        <span>📅 {formatDate(note.upload_date)}{note.file_size ? ` • ${formatSize(note.file_size)}` : ''}</span>
      </div>

      <div className="note-card-footer">
        <button
          className="btn-outline-custom"
          style={{ padding: '7px 16px', fontSize: 13 }}
          onClick={() => navigate(`/notes/${note.id}`)}
        >
          View Details
        </button>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {showActions && (
            <>
              <button
                title="Open PDF in new tab for review"
                onClick={() => window.open(`http://localhost/EduShelf/api/notes/preview/${note.id}`, '_blank')}
                style={{
                  padding: '7px 14px', fontSize: 13, borderRadius: 10,
                  border: '2px solid #7C3AED', background: '#F5F3FF',
                  color: '#7C3AED', fontWeight: 700, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 6,
                  transition: 'all .2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#7C3AED'; e.currentTarget.style.color = '#fff'; }}
                onMouseLeave={e => { e.currentTarget.style.background = '#F5F3FF'; e.currentTarget.style.color = '#7C3AED'; }}
              >
                📄 Preview PDF
              </button>
              <button className="btn-success-custom" onClick={() => onApprove(note.id)}>✓ Approve</button>
              <button className="btn-danger-custom"  onClick={() => onReject(note.id)}>✗ Reject</button>
            </>
          )}
          {note.status === 'approved' && !showActions && (
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                title="Preview PDF in browser"
                onClick={() => window.open(`http://localhost/EduShelf/api/notes/preview/${note.id}`, '_blank')}
                style={{
                  padding: '7px 14px', fontSize: 13, borderRadius: 10,
                  border: '2px solid #7C3AED', background: '#F5F3FF',
                  color: '#7C3AED', fontWeight: 700, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 5,
                  transition: 'all .2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#7C3AED'; e.currentTarget.style.color = '#fff'; }}
                onMouseLeave={e => { e.currentTarget.style.background = '#F5F3FF'; e.currentTarget.style.color = '#7C3AED'; }}
              >
                📄 Preview
              </button>
              <button className="btn-primary-custom" style={{ padding: '7px 16px', fontSize: 13 }} onClick={handleDownload}>
                ⬇ Download
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
