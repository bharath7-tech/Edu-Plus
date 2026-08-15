import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Users, BookOpen, User } from 'lucide-react';

const CourseCard = ({ course, isEnrolled, progress, customAction }) => {
  const {
    _id,
    title,
    description,
    category,
    thumbnail,
    teacher,
    price,
    level,
    duration,
    enrollmentCount,
    lessonCount
  } = course;

  const levelBadgeClass = {
    Beginner: 'badge-success',
    Intermediate: 'badge-warning',
    Advanced: 'badge-danger'
  }[level] || 'badge-primary';

  return (
    <div className="course-card">
      <div style={{ position: 'relative' }}>
        <img
          src={thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80'}
          alt={title}
          className="course-thumbnail"
        />
        <div style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', gap: '6px' }}>
          <span className="badge badge-primary">{category}</span>
          <span className={`badge ${levelBadgeClass}`}>{level}</span>
        </div>
      </div>

      <div className="course-body">
        <h3 className="course-title" title={title}>
          <Link to={`/courses/${_id}`} style={{ color: 'inherit' }}>
            {title}
          </Link>
        </h3>

        <p className="course-description">{description}</p>

        {/* Instructor */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.875rem' }}>
          <img
            src={teacher?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100&q=80'}
            alt={teacher?.name || 'Instructor'}
            style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }}
          />
          <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
            {teacher?.name || 'Academic Faculty'}
          </span>
        </div>

        {/* Course Meta Info */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            fontSize: '0.75rem',
            color: 'var(--text-muted)',
            marginBottom: '1rem'
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Clock size={14} /> {duration || '4 weeks'}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <BookOpen size={14} /> {lessonCount !== undefined ? lessonCount : (course.lessons?.length || 0)} Lessons
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Users size={14} /> {enrollmentCount || 0} Students
          </span>
        </div>

        {/* Progress Bar (if provided) */}
        {progress !== undefined && (
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>
              <span>Course Progress</span>
              <span style={{ color: progress === 100 ? 'var(--success)' : 'var(--primary)' }}>{progress}%</span>
            </div>
            <div className="progress-bar-container">
              <div
                className={`progress-bar-fill ${progress === 100 ? 'success' : ''}`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Card Action Footer */}
        <div className="course-footer">
          <div>
            {price === 0 ? (
              <span style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--success)' }}>
                FREE
              </span>
            ) : (
              <span style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                ${price}
              </span>
            )}
          </div>

          {customAction ? (
            customAction
          ) : isEnrolled ? (
            <Link to={`/student/learn/${_id}`} className="btn btn-primary btn-sm">
              Resume Course
            </Link>
          ) : (
            <Link to={`/courses/${_id}`} className="btn btn-outline btn-sm">
              View Details
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
