import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Jobs = () => {
  const { user } = useAuth();
  const [jobs,       setJobs]       = useState([]);
  const [appliedIds, setAppliedIds] = useState(new Set());
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState('');
  const [msg,        setMsg]        = useState({ type: '', text: '' });

  const flash = (type, text) => {
    setMsg({ type, text });
    setTimeout(() => setMsg({ type: '', text: '' }), 3000);
  };

  useEffect(() => {
    const load = async () => {
      const jRes = await api.get('/jobs');
      setJobs(jRes.data);
      if (user.role === 'student') {
        const aRes = await api.get('/jobs/my-applications');
        setAppliedIds(new Set(aRes.data.map(a => a.job?._id)));
      }
      setLoading(false);
    };
    load();
  }, [user.role]);

  const apply = async (id) => {
    try {
      await api.post(`/jobs/apply/${id}`);
      setAppliedIds(prev => new Set([...prev, id]));
      flash('success', 'Application submitted!');
    } catch (err) {
      flash('danger', err.response?.data?.msg || 'Application failed.');
    }
  };

  const filtered = jobs.filter(j =>
    j.title?.toLowerCase().includes(search.toLowerCase()) ||
    j.company?.toLowerCase().includes(search.toLowerCase()) ||
    j.skills?.some(sk => sk.toLowerCase().includes(search.toLowerCase()))
  );

  if (loading) return <div className="page"><p style={{ color: '#6b7280' }}>Loading…</p></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Job Portal</h1>
          <p className="page-subtitle">{jobs.length} position{jobs.length !== 1 ? 's' : ''} available</p>
        </div>
        <input className="form-control" placeholder="🔍 Search jobs or skills…"
          value={search} onChange={e => setSearch(e.target.value)}
          style={{ width: 240 }} />
      </div>

      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      {filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">💼</div>
            <p>{search ? `No jobs match "${search}"` : 'No jobs listed yet.'}</p>
          </div>
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map(job => {
            const applied = appliedIds.has(job._id);
            return (
              <div className="card" key={job._id} style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ height: 4, background: '#059669', borderRadius: '4px 4px 0 0', margin: '-24px -24px 16px' }} />

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <h3 style={{ color: '#374151', fontSize: '1rem' }}>{job.title}</h3>
                    {applied && <span className="badge badge-green">Applied</span>}
                  </div>
                  <p style={{ fontWeight: 600, color: '#059669', fontSize: 14, marginBottom: 6 }}>
                    {job.company || 'Company TBD'}
                  </p>
                  {job.location && (
                    <p style={{ fontSize: 13, color: '#9ca3af', marginBottom: 10 }}>📍 {job.location}</p>
                  )}
                  {job.description && (
                    <p style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.6, marginBottom: 12 }}>
                      {job.description.length > 120 ? job.description.slice(0, 120) + '…' : job.description}
                    </p>
                  )}
                  {job.skills?.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {job.skills.map(sk => <span key={sk} className="badge badge-blue">{sk}</span>)}
                    </div>
                  )}
                </div>

                {user.role === 'student' && (
                  <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid #f3f4f6' }}>
                    <button
                      onClick={() => apply(job._id)}
                      disabled={applied}
                      className={`btn btn-sm btn-full ${applied ? 'btn-ghost' : 'btn-success'}`}
                      style={{ opacity: applied ? 0.6 : 1 }}
                    >
                      {applied ? '✓ Applied' : 'Apply now'}
                    </button>
                  </div>
                )}

                {user.role === 'admin' && (
                  <div style={{ marginTop: 12 }}>
                    <span className={`badge ${job.isActive ? 'badge-green' : 'badge-gray'}`}>
                      {job.isActive ? 'Active' : 'Closed'}
                    </span>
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

export default Jobs;