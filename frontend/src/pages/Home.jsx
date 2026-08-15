import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CourseCard from '../components/CourseCard';
import { courseService } from '../services/api';
import {
  Sparkles,
  BookOpen,
  Award,
  Users,
  CheckCircle,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  PlayCircle,
  HelpCircle,
  FileText
} from 'lucide-react';

const Home = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const res = await courseService.getCourses({ limit: 4 });
        if (res.data?.success) {
          setCourses(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching courses:', err);
      } finally {
        setLoading(false);
      }
    };
    loadCourses();
  }, []);

  const features = [
    {
      icon: <Users size={28} color="#4f46e5" />,
      bg: '#eef2ff',
      title: 'Expert Teachers',
      description: 'Learn directly from industry leaders and university faculty with proven real-world track records.'
    },
    {
      icon: <BookOpen size={28} color="#0284c7" />,
      bg: '#f0f9ff',
      title: 'Online Video Courses',
      description: 'Engaging, modular video lessons, downloadable resources, and hands-on step-by-step guides.'
    },
    {
      icon: <HelpCircle size={28} color="#f59e0b" />,
      bg: '#fffbeb',
      title: 'Quizzes & Assignments',
      description: 'Evaluate your learning with timed auto-graded quizzes and practical project submissions with instructor feedback.'
    },
    {
      icon: <TrendingUp size={28} color="#10b981" />,
      bg: '#ecfdf5',
      title: 'Progress Tracking',
      description: 'Visualize your course completion with milestone badges and automatic progress calculation.'
    },
    {
      icon: <Award size={28} color="#8b5cf6" />,
      bg: '#f5f3ff',
      title: 'Verified Certificates',
      description: 'Receive verifiable completion certificates upon reaching 100% curriculum completion.'
    },
    {
      icon: <ShieldCheck size={28} color="#ec4899" />,
      bg: '#fdf2f8',
      title: 'Academic Grade System',
      description: 'Full RBAC role separation, secure JWT authentication, and university-grade syllabus management.'
    }
  ];

  const steps = [
    { step: '01', title: 'Create Account', desc: 'Sign up in seconds as a student or faculty member.' },
    { step: '02', title: 'Choose Course', desc: 'Explore top courses across Web Dev, Data Science, and Design.' },
    { step: '03', title: 'Start Learning', desc: 'Watch lessons, read materials, and practice hands-on coding.' },
    { step: '04', title: 'Complete Course', desc: 'Submit assignments and pass interactive quizzes.' },
    { step: '05', title: 'Get Certificate', desc: 'Download and share your verified certificate of completion.' }
  ];

  return (
    <div className="app-layout">
      <Navbar />

      {/* Hero Section */}
      <section
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
          color: '#ffffff',
          padding: '6rem 1.5rem 7rem',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            maxWidth: '1100px',
            margin: '0 auto',
            textAlign: 'center',
            position: 'relative',
            zIndex: 10
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.4rem 1rem',
              borderRadius: '9999px',
              backgroundColor: 'rgba(79, 70, 229, 0.25)',
              border: '1px solid rgba(129, 140, 248, 0.3)',
              color: '#c7d2fe',
              fontSize: '0.875rem',
              fontWeight: 600,
              marginBottom: '1.5rem'
            }}
          >
            <Sparkles size={16} /> Empowering Future Engineers & Designers
          </div>

          <h1
            style={{
              fontSize: 'clamp(2.5rem, 5vw, 4rem)',
              fontWeight: 800,
              color: '#ffffff',
              lineHeight: 1.15,
              marginBottom: '1.5rem',
              letterSpacing: '-0.03em'
            }}
          >
            Learn Today. <span style={{ color: '#818cf8' }}>Build Your Future.</span>
          </h1>

          <p
            style={{
              fontSize: 'clamp(1.05rem, 2vw, 1.25rem)',
              color: '#cbd5e1',
              maxWidth: '750px',
              margin: '0 auto 2.5rem',
              lineHeight: 1.6
            }}
          >
            Learn from expert instructors, complete courses, take quizzes, and track your progress with our full-stack academic learning management platform.
          </p>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '1rem',
              flexWrap: 'wrap'
            }}
          >
            <Link to="/courses" className="btn btn-primary btn-lg" style={{ gap: '0.625rem' }}>
              <BookOpen size={20} />
              Explore Courses
            </Link>
            <Link
              to="/register"
              className="btn btn-lg"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.2)'
              }}
            >
              Get Started Free <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section style={{ padding: '5rem 1.5rem', maxWidth: '1280px', margin: '0 auto', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <span className="badge badge-primary" style={{ marginBottom: '0.5rem' }}>PLATFORM CAPABILITIES</span>
          <h2 style={{ fontSize: '2.25rem', fontWeight: 800 }}>
            Everything You Need for Academic Excellence
          </h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0.5rem auto 0' }}>
            Built specifically to deliver an intuitive, frictionless learning and assessment experience.
          </p>
        </div>

        <div className="grid grid-cols-3">
          {features.map((f, idx) => (
            <div key={idx} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '12px',
                  backgroundColor: f.bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {f.icon}
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{f.title}</h3>
              <p style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {f.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Courses Section */}
      <section style={{ backgroundColor: '#ffffff', padding: '5rem 1.5rem', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <span className="badge badge-success" style={{ marginBottom: '0.5rem' }}>CURATED CONTENT</span>
              <h2 style={{ fontSize: '2rem', fontWeight: 800 }}>Popular Courses</h2>
              <p style={{ color: 'var(--text-secondary)' }}>Explore high-demand curriculum crafted by experienced educators.</p>
            </div>
            <Link to="/courses" className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              View All Courses <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div style={{ padding: '3rem', textAlign: 'center' }}>Loading featured courses...</div>
          ) : (
            <div className="grid grid-cols-4">
              {courses.map((course) => (
                <CourseCard key={course._id} course={course} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works Section */}
      <section style={{ padding: '5rem 1.5rem', maxWidth: '1280px', margin: '0 auto', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <span className="badge badge-warning" style={{ marginBottom: '0.5rem' }}>SIMPLE 5-STEP WORKFLOW</span>
          <h2 style={{ fontSize: '2.25rem', fontWeight: 800 }}>How It Works</h2>
          <p style={{ color: 'var(--text-secondary)' }}>A streamlined journey from registration to earning your verified diploma.</p>
        </div>

        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
          {steps.map((item, idx) => (
            <div
              key={idx}
              className="card"
              style={{
                textAlign: 'center',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
              }}
            >
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary)',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '1.125rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem'
                }}
              >
                {item.step}
              </div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.5rem' }}>{item.title}</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Call to Action Banner */}
      <section style={{ padding: '0 1.5rem 5rem' }}>
        <div
          style={{
            maxWidth: '1280px',
            margin: '0 auto',
            backgroundColor: 'var(--primary)',
            borderRadius: 'var(--radius-xl)',
            color: '#ffffff',
            padding: '4rem 2rem',
            textAlign: 'center',
            boxShadow: 'var(--shadow-xl)'
          }}
        >
          <h2 style={{ fontSize: '2.25rem', fontWeight: 800, color: '#ffffff', marginBottom: '1rem' }}>
            Ready to Begin Your Academic Learning Journey?
          </h2>
          <p style={{ color: '#e0e7ff', maxWidth: '650px', margin: '0 auto 2rem', fontSize: '1.0625rem' }}>
            Join thousands of active students and educators on EduPulse LMS today. Registration is free and instant.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-lg" style={{ backgroundColor: '#ffffff', color: 'var(--primary)' }}>
              Create Student Account
            </Link>
            <Link to="/courses" className="btn btn-lg" style={{ backgroundColor: 'rgba(255, 255, 255, 0.15)', color: '#ffffff', border: '1px solid rgba(255, 255, 255, 0.3)' }}>
              Browse Curriculum
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
