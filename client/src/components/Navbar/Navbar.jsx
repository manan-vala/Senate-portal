import React, { useState } from 'react';
import { Home, FileText, Calendar, BookOpen, Bell, Lock, Menu, X } from 'lucide-react';
import './Navbar.css';
import logo from '../../assets/logo.png';

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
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
          <a href="#" className="nav-link active">
            <Home size={18} className="nav-icon" />
            <span>Home</span>
          </a>
          <a href="#" className="nav-link">
            <FileText size={18} className="nav-icon" />
            <span>Agendas</span>
          </a>
          <a href="#" className="nav-link">
            <Calendar size={18} className="nav-icon" />
            <span>Senate Meetings</span>
          </a>
          <a href="#" className="nav-link">
            <BookOpen size={18} className="nav-icon" />
            <span>Minutes</span>
          </a>
          <a href="#" className="nav-link">
            <Bell size={18} className="nav-icon" />
            <span>Notifications</span>
          </a>
        </div>

        <div className="navbar-actions">
          <button className="login-btn">
            <Lock size={16} className="btn-icon" />
            Login (Senate Members)
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
