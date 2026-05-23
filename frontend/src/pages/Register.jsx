import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const BRANCHES = ['Computer Science', 'Electronics', 'Mechanical'];

export default function Register() {
  const { register } = useAuth();
  const navigate      = useNavigate();
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    branch: '', semester: '1', role: 'student',
  });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) { setError('Passwords do not match.'); return; }
    if (form.password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setLoading(true);
    try {
      await register(form);
      navigate('/login', { state: { success: 'Account created! Please log in.' } });
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputRow = (label, type, name, placeholder, extra = {}) => (
    <div>
      <label style={{ fontWeight: 600, fontSize: 14, marginBottom: 6, display: 'block' }}>{label}</label>
      <input className="input-custom" type={type} name={name} placeholder={placeholder} value={form[name]} onChange={handle} required {...extra} />
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#0F172A,#1E293B)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
      <div style={{ width: '100%', maxWidth: 520 }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 40, marginBottom: 6 }}>📖</div>
          <h1 style={{ color: '#fff', fontSize: 26, marginBottom: 4 }}>Create Account</h1>
          <p style={{ color: 'rgba(255,255,255,.55)', fontSize: 14 }}>Join EduShelf — Free forever</p>
        </div>

        <div className="card-custom" style={{ padding: 32 }}>
          {error && (
            <div style={{ background: '#FEE2E2', color: '#991B1B', padding: '12px 16px', borderRadius: 10, marginBottom: 20, fontSize: 14, fontWeight: 600 }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Role Selector */}
            <div>
              <label style={{ fontWeight: 600, fontSize: 14, marginBottom: 8, display: 'block' }}>I am a</label>
              <div style={{ display: 'flex', gap: 12 }}>
                {['student', 'faculty'].map(r => (
                  <label key={r} style={{
                    flex: 1, textAlign: 'center', padding: '12px',
                    border: `2px solid ${form.role === r ? 'var(--primary)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 700,
                    background: form.role === r ? 'var(--primary-light)' : 'var(--surface)',
                    color: form.role === r ? 'var(--primary)' : 'var(--text-secondary)',
                    transition: 'all .2s',
                  }}>
                    <input type="radio" name="role" value={r} checked={form.role === r} onChange={handle} style={{ display: 'none' }} />
                    {r === 'student' ? '🎓 Student' : '👨‍🏫 Faculty'}
                  </label>
                ))}
              </div>
            </div>

            {inputRow('Full Name', 'text', 'name', 'John Doe')}
            {inputRow('Email Address', 'email', 'email', 'you@example.com')}

            {/* Branch + Semester row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontWeight: 600, fontSize: 14, marginBottom: 6, display: 'block' }}>Branch</label>
                <select className="input-custom" name="branch" value={form.branch} onChange={handle} required>
                  <option value="">Select Branch</option>
                  {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontWeight: 600, fontSize: 14, marginBottom: 6, display: 'block' }}>Semester</label>
                <select className="input-custom" name="semester" value={form.semester} onChange={handle} required>
                  {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                </select>
              </div>
            </div>

            {inputRow('Password', 'password', 'password', 'Min. 8 characters')}
            {inputRow('Confirm Password', 'password', 'confirmPassword', 'Repeat password')}

            <button type="submit" className="btn-primary-custom" style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: 16, marginTop: 4 }} disabled={loading}>
              {loading ? '⏳ Creating Account...' : 'Create Account →'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: 'var(--text-secondary)' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 700 }}>Sign In</Link>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <Link to="/" style={{ color: 'rgba(255,255,255,.5)', fontSize: 13 }}>← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
