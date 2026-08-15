import React, { useState, useEffect } from 'react';
import DashboardHeader from '../../components/DashboardHeader';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Alert from '../../components/Alert';
import Modal from '../../components/Modal';
import { assignmentService, enrollmentService } from '../../services/api';
import { FileText, Send, CheckCircle2, Clock, MessageSquare, ExternalLink } from 'lucide-react';

const StudentAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  // Submit Modal
  const [activeAssignment, setActiveAssignment] = useState(null);
  const [fileUrl, setFileUrl] = useState('');
  const [textContent, setTextContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAssignmentsAndSubmissions();
  }, []);

  const fetchAssignmentsAndSubmissions = async () => {
    setLoading(true);
    try {
      // 1. Get student enrollments to extract enrolled course IDs
      const enrollRes = await enrollmentService.getMyEnrollments();
      const enrolledCourses = enrollRes.data?.data || [];

      // 2. Fetch assignments for each enrolled course
      let allAssignments = [];
      for (const enr of enrolledCourses) {
        if (enr.course?._id) {
          const aRes = await assignmentService.getAssignmentsByCourse(enr.course._id);
          if (aRes.data?.success) {
            allAssignments = allAssignments.concat(
              aRes.data.data.map((a) => ({ ...a, courseTitle: enr.course.title }))
            );
          }
        }
      }

      // 3. Fetch student's submissions
      const subRes = await assignmentService.getMySubmissions();
      const mySubs = subRes.data?.data || [];

      setAssignments(allAssignments);
      setSubmissions(mySubs);
    } catch (err) {
      console.error('Error fetching assignments:', err);
      setAlert({ type: 'error', message: 'Could not load assignments.' });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenSubmit = (assignment) => {
    const existing = submissions.find(
      (s) => s.assignment?._id === assignment._id || s.assignment === assignment._id
    );
    if (existing) {
      setFileUrl(existing.fileUrl || '');
      setTextContent(existing.textContent || '');
    } else {
      setFileUrl('');
      setTextContent('');
    }
    setActiveAssignment(assignment);
  };

  const handleSubmitAssignment = async (e) => {
    e.preventDefault();
    if (!fileUrl && !textContent) {
      setAlert({ type: 'error', message: 'Please provide either a solution URL or notes.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await assignmentService.submitAssignment({
        assignmentId: activeAssignment._id,
        fileUrl,
        textContent
      });

      if (res.data?.success) {
        setAlert({ type: 'success', message: 'Assignment submitted successfully!' });
        setActiveAssignment(null);
        fetchAssignmentsAndSubmissions();
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to submit assignment.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading assignments & submissions..." />;
  }

  return (
    <div>
      <DashboardHeader
        title="Assignments & Coursework"
        subtitle="Submit your project tasks, track grading deadlines, and review instructor feedback."
      />

      <div className="dashboard-content">
        {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

        {assignments.length === 0 ? (
          <EmptyState
            icon={<FileText size={28} />}
            title="No assignments found"
            description="Your enrolled courses do not have any pending assignments right now."
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {assignments.map((assignment) => {
              const submission = submissions.find(
                (s) => s.assignment?._id === assignment._id || s.assignment === assignment._id
              );
              const isGraded = submission?.status === 'graded';
              const isSubmitted = !!submission;

              return (
                <div key={assignment._id} className="card" style={{ padding: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <span className="badge badge-primary" style={{ marginBottom: '0.35rem' }}>
                        {assignment.courseTitle}
                      </span>
                      <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {assignment.title}
                      </h3>
                      <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                        <span>Total Marks: <strong>{assignment.totalMarks}</strong></span>
                        <span>•</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Clock size={14} /> Due: {new Date(assignment.dueDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div>
                      {isGraded ? (
                        <span className="badge badge-success" style={{ fontSize: '0.875rem', padding: '0.35rem 0.75rem' }}>
                          Graded: {submission.marks} / {assignment.totalMarks}
                        </span>
                      ) : isSubmitted ? (
                        <span className="badge badge-warning" style={{ fontSize: '0.875rem', padding: '0.35rem 0.75rem' }}>
                          Submitted (Awaiting Grade)
                        </span>
                      ) : (
                        <span className="badge badge-danger" style={{ fontSize: '0.875rem', padding: '0.35rem 0.75rem' }}>
                          Pending Submission
                        </span>
                      )}
                    </div>
                  </div>

                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                    {assignment.description}
                  </p>

                  {/* Submission Details & Feedback (if exists) */}
                  {submission && (
                    <div style={{ backgroundColor: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)', marginBottom: '1.25rem' }}>
                      <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                        Your Submission:
                      </div>
                      {submission.fileUrl && (
                        <div style={{ marginBottom: '0.35rem' }}>
                          <a
                            href={submission.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: 'var(--primary)', fontSize: '0.8125rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                          >
                            <ExternalLink size={14} /> {submission.fileUrl}
                          </a>
                        </div>
                      )}
                      {submission.textContent && (
                        <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                          "{submission.textContent}"
                        </div>
                      )}

                      {/* Instructor Feedback */}
                      {submission.feedback && (
                        <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px dashed var(--border-color)', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                          <MessageSquare size={16} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                          <div>
                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)' }}>Teacher Feedback:</span>
                            <p style={{ fontSize: '0.8125rem', color: 'var(--text-primary)', marginTop: '2px' }}>
                              {submission.feedback}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      onClick={() => handleOpenSubmit(assignment)}
                      className={`btn ${isSubmitted ? 'btn-outline' : 'btn-primary'} btn-sm`}
                    >
                      <Send size={14} /> {isSubmitted ? 'Update Submission' : 'Submit Assignment'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Submission Modal */}
      {activeAssignment && (
        <Modal
          isOpen={true}
          onClose={() => setActiveAssignment(null)}
          title={`Submit: ${activeAssignment.title}`}
          footer={
            <>
              <button onClick={() => setActiveAssignment(null)} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={handleSubmitAssignment} disabled={submitting} className="btn btn-primary">
                {submitting ? 'Submitting...' : 'Upload & Submit'}
              </button>
            </>
          }
        >
          <div>
            <div className="form-group">
              <label className="form-label">Submission Link (GitHub, Google Drive, or File URL)</label>
              <input
                type="url"
                placeholder="https://github.com/your-username/repo-name"
                value={fileUrl}
                onChange={(e) => setFileUrl(e.target.value)}
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Solution Notes & Implementation Comments</label>
              <textarea
                rows="4"
                placeholder="Explain the solution details, dependencies used, and testing results..."
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                className="form-control"
              />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default StudentAssignments;
