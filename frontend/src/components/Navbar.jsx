import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const roleColors = { admin: '#7c3aed', trainer: '#0891b2', student: '#059669' };

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const dashboardLink =
    user?.role === 'admin' ? '/admin' :
    user?.role === 'trainer' ? '/trainer' : '/student';

  return (
    <nav style={s.nav}>
      <div style={s.inner}>

        <Link to={user ? dashboardLink : '/'} style={s.logo}>
          <span>🎓</span>
          <span style={s.logoText}>LearnPlace</span>
        </Link>

        {user && (
          <div style={s.links}>
            {['/courses', '/assignments', '/jobs'].map((path) => (
              <NavLink
                key={path}
                to={path}
                style={({ isActive }) => ({ ...s.link, ...(isActive ? s.linkActive : {}) })}
              >
                {path.replace('/', '').charAt(0).toUpperCase() + path.slice(2)}
              </NavLink>
            ))}
          </div>
        )}

        <div style={s.right}>
          {user ? (
            <>
              <div style={s.chip}>
                <span style={{ ...s.dot, background: roleColors[user.role] }} />
                <span style={s.userName}>{user.name}</span>
                <span style={s.roleTag}>{user.role}</span>
              </div>
              <button
                onClick={() => { logout(); navigate('/login'); }}
                className="btn btn-ghost btn-sm"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login"    className="btn btn-outline btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
            </>
          )}
        </div>

      </div>
    </nav>
  );
};

const s = {
  nav: {
    background: '#fff',
    borderBottom: '1px solid #e5e7eb',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
  },
  inner: {
    maxWidth: 1200, margin: '0 auto', padding: '0 24px',
    height: 60, display: 'flex', alignItems: 'center',
    justifyContent: 'space-between', gap: 16,
  },
  logo:     { display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' },
  logoText: { fontWeight: 700, fontSize: 18, color: '#4f46e5' },
  links:    { display: 'flex', gap: 4, flex: 1, justifyContent: 'center' },
  link:     { padding: '6px 14px', borderRadius: 6, fontSize: 14, fontWeight: 500, color: '#6b7280', textDecoration: 'none' },
  linkActive: { background: '#f0f0ff', color: '#4f46e5' },
  right:    { display: 'flex', alignItems: 'center', gap: 10 },
  chip:     { display: 'flex', alignItems: 'center', gap: 7, background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 100, padding: '5px 12px' },
  dot:      { width: 8, height: 8, borderRadius: '50%' },
  userName: { fontSize: 13, fontWeight: 600, color: '#374151' },
  roleTag:  { fontSize: 11, color: '#9ca3af', textTransform: 'capitalize' },
};

export default Navbar;