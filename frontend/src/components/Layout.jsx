import React from 'react';
import { NavLink } from 'react-router-dom';
import { Diamond, PlusCircle, LayoutDashboard } from 'lucide-react';

const Layout = ({ children }) => {
  return (
    <div className="app-container">
      <nav className="navbar">
        <NavLink to="/" className="navbar-brand">
          <Diamond size={28} color="var(--primary-color)" />
          Vault
        </NavLink>
        <div className="nav-links">
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <LayoutDashboard size={20} />
            <span className="hidden-mobile">Dashboard</span>
          </NavLink>
          <NavLink to="/new-entry" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <PlusCircle size={20} />
            <span className="hidden-mobile">New Entry</span>
          </NavLink>
        </div>
      </nav>
      <main className="main-content">
        {children}
      </main>
      
      <style>{`
        @media (max-width: 600px) {
          .hidden-mobile { display: none; }
        }
      `}</style>
    </div>
  );
};

export default Layout;
