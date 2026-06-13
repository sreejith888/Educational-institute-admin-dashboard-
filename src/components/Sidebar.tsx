import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const icons = {
  dashboard: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  ),
  testCreation: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="m18.5 2.5 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  tracking: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  ),
  logout: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  ),
};

const Sidebar: React.FC = () => {
  const { logoutUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="20" r="20" fill="#4F6BF6" fillOpacity="0.12" />
          <path d="M12 28V16l8-6 8 6v12" stroke="#4F6BF6" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="16" y="20" width="8" height="8" rx="1" fill="#4F6BF6" />
        </svg>
        <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: 18, color: '#4F6BF6' }}>
          Prep<em style={{ color: '#1E293B', fontStyle: 'normal' }}>route</em>
        </span>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}>
          {icons.dashboard}
          Dashboard
        </NavLink>
        <NavLink to="/tests" className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}>
          {icons.testCreation}
          Test Creation
        </NavLink>
        <NavLink to="/tracking" className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}>
          {icons.tracking}
          Test Tracking
        </NavLink>
      </nav>

      <div style={{ padding: '12px 0', borderTop: '1px solid var(--gray-100)' }}>
        <button className="sidebar-item" style={{ width: '100%', background: 'none' }} onClick={handleLogout}>
          {icons.logout}
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
