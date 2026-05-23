export default function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 60, gap: 16 }}>
      <div className="spinner-ring" />
      <p style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{text}</p>
    </div>
  );
}
