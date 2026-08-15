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
  Eye,
  Trash2,
  CheckCircle,
  XCircle,
  Layers,
  Search,
  CheckCircle2
} from 'lucide-react';

const ManageCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);
  const [search, setSearch] = useState('');

  const [courseToDelete, setCourseToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchAllCourses();
  }, []);

  const fetchAllCourses = async () => {
    setLoading(true);
    try {
      const res = await courseService.getCourses({ limit: 100, published: undefined });
      if (res.data?.success) {
        setCourses(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching admin courses:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePublish = async (course) => {
    try {
      const res = await courseService.updateCourse(course._id, {
        published: !course.published
      });
      if (res.data?.success) {
        setAlert({
          type: 'success',
          message: `Course "${course.title}" status changed to ${!course.published ? 'Published' : 'Draft'}.`
        });
        fetchAllCourses();
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update course status.'
      });
    }
  };

  const handleDeleteCourse = async () => {
    if (!courseToDelete) return;
    setDeleting(true);
    try {
      const res = await courseService.deleteCourse(courseToDelete._id);
      if (res.data?.success) {
        setAlert({ type: 'success', message: 'Course deleted from system.' });
        setCourseToDelete(null);
        fetchAllCourses();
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

  const filteredCourses = courses.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.category.toLowerCase().includes(search.toLowerCase())
  );

  if (loading && courses.length === 0) {
    return <LoadingSpinner fullScreen message="Loading complete course catalog..." />;
  }

  return (
    <div>
      <DashboardHeader
        title="Course Catalog Oversight"
        subtitle="Review, audit, publish/unpublish, and manage all academic curricula across instructors."
      />

      <div className="dashboard-content">
        {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

        {/* Search */}
        <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ position: 'relative', width: '100%', maxWidth: '380px' }}>
            <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search by course title or domain..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-control"
              style={{ paddingLeft: '2.25rem', fontSize: '0.875rem' }}
            />
          </div>
          <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            Total Courses: <strong>{filteredCourses.length}</strong>
          </span>
        </div>

        {filteredCourses.length === 0 ? (
          <EmptyState
            icon={<BookOpen size={28} />}
            title="No courses found"
            description="No courses matching your search criteria."
          />
        ) : (
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Course Title</th>
                  <th>Category / Level</th>
                  <th>Instructor</th>
                  <th>Enrollments</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCourses.map((c) => (
                  <tr key={c._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <img
                          src={c.thumbnail}
                          alt={c.title}
                          style={{ width: '48px', height: '36px', borderRadius: 'var(--radius-sm)', objectFit: 'cover' }}
                        />
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)', maxWidth: '280px' }}>
                          {c.title}
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="badge badge-primary">{c.category}</span>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>{c.level}</div>
                    </td>

                    <td style={{ fontSize: '0.8125rem', color: 'var(--text-primary)' }}>
                      {c.teacher?.name || 'Faculty Member'}
                    </td>

                    <td style={{ fontWeight: 600 }}>
                      {c.enrollmentCount || 0}
                    </td>

                    <td style={{ fontWeight: 700 }}>
                      {c.price === 0 ? 'Free' : `$${c.price}`}
                    </td>

                    <td>
                      <span className={`badge ${c.published ? 'badge-success' : 'badge-gray'}`}>
                        {c.published ? 'Published' : 'Draft'}
                      </span>
                    </td>

                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                        <button
                          onClick={() => handleTogglePublish(c)}
                          className={`btn ${c.published ? 'btn-secondary' : 'btn-success'} btn-sm`}
                          title="Toggle Published / Draft Status"
                        >
                          {c.published ? 'Unpublish' : 'Publish'}
                        </button>

                        <Link
                          to={`/courses/${c._id}`}
                          className="btn btn-ghost btn-sm btn-icon"
                          title="View Course Page"
                        >
                          <Eye size={16} />
                        </Link>

                        <button
                          onClick={() => setCourseToDelete(c)}
                          className="btn btn-danger btn-sm btn-icon"
                          title="Delete Course"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Modal */}
      {courseToDelete && (
        <Modal
          isOpen={true}
          onClose={() => setCourseToDelete(null)}
          title="Admin Delete Course"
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
          <p style={{ color: 'var(--text-secondary)' }}>
            Are you sure you want to delete course <strong>"{courseToDelete.title}"</strong> as Administrator?
            This will permanently remove lessons, assignments, and enrollments for this course.
          </p>
        </Modal>
      )}
    </div>
  );
};

export default ManageCourses;
