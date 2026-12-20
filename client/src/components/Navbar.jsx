import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, token, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/login');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <div className="nav-container">
        <div className="nav-top-bar">
          <Link to="/" className="nav-logo" onClick={closeMenu}>
            Habit Planner
          </Link>
          <button
            type="button"
            className="nav-toggle"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>

        <div className={`nav-links ${menuOpen ? 'is-open' : ''}`}>
          {token ? (
            <>
              <NavLink
                to="/"
                end
                onClick={closeMenu}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Planner
              </NavLink>
              <NavLink
                to="/habits"
                onClick={closeMenu}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Habits
              </NavLink>
              <NavLink
                to="/dashboard"
                onClick={closeMenu}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Dashboard
              </NavLink>
              <span className="nav-user">{user?.name}</span>
              <button onClick={handleLogout} className="btn-logout" type="button">
                Log Out
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                onClick={closeMenu}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Log In
              </NavLink>
              <NavLink
                to="/signup"
                onClick={closeMenu}
                className={({ isActive }) =>
                  `nav-link btn-signup-link ${isActive ? 'active' : ''}`
                }
              >
                Sign Up
              </NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
