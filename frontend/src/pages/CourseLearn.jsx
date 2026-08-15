import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import ProgressBar from '../components/ProgressBar';
import Alert from '../components/Alert';
import Modal from '../components/Modal';
import {
  courseService,
  lessonService,
  progressService,
  assignmentService,
  quizService,
  certificateService
} from '../services/api';
import {
  PlayCircle,
  CheckCircle2,
  Circle,
  FileText,
  HelpCircle,
  Award,
  Download,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Send,
  Sparkles
} from 'lucide-react';

const CourseLearn = () => {
  const { courseId } = useParams();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [currentLesson, setCurrentLesson] = useState(null);
  const [completedLessonIds, setCompletedLessonIds] = useState([]);
  const [progressPercentage, setProgressPercentage] = useState(0);
  const [assignments, setAssignments] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [activeTab, setActiveTab] = useState('lessons'); // 'lessons', 'assignments', 'quizzes'
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);
  const [certificateData, setCertificateData] = useState(null);

  // Assignment Submission Modal
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissionFile, setSubmissionFile] = useState('');
  const [submissionText, setSubmissionText] = useState('');
  const [submittingAssignment, setSubmittingAssignment] = useState(false);

  useEffect(() => {
    loadClassroomData();
  }, [courseId]);

  const loadClassroomData = async () => {
    setLoading(true);
    try {
      // 1. Load course details
      const courseRes = await courseService.getCourseById(courseId);
      if (courseRes.data?.success) {
        setCourse(courseRes.data.data);
      }

      // 2. Load lessons
      const lessonRes = await lessonService.getLessonsByCourse(courseId);
      if (lessonRes.data?.success && lessonRes.data.data.length > 0) {
        const fetchedLessons = lessonRes.data.data;
        setLessons(fetchedLessons);
        setCurrentLesson(fetchedLessons[0]);
      }

      // 3. Load student progress
      const progressRes = await progressService.getProgress(courseId);
      if (progressRes.data?.success && progressRes.data.data) {
        const p = progressRes.data.data;
        const compIds = p.completedLessons.map((l) => (typeof l === 'object' ? l._id : l));
        setCompletedLessonIds(compIds);
        setProgressPercentage(p.percentage || 0);
      }

      // 4. Load course assignments & quizzes
      const assignRes = await assignmentService.getAssignmentsByCourse(courseId);
      if (assignRes.data?.success) {
        setAssignments(assignRes.data.data);
      }

      const quizRes = await quizService.getQuizzesByCourse(courseId);
      if (quizRes.data?.success) {
        setQuizzes(quizRes.data.data);
      }
    } catch (err) {
      console.error('Error loading classroom:', err);
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Could not load classroom curriculum. Please verify enrollment.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleLesson = async (lessonId) => {
    try {
      const res = await progressService.toggleLesson(courseId, lessonId);
      if (res.data?.success) {
        const compIds = res.data.data.completedLessons;
        setCompletedLessonIds(compIds);
        setProgressPercentage(res.data.data.percentage);

        if (res.data.data.courseCompleted) {
          setAlert({
            type: 'success',
            message: '🎉 Congratulations! You have completed 100% of this course! Your certificate has been unlocked.'
          });
          setCertificateData(res.data.data.certificate);
        }
      }
    } catch (err) {
      console.error('Toggle lesson error:', err);
    }
  };

  const handleAssignmentSubmit = async (e) => {
    e.preventDefault();
    if (!submissionFile && !submissionText) {
      setAlert({ type: 'error', message: 'Please provide either a submission URL or notes.' });
      return;
    }

    setSubmittingAssignment(true);
    try {
      const res = await assignmentService.submitAssignment({
        assignmentId: selectedAssignment._id,
        fileUrl: submissionFile,
        textContent: submissionText
      });

      if (res.data?.success) {
        setAlert({ type: 'success', message: 'Assignment submitted successfully to instructor.' });
        setSelectedAssignment(null);
        setSubmissionFile('');
        setSubmissionText('');
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to submit assignment.'
      });
    } finally {
      setSubmittingAssignment(false);
    }
  };

  // Convert standard YouTube links to embed links
  const getEmbedVideoUrl = (url) => {
    if (!url) return null;
    if (url.includes('youtube.com/watch?v=')) {
      const videoId = url.split('v=')[1]?.split('&')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    if (url.includes('youtu.be/')) {
      const videoId = url.split('youtu.be/')[1]?.split('?')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    return url;
  };

  if (loading) {
    return (
      <div className="app-layout">
        <Navbar />
        <LoadingSpinner fullScreen message="Loading classroom environment..." />
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Navbar />

      {/* Classroom Header Bar */}
      <div
        style={{
          backgroundColor: '#0f172a',
          color: '#ffffff',
          padding: '1rem 1.5rem',
          borderBottom: '1px solid #1e293b',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link to="/student/my-courses" className="btn btn-ghost btn-sm" style={{ color: '#94a3b8' }}>
            <ChevronLeft size={16} /> My Courses
          </Link>
          <div style={{ height: '24px', width: '1px', backgroundColor: '#334155' }} />
          <div>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#ffffff' }}>
              {course?.title}
            </h2>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Instructor: {course?.teacher?.name}</span>
          </div>
        </div>

        {/* Header Progress Counter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', minWidth: '220px' }}>
          <div style={{ flex: 1 }}>
            <ProgressBar percentage={progressPercentage} showLabel={true} />
          </div>

          {progressPercentage === 100 && (
            <Link to="/student/certificates" className="btn btn-success btn-sm">
              <Award size={16} /> View Certificate
            </Link>
          )}
        </div>
      </div>

      {/* 100% Certificate Celebration Banner */}
      {progressPercentage === 100 && (
        <div
          style={{
            backgroundColor: '#064e3b',
            color: '#a7f3d0',
            padding: '0.875rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.875rem',
            borderBottom: '1px solid #047857'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={18} color="#34d399" />
            <span><strong>Curriculum Mastered!</strong> You have achieved 100% course completion.</span>
          </div>
          <Link
            to="/student/certificates"
            style={{
              backgroundColor: '#10b981',
              color: '#ffffff',
              padding: '0.375rem 0.875rem',
              borderRadius: 'var(--radius-sm)',
              fontWeight: 700,
              fontSize: '0.8125rem'
            }}
          >
            Claim & Print Certificate
          </Link>
        </div>
      )}

      {/* Main Classroom Body Layout */}
      <div style={{ display: 'flex', flex: 1, minHeight: 'calc(100vh - 140px)' }}>
        {/* Left Syllabus Checklist Sidebar */}
        <div
          style={{
            width: '320px',
            backgroundColor: '#ffffff',
            borderRight: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            flexShrink: 0
          }}
        >
          <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', backgroundColor: '#f8fafc' }}>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={() => setActiveTab('lessons')}
                className={`btn btn-sm ${activeTab === 'lessons' ? 'btn-primary' : 'btn-ghost'}`}
                style={{ flex: 1 }}
              >
                Lessons ({lessons.length})
              </button>
              <button
                onClick={() => setActiveTab('assignments')}
                className={`btn btn-sm ${activeTab === 'assignments' ? 'btn-primary' : 'btn-ghost'}`}
                style={{ flex: 1 }}
              >
                Tasks ({assignments.length})
              </button>
              <button
                onClick={() => setActiveTab('quizzes')}
                className={`btn btn-sm ${activeTab === 'quizzes' ? 'btn-primary' : 'btn-ghost'}`}
                style={{ flex: 1 }}
              >
                Quizzes ({quizzes.length})
              </button>
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '0.5rem' }}>
            {activeTab === 'lessons' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                {lessons.map((lesson, idx) => {
                  const isDone = completedLessonIds.includes(lesson._id);
                  const isCurrent = currentLesson?._id === lesson._id;

                  return (
                    <div
                      key={lesson._id}
                      onClick={() => setCurrentLesson(lesson)}
                      style={{
                        padding: '0.75rem',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: isCurrent ? 'var(--primary-light)' : '#ffffff',
                        border: isCurrent ? '1px solid var(--primary)' : '1px solid transparent',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        transition: 'var(--transition)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', minWidth: 0 }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleLesson(lesson._id);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: isDone ? 'var(--success)' : 'var(--text-muted)',
                            display: 'flex',
                            padding: '2px'
                          }}
                          title={isDone ? 'Mark as incomplete' : 'Mark as completed'}
                        >
                          {isDone ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                        </button>
                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: '0.875rem',
                              fontWeight: isCurrent ? 700 : 500,
                              color: isCurrent ? 'var(--primary)' : 'var(--text-primary)',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis'
                            }}
                          >
                            {lesson.title}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {lesson.duration || '15 mins'}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === 'assignments' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {assignments.length === 0 ? (
                  <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    No assignments posted for this course yet.
                  </div>
                ) : (
                  assignments.map((a) => (
                    <div
                      key={a._id}
                      style={{
                        padding: '0.875rem',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-color)',
                        backgroundColor: '#ffffff'
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: '0.25rem' }}>{a.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                        Due: {new Date(a.dueDate).toLocaleDateString()} | {a.totalMarks} Marks
                      </div>
                      <button
                        onClick={() => setSelectedAssignment(a)}
                        className="btn btn-outline btn-sm"
                        style={{ width: '100%' }}
                      >
                        <Send size={14} /> Submit Solution
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'quizzes' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {quizzes.length === 0 ? (
                  <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    No quizzes created for this course yet.
                  </div>
                ) : (
                  quizzes.map((q) => (
                    <div
                      key={q._id}
                      style={{
                        padding: '0.875rem',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-color)',
                        backgroundColor: '#ffffff'
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: '0.25rem' }}>{q.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                        {q.questions?.length || 0} Questions | {q.totalMarks} Total Marks
                      </div>
                      <Link
                        to={`/student/quizzes?quizId=${q._id}`}
                        className="btn btn-primary btn-sm"
                        style={{ width: '100%' }}
                      >
                        <HelpCircle size={14} /> Start Quiz
                      </Link>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Classroom Viewer */}
        <div style={{ flex: 1, padding: '2rem', overflowY: 'auto', backgroundColor: 'var(--bg-main)' }}>
          {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

          {currentLesson ? (
            <div style={{ maxWidth: '900px', margin: '0 auto' }}>
              {/* Video Player Box */}
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  paddingTop: '56.25%', // 16:9 ratio
                  backgroundColor: '#000000',
                  borderRadius: 'var(--radius-lg)',
                  overflow: 'hidden',
                  boxShadow: 'var(--shadow-lg)',
                  marginBottom: '1.5rem'
                }}
              >
                <iframe
                  src={getEmbedVideoUrl(currentLesson.videoUrl)}
                  title={currentLesson.title}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    border: 'none'
                  }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>

              {/* Lesson Controls & Description */}
              <div className="card">
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '1rem' }}>
                  <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                      {currentLesson.title}
                    </h2>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      Duration: {currentLesson.duration || '15 mins'} | Lesson #{currentLesson.order}
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggleLesson(currentLesson._id)}
                    className={`btn ${completedLessonIds.includes(currentLesson._id) ? 'btn-success' : 'btn-outline'}`}
                  >
                    <CheckCircle2 size={18} />
                    {completedLessonIds.includes(currentLesson._id) ? 'Lesson Completed' : 'Mark as Completed'}
                  </button>
                </div>

                <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '1rem', marginTop: '1rem' }}>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Lesson Notes & Instructions</h4>
                  <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.9375rem' }}>
                    {currentLesson.description || 'No additional notes provided for this lesson.'}
                  </p>

                  {currentLesson.documentUrl && (
                    <div style={{ marginTop: '1.25rem' }}>
                      <a
                        href={currentLesson.documentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-secondary btn-sm"
                        style={{ display: 'inline-flex', gap: '0.5rem' }}
                      >
                        <ExternalLink size={16} /> Open Lesson Documentation & Resources
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
              <h3>No Lesson Selected</h3>
              <p style={{ color: 'var(--text-secondary)' }}>Select a lesson from the syllabus sidebar to begin.</p>
            </div>
          )}
        </div>
      </div>

      {/* Assignment Submission Modal */}
      {selectedAssignment && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedAssignment(null)}
          title={`Submit: ${selectedAssignment.title}`}
          footer={
            <>
              <button onClick={() => setSelectedAssignment(null)} className="btn btn-secondary">
                Cancel
              </button>
              <button
                onClick={handleAssignmentSubmit}
                disabled={submittingAssignment}
                className="btn btn-primary"
              >
                {submittingAssignment ? 'Submitting...' : 'Upload Submission'}
              </button>
            </>
          }
        >
          <div>
            <div style={{ marginBottom: '1rem', backgroundColor: '#f8fafc', padding: '0.875rem', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{selectedAssignment.description}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                Total Marks: {selectedAssignment.totalMarks} | Due: {new Date(selectedAssignment.dueDate).toLocaleDateString()}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Submission Link / Repository / Google Drive URL</label>
              <input
                type="url"
                placeholder="https://github.com/username/project or https://drive.google.com/..."
                value={submissionFile}
                onChange={(e) => setSubmissionFile(e.target.value)}
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Submission Notes & Comments</label>
              <textarea
                rows="4"
                placeholder="Describe your implementation, features completed, and testing notes..."
                value={submissionText}
                onChange={(e) => setSubmissionText(e.target.value)}
                className="form-control"
              />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default CourseLearn;
