import React from 'react';
import { Moon, Sun, Satellite } from 'lucide-react';

const Navbar = ({ theme, toggleTheme }) => {
  return (
    <nav className="navbar glass">
      <div className="navbar-brand">
        <Satellite size={28} className="animate-pulse-slow" />
        <span>OrbitDash</span>
      </div>
      <div className="navbar-actions">
        <button 
          onClick={toggleTheme} 
          className="btn-primary" 
          aria-label="Toggle theme"
          style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}
        >
          {theme === 'light' ? (
            <>
              <Moon size={18} />
              Dark Mode
            </>
          ) : (
            <>
              <Sun size={18} />
              Light Mode
            </>
          )}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
