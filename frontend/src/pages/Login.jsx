import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Login = () => {
  const [form, setForm]       = useState({ email: '', password: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { setError('Please fill in all fields.'); return; }
    setLoading(true);
    try {
      const res = await api.post('/auth/login', form);
      login(res.data);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.msg || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.card}>

        <div style={s.header}>
          <span style={{ fontSize: 44 }}>🎓</span>
          <h2 style={s.title}>Welcome back</h2>
          <p style={s.sub}>Sign in to your LearnPlace account</p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email address</label>
            <input type="email" name="email" className="form-control"
              placeholder="you@example.com" value={form.email}
              onChange={handleChange} autoFocus />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input type="password" name="password" className="form-control"
              placeholder="••••••••" value={form.password}
              onChange={handleChange} />
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p style={s.footer}>
          Don't have an account? <Link to="/register" style={{ fontWeight: 500 }}>Create one</Link>
        </p>

      </div>
    </div>
  );
};

const s = {
  page:  { minHeight: 'calc(100vh - 60px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px 16px', background: 'linear-gradient(135deg, #f0f0ff 0%, #f9fafb 60%)' },
  card:  { width: '100%', maxWidth: 420, background: '#fff', borderRadius: 16, padding: 36, boxShadow: '0 4px 24px rgba(79,70,229,0.10)', border: '1px solid #e5e7eb' },
  header: { textAlign: 'center', marginBottom: 28 },
  title:  { fontSize: '1.5rem', fontWeight: 700, margin: '10px 0 4px' },
  sub:    { fontSize: 14, color: '#6b7280' },
  footer: { textAlign: 'center', fontSize: 14, color: '#6b7280', marginTop: 20 },
};

export default Login;