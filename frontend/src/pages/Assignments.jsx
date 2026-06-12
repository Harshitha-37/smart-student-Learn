import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Assignments = () => {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [answers,     setAnswers]     = useState({});
  const [submitted,   setSubmitted]   = useState(new Set());
  const [expanded,    setExpanded]    = useState(null);
  const [msg,         setMsg]         = useState({ type: '', text: '' });

  const flash = (type, text) => {
    setMsg({ type, text });
    setTimeout(() => setMsg({ type: '', text: '' }), 3000);
  };

  useEffect(() => {
    api.get('/assignments')
      .then(res => setAssignments(res.data))
      .finally(() => setLoading(false));
  }, []);

  const submit = async (id) => {
    if (!answers[id]?.trim()) { flash('danger', 'Please write your answer first.'); return; }
    try {
      await api.post(`/assignments/submit/${id}`, { content: answers[id] });
      setSubmitted(prev => new Set([...prev, id]));
      flash('success', 'Submitted successfully!');
    } catch (err) {
      flash('danger', err.response?.data?.msg || 'Submission failed.');
    }
  };

  const isOverdue  = (d) => d && new Date(d) < new Date();
  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : null;

  if (loading) return <div className="page"><p style={{ color: '#6b7280' }}>Loading…</p></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Assignments</h1>
          <p className="page-subtitle">{assignments.length} assignment{assignments.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      {assignments.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">📝</div>
            <p>No assignments available yet.</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {assignments.map(a => {
            const open       = expanded === a._id;
            const overdue    = isOverdue(a.dueDate);
            const isDone     = submitted.has(a._id);

            return (
              <div className="card" key={a._id} style={{ padding: 0, overflow: 'hidden' }}>

                {/* Header */}
                <div onClick={() => setExpanded(open ? null : a._id)}
                  style={s.assignHead}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <h4 style={{ color: '#374151' }}>{a.title}</h4>
                      {isDone   && <span className="badge badge-green">Submitted</span>}
                      {overdue && !isDone && <span className="badge badge-red">Overdue</span>}
                    </div>
                    {a.dueDate && (
                      <p style={{ fontSize: 12, color: overdue ? '#dc2626' : '#9ca3af', marginTop: 3 }}>
                        Due: {formatDate(a.dueDate)}
                      </p>
                    )}
                  </div>
                  <span style={{ color: '#9ca3af', fontSize: 18, transition: 'transform 0.2s', transform: open ? 'rotate(180deg)' : 'none' }}>
                    ▾
                  </span>
                </div>

                {/* Body */}
                {open && (
                  <div style={{ padding: '0 20px 20px' }}>
                    {a.description && (
                      <p style={{ fontSize: 14, color: '#374151', lineHeight: 1.7, marginBottom: 14 }}>
                        {a.description}
                      </p>
                    )}

                    {user.role === 'student' && !isDone && (
                      <>
                        <label className="form-label">Your answer</label>
                        <textarea className="form-control"
                          placeholder="Write your answer or paste your GitHub link…"
                          rows={4}
                          value={answers[a._id] || ''}
                          onChange={e => setAnswers({ ...answers, [a._id]: e.target.value })} />
                        <button className="btn btn-primary btn-sm" style={{ marginTop: 10 }}
                          onClick={() => submit(a._id)}>
                          Submit assignment
                        </button>
                      </>
                    )}

                    {user.role === 'student' && isDone && (
                      <div style={s.successBox}>✅ Submitted! Waiting for trainer evaluation.</div>
                    )}

                    {(user.role === 'trainer' || user.role === 'admin') && (
                      <div style={s.infoBox}>ℹ️ Go to Trainer Dashboard → Evaluate tab to grade submissions.</div>
                    )}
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

const s = {
  assignHead:  { display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px', cursor: 'pointer', userSelect: 'none', borderBottom: '1px solid #f3f4f6' },
  successBox:  { background: '#d1fae5', color: '#065f46', borderRadius: 7, padding: '10px 14px', fontSize: 13 },
  infoBox:     { background: '#f0f0ff', color: '#4338ca', borderRadius: 7, padding: '10px 14px', fontSize: 13 },
};

export default Assignments;