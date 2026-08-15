import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import DashboardHeader from '../../components/DashboardHeader';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Alert from '../../components/Alert';
import Modal from '../../components/Modal';
import { courseService, quizService } from '../../services/api';
import {
  HelpCircle,
  PlusCircle,
  Trash2,
  Edit,
  CheckCircle2,
  Award,
  Clock,
  Plus,
  Minus,
  Save,
  Users
} from 'lucide-react';

const QuizManager = () => {
  const [searchParams] = useSearchParams();
  const filterCourseId = searchParams.get('courseId');

  const [courses, setCourses] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  // Quiz Builder Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [quizForm, setQuizForm] = useState({
    course: '',
    title: '',
    description: '',
    timeLimitMinutes: 15,
    questions: [
      {
        questionText: '',
        options: ['', ''],
        correctAnswer: 0,
        marks: 5
      }
    ]
  });
  const [savingQuiz, setSavingQuiz] = useState(false);

  // Results View Modal State
  const [resultsModalOpen, setResultsModalOpen] = useState(false);
  const [viewingQuizTitle, setViewingQuizTitle] = useState('');
  const [quizStudentResults, setQuizStudentResults] = useState([]);
  const [loadingResults, setLoadingResults] = useState(false);

  // Delete State
  const [quizToDelete, setQuizToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchTeacherQuizzes();
  }, [filterCourseId]);

  const fetchTeacherQuizzes = async () => {
    setLoading(true);
    try {
      const cRes = await courseService.getTeacherCourses();
      const teacherCourses = cRes.data?.data || [];
      setCourses(teacherCourses);

      let allQuizzes = [];
      for (const c of teacherCourses) {
        if (!filterCourseId || c._id === filterCourseId) {
          const qRes = await quizService.getQuizzesByCourse(c._id);
          if (qRes.data?.success) {
            allQuizzes = allQuizzes.concat(
              qRes.data.data.map((q) => ({ ...q, courseTitle: c.title }))
            );
          }
        }
      }
      setQuizzes(allQuizzes);
    } catch (err) {
      console.error('Error fetching quizzes:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddQuiz = () => {
    setEditingQuiz(null);
    setQuizForm({
      course: filterCourseId || (courses.length > 0 ? courses[0]._id : ''),
      title: '',
      description: '',
      timeLimitMinutes: 15,
      questions: [
        {
          questionText: '',
          options: ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
          correctAnswer: 0,
          marks: 5
        }
      ]
    });
    setModalOpen(true);
  };

  const handleOpenEditQuiz = (quiz) => {
    setEditingQuiz(quiz);
    setQuizForm({
      course: quiz.course?._id || quiz.course,
      title: quiz.title,
      description: quiz.description,
      timeLimitMinutes: quiz.timeLimitMinutes || 15,
      questions: quiz.questions && quiz.questions.length > 0 ? quiz.questions : [
        {
          questionText: '',
          options: ['Option 1', 'Option 2'],
          correctAnswer: 0,
          marks: 5
        }
      ]
    });
    setModalOpen(true);
  };

  // Question manipulation helpers
  const handleAddQuestion = () => {
    setQuizForm({
      ...quizForm,
      questions: [
        ...quizForm.questions,
        {
          questionText: '',
          options: ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
          correctAnswer: 0,
          marks: 5
        }
      ]
    });
  };

  const handleRemoveQuestion = (idx) => {
    if (quizForm.questions.length <= 1) return;
    const updated = [...quizForm.questions];
    updated.splice(idx, 1);
    setQuizForm({ ...quizForm, questions: updated });
  };

  const handleQuestionTextChange = (idx, text) => {
    const updated = [...quizForm.questions];
    updated[idx].questionText = text;
    setQuizForm({ ...quizForm, questions: updated });
  };

  const handleMarksChange = (idx, marks) => {
    const updated = [...quizForm.questions];
    updated[idx].marks = Number(marks);
    setQuizForm({ ...quizForm, questions: updated });
  };

  const handleOptionChange = (qIdx, optIdx, val) => {
    const updated = [...quizForm.questions];
    updated[qIdx].options[optIdx] = val;
    setQuizForm({ ...quizForm, questions: updated });
  };

  const handleAddOption = (qIdx) => {
    const updated = [...quizForm.questions];
    updated[qIdx].options.push(`Option ${updated[qIdx].options.length + 1}`);
    setQuizForm({ ...quizForm, questions: updated });
  };

  const handleRemoveOption = (qIdx, optIdx) => {
    const updated = [...quizForm.questions];
    if (updated[qIdx].options.length <= 2) return;
    updated[qIdx].options.splice(optIdx, 1);
    if (updated[qIdx].correctAnswer >= updated[qIdx].options.length) {
      updated[qIdx].correctAnswer = 0;
    }
    setQuizForm({ ...quizForm, questions: updated });
  };

  const handleSetCorrectAnswer = (qIdx, optIdx) => {
    const updated = [...quizForm.questions];
    updated[qIdx].correctAnswer = optIdx;
    setQuizForm({ ...quizForm, questions: updated });
  };

  const handleSaveQuiz = async (e) => {
    e.preventDefault();
    if (!quizForm.course || !quizForm.title) {
      setAlert({ type: 'error', message: 'Please select a course and enter quiz title.' });
      return;
    }

    for (let i = 0; i < quizForm.questions.length; i++) {
      if (!quizForm.questions[i].questionText.trim()) {
        setAlert({ type: 'error', message: `Please enter question text for Question #${i + 1}.` });
        return;
      }
    }

    setSavingQuiz(true);
    try {
      if (editingQuiz) {
        const res = await quizService.updateQuiz(editingQuiz._id, quizForm);
        if (res.data?.success) {
          setAlert({ type: 'success', message: 'Quiz updated successfully!' });
        }
      } else {
        const res = await quizService.createQuiz(quizForm);
        if (res.data?.success) {
          setAlert({ type: 'success', message: 'Quiz created and published to enrolled students!' });
        }
      }
      setModalOpen(false);
      fetchTeacherQuizzes();
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to save quiz.'
      });
    } finally {
      setSavingQuiz(false);
    }
  };

  const handleDeleteQuiz = async () => {
    if (!quizToDelete) return;
    setDeleting(true);
    try {
      const res = await quizService.deleteQuiz(quizToDelete._id);
      if (res.data?.success) {
        setAlert({ type: 'success', message: 'Quiz deleted successfully.' });
        setQuizToDelete(null);
        fetchTeacherQuizzes();
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete quiz.'
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleViewResults = async (quiz) => {
    setViewingQuizTitle(quiz.title);
    setResultsModalOpen(true);
    setLoadingResults(true);
    try {
      const res = await quizService.getQuizResults(quiz._id);
      if (res.data?.success) {
        setQuizStudentResults(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching quiz results:', err);
    } finally {
      setLoadingResults(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading quiz manager..." />;
  }

  return (
    <div>
      <DashboardHeader
        title="Interactive Quiz Builder"
        subtitle="Build multiple-choice tests with automatic server grading and real-time result tracking."
        actions={
          <button onClick={handleOpenAddQuiz} className="btn btn-primary btn-sm">
            <PlusCircle size={16} /> Create New Quiz
          </button>
        }
      />

      <div className="dashboard-content">
        {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

        {quizzes.length === 0 ? (
          <EmptyState
            icon={<HelpCircle size={28} />}
            title="No quizzes created yet"
            description="Create interactive tests with custom multiple-choice options and automatic grading."
            action={
              <button onClick={handleOpenAddQuiz} className="btn btn-primary btn-sm">
                <PlusCircle size={16} /> Create First Quiz
              </button>
            }
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {quizzes.map((quiz) => (
              <div
                key={quiz._id}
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
                    {quiz.courseTitle}
                  </span>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {quiz.title}
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: '0.25rem 0 0.75rem', lineHeight: 1.5 }}>
                    {quiz.description || 'Interactive assessment quiz.'}
                  </p>

                  <div style={{ display: 'flex', gap: '1.25rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <HelpCircle size={14} /> {quiz.questions?.length || 0} Questions
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Award size={14} /> Total Marks: {quiz.totalMarks}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={14} /> Time Limit: {quiz.timeLimitMinutes || 15} Mins
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => handleViewResults(quiz)}
                    className="btn btn-secondary btn-sm"
                    style={{ display: 'flex', gap: '0.35rem' }}
                  >
                    <Users size={15} /> Student Results
                  </button>

                  <button
                    onClick={() => handleOpenEditQuiz(quiz)}
                    className="btn btn-outline btn-sm btn-icon"
                    title="Edit Quiz"
                  >
                    <Edit size={16} />
                  </button>

                  <button
                    onClick={() => setQuizToDelete(quiz)}
                    className="btn btn-danger btn-sm btn-icon"
                    title="Delete Quiz"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quiz Builder / Editor Modal */}
      {modalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setModalOpen(false)}
          maxWidth="750px"
          title={editingQuiz ? `Edit: ${editingQuiz.title}` : 'Create Interactive Quiz'}
          footer={
            <>
              <button onClick={() => setModalOpen(false)} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={handleSaveQuiz} disabled={savingQuiz} className="btn btn-primary">
                {savingQuiz ? 'Saving...' : 'Save & Publish Quiz'}
              </button>
            </>
          }
        >
          <form onSubmit={handleSaveQuiz}>
            <div className="form-group">
              <label className="form-label">Course *</label>
              <select
                value={quizForm.course}
                onChange={(e) => setQuizForm({ ...quizForm, course: e.target.value })}
                className="form-select"
                required
              >
                <option value="">-- Select Course --</option>
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>{c.title}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Quiz Title *</label>
              <input
                type="text"
                placeholder="e.g. Module 1: Comprehensive Assessment Quiz"
                value={quizForm.title}
                onChange={(e) => setQuizForm({ ...quizForm, title: e.target.value })}
                className="form-control"
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Description / Instructions</label>
                <input
                  type="text"
                  placeholder="e.g. Test your mastery of fundamental components..."
                  value={quizForm.description}
                  onChange={(e) => setQuizForm({ ...quizForm, description: e.target.value })}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Time Limit (Minutes)</label>
                <input
                  type="number"
                  min="1"
                  value={quizForm.timeLimitMinutes}
                  onChange={(e) => setQuizForm({ ...quizForm, timeLimitMinutes: Number(e.target.value) })}
                  className="form-control"
                />
              </div>
            </div>

            {/* Questions List Section */}
            <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>Questions ({quizForm.questions.length})</h4>
                <button
                  type="button"
                  onClick={handleAddQuestion}
                  className="btn btn-outline btn-sm"
                  style={{ display: 'flex', gap: '0.35rem' }}
                >
                  <Plus size={14} /> Add Another Question
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {quizForm.questions.map((q, qIdx) => (
                  <div
                    key={qIdx}
                    style={{
                      padding: '1.25rem',
                      backgroundColor: '#f8fafc',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-color)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--primary)' }}>
                        Question #{qIdx + 1}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Marks:</span>
                        <input
                          type="number"
                          min="1"
                          style={{ width: '60px', padding: '2px 6px', fontSize: '0.8125rem' }}
                          value={q.marks}
                          onChange={(e) => handleMarksChange(qIdx, e.target.value)}
                          className="form-control"
                        />
                        {quizForm.questions.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveQuestion(qIdx)}
                            className="btn btn-danger btn-sm btn-icon"
                            title="Remove Question"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="form-group">
                      <input
                        type="text"
                        placeholder="Enter question text here..."
                        value={q.questionText}
                        onChange={(e) => handleQuestionTextChange(qIdx, e.target.value)}
                        className="form-control"
                        required
                      />
                    </div>

                    {/* Options */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <label className="form-label" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        Select the radio button next to the <strong>CORRECT ANSWER</strong>:
                      </label>

                      {q.options.map((opt, optIdx) => (
                        <div key={optIdx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <input
                            type="radio"
                            name={`correctAnswer_${qIdx}`}
                            checked={q.correctAnswer === optIdx}
                            onChange={() => handleSetCorrectAnswer(qIdx, optIdx)}
                            style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                            title="Mark as correct option"
                          />
                          <input
                            type="text"
                            placeholder={`Option ${optIdx + 1}`}
                            value={opt}
                            onChange={(e) => handleOptionChange(qIdx, optIdx, e.target.value)}
                            className="form-control"
                            style={{ flex: 1, padding: '0.375rem 0.75rem', fontSize: '0.875rem' }}
                            required
                          />
                          {q.options.length > 2 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveOption(qIdx, optIdx)}
                              className="btn btn-ghost btn-sm btn-icon"
                              title="Delete option"
                            >
                              <Minus size={14} />
                            </button>
                          )}
                        </div>
                      ))}

                      {q.options.length < 6 && (
                        <button
                          type="button"
                          onClick={() => handleAddOption(qIdx)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--primary)',
                            fontSize: '0.75rem',
                            cursor: 'pointer',
                            textAlign: 'left',
                            fontWeight: 600,
                            marginTop: '4px'
                          }}
                        >
                          + Add another option
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </form>
        </Modal>
      )}

      {/* View Student Results Modal */}
      {resultsModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setResultsModalOpen(false)}
          maxWidth="700px"
          title={`Results: ${viewingQuizTitle}`}
          footer={
            <button onClick={() => setResultsModalOpen(false)} className="btn btn-secondary">
              Close
            </button>
          }
        >
          {loadingResults ? (
            <LoadingSpinner message="Fetching student scores..." />
          ) : quizStudentResults.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              No students have taken this quiz yet.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Score</th>
                    <th>Percentage</th>
                    <th>Date Taken</th>
                  </tr>
                </thead>
                <tbody>
                  {quizStudentResults.map((r) => (
                    <tr key={r._id}>
                      <td style={{ fontWeight: 600 }}>{r.student?.name || 'Student'}</td>
                      <td>{r.score} / {r.totalMarks}</td>
                      <td>
                        <span className={`badge ${r.percentage >= 70 ? 'badge-success' : 'badge-warning'}`}>
                          {r.percentage}%
                        </span>
                      </td>
                      <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {new Date(r.completedAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {quizToDelete && (
        <Modal
          isOpen={true}
          onClose={() => setQuizToDelete(null)}
          title="Delete Quiz"
          footer={
            <>
              <button onClick={() => setQuizToDelete(null)} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={handleDeleteQuiz} disabled={deleting} className="btn btn-danger">
                {deleting ? 'Deleting...' : 'Delete Quiz'}
              </button>
            </>
          }
        >
          <p style={{ color: 'var(--text-secondary)' }}>
            Are you sure you want to delete <strong>"{quizToDelete.title}"</strong>?
            All past student results for this quiz will also be purged.
          </p>
        </Modal>
      )}
    </div>
  );
};

export default QuizManager;
