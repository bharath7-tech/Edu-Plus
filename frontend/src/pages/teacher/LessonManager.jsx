import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import DashboardHeader from '../../components/DashboardHeader';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Alert from '../../components/Alert';
import Modal from '../../components/Modal';
import { courseService, lessonService } from '../../services/api';
import {
  Layers,
  PlusCircle,
  PlayCircle,
  Edit,
  Trash2,
  ArrowLeft,
  ExternalLink,
  Save,
  CheckCircle2
} from 'lucide-react';

const LessonManager = () => {
  const { courseId } = useParams();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  // Lesson Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState(null);
  const [lessonFormData, setLessonFormData] = useState({
    title: '',
    description: '',
    videoUrl: '',
    documentUrl: '',
    duration: '15 mins',
    order: 1
  });
  const [savingLesson, setSavingLesson] = useState(false);

  // Delete State
  const [lessonToDelete, setLessonToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchCourseAndLessons();
  }, [courseId]);

  const fetchCourseAndLessons = async () => {
    setLoading(true);
    try {
      const [cRes, lRes] = await Promise.all([
        courseService.getCourseById(courseId),
        lessonService.getLessonsByCourse(courseId)
      ]);

      if (cRes.data?.success) {
        setCourse(cRes.data.data);
      }
      if (lRes.data?.success) {
        setLessons(lRes.data.data);
      }
    } catch (err) {
      console.error('Error fetching lessons:', err);
      setAlert({ type: 'error', message: 'Could not load lessons for this course.' });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingLesson(null);
    setLessonFormData({
      title: '',
      description: '',
      videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      documentUrl: '',
      duration: '15 mins',
      order: lessons.length + 1
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (lesson) => {
    setEditingLesson(lesson);
    setLessonFormData({
      title: lesson.title || '',
      description: lesson.description || '',
      videoUrl: lesson.videoUrl || '',
      documentUrl: lesson.documentUrl || '',
      duration: lesson.duration || '15 mins',
      order: lesson.order || 1
    });
    setModalOpen(true);
  };

  const handleSaveLesson = async (e) => {
    e.preventDefault();
    if (!lessonFormData.title) {
      setAlert({ type: 'error', message: 'Lesson title is required.' });
      return;
    }

    setSavingLesson(true);
    try {
      if (editingLesson) {
        const res = await lessonService.updateLesson(editingLesson._id, lessonFormData);
        if (res.data?.success) {
          setAlert({ type: 'success', message: 'Lesson updated successfully!' });
        }
      } else {
        const res = await lessonService.createLesson({
          ...lessonFormData,
          course: courseId
        });
        if (res.data?.success) {
          setAlert({ type: 'success', message: 'Lesson created successfully!' });
        }
      }
      setModalOpen(false);
      fetchCourseAndLessons();
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to save lesson.'
      });
    } finally {
      setSavingLesson(false);
    }
  };

  const handleDeleteLesson = async () => {
    if (!lessonToDelete) return;
    setDeleting(true);
    try {
      const res = await lessonService.deleteLesson(lessonToDelete._id);
      if (res.data?.success) {
        setAlert({ type: 'success', message: 'Lesson removed from syllabus.' });
        setLessonToDelete(null);
        fetchCourseAndLessons();
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete lesson.'
      });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading course curriculum lessons..." />;
  }

  return (
    <div>
      <DashboardHeader
        title={`Curriculum Manager | ${course?.title || 'Course'}`}
        subtitle={`Organize and edit modular lessons, video links, notes, and documentation for this course.`}
        actions={
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to="/teacher/courses" className="btn btn-secondary btn-sm">
              <ArrowLeft size={16} /> All Courses
            </Link>
            <button onClick={handleOpenAddModal} className="btn btn-primary btn-sm">
              <PlusCircle size={16} /> Add New Lesson
            </button>
          </div>
        }
      />

      <div className="dashboard-content">
        {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

        {lessons.length === 0 ? (
          <EmptyState
            icon={<Layers size={28} />}
            title="No lessons created yet"
            description="Add your first video lesson or documentation guide to this course."
            action={
              <button onClick={handleOpenAddModal} className="btn btn-primary btn-sm">
                <PlusCircle size={16} /> Add First Lesson
              </button>
            }
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {lessons.map((lesson, idx) => (
              <div
                key={lesson._id}
                className="card"
                style={{
                  padding: '1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: '1 1 350px' }}>
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--primary-light)',
                      color: 'var(--primary)',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    {lesson.order || idx + 1}
                  </div>

                  <div>
                    <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {lesson.title}
                    </h3>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', margin: '2px 0 6px' }}>
                      {lesson.description || 'No description added.'}
                    </p>
                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <PlayCircle size={14} /> Duration: {lesson.duration || '15 mins'}
                      </span>
                      {lesson.documentUrl && (
                        <a
                          href={lesson.documentUrl}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '4px' }}
                        >
                          <ExternalLink size={14} /> Documentation Link
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <button
                    onClick={() => handleOpenEditModal(lesson)}
                    className="btn btn-outline btn-sm"
                    style={{ display: 'flex', gap: '0.35rem' }}
                  >
                    <Edit size={15} /> Edit
                  </button>
                  <button
                    onClick={() => setLessonToDelete(lesson)}
                    className="btn btn-danger btn-sm btn-icon"
                    title="Delete Lesson"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Lesson Modal */}
      {modalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setModalOpen(false)}
          title={editingLesson ? `Edit: ${editingLesson.title}` : 'Add New Lesson'}
          footer={
            <>
              <button onClick={() => setModalOpen(false)} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={handleSaveLesson} disabled={savingLesson} className="btn btn-primary">
                {savingLesson ? 'Saving Lesson...' : 'Save Lesson'}
              </button>
            </>
          }
        >
          <form onSubmit={handleSaveLesson}>
            <div className="form-group">
              <label className="form-label">Lesson Title *</label>
              <input
                type="text"
                placeholder="e.g. 1. Introduction to State Management"
                value={lessonFormData.title}
                onChange={(e) => setLessonFormData({ ...lessonFormData, title: e.target.value })}
                className="form-control"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Lesson Description / Notes</label>
              <textarea
                rows="3"
                placeholder="Brief summary of topics covered in this lesson..."
                value={lessonFormData.description}
                onChange={(e) => setLessonFormData({ ...lessonFormData, description: e.target.value })}
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Video Stream URL (YouTube or Direct MP4 link)</label>
              <input
                type="url"
                placeholder="https://www.youtube.com/watch?v=..."
                value={lessonFormData.videoUrl}
                onChange={(e) => setLessonFormData({ ...lessonFormData, videoUrl: e.target.value })}
                className="form-control"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Estimated Duration</label>
                <input
                  type="text"
                  placeholder="e.g. 20 mins"
                  value={lessonFormData.duration}
                  onChange={(e) => setLessonFormData({ ...lessonFormData, duration: e.target.value })}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Order Number</label>
                <input
                  type="number"
                  min="1"
                  value={lessonFormData.order}
                  onChange={(e) => setLessonFormData({ ...lessonFormData, order: Number(e.target.value) })}
                  className="form-control"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Document / Resources URL (Optional)</label>
              <input
                type="url"
                placeholder="https://..."
                value={lessonFormData.documentUrl}
                onChange={(e) => setLessonFormData({ ...lessonFormData, documentUrl: e.target.value })}
                className="form-control"
              />
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {lessonToDelete && (
        <Modal
          isOpen={true}
          onClose={() => setLessonToDelete(null)}
          title="Delete Lesson"
          footer={
            <>
              <button onClick={() => setLessonToDelete(null)} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={handleDeleteLesson} disabled={deleting} className="btn btn-danger">
                {deleting ? 'Deleting...' : 'Delete Lesson'}
              </button>
            </>
          }
        >
          <p style={{ color: 'var(--text-secondary)' }}>
            Are you sure you want to delete lesson <strong>"{lessonToDelete.title}"</strong>?
          </p>
        </Modal>
      )}
    </div>
  );
};

export default LessonManager;
