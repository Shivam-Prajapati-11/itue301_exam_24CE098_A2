import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to={token ? '/my-parcels' : '/'} className="brand-link">
          <span className="brand-mark">SP</span>
          <span>SwiftParcel</span>
        </Link>

        <div className="navbar-links">
          {!token ? (
            <Link
              to="/"
              className={`nav-link ${pathname === '/' ? 'nav-link-active' : ''}`}
            >
              Login
            </Link>
          ) : (
            <>
              <Link
                to="/book"
                className={`nav-link ${pathname === '/book' ? 'nav-link-active' : ''}`}
              >
                Book Parcel
              </Link>
              <Link
                to="/my-parcels"
                className={`nav-link ${pathname === '/my-parcels' ? 'nav-link-active' : ''}`}
              >
                My Parcels
              </Link>
              {role === 'agent' && (
                <Link
                  to="/agent"
                  className={`nav-link ${pathname === '/agent' ? 'nav-link-active' : ''}`}
                >
                  Agent Panel
                </Link>
              )}

              <div className="nav-user-pill">
                <span className="nav-user-name">{customer?.name || 'User'}</span>
                <span className="nav-user-role">{role}</span>
              </div>

              <button type="button" onClick={handleLogout} className="btn btn-outline">
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
