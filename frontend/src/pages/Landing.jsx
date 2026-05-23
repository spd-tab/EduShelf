import { Link } from 'react-router-dom';

const FEATURES = [
  { icon: '📤', title: 'Upload Notes', desc: 'Drag & drop PDF notes with metadata tagging by branch and semester.' },
  { icon: '🔍', title: 'Smart Search', desc: 'Find any note instantly by title, subject, branch, or semester.' },
  { icon: '✅', title: 'Admin Approval', desc: 'Quality-controlled content. All notes reviewed before going live.' },
  { icon: '⬇️', title: 'Easy Download', desc: 'One-click PDF downloads. Approved content always available.' },
  { icon: '🎓', title: 'Role-Based Access', desc: 'Students, faculty, and admins each get tailored experiences.' },
  { icon: '📂', title: 'Organized Library', desc: 'Hierarchical browsing: Branch → Semester → Subject → Notes.' },
];

const STEPS = [
  { num: '01', title: 'Register', desc: 'Create your account as a Student or Faculty.' },
  { num: '02', title: 'Upload', desc: 'Upload your PDF notes with subject metadata.' },
  { num: '03', title: 'Review', desc: 'Admin reviews and approves your submission.' },
  { num: '04', title: 'Access', desc: 'Approved notes are available for download.' },
];

export default function Landing() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* ── Navbar ── */}
      <nav style={{
        background: 'var(--nav-dark)', padding: '0 5%',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        height: 72, position: 'sticky', top: 0, zIndex: 50,
        boxShadow: '0 2px 16px rgba(0,0,0,.3)',
      }}>
        <div style={{ color: '#fff', fontSize: 22, fontWeight: 800 }}>📖 EduShelf</div>
        <div style={{ display: 'flex', gap: 12 }}>
          <Link to="/login"    className="btn-outline-custom" style={{ padding: '8px 20px', color: '#fff', borderColor: 'rgba(255,255,255,.4)' }}>Login</Link>
          <Link to="/register" className="btn-primary-custom" style={{ padding: '8px 20px' }}>Register Free</Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section style={{
        background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 55%, #1e3a5f 100%)',
        padding: '96px 5% 80px', textAlign: 'center', color: '#fff',
      }}>
        <div style={{ display: 'inline-block', background: 'rgba(56,189,248,.15)', color: '#38BDF8', padding: '6px 20px', borderRadius: 20, fontSize: 13, fontWeight: 700, marginBottom: 24, border: '1px solid rgba(56,189,248,.3)' }}>
          🎓 Academic Resource Platform
        </div>
        <h1 style={{ fontSize: 'clamp(36px,6vw,64px)', fontWeight: 800, lineHeight: 1.15, marginBottom: 20 }}>
          Your Digital<br />
          <span style={{ background: 'linear-gradient(90deg,#38BDF8,#818CF8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Academic Library
          </span>
        </h1>
        <p style={{ fontSize: 18, color: 'rgba(255,255,255,.7)', maxWidth: 560, margin: '0 auto 40px', lineHeight: 1.7 }}>
          Upload, discover, and download curated academic notes. Organized by branch, semester, and subject — for students and faculty.
        </p>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/register" className="btn-primary-custom" style={{ fontSize: 16, padding: '14px 32px' }}>Get Started Free →</Link>
          <Link to="/browse"   className="btn-outline-custom" style={{ fontSize: 16, padding: '14px 32px', color: '#fff', borderColor: 'rgba(255,255,255,.4)' }}>Browse Library</Link>
        </div>

        {/* Stats row */}
        <div style={{ display: 'flex', gap: 40, justifyContent: 'center', marginTop: 64, flexWrap: 'wrap' }}>
          {[['5+', 'Branches'], ['8', 'Semesters'], ['40+', 'Subjects'], ['∞', 'Notes']].map(([v, l]) => (
            <div key={l} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 32, fontWeight: 800, color: '#38BDF8' }}>{v}</div>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,.5)', marginTop: 4 }}>{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section style={{ padding: '80px 5%', background: 'var(--bg)' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h2 style={{ marginBottom: 12 }}>Everything You Need</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 17 }}>A complete academic notes platform built for serious students and faculty.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 24, maxWidth: 1100, margin: '0 auto' }}>
          {FEATURES.map(f => (
            <div key={f.title} className="card-custom" style={{ background: 'var(--surface)' }}>
              <div style={{ fontSize: 36, marginBottom: 16 }}>{f.icon}</div>
              <h3 style={{ marginBottom: 8, fontSize: 18 }}>{f.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ── */}
      <section style={{ padding: '80px 5%', background: 'var(--card-bg)' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h2>How EduShelf Works</h2>
        </div>
        <div style={{ display: 'flex', gap: 24, justifyContent: 'center', flexWrap: 'wrap', maxWidth: 900, margin: '0 auto' }}>
          {STEPS.map((s, i) => (
            <div key={s.num} style={{ flex: '1 1 180px', textAlign: 'center', position: 'relative' }}>
              <div style={{
                width: 64, height: 64, background: 'var(--primary)', color: '#fff',
                borderRadius: '50%', fontSize: 20, fontWeight: 800,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 16px',
              }}>{s.num}</div>
              {i < STEPS.length - 1 && (
                <div style={{ position: 'absolute', top: 32, left: '62%', width: '76%', height: 2, background: 'var(--border)', zIndex: -1 }} />
              )}
              <h4 style={{ marginBottom: 8 }}>{s.title}</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ background: 'linear-gradient(135deg,#2563EB,#1e3a8a)', padding: '72px 5%', textAlign: 'center', color: '#fff' }}>
        <h2 style={{ fontSize: 32, marginBottom: 12 }}>Ready to Build Your Academic Library?</h2>
        <p style={{ color: 'rgba(255,255,255,.8)', marginBottom: 32, fontSize: 17 }}>Join thousands of students and faculty sharing knowledge.</p>
        <Link to="/register" className="btn-primary-custom" style={{ background: '#fff', color: '#2563EB', fontSize: 16, padding: '14px 36px' }}>
          Create Free Account →
        </Link>
      </section>

      {/* ── Footer ── */}
      <footer style={{ background: 'var(--nav-darker)', color: 'rgba(255,255,255,.5)', textAlign: 'center', padding: '24px 5%', fontSize: 14 }}>
        © {new Date().getFullYear()} EduShelf — Your Digital Academic Library
      </footer>
    </div>
  );
}
