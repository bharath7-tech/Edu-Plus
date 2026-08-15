import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardHeader from '../../components/DashboardHeader';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Alert from '../../components/Alert';
import Modal from '../../components/Modal';
import { courseService } from '../../services/api';
import {
  BookOpen,
  PlusCircle,
  Edit,
  Trash2,
  Layers,
  FileText,
  HelpCircle,
  Users,
  Eye
} from 'lucide-react';

const MyCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchMyCourses();
  }, []);

  const fetchMyCourses = async () => {
    setLoading(true);
    try {
      const res = await courseService.getTeacherCourses();
      if (res.data?.success) {
        setCourses(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load teacher courses:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCourse = async () => {
    if (!courseToDelete) return;
    setDeleting(true);
    try {
      const res = await courseService.deleteCourse(courseToDelete._id);
      if (res.data?.success) {
        setAlert({ type: 'success', message: 'Course deleted successfully!' });
        setCourseToDelete(null);
        fetchMyCourses();
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete course.'
      });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading your courses..." />;
  }

  return (
    <div>
      <DashboardHeader
        title="My Authored Courses"
        subtitle="Create, edit, publish, and manage all your curriculum offerings."
        actions={
          <Link to="/teacher/courses/new" className="btn btn-primary btn-sm">
            <PlusCircle size={16} /> Create New Course
          </Link>
        }
      />

      <div className="dashboard-content">
        {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

        {courses.length === 0 ? (
          <EmptyState
            icon={<BookOpen size={28} />}
            title="No courses created yet"
            description="Start building your educational curriculum by creating your first course."
            action={
              <Link to="/teacher/courses/new" className="btn btn-primary btn-sm">
                Create First Course
              </Link>
            }
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {courses.map((course) => (
              <div
                key={course._id}
                className="card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1.5rem',
                  flexWrap: 'wrap',
                  padding: '1.25rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flex: '1 1 350px' }}>
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    style={{ width: '100px', height: '70px', borderRadius: 'var(--radius-md)', objectFit: 'cover' }}
                  />
                  <div>
                    <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '0.25rem' }}>
                      <span className="badge badge-primary">{course.category}</span>
                      <span className="badge badge-gray">{course.level}</span>
                    </div>
                    <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {course.title}
                    </h3>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', gap: '0.75rem', marginTop: '0.25rem' }}>
                      <span>{course.lessonCount || 0} Lessons</span>
                      <span>•</span>
                      <span>{course.enrollmentCount || 0} Enrolled Students</span>
                      <span>•</span>
                      <span style={{ fontWeight: 600, color: course.price === 0 ? 'var(--success)' : 'var(--text-primary)' }}>
                        {course.price === 0 ? 'Free' : `$${course.price}`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Management Action Buttons */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <Link
                    to={`/teacher/lessons/${course._id}`}
                    className="btn btn-secondary btn-sm"
                    title="Manage Lessons"
                  >
                    <Layers size={15} /> Lessons ({course.lessonCount || 0})
                  </Link>

                  <Link
                    to={`/teacher/assignments?courseId=${course._id}`}
                    className="btn btn-secondary btn-sm"
                    title="Manage Course Assignments"
                  >
                    <FileText size={15} /> Tasks
                  </Link>

                  <Link
                    to={`/teacher/quizzes?courseId=${course._id}`}
                    className="btn btn-secondary btn-sm"
                    title="Manage Course Quizzes"
                  >
                    <HelpCircle size={15} /> Quizzes
                  </Link>

                  <Link
                    to={`/courses/${course._id}`}
                    className="btn btn-ghost btn-sm btn-icon"
                    title="Public View"
                  >
                    <Eye size={16} />
                  </Link>

                  <Link
                    to={`/teacher/courses/edit/${course._id}`}
                    className="btn btn-outline btn-sm btn-icon"
                    title="Edit Course Information"
                  >
                    <Edit size={16} />
                  </Link>

                  <button
                    onClick={() => setCourseToDelete(course)}
                    className="btn btn-danger btn-sm btn-icon"
                    title="Delete Course"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {courseToDelete && (
        <Modal
          isOpen={true}
          onClose={() => setCourseToDelete(null)}
          title="Confirm Course Deletion"
          footer={
            <>
              <button onClick={() => setCourseToDelete(null)} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={handleDeleteCourse} disabled={deleting} className="btn btn-danger">
                {deleting ? 'Deleting...' : 'Delete Course'}
              </button>
            </>
          }
        >
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
            Are you sure you want to delete <strong>"{courseToDelete.title}"</strong>?
            This will permanently remove all associated lessons, student progress, and assignments.
          </p>
        </Modal>
      )}
    </div>
  );
};

export default MyCourses;
