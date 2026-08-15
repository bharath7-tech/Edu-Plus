import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import DashboardHeader from '../../components/DashboardHeader';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Alert from '../../components/Alert';
import { quizService, enrollmentService } from '../../services/api';
import { HelpCircle, Clock, CheckCircle2, XCircle, ArrowRight, RotateCcw, Award } from 'lucide-react';

const StudentQuizzes = () => {
  const [searchParams] = useSearchParams();
  const directQuizId = searchParams.get('quizId');

  const [quizzes, setQuizzes] = useState([]);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // { [questionIdx]: selectedOptionIdx }
  const [quizResult, setQuizResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    fetchAvailableQuizzes();
  }, [directQuizId]);

  const fetchAvailableQuizzes = async () => {
    setLoading(true);
    try {
      const enrollRes = await enrollmentService.getMyEnrollments();
      const enrolledCourses = enrollRes.data?.data || [];

      let allQuizzes = [];
      for (const enr of enrolledCourses) {
        if (enr.course?._id) {
          const qRes = await quizService.getQuizzesByCourse(enr.course._id);
          if (qRes.data?.success) {
            allQuizzes = allQuizzes.concat(
              qRes.data.data.map((q) => ({ ...q, courseTitle: enr.course.title }))
            );
          }
        }
      }

      setQuizzes(allQuizzes);

      // If redirected with direct quizId
      if (directQuizId) {
        const target = allQuizzes.find((q) => q._id === directQuizId);
        if (target) {
          startQuiz(target);
        } else {
          // Fetch directly
          const single = await quizService.getQuizById(directQuizId);
          if (single.data?.success) {
            startQuiz(single.data.data);
          }
        }
      }
    } catch (err) {
      console.error('Failed to load quizzes:', err);
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = (quiz) => {
    setActiveQuiz(quiz);
    setSelectedAnswers({});
    setQuizResult(null);
    setAlert(null);
  };

  const handleOptionSelect = (qIdx, optIdx) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [qIdx]: optIdx
    }));
  };

  const handleSubmitQuiz = async () => {
    if (!activeQuiz) return;

    // Build answers payload array: [{ questionIndex: idx, selectedOption: optIdx }]
    const answersPayload = activeQuiz.questions.map((q, idx) => ({
      questionIndex: idx,
      selectedOption: selectedAnswers[idx] !== undefined ? selectedAnswers[idx] : null
    }));

    setSubmitting(true);
    try {
      const res = await quizService.submitQuiz(activeQuiz._id, answersPayload);
      if (res.data?.success) {
        setQuizResult(res.data.data);
        setAlert({
          type: 'success',
          message: `Quiz completed! You scored ${res.data.data.score}/${res.data.data.totalMarks} (${res.data.data.percentage}%).`
        });
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Error evaluating quiz. Please try again.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading course quizzes..." />;
  }

  // Quiz Taking Screen
  if (activeQuiz) {
    return (
      <div>
        <DashboardHeader
          title={activeQuiz.title}
          subtitle={`Course: ${activeQuiz.courseTitle || 'Curriculum'} | Total Questions: ${activeQuiz.questions?.length} | Marks: ${activeQuiz.totalMarks}`}
          actions={
            <button
              onClick={() => setActiveQuiz(null)}
              className="btn btn-secondary btn-sm"
            >
              Exit Quiz
            </button>
          }
        />

        <div className="dashboard-content" style={{ maxWidth: '850px', margin: '0 auto' }}>
          {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

          {/* Results Summary Card if Submitted */}
          {quizResult ? (
            <div className="card" style={{ marginBottom: '2rem', textAlign: 'center', padding: '2.5rem' }}>
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  backgroundColor: quizResult.percentage >= 70 ? 'var(--success-light)' : 'var(--warning-light)',
                  color: quizResult.percentage >= 70 ? 'var(--success)' : 'var(--warning)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1rem'
                }}
              >
                <Award size={32} />
              </div>

              <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                {quizResult.percentage >= 70 ? 'Great Job! Quiz Passed! 🎉' : 'Quiz Completed'}
              </h2>

              <div style={{ fontSize: '3rem', fontWeight: 800, color: quizResult.percentage >= 70 ? 'var(--success)' : 'var(--primary)', margin: '0.5rem 0' }}>
                {quizResult.score} / {quizResult.totalMarks}
              </div>

              <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '1.5rem' }}>
                Overall Accuracy: <strong>{quizResult.percentage}%</strong>
              </p>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                <button
                  onClick={() => startQuiz(activeQuiz)}
                  className="btn btn-secondary"
                  style={{ display: 'flex', gap: '0.5rem' }}
                >
                  <RotateCcw size={16} /> Retake Quiz
                </button>
                <Link to="/student/results" className="btn btn-primary">
                  View Results History <ArrowRight size={16} />
                </Link>
              </div>

              {/* Question-by-Question Review */}
              <div style={{ textAlign: 'left', marginTop: '2.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1rem' }}>
                  Question Breakdown & Evaluation
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {quizResult.answers?.map((ans, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '1rem',
                        borderRadius: 'var(--radius-md)',
                        border: `1px solid ${ans.isCorrect ? 'var(--success-border)' : 'var(--danger-border)'}`,
                        backgroundColor: ans.isCorrect ? 'var(--success-light)' : 'var(--danger-light)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-primary)' }}>
                        {ans.isCorrect ? (
                          <CheckCircle2 size={18} color="var(--success)" />
                        ) : (
                          <XCircle size={18} color="var(--danger)" />
                        )}
                        <span>Q{idx + 1}: {ans.questionText}</span>
                      </div>

                      <div style={{ marginTop: '0.5rem', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                        <div>
                          Your answer:{' '}
                          <strong>
                            {ans.selectedOption !== null && activeQuiz.questions[idx]?.options[ans.selectedOption]
                              ? activeQuiz.questions[idx].options[ans.selectedOption]
                              : 'Not Answered'}
                          </strong>
                        </div>
                        {!ans.isCorrect && (
                          <div style={{ color: '#065f46', marginTop: '2px' }}>
                            Correct answer:{' '}
                            <strong>{activeQuiz.questions[idx]?.options[ans.correctOption]}</strong>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Active Quiz Questions Form */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {activeQuiz.questions?.map((q, qIdx) => (
                <div key={qIdx} className="card" style={{ padding: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      Question {qIdx + 1} of {activeQuiz.questions.length}
                    </h3>
                    <span className="badge badge-primary">{q.marks || 5} Marks</span>
                  </div>

                  <p style={{ fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '1.25rem', fontWeight: 500 }}>
                    {q.questionText}
                  </p>

                  {/* Options Radio List */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {q.options?.map((opt, optIdx) => {
                      const isSelected = selectedAnswers[qIdx] === optIdx;
                      return (
                        <div
                          key={optIdx}
                          onClick={() => handleOptionSelect(qIdx, optIdx)}
                          style={{
                            padding: '0.875rem 1rem',
                            borderRadius: 'var(--radius-md)',
                            border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                            backgroundColor: isSelected ? 'var(--primary-light)' : '#ffffff',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            transition: 'var(--transition)'
                          }}
                        >
                          <div
                            style={{
                              width: '18px',
                              height: '18px',
                              borderRadius: '50%',
                              border: isSelected ? '5px solid var(--primary)' : '2px solid var(--border-color)',
                              backgroundColor: '#ffffff'
                            }}
                          />
                          <span style={{ fontSize: '0.9375rem', color: 'var(--text-primary)', fontWeight: isSelected ? 600 : 400 }}>
                            {opt}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Submit Quiz Action */}
              <div className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  Questions Answered:{' '}
                  <strong>
                    {Object.keys(selectedAnswers).length} / {activeQuiz.questions.length}
                  </strong>
                </div>

                <button
                  onClick={handleSubmitQuiz}
                  disabled={submitting || Object.keys(selectedAnswers).length === 0}
                  className="btn btn-primary btn-lg"
                >
                  {submitting ? 'Evaluating Responses...' : 'Submit Quiz for Grading'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Quizzes Directory List
  return (
    <div>
      <DashboardHeader
        title="Interactive Quizzes"
        subtitle="Evaluate your knowledge retention with automatic scoring and detailed question reviews."
      />

      <div className="dashboard-content">
        {quizzes.length === 0 ? (
          <EmptyState
            icon={<HelpCircle size={28} />}
            title="No quizzes available"
            description="Your enrolled courses do not have any published quizzes right now."
          />
        ) : (
          <div className="grid grid-cols-2">
            {quizzes.map((quiz) => (
              <div key={quiz._id} className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <span className="badge badge-primary" style={{ marginBottom: '0.5rem' }}>
                    {quiz.courseTitle}
                  </span>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                    {quiz.title}
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1.25rem', lineHeight: 1.5 }}>
                    {quiz.description || 'Test your understanding of the concepts covered in this curriculum.'}
                  </p>

                  <div style={{ display: 'flex', gap: '1.25rem', fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <HelpCircle size={16} /> {quiz.questions?.length || 0} Questions
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Award size={16} /> {quiz.totalMarks} Total Marks
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={16} /> {quiz.timeLimitMinutes || 15} Mins
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => startQuiz(quiz)}
                  className="btn btn-primary"
                  style={{ width: '100%', display: 'flex', gap: '0.5rem' }}
                >
                  <HelpCircle size={16} /> Take Quiz Now
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentQuizzes;
