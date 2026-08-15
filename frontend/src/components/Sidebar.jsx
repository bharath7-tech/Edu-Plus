import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  BookOpen,
  PlusCircle,
  FileText,
  HelpCircle,
  Award,
  Users,
  BarChart3,
  User,
  LogOut,
  Compass,
  GraduationCap,
  ListChecks,
  Layers
} from 'lucide-react';

const Sidebar = () => {
  const { user, isAdmin, isTeacher, isStudent, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Student Navigation Links
  const studentNav = [
    { to: '/student/dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { to: '/student/my-courses', icon: <BookOpen size={20} />, label: 'My Courses' },
    { to: '/courses', icon: <Compass size={20} />, label: 'Browse Courses' },
    { to: '/student/assignments', icon: <FileText size={20} />, label: 'Assignments' },
    { to: '/student/quizzes', icon: <HelpCircle size={20} />, label: 'Quizzes' },
    { to: '/student/results', icon: <ListChecks size={20} />, label: 'My Results' },
    { to: '/student/certificates', icon: <Award size={20} />, label: 'Certificates' },
    { to: '/profile', icon: <User size={20} />, label: 'Profile' }
  ];

  // Teacher Navigation Links
  const teacherNav = [
    { to: '/teacher/dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { to: '/teacher/courses', icon: <BookOpen size={20} />, label: 'My Courses' },
    { to: '/teacher/courses/new', icon: <PlusCircle size={20} />, label: 'Create Course' },
    { to: '/teacher/assignments', icon: <FileText size={20} />, label: 'Assignments' },
    { to: '/teacher/quizzes', icon: <HelpCircle size={20} />, label: 'Quizzes' },
    { to: '/teacher/students', icon: <Users size={20} />, label: 'Students' },
    { to: '/profile', icon: <User size={20} />, label: 'Profile' }
  ];

  // Admin Navigation Links
  const adminNav = [
    { to: '/admin/dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { to: '/admin/users', icon: <Users size={20} />, label: 'Manage Users' },
    { to: '/admin/courses', icon: <BookOpen size={20} />, label: 'Manage Courses' },
    { to: '/admin/enrollments', icon: <Layers size={20} />, label: 'Enrollments' },
    { to: '/admin/reports', icon: <BarChart3 size={20} />, label: 'Reports & Analytics' },
    { to: '/profile', icon: <User size={20} />, label: 'Profile' }
  ];

  const currentNav = isAdmin ? adminNav : isTeacher ? teacherNav : studentNav;

  return (
    <aside className="dashboard-sidebar">
      {/* Brand */}
      <div className="sidebar-brand">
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
        <div>
          <div className="sidebar-brand-title">EduPulse</div>
          <div style={{ fontSize: '0.6875rem', color: '#818cf8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {user?.role} Portal
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="sidebar-nav">
        {currentNav.map((item, idx) => (
          <NavLink
            key={idx}
            to={item.to}
            end={item.to.endsWith('/dashboard')}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User Info & Logout */}
      <div className="sidebar-user">
        <img
          src={user?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100&q=80'}
          alt={user?.name}
          style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {user?.name}
          </div>
          <div style={{ fontSize: '0.6875rem', color: '#94a3b8', textTransform: 'capitalize' }}>
            {user?.role}
          </div>
        </div>
        <button
          onClick={handleLogout}
          title="Sign Out"
          style={{
            background: 'none',
            border: 'none',
            color: '#ef4444',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center'
          }}
        >
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
