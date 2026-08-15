import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import DashboardHeader from '../../components/DashboardHeader';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Alert from '../../components/Alert';
import Modal from '../../components/Modal';
import { assignmentService } from '../../services/api';
import {
  FileText,
  ExternalLink,
  CheckSquare,
  ArrowLeft,
  Award,
  Clock,
  User,
  MessageSquare
} from 'lucide-react';

const SubmissionsGrade = () => {
  const { assignmentId } = useParams();

  const [assignment, setAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  // Grade Modal State
  const [selectedSub, setSelectedSub] = useState(null);
  const [marks, setMarks] = useState('');
  const [feedback, setFeedback] = useState('');
  const [savingGrade, setSavingGrade] = useState(false);

  useEffect(() => {
    fetchSubmissions();
  }, [assignmentId]);

  const fetchSubmissions = async () => {
    setLoading(true);
    try {
      const [aRes, sRes] = await Promise.all([
        assignmentService.getAssignmentById(assignmentId),
        assignmentService.getSubmissionsByAssignment(assignmentId)
      ]);

      if (aRes.data?.success) {
        setAssignment(aRes.data.data);
      }
      if (sRes.data?.success) {
        setSubmissions(sRes.data.data);
      }
    } catch (err) {
      console.error('Error fetching submissions:', err);
      setAlert({ type: 'error', message: 'Could not load assignment submissions.' });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenGradeModal = (sub) => {
    setSelectedSub(sub);
    setMarks(sub.marks !== null ? sub.marks : '');
    setFeedback(sub.feedback || '');
  };

  const handleSaveGrade = async (e) => {
    e.preventDefault();
    if (marks === '') {
      setAlert({ type: 'error', message: 'Please enter marks awarded.' });
      return;
    }

    if (Number(marks) > (assignment?.totalMarks || 100)) {
      setAlert({ type: 'error', message: `Marks cannot exceed ${assignment?.totalMarks}.` });
      return;
    }

    setSavingGrade(true);
    try {
      const res = await assignmentService.gradeSubmission(selectedSub._id, {
        marks: Number(marks),
        feedback
      });

      if (res.data?.success) {
        setAlert({ type: 'success', message: 'Student submission graded & feedback sent!' });
        setSelectedSub(null);
        fetchSubmissions();
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to grade submission.'
      });
    } finally {
      setSavingGrade(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading student submissions..." />;
  }

  return (
    <div>
      <DashboardHeader
        title={`Grading: ${assignment?.title || 'Assignment'}`}
        subtitle={`Course: ${assignment?.course?.title} | Total Marks: ${assignment?.totalMarks} | Due: ${new Date(assignment?.dueDate).toLocaleDateString()}`}
        actions={
          <Link to="/teacher/assignments" className="btn btn-secondary btn-sm">
            <ArrowLeft size={16} /> All Assignments
          </Link>
        }
      />

      <div className="dashboard-content">
        {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

        {submissions.length === 0 ? (
          <EmptyState
            icon={<FileText size={28} />}
            title="No submissions received yet"
            description="Enrolled students have not submitted their solutions for this assignment yet."
          />
        ) : (
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Submitted At</th>
                  <th>Solution Link / Content</th>
                  <th>Score Awarded</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((sub) => {
                  const isGraded = sub.status === 'graded';
                  return (
                    <tr key={sub._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                          <img
                            src={sub.student?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80'}
                            alt={sub.student?.name}
                            style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                          />
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{sub.student?.name}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{sub.student?.email}</div>
                          </div>
                        </div>
                      </td>

                      <td style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                        {new Date(sub.submittedAt).toLocaleString()}
                      </td>

                      <td>
                        {sub.fileUrl && (
                          <div style={{ marginBottom: '4px' }}>
                            <a
                              href={sub.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              style={{ color: 'var(--primary)', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                            >
                              <ExternalLink size={14} /> Open Solution URL
                            </a>
                          </div>
                        )}
                        {sub.textContent && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', maxWidth: '250px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            "{sub.textContent}"
                          </div>
                        )}
                      </td>

                      <td style={{ fontWeight: 700 }}>
                        {isGraded ? `${sub.marks} / ${assignment?.totalMarks}` : '—'}
                      </td>

                      <td>
                        <span className={`badge ${isGraded ? 'badge-success' : 'badge-warning'}`}>
                          {isGraded ? 'Graded' : 'Awaiting Review'}
                        </span>
                      </td>

                      <td style={{ textAlign: 'right' }}>
                        <button
                          onClick={() => handleOpenGradeModal(sub)}
                          className="btn btn-primary btn-sm"
                          style={{ display: 'inline-flex', gap: '0.35rem' }}
                        >
                          <CheckSquare size={14} /> {isGraded ? 'Update Grade' : 'Grade Submission'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Grade Submission Modal */}
      {selectedSub && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedSub(null)}
          title={`Grade: ${selectedSub.student?.name}`}
          footer={
            <>
              <button onClick={() => setSelectedSub(null)} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={handleSaveGrade} disabled={savingGrade} className="btn btn-primary">
                {savingGrade ? 'Saving Grade...' : 'Publish Grade & Feedback'}
              </button>
            </>
          }
        >
          <form onSubmit={handleSaveGrade}>
            {/* Student's Submission Preview */}
            <div style={{ backgroundColor: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', marginBottom: '1.25rem' }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                Student Submission Link:
              </div>
              {selectedSub.fileUrl ? (
                <a
                  href={selectedSub.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: 'var(--primary)', fontSize: '0.8125rem', display: 'inline-flex', alignItems: 'center', gap: '4px', wordBreak: 'break-all' }}
                >
                  <ExternalLink size={14} /> {selectedSub.fileUrl}
                </a>
              ) : (
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>No external link provided</span>
              )}

              {selectedSub.textContent && (
                <div style={{ marginTop: '0.75rem', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                  <strong>Student Notes:</strong> "{selectedSub.textContent}"
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Marks Awarded (out of {assignment?.totalMarks}) *</label>
              <input
                type="number"
                min="0"
                max={assignment?.totalMarks || 100}
                placeholder={`0 - ${assignment?.totalMarks}`}
                value={marks}
                onChange={(e) => setMarks(e.target.value)}
                className="form-control"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Teacher Feedback & Evaluation Comments</label>
              <textarea
                rows="4"
                placeholder="Give constructive feedback on code quality, testing, and strengths..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="form-control"
              />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default SubmissionsGrade;
