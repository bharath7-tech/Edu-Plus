import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import DashboardHeader from '../../components/DashboardHeader';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Alert from '../../components/Alert';
import Modal from '../../components/Modal';
import { courseService, assignmentService } from '../../services/api';
import {
  FileText,
  PlusCircle,
  Clock,
  Award,
  Edit,
  Trash2,
  CheckSquare,
  Users
} from 'lucide-react';

const AssignmentManager = () => {
  const [searchParams] = useSearchParams();
  const filterCourseId = searchParams.get('courseId');

  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  // Create / Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [formData, setFormData] = useState({
    course: '',
    title: '',
    description: '',
    dueDate: '',
    totalMarks: 100
  });
  const [saving, setSaving] = useState(false);

  // Delete State
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchData();
  }, [filterCourseId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch teacher courses
      const cRes = await courseService.getTeacherCourses();
      const teacherCourses = cRes.data?.data || [];
      setCourses(teacherCourses);

      // 2. Fetch assignments
      let allAssignments = [];
      for (const c of teacherCourses) {
        if (!filterCourseId || c._id === filterCourseId) {
          const aRes = await assignmentService.getAssignmentsByCourse(c._id);
          if (aRes.data?.success) {
            allAssignments = allAssignments.concat(
              aRes.data.data.map((a) => ({ ...a, courseTitle: c.title }))
            );
          }
        }
      }
      setAssignments(allAssignments);
    } catch (err) {
      console.error('Error loading assignments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingAssignment(null);
    setFormData({
      course: filterCourseId || (courses.length > 0 ? courses[0]._id : ''),
      title: '',
      description: '',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      totalMarks: 100
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (assignment) => {
    setEditingAssignment(assignment);
    setFormData({
      course: assignment.course?._id || assignment.course,
      title: assignment.title,
      description: assignment.description,
      dueDate: assignment.dueDate ? new Date(assignment.dueDate).toISOString().split('T')[0] : '',
      totalMarks: assignment.totalMarks || 100
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.course || !formData.title || !formData.dueDate) {
      setAlert({ type: 'error', message: 'Please select course, title, and due date.' });
      return;
    }

    setSaving(true);
    try {
      if (editingAssignment) {
        const res = await assignmentService.updateAssignment(editingAssignment._id, formData);
        if (res.data?.success) {
          setAlert({ type: 'success', message: 'Assignment updated successfully!' });
        }
      } else {
        const res = await assignmentService.createAssignment(formData);
        if (res.data?.success) {
          setAlert({ type: 'success', message: 'Assignment created & published to students!' });
        }
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to save assignment.'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    setDeleting(true);
    try {
      const res = await assignmentService.deleteAssignment(itemToDelete._id);
      if (res.data?.success) {
        setAlert({ type: 'success', message: 'Assignment deleted successfully.' });
        setItemToDelete(null);
        fetchData();
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete assignment.'
      });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading assignments dashboard..." />;
  }

  return (
    <div>
      <DashboardHeader
        title="Coursework & Assignments Manager"
        subtitle="Create practical coding tasks, set due dates, and grade student submissions."
        actions={
          <button onClick={handleOpenAdd} className="btn btn-primary btn-sm">
            <PlusCircle size={16} /> Create Assignment
          </button>
        }
      />

      <div className="dashboard-content">
        {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

        {assignments.length === 0 ? (
          <EmptyState
            icon={<FileText size={28} />}
            title="No assignments created"
            description="Create your first coursework task to evaluate student comprehension."
            action={
              <button onClick={handleOpenAdd} className="btn btn-primary btn-sm">
                <PlusCircle size={16} /> Create Assignment
              </button>
            }
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {assignments.map((assignment) => (
              <div
                key={assignment._id}
                className="card"
                style={{
                  padding: '1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1.5rem',
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ flex: '1 1 400px' }}>
                  <span className="badge badge-primary" style={{ marginBottom: '0.35rem' }}>
                    {assignment.courseTitle}
                  </span>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {assignment.title}
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: '0.25rem 0 0.75rem', lineHeight: 1.5 }}>
                    {assignment.description}
                  </p>
                  <div style={{ display: 'flex', gap: '1.25rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={14} /> Due: {new Date(assignment.dueDate).toLocaleDateString()}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Award size={14} /> Total Marks: {assignment.totalMarks}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <Link
                    to={`/teacher/submissions/${assignment._id}`}
                    className="btn btn-primary btn-sm"
                    style={{ display: 'flex', gap: '0.35rem' }}
                  >
                    <CheckSquare size={16} /> Grade Submissions
                  </Link>

                  <button
                    onClick={() => handleOpenEdit(assignment)}
                    className="btn btn-outline btn-sm btn-icon"
                    title="Edit Assignment"
                  >
                    <Edit size={16} />
                  </button>

                  <button
                    onClick={() => setItemToDelete(assignment)}
                    className="btn btn-danger btn-sm btn-icon"
                    title="Delete Assignment"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Assignment Modal */}
      {modalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setModalOpen(false)}
          title={editingAssignment ? 'Edit Assignment' : 'Create New Course Assignment'}
          footer={
            <>
              <button onClick={() => setModalOpen(false)} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving} className="btn btn-primary">
                {saving ? 'Saving...' : 'Save & Publish Assignment'}
              </button>
            </>
          }
        >
          <form onSubmit={handleSave}>
            <div className="form-group">
              <label className="form-label">Select Course *</label>
              <select
                value={formData.course}
                onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                className="form-select"
                required
              >
                <option value="">-- Choose Course --</option>
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>{c.title}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Assignment Title *</label>
              <input
                type="text"
                placeholder="e.g. Assignment 1: RESTful API Development"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="form-control"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Assignment Instructions & Requirements *</label>
              <textarea
                rows="4"
                placeholder="Detail what the student needs to build, requirements, and submission formats..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="form-control"
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Submission Deadline (Due Date) *</label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  className="form-control"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Maximum Total Marks</label>
                <input
                  type="number"
                  min="1"
                  value={formData.totalMarks}
                  onChange={(e) => setFormData({ ...formData, totalMarks: Number(e.target.value) })}
                  className="form-control"
                  required
                />
              </div>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {itemToDelete && (
        <Modal
          isOpen={true}
          onClose={() => setItemToDelete(null)}
          title="Delete Assignment"
          footer={
            <>
              <button onClick={() => setItemToDelete(null)} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={handleDelete} disabled={deleting} className="btn btn-danger">
                {deleting ? 'Deleting...' : 'Delete Assignment'}
              </button>
            </>
          }
        >
          <p style={{ color: 'var(--text-secondary)' }}>
            Are you sure you want to delete assignment <strong>"{itemToDelete.title}"</strong>?
          </p>
        </Modal>
      )}
    </div>
  );
};

export default AssignmentManager;
