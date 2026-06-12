import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const roles = [
  { value: 'student', emoji: '🎒', label: 'Student',  desc: 'Enroll in courses, apply for jobs' },
  { value: 'trainer', emoji: '👨‍🏫', label: 'Trainer',  desc: 'Create courses, evaluate students' },
  { value: 'admin',   emoji: '🛡️', label: 'Admin',    desc: 'Manage the entire platform' },
];

const Register = () => {
  const [form, setForm]       = useState({ name: '', email: '', password: '', role: 'student' });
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
    if (!form.name || !form.email || !form.password) { setError('Please fill in all fields.'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    try {
      const res = await api.post('/auth/register', form);
      login(res.data);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.msg || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.card}>

        <div style={s.header}>
          <span style={{ fontSize: 44 }}>🎓</span>
          <h2 style={s.title}>Create your account</h2>
          <p style={s.sub}>Join LearnPlace today</p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full name</label>
            <input type="text" name="name" className="form-control"
              placeholder="Your full name" value={form.name}
              onChange={handleChange} autoFocus />
          </div>
          <div className="form-group">
            <label className="form-label">Email address</label>
            <input type="email" name="email" className="form-control"
              placeholder="you@example.com" value={form.email}
              onChange={handleChange} />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input type="password" name="password" className="form-control"
              placeholder="Min. 6 characters" value={form.password}
              onChange={handleChange} />
          </div>

          <div className="form-group">
            <label className="form-label">I am a…</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {roles.map(({ value, emoji, label, desc }) => (
                <button
                  type="button" key={value}
                  onClick={() => setForm({ ...form, role: value })}
                  style={{
                    ...s.roleCard,
                    ...(form.role === value ? s.roleCardActive : {}),
                  }}
                >
                  <span style={{ fontSize: 20 }}>{emoji}</span>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontWeight: 600, fontSize: 14, color: '#374151' }}>{label}</div>
                    <div style={{ fontSize: 12, color: '#6b7280' }}>{desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p style={s.footer}>
          Already have an account? <Link to="/login" style={{ fontWeight: 500 }}>Sign in</Link>
        </p>

      </div>
    </div>
  );
};

const s = {
  page:     { minHeight: 'calc(100vh - 60px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px 16px', background: 'linear-gradient(135deg, #f0f0ff 0%, #f9fafb 60%)' },
  card:     { width: '100%', maxWidth: 460, background: '#fff', borderRadius: 16, padding: 36, boxShadow: '0 4px 24px rgba(79,70,229,0.10)', border: '1px solid #e5e7eb' },
  header:   { textAlign: 'center', marginBottom: 28 },
  title:    { fontSize: '1.5rem', fontWeight: 700, margin: '10px 0 4px' },
  sub:      { fontSize: 14, color: '#6b7280' },
  footer:   { textAlign: 'center', fontSize: 14, color: '#6b7280', marginTop: 20 },
  roleCard: { display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', border: '1.5px solid #e5e7eb', borderRadius: 8, background: '#f9fafb', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s' },
  roleCardActive: { border: '1.5px solid #4f46e5', background: '#f0f0ff' },
};

export default Register;