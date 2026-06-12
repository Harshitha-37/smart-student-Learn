import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Courses = () => {
  const { user } = useAuth();
  const [courses,     setCourses]     = useState([]);
  const [enrolledIds, setEnrolledIds] = useState(new Set());
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState('');
  const [msg,         setMsg]         = useState({ type: '', text: '' });

  const flash = (type, text) => {
    setMsg({ type, text });
    setTimeout(() => setMsg({ type: '', text: '' }), 3000);
  };

  useEffect(() => {
    const load = async () => {
      const cRes = await api.get('/courses');
      setCourses(cRes.data);
      if (user.role === 'student') {
        const eRes = await api.get('/courses/my-enrollments');
        setEnrolledIds(new Set(eRes.data.map(e => e.course?._id)));
      }
      setLoading(false);
    };
    load();
  }, [user.role]);

  const enroll = async (id) => {
    try {
      await api.post(`/courses/enroll/${id}`);
      setEnrolledIds(prev => new Set([...prev, id]));
      flash('success', 'Enrolled successfully!');
    } catch (err) {
      flash('danger', err.response?.data?.msg || 'Enrollment failed.');
    }
  };

  const filtered = courses.filter(c =>
    c.title?.toLowerCase().includes(search.toLowerCase()) ||
    c.description?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="page"><p style={{ color: '#6b7280' }}>Loading…</p></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Courses</h1>
          <p className="page-subtitle">{courses.length} course{courses.length !== 1 ? 's' : ''} available</p>
        </div>
        <input className="form-control" placeholder="🔍 Search courses…"
          value={search} onChange={e => setSearch(e.target.value)}
          style={{ width: 240 }} />
      </div>

      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      {filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">📚</div>
            <p>{search ? `No courses match "${search}"` : 'No courses available yet.'}</p>
          </div>
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map(course => {
            const enrolled = enrolledIds.has(course._id);
            return (
              <div className="card" key={course._id} style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ height: 4, background: '#4f46e5', borderRadius: '4px 4px 0 0', margin: '-24px -24px 16px' }} />

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <h3 style={{ color: '#374151', fontSize: '1rem' }}>{course.title}</h3>
                    {enrolled && <span className="badge badge-green">Enrolled</span>}
                  </div>
                  <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 14 }}>
                    {course.description || 'No description.'}
                  </p>
                  <p style={{ fontSize: 13, color: '#9ca3af' }}>
                    👨‍🏫 {course.trainer?.name || 'Unknown trainer'}
                  </p>
                </div>

                {user.role === 'student' && (
                  <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #f3f4f6' }}>
                    <button
                      onClick={() => enroll(course._id)}
                      disabled={enrolled}
                      className={`btn btn-sm btn-full ${enrolled ? 'btn-ghost' : 'btn-primary'}`}
                      style={{ opacity: enrolled ? 0.6 : 1 }}
                    >
                      {enrolled ? '✓ Enrolled' : 'Enroll now'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Courses;