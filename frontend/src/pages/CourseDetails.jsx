import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LoadingSpinner from '../components/LoadingSpinner';
import Alert from '../components/Alert';
import { courseService, enrollmentService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Clock,
  BookOpen,
  Users,
  Award,
  CheckCircle,
  PlayCircle,
  FileText,
  ShieldCheck,
  ChevronRight,
  UserCheck
} from 'lucide-react';

const CourseDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isStudent } = useAuth();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    fetchCourseDetails();
  }, [id, isAuthenticated]);

  const fetchCourseDetails = async () => {
    setLoading(true);
    try {
      const res = await courseService.getCourseById(id);
      if (res.data?.success) {
        setCourse(res.data.data);
      }

      if (isAuthenticated && isStudent) {
        const enrollRes = await enrollmentService.checkEnrollment(id);
        if (enrollRes.data?.success) {
          setIsEnrolled(enrollRes.data.isEnrolled);
        }
      }
    } catch (err) {
      console.error('Failed to load course details:', err);
      setAlert({ type: 'error', message: 'Could not load course details.' });
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/courses/${id}` } });
      return;
    }

    if (!isStudent) {
      setAlert({ type: 'warning', message: 'Only student accounts can enroll in courses.' });
      return;
    }

    setEnrolling(true);
    try {
      const res = await enrollmentService.enroll(id);
      if (res.data?.success) {
        setIsEnrolled(true);
        setAlert({ type: 'success', message: 'Enrolled successfully! Redirecting to classroom...' });
        setTimeout(() => {
          navigate(`/student/learn/${id}`);
        }, 1200);
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Enrollment failed. Please try again.'
      });
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <div className="app-layout">
        <Navbar />
        <LoadingSpinner fullScreen message="Loading course curriculum & details..." />
        <Footer />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="app-layout">
        <Navbar />
        <div style={{ maxWidth: '800px', margin: '4rem auto', textAlign: 'center', padding: '2rem' }}>
          <h2>Course Not Found</h2>
          <p style={{ color: 'var(--text-secondary)', margin: '1rem 0' }}>
            The requested course could not be located or may have been unpublished.
          </p>
          <Link to="/courses" className="btn btn-primary">
            Browse All Courses
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const {
    title,
    description,
    category,
    thumbnail,
    teacher,
    price,
    level,
    duration,
    lessons = [],
    enrollmentCount = 0
  } = course;

  return (
    <div className="app-layout">
      <Navbar />

      {/* Header Banner */}
      <div
        style={{
          backgroundColor: '#0f172a',
          color: '#ffffff',
          padding: '4rem 1.5rem',
          borderBottom: '1px solid #1e293b'
        }}
      >
        <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', gap: '3rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 600px' }}>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
              <span className="badge badge-primary">{category}</span>
              <span className="badge badge-warning">{level} Level</span>
              <span className="badge badge-info">{duration}</span>
            </div>

            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#ffffff', lineHeight: 1.2, marginBottom: '1rem' }}>
              {title}
            </h1>

            <p style={{ color: '#cbd5e1', fontSize: '1.0625rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
              {description}
            </p>

            {/* Teacher info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
              <img
                src={teacher?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100&q=80'}
                alt={teacher?.name}
                style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255, 255, 255, 0.2)' }}
              />
              <div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Created by Instructor</div>
                <div style={{ fontWeight: 700, color: '#ffffff', fontSize: '0.9375rem' }}>{teacher?.name || 'Academic Faculty'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid Content */}
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '3rem 1.5rem', width: '100%' }}>
        {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2.5rem', alignItems: 'start' }}>
          {/* Left Column: Syllabus & Details */}
          <div>
            {/* What you'll learn */}
            <div className="card" style={{ marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>
                Course Learning Objectives
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.875rem' }}>
                  <CheckCircle size={18} color="var(--success)" style={{ flexShrink: 0 }} />
                  <span>Master core architectural concepts with practical code examples</span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.875rem' }}>
                  <CheckCircle size={18} color="var(--success)" style={{ flexShrink: 0 }} />
                  <span>Gain hands-on experience through graded assignments</span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.875rem' }}>
                  <CheckCircle size={18} color="var(--success)" style={{ flexShrink: 0 }} />
                  <span>Test knowledge retention with instant quiz evaluations</span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.875rem' }}>
                  <CheckCircle size={18} color="var(--success)" style={{ flexShrink: 0 }} />
                  <span>Earn an official verifiable certificate of completion</span>
                </div>
              </div>
            </div>

            {/* Curriculum Lessons Outline */}
            <div className="card" style={{ marginBottom: '2rem' }}>
              <div className="card-header">
                <div>
                  <h3 className="card-title">Course Curriculum</h3>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                    {lessons.length} modular lessons ({duration} total)
                  </p>
                </div>
              </div>

              {lessons.length === 0 ? (
                <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  Lessons are currently being prepared by the instructor.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {lessons.map((lesson, idx) => (
                    <div
                      key={lesson._id}
                      style={{
                        padding: '1rem',
                        backgroundColor: '#f8fafc',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-light)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <PlayCircle size={18} color="var(--primary)" />
                        <div>
                          <span style={{ fontWeight: 600, fontSize: '0.9375rem', color: 'var(--text-primary)' }}>
                            {lesson.title}
                          </span>
                          {lesson.description && (
                            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                              {lesson.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                        {lesson.duration || '15 mins'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Instructor Card */}
            <div className="card">
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>
                About the Instructor
              </h3>
              <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
                <img
                  src={teacher?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'}
                  alt={teacher?.name}
                  style={{ width: '70px', height: '70px', borderRadius: '50%', objectFit: 'cover' }}
                />
                <div>
                  <h4 style={{ fontSize: '1.125rem', fontWeight: 700 }}>{teacher?.name}</h4>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    {teacher?.bio || 'Experienced academic educator and professional researcher.'}
                  </p>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                    Contact: {teacher?.email}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Enrollment Box */}
          <div style={{ position: 'sticky', top: '90px' }}>
            <div className="card" style={{ padding: '1.75rem', boxShadow: 'var(--shadow-lg)' }}>
              <img
                src={thumbnail}
                alt={title}
                style={{ width: '100%', height: '190px', objectFit: 'cover', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem' }}
              />

              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <span style={{ fontSize: '2rem', fontWeight: 800, color: price === 0 ? 'var(--success)' : 'var(--text-primary)' }}>
                  {price === 0 ? 'FREE' : `$${price}`}
                </span>
                {price > 0 && <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>${price * 2}</span>}
              </div>

              {isEnrolled ? (
                <Link
                  to={`/student/learn/${course._id}`}
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%', marginBottom: '1rem' }}
                >
                  <PlayCircle size={20} /> Resume Learning
                </Link>
              ) : (
                <button
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%', marginBottom: '1rem' }}
                >
                  {enrolling ? 'Processing Enrollment...' : price === 0 ? 'Enroll for Free' : `Enroll Now ($${price})`}
                </button>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem', color: 'var(--text-secondary)', borderTop: '1px solid var(--border-light)', paddingTop: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Clock size={16} /> Total Duration:</span>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{duration}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><BookOpen size={16} /> Curriculum:</span>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{lessons.length} Lessons</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Users size={16} /> Active Students:</span>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{enrollmentCount}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Award size={16} /> Certificate:</span>
                  <span style={{ fontWeight: 600, color: 'var(--success)' }}>Included</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default CourseDetails;
