import { Link } from 'react-router-dom';

const Unauthorized = () => (
  <div style={{
    minHeight: 'calc(100vh - 60px)',
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    gap: 12, textAlign: 'center', padding: 32,
  }}>
    <span style={{ fontSize: 64 }}>🚫</span>
    <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#374151' }}>Access Denied</h2>
    <p style={{ color: '#6b7280', maxWidth: 320 }}>
      You don't have permission to view this page.
    </p>
    <Link to="/" className="btn btn-primary" style={{ marginTop: 8 }}>
      Go to dashboard
    </Link>
  </div>
);

export default Unauthorized;