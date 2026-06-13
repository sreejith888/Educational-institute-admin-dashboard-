import React from 'react';
import { useAuth } from '../context/AuthContext';

const Header: React.FC = () => {
  const { user } = useAuth();

  return (
    <header className="app-header">
      <div className="header-bell">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
      </div>
      <div className="header-avatar">
        <div className="avatar-circle" style={{ background: '#4F6BF620', color: '#4F6BF6', fontWeight: 700, fontSize: 14 }}>
          {user?.name?.[0] || user?.userId?.[0]?.toUpperCase() || 'A'}
        </div>
        <div>
          <div className="header-user-name">{user?.name || user?.userId || 'Admin'}</div>
          <div className="header-user-role">{user?.role || 'Admin'}</div>
        </div>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
    </header>
  );
};

export default Header;
