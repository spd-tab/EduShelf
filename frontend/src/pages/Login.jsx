import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [form,    setForm]    = useState({ email: '', password: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#0F172A,#1E293B)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>📖</div>
          <h1 style={{ color: '#fff', fontSize: 28, marginBottom: 4 }}>Welcome Back</h1>
          <p style={{ color: 'rgba(255,255,255,.55)', fontSize: 15 }}>Sign in to your EduShelf account</p>
        </div>

        <div className="card-custom" style={{ padding: 36 }}>
          {error && (
            <div style={{ background: '#FEE2E2', color: '#991B1B', padding: '12px 16px', borderRadius: 10, marginBottom: 20, fontSize: 14, fontWeight: 600 }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <label style={{ fontWeight: 600, fontSize: 14, marginBottom: 6, display: 'block' }}>Email Address</label>
              <input className="input-custom" type="email" name="email" placeholder="you@example.com" value={form.email} onChange={handle} required />
            </div>
            <div>
              <label style={{ fontWeight: 600, fontSize: 14, marginBottom: 6, display: 'block' }}>Password</label>
              <input className="input-custom" type="password" name="password" placeholder="••••••••" value={form.password} onChange={handle} required />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer' }}>Forgot password?</span>
            </div>

            <button type="submit" className="btn-primary-custom" style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: 16 }} disabled={loading}>
              {loading ? '⏳ Signing in...' : 'Sign In →'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--text-secondary)' }}>
            Don't have an account? <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 700 }}>Register Free</Link>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <Link to="/" style={{ color: 'rgba(255,255,255,.5)', fontSize: 13 }}>← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
