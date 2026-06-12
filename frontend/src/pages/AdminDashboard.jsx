import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats,      setStats]      = useState({ courses: 0, jobs: 0, assignments: 0 });
  const [recentJobs, setRecentJobs] = useState([]);
  const [jobForm,    setJobForm]    = useState({ title: '', company: '', description: '', location: '', skills: '' });
  const [showForm,   setShowForm]   = useState(false);
  const [loading,    setLoading]    = useState(true);
  const [msg,        setMsg]        = useState({ type: '', text: '' });

  const flash = (type, text) => {
    setMsg({ type, text });
    setTimeout(() => setMsg({ type: '', text: '' }), 3000);
  };

  useEffect(() => {
    Promise.all([api.get('/courses'), api.get('/jobs'), api.get('/assignments')])
      .then(([cRes, jRes, aRes]) => {
        setStats({ courses: cRes.data.length, jobs: jRes.data.length, assignments: aRes.data.length });
        setRecentJobs(jRes.data.slice(0, 5));
      })
      .finally(() => setLoading(false));
  }, []);

  const postJob = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...jobForm, skills: jobForm.skills.split(',').map(s => s.trim()).filter(Boolean) };
      const res = await api.post('/jobs', payload);
      setRecentJobs([res.data, ...recentJobs]);
      setStats(st => ({ ...st, jobs: st.jobs + 1 }));
      setJobForm({ title: '', company: '', description: '', location: '', skills: '' });
      setShowForm(false);
      flash('success', 'Job posted!');
    } catch { flash('danger', 'Failed to post job.'); }
  };

  if (loading) return <div className="page"><p style={{ color: '#6b7280' }}>Loading…</p></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Welcome, {user.name}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Post a job'}
        </button>
      </div>

      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      {/* Stats */}
      <div className="grid-3" style={{ marginBottom: 32 }}>
        {[
          { label: 'Total Courses',  value: stats.courses,     accent: '#4f46e5', icon: '📚', to: '/courses' },
          { label: 'Active Jobs',    value: stats.jobs,        accent: '#059669', icon: '💼', to: '/jobs' },
          { label: 'Assignments',    value: stats.assignments, accent: '#0891b2', icon: '📝', to: '/assignments' },
        ].map(({ label, value, accent, icon, to }) => (
          <Link to={to} key={label} style={{ textDecoration: 'none' }}>
            <div className="stat-card" style={{ cursor: 'pointer' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div className="stat-accent" style={{ background: accent }} />
                  <div className="stat-value">{value}</div>
                  <div className="stat-label">{label}</div>
                </div>
                <span style={{ fontSize: 32 }}>{icon}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Job form */}
      {showForm && (
        <div className="card" style={{ maxWidth: 560, marginBottom: 32 }}>
          <h3 style={{ marginBottom: 16 }}>Post a new job</h3>
          <form onSubmit={postJob}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Job title</label>
                <input className="form-control" placeholder="e.g. Frontend Developer"
                  value={jobForm.title} onChange={e => setJobForm({ ...jobForm, title: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Company</label>
                <input className="form-control" placeholder="e.g. Acme Corp"
                  value={jobForm.company} onChange={e => setJobForm({ ...jobForm, company: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Location</label>
              <input className="form-control" placeholder="e.g. Remote / Hyderabad"
                value={jobForm.location} onChange={e => setJobForm({ ...jobForm, location: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-control" placeholder="Job responsibilities..."
                value={jobForm.description} onChange={e => setJobForm({ ...jobForm, description: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Skills (comma-separated)</label>
              <input className="form-control" placeholder="React, Node.js, MongoDB"
                value={jobForm.skills} onChange={e => setJobForm({ ...jobForm, skills: e.target.value })} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" className="btn btn-primary">Post job</button>
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Recent jobs */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3>Recent Job Listings</h3>
          <Link to="/jobs" style={{ fontSize: 13, color: '#4f46e5', fontWeight: 500 }}>View all →</Link>
        </div>
        {recentJobs.length === 0 ? (
          <div className="card"><div className="empty-state"><div className="empty-state-icon">💼</div><p>No jobs posted yet.</p></div></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {recentJobs.map(j => (
              <div className="card" key={j._id} style={{ padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ color: '#374151' }}>{j.title}</h4>
                  <p style={{ fontSize: 13, color: '#6b7280' }}>{j.company} · {j.location}</p>
                </div>
                <span className={`badge ${j.isActive ? 'badge-green' : 'badge-gray'}`}>
                  {j.isActive ? 'Active' : 'Closed'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;