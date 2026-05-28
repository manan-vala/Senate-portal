import React, { useState } from 'react';
import { Home, FileText, Calendar, BookOpen, Bell, Lock, Menu, X } from 'lucide-react';
import './Navbar.css';
import logo from '../../assets/logo.png';

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState('Home');

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleNavClick = (e, menu) => {
    e.preventDefault();
    setMenuOpen(menu);
    // close mobile menu after selection for better UX
    if (isMobileMenuOpen) setIsMobileMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        {/* Using the provided logo image */}
        <img 
          src={logo} 
          alt="IITG Logo" 
          className="navbar-logo" 
        />
        <div className="navbar-titles">
          <h1>Students' Senate Portal</h1>
          <p>Students' Gymkhana Council, IIT Guwahati</p>
        </div>
      </div>
      
      <button className="mobile-menu-btn" onClick={toggleMobileMenu}>
        {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
      </button>

      <div className={`navbar-menu ${isMobileMenuOpen ? 'active' : ''}`}>
        <div className="navbar-links">
          <a
            href="#"
            className={`nav-link ${menuOpen === 'Home' ? 'active' : ''}`}
            onClick={(e) => handleNavClick(e, 'Home')}
          >
            <Home size={18} className="nav-icon" />
            <span>Home</span>
          </a>
          <a
            href="#"
            className={`nav-link ${menuOpen === 'Agendas' ? 'active' : ''}`}
            onClick={(e) => handleNavClick(e, 'Agendas')}
          >
            <FileText size={18} className="nav-icon" />
            <span>Agendas</span>
          </a>
          <a
            href="#"
            className={`nav-link ${menuOpen === 'Senate Meetings' ? 'active' : ''}`}
            onClick={(e) => handleNavClick(e, 'Senate Meetings')}
          >
            <Calendar size={18} className="nav-icon" />
            <span>Senate Meetings</span>
          </a>
          <a
            href="#"
            className={`nav-link ${menuOpen === 'Minutes' ? 'active' : ''}`}
            onClick={(e) => handleNavClick(e, 'Minutes')}
          >
            <BookOpen size={18} className="nav-icon" />
            <span>Minutes</span>
          </a>
          <a
            href="#"
            className={`nav-link ${menuOpen === 'Notifications' ? 'active' : ''}`}
            onClick={(e) => handleNavClick(e, 'Notifications')}
          >
            <Bell size={18} className="nav-icon" />
            <span>Notifications</span>
          </a>
        </div>

        <div className="navbar-actions">
          <button
            className={`login-btn ${menuOpen === 'Login' ? 'active' : ''}`}
            onClick={() => setMenuOpen('Login')}
          >
            <Lock size={16} className="btn-icon" />
            Login (Senate Members)
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
