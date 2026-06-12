import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [enrollments,   setEnrollments]   = useState([]);
  const [applications,  setApplications]  = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/courses/my-enrollments'),
      api.get('/jobs/my-applications'),
    ]).then(([eRes, aRes]) => {
      setEnrollments(eRes.data);
      setApplications(aRes.data);
    }).finally(() => setLoading(false));
  }, []);

  const statusClass = (s) =>
    ({ applied: 'badge-blue', shortlisted: 'badge-green', rejected: 'badge-red' }[s] || 'badge-gray');

  const avgProgress = enrollments.length
    ? Math.round(enrollments.reduce((sum, e) => sum + (e.progress || 0), 0) / enrollments.length)
    : 0;

  if (loading) return <div className="page"><p style={{ color: '#6b7280' }}>Loading…</p></div>;

  return (
    <div className="page">

      <div className="page-header">
        <div>
          <h1 className="page-title">👋 Hello, {user.name}</h1>
          <p className="page-subtitle">Track your learning and job applications</p>
        </div>
        <Link to="/courses" className="btn btn-primary">Browse courses</Link>
      </div>

      {/* Stats */}
      <div className="grid-3" style={{ marginBottom: 32 }}>
        {[
          { label: 'Courses enrolled',  value: enrollments.length,   accent: '#4f46e5' },
          { label: 'Average progress',  value: `${avgProgress}%`,    accent: '#059669' },
          { label: 'Job applications',  value: applications.length,  accent: '#0891b2' },
        ].map(({ label, value, accent }) => (
          <div className="stat-card" key={label}>
            <div className="stat-accent" style={{ background: accent }} />
            <div className="stat-value">{value}</div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </div>

      {/* Enrolled Courses */}
      <div style={{ marginBottom: 36 }}>
        <div style={s.sectionHead}>
          <h3>My Courses</h3>
          <Link to="/courses" style={s.seeAll}>View all →</Link>
        </div>

        {enrollments.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <div className="empty-state-icon">📚</div>
              <p>No courses enrolled yet.</p>
              <Link to="/courses" className="btn btn-primary btn-sm" style={{ marginTop: 12, display: 'inline-flex' }}>Browse courses</Link>
            </div>
          </div>
        ) : (
          <div className="grid-2">
            {enrollments.map((e) => (
              <div className="card" key={e._id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <h4 style={{ color: '#374151' }}>{e.course?.title}</h4>
                  <span className="badge badge-blue">{e.progress || 0}%</span>
                </div>
                <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 14 }}>
                  {e.course?.description || 'No description'}
                </p>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${e.progress || 0}%` }} />
                </div>
                <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 6 }}>
                  {e.progress === 100 ? '✅ Completed' : 'In progress'}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Job Applications */}
      <div>
        <div style={s.sectionHead}>
          <h3>Job Applications</h3>
          <Link to="/jobs" style={s.seeAll}>Browse jobs →</Link>
        </div>

        {applications.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <div className="empty-state-icon">💼</div>
              <p>No applications yet.</p>
              <Link to="/jobs" className="btn btn-primary btn-sm" style={{ marginTop: 12, display: 'inline-flex' }}>View jobs</Link>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {applications.map((app) => (
              <div className="card" key={app._id} style={{ padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ color: '#374151' }}>{app.job?.title}</h4>
                  <p style={{ fontSize: 13, color: '#6b7280' }}>{app.job?.company} · {app.job?.location}</p>
                </div>
                <span className={`badge ${statusClass(app.status)}`}>{app.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

const s = {
  sectionHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  seeAll: { fontSize: 13, color: '#4f46e5', fontWeight: 500 },
};

export default StudentDashboard;