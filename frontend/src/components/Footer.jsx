import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Mail, Phone, MapPin, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="public-footer">
      <div className="footer-container">
        {/* Brand Column */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1rem' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff'
              }}
            >
              <GraduationCap size={22} />
            </div>
            <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff', fontFamily: 'var(--font-heading)' }}>
              Edu<span style={{ color: '#818cf8' }}>Pulse</span>
            </span>
          </div>
          <p style={{ fontSize: '0.875rem', lineHeight: '1.6', color: '#94a3b8', maxWidth: '320px' }}>
            Empowering students, educators, and institutions with cutting-edge digital learning experiences, interactive assessments, and verifiable credentials.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 style={{ color: '#ffffff', fontSize: '0.9375rem', marginBottom: '1rem', fontWeight: 700 }}>
            Quick Links
          </h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.625rem', fontSize: '0.875rem' }}>
            <li><Link to="/" style={{ color: '#94a3b8' }}>Home</Link></li>
            <li><Link to="/courses" style={{ color: '#94a3b8' }}>All Courses</Link></li>
            <li><Link to="/login" style={{ color: '#94a3b8' }}>Student Login</Link></li>
            <li><Link to="/register" style={{ color: '#94a3b8' }}>Instructor Registration</Link></li>
          </ul>
        </div>

        {/* Categories */}
        <div>
          <h4 style={{ color: '#ffffff', fontSize: '0.9375rem', marginBottom: '1rem', fontWeight: 700 }}>
            Categories
          </h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.625rem', fontSize: '0.875rem' }}>
            <li><Link to="/courses?category=Web Development" style={{ color: '#94a3b8' }}>Web Development</Link></li>
            <li><Link to="/courses?category=Data Science" style={{ color: '#94a3b8' }}>Data Science & AI</Link></li>
            <li><Link to="/courses?category=Design" style={{ color: '#94a3b8' }}>UI/UX Design</Link></li>
            <li><Link to="/courses?category=Mobile Development" style={{ color: '#94a3b8' }}>Mobile Apps</Link></li>
          </ul>
        </div>

        {/* Contact info */}
        <div>
          <h4 style={{ color: '#ffffff', fontSize: '0.9375rem', marginBottom: '1rem', fontWeight: 700 }}>
            Support & Academic Contact
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem', color: '#94a3b8' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Mail size={16} color="var(--primary)" /> support@edupulse-lms.edu
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Phone size={16} color="var(--primary)" /> +1 (800) 555-EDUPULSE
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MapPin size={16} color="var(--primary)" /> Academic Campus, Innovation City
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div>
          © {new Date().getFullYear()} EduPulse LMS. Built for Major Academic Evaluation & Final-Year Capstone Project.
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#94a3b8' }}>
          <span>Crafted with</span> <Heart size={14} color="#ef4444" fill="#ef4444" /> <span>for modern e-learning</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
