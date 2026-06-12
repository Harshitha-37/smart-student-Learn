import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const TABS = ['courses', 'assignments', 'evaluate'];

const TrainerDashboard = () => {
  const { user } = useAuth();
  const [tab, setTab]               = useState('courses');
  const [courses, setCourses]       = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [msg, setMsg]               = useState({ type: '', text: '' });

  const [courseForm, setCourseForm] = useState({ title: '', description: '' });
  const [assignForm, setAssignForm] = useState({ title: '', description: '', dueDate: '', courseId: '' });
  const [evalForm,   setEvalForm]   = useState({});

  const flash = (type, text) => {
    setMsg({ type, text });
    setTimeout(() => setMsg({ type: '', text: '' }), 3000);
  };

  useEffect(() => {
    Promise.all([api.get('/courses'), api.get('/assignments')])
      .then(([cRes, aRes]) => {
        setCourses(cRes.data.filter(c => c.trainer?._id === user.id || c.trainer === user.id));
        setAssignments(aRes.data.filter(a => a.trainer === user.id || a.trainer?._id === user.id));
      })
      .finally(() => setLoading(false));
  }, [user.id]);

  const createCourse = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/courses', courseForm);
      setCourses([res.data, ...courses]);
      setCourseForm({ title: '', description: '' });
      flash('success', 'Course created!');
    } catch { flash('danger', 'Failed to create course.'); }
  };

  const createAssignment = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/assignments', {
        title: assignForm.title,
        description: assignForm.description,
        dueDate: assignForm.dueDate,
        course: assignForm.courseId,
      });
      setAssignments([res.data, ...assignments]);
      setAssignForm({ title: '', description: '', dueDate: '', courseId: '' });
      flash('success', 'Assignment created!');
    } catch { flash('danger', 'Failed to create assignment.'); }
  };

  const evaluate = async (subId) => {
    const { marks, feedback } = evalForm[subId] || {};
    try {
      await api.put(`/assignments/evaluate/${subId}`, { marks: Number(marks), feedback });
      setSubmissions(prev => prev.map(s => s._id === subId ? { ...s, marks, feedback, status: 'evaluated' } : s));
      flash('success', 'Evaluation saved!');
    } catch { flash('danger', 'Evaluation failed.'); }
  };

  if (loading) return <div className="page"><p style={{ color: '#6b7280' }}>Loading…</p></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Trainer Panel</h1>
          <p className="page-subtitle">Welcome, {user.name}</p>
        </div>
      </div>

      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      {/* Tab bar */}
      <div style={s.tabBar}>
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            style={{ ...s.tab, ...(tab === t ? s.tabActive : {}) }}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
            <span style={{ ...s.tabCount, ...(tab === t ? s.tabCountActive : {}) }}>
              {t === 'courses' ? courses.length : t === 'assignments' ? assignments.length : submissions.filter(s => s.status === 'submitted').length}
            </span>
          </button>
        ))}
      </div>

      {/* ── Courses ── */}
      {tab === 'courses' && (
        <div>
          <div className="card" style={{ maxWidth: 520, marginBottom: 24 }}>
            <h3 style={{ marginBottom: 16 }}>Create new course</h3>
            <form onSubmit={createCourse}>
              <div className="form-group">
                <label className="form-label">Course title</label>
                <input className="form-control" placeholder="e.g. React for Beginners"
                  value={courseForm.title}
                  onChange={e => setCourseForm({ ...courseForm, title: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-control" placeholder="What will students learn?"
                  value={courseForm.description}
                  onChange={e => setCourseForm({ ...courseForm, description: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary">Create course</button>
            </form>
          </div>

          <h3 style={{ marginBottom: 16 }}>My Courses ({courses.length})</h3>
          {courses.length === 0 ? (
            <div className="card"><div className="empty-state"><div className="empty-state-icon">📖</div><p>No courses yet.</p></div></div>
          ) : (
            <div className="grid-2">
              {courses.map(c => (
                <div className="card" key={c._id}>
                  <h4 style={{ color: '#374151', marginBottom: 6 }}>{c.title}</h4>
                  <p style={{ fontSize: 13, color: '#6b7280' }}>{c.description || 'No description'}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Assignments ── */}
      {tab === 'assignments' && (
        <div>
          <div className="card" style={{ maxWidth: 520, marginBottom: 24 }}>
            <h3 style={{ marginBottom: 16 }}>Create assignment</h3>
            <form onSubmit={createAssignment}>
              <div className="form-group">
                <label className="form-label">Title</label>
                <input className="form-control" placeholder="e.g. Build a Todo App"
                  value={assignForm.title}
                  onChange={e => setAssignForm({ ...assignForm, title: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Course</label>
                <select className="form-control"
                  value={assignForm.courseId}
                  onChange={e => setAssignForm({ ...assignForm, courseId: e.target.value })} required>
                  <option value="">Select a course</option>
                  {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-control" placeholder="Instructions..."
                  value={assignForm.description}
                  onChange={e => setAssignForm({ ...assignForm, description: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Due date</label>
                <input type="date" className="form-control"
                  value={assignForm.dueDate}
                  onChange={e => setAssignForm({ ...assignForm, dueDate: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary">Create assignment</button>
            </form>
          </div>

          <h3 style={{ marginBottom: 16 }}>Assignments ({assignments.length})</h3>
          {assignments.length === 0 ? (
            <div className="card"><div className="empty-state"><div className="empty-state-icon">📝</div><p>No assignments yet.</p></div></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {assignments.map(a => (
                <div className="card" key={a._id} style={{ padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ color: '#374151' }}>{a.title}</h4>
                    <p style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>{a.description}</p>
                  </div>
                  {a.dueDate && <span className="badge badge-yellow">Due {new Date(a.dueDate).toLocaleDateString()}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Evaluate ── */}
      {tab === 'evaluate' && (
        <div>
          {submissions.length === 0 ? (
            <div className="card">
              <div className="empty-state">
                <div className="empty-state-icon">📬</div>
                <p>No submissions yet. They will appear here once students submit.</p>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {submissions.map(sub => (
                <div className="card" key={sub._id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                    <div>
                      <h4>{sub.student?.name}</h4>
                      <p style={{ fontSize: 13, color: '#6b7280' }}>{sub.assignment?.title}</p>
                    </div>
                    <span className={`badge ${sub.status === 'evaluated' ? 'badge-green' : 'badge-blue'}`}>
                      {sub.status}
                    </span>
                  </div>
                  <div style={s.submissionBox}>{sub.content}</div>
                  {sub.status === 'submitted' && (
                    <div style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
                      <input type="number" className="form-control" placeholder="Marks (0–100)"
                        style={{ width: 150 }}
                        value={evalForm[sub._id]?.marks || ''}
                        onChange={e => setEvalForm({ ...evalForm, [sub._id]: { ...evalForm[sub._id], marks: e.target.value } })} />
                      <input type="text" className="form-control" placeholder="Feedback"
                        style={{ flex: 1, minWidth: 160 }}
                        value={evalForm[sub._id]?.feedback || ''}
                        onChange={e => setEvalForm({ ...evalForm, [sub._id]: { ...evalForm[sub._id], feedback: e.target.value } })} />
                      <button className="btn btn-success btn-sm" onClick={() => evaluate(sub._id)}>Save</button>
                    </div>
                  )}
                  {sub.status === 'evaluated' && (
                    <p style={{ fontSize: 13, color: '#059669', marginTop: 8 }}>
                      ✅ Marks: {sub.marks} &nbsp;|&nbsp; {sub.feedback}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const s = {
  tabBar:        { display: 'flex', gap: 4, background: '#f3f4f6', padding: 4, borderRadius: 10, marginBottom: 28, width: 'fit-content' },
  tab:           { display: 'flex', alignItems: 'center', gap: 6, padding: '8px 18px', border: 'none', borderRadius: 7, cursor: 'pointer', fontSize: 14, fontWeight: 500, color: '#6b7280', background: 'transparent', fontFamily: 'inherit', transition: 'all 0.15s' },
  tabActive:     { background: '#fff', color: '#4f46e5', boxShadow: '0 1px 4px rgba(0,0,0,0.10)' },
  tabCount:      { background: '#e5e7eb', color: '#6b7280', fontSize: 11, fontWeight: 600, padding: '1px 7px', borderRadius: 100 },
  tabCountActive:{ background: '#e0e7ff', color: '#4f46e5' },
  submissionBox: { background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 6, padding: '10px 14px', fontSize: 13, color: '#374151', lineHeight: 1.6 },
};

export default TrainerDashboard;