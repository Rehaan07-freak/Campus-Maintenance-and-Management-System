import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import './Header.css';

const Sidebar = () => {
  const { currentUser, userDetails } = useAuth();
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path;
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n.charAt(0)).join('').toUpperCase().slice(0, 2);
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h1 className="app-title">CampusApp</h1>
      </div>

      <nav className="sidebar-nav">
        <Link 
          to="/" 
          className={`nav-item nav-item-home ${isActive('/') ? 'active' : ''}`}
        >
          <span className="nav-text">Home</span>
        </Link>

        {currentUser && (
          <>
            <Link 
              to="/post" 
              className={`nav-item ${isActive('/post') ? 'active' : ''}`}
            >
              <span className="nav-text">Report Issue</span>
            </Link>

            <Link 
              to="/account" 
              className={`nav-item ${isActive('/account') ? 'active' : ''}`}
            >
              <span className="nav-text">Account</span>
            </Link>
          </>
        )}
      </nav>

    </aside>
  );
};

export default Sidebar;
