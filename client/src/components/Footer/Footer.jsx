import React from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';
import './Footer.css';
import logo from '../../assets/logo.png';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-brand">
          <img src={logo} alt="IITG Logo" className="footer-logo" />
          <div className="footer-brand-text">
            <h2>Students' Gymkhana Council</h2>
            <p className="footer-subtitle">Indian Institute of Technology Guwahati</p>
            <p className="footer-tagline">Empowering Students, Enriching Campus Life.</p>
          </div>
        </div>

        <div className="footer-links">
          <h3>Quick Links</h3>
          <ul>
            <li><a href="#">About Senate</a></li>
            <li><a href="#">Documents</a></li>
            <li><a href="#">Past Meetings</a></li>
            <li><a href="#">Contact Us</a></li>
          </ul>
        </div>

        <div className="footer-links">
          <h3>Important Links</h3>
          <ul>
            <li><a href="#">IIT Guwahati</a></li>
            <li><a href="#">Students' Gymkhana</a></li>
            <li><a href="#">Institute Website</a></li>
          </ul>
        </div>

        <div className="footer-contact">
          <h3>Contact</h3>
          <ul>
            <li>
              <Mail size={16} className="contact-icon" />
              <span>sgc@iitg.ac.in</span>
            </li>
            <li>
              <Phone size={16} className="contact-icon" />
              <span>+91 361 258 XXXX</span>
            </li>
            <li className="location-item">
              <MapPin size={16} className="contact-icon" />
              <span>
                Students' Gymkhana, IIT Guwahati<br />
                Guwahati, Assam - 781039
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-left">
          <a href="https://swc.iitg.ac.in/swc" target="_blank" rel="noopener noreferrer" className="footer-swc-link">
            <img src="/swc.png" alt="SWC Logo" className="swc-logo" />
            <span>2026 @Students' Web Committee</span>
          </a>
        </div>
        <div className="footer-bottom-right">
          <span>© 2025 All Rights Reserved</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
