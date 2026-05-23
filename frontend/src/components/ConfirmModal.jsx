export default function ConfirmModal({ title, message, onConfirm, onCancel, confirmLabel = 'Confirm', danger = false }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
    }}>
      <div className="card-custom fade-in" style={{ maxWidth: 440, width: '100%' }}>
        <h3 style={{ marginBottom: 12 }}>{title}</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>{message}</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <button className="btn-outline-custom" onClick={onCancel}>Cancel</button>
          <button
            onClick={onConfirm}
            className={danger ? 'btn-danger-custom' : 'btn-primary-custom'}
            style={{ padding: '10px 24px' }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
