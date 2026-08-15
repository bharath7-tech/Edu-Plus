import React, { useState, useEffect } from 'react';
import DashboardHeader from '../../components/DashboardHeader';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Alert from '../../components/Alert';
import ProgressBar from '../../components/ProgressBar';
import { enrollmentService } from '../../services/api';
import { Layers, Trash2, CheckCircle2, Search, User } from 'lucide-react';

const ManageEnrollments = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const fetchEnrollments = async () => {
    setLoading(true);
    try {
      const res = await enrollmentService.getAllEnrollmentsAdmin();
      if (res.data?.success) {
        setEnrollments(res.data.data);
      }
    } catch (err) {
      console.error('Error loading enrollments:', err);
      setAlert({ type: 'error', message: 'Could not load enrollment records.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEnrollment = async (id, studentName, courseTitle) => {
    if (!window.confirm(`Are you sure you want to cancel ${studentName}'s enrollment in "${courseTitle}"?`)) {
      return;
    }

    try {
      const res = await enrollmentService.deleteEnrollment(id);
      if (res.data?.success) {
        setAlert({ type: 'success', message: 'Enrollment deleted successfully.' });
        fetchEnrollments();
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to remove enrollment.'
      });
    }
  };

  const filteredEnrollments = enrollments.filter((e) =>
    (e.student?.name?.toLowerCase() || '').includes(search.toLowerCase()) ||
    (e.student?.email?.toLowerCase() || '').includes(search.toLowerCase()) ||
    (e.course?.title?.toLowerCase() || '').includes(search.toLowerCase())
  );

  if (loading && enrollments.length === 0) {
    return <LoadingSpinner fullScreen message="Loading system enrollment database..." />;
  }

  return (
    <div>
      <DashboardHeader
        title="Student Enrollments Registry"
        subtitle="Global audit log of student registrations, syllabus progress, and course completion states."
      />

      <div className="dashboard-content">
        {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

        {/* Search */}
        <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ position: 'relative', width: '100%', maxWidth: '380px' }}>
            <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search by student name, email, or course..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-control"
              style={{ paddingLeft: '2.25rem', fontSize: '0.875rem' }}
            />
          </div>
          <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            Total Registrations: <strong>{filteredEnrollments.length}</strong>
          </span>
        </div>

        {filteredEnrollments.length === 0 ? (
          <EmptyState
            icon={<Layers size={28} />}
            title="No enrollments recorded"
            description="When students enroll in courses, the records will appear in this registry."
          />
        ) : (
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Student Profile</th>
                  <th>Course Title</th>
                  <th>Instructor</th>
                  <th>Progress</th>
                  <th>Status</th>
                  <th>Enrolled Date</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEnrollments.map((enr) => {
                  const progressVal = enr.progress || 0;
                  const isCompleted = enr.completed || progressVal === 100;

                  return (
                    <tr key={enr._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                          <img
                            src={enr.student?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80'}
                            alt={enr.student?.name}
                            style={{ width: '34px', height: '34px', borderRadius: '50%', objectFit: 'cover' }}
                          />
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                              {enr.student?.name || 'Student'}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              {enr.student?.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {enr.course?.title || 'Academic Course'}
                      </td>

                      <td style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                        {enr.course?.teacher?.name || 'Faculty Member'}
                      </td>

                      <td style={{ minWidth: '130px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{ flex: 1 }}>
                            <ProgressBar percentage={progressVal} showLabel={false} height={6} />
                          </div>
                          <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>{progressVal}%</span>
                        </div>
                      </td>

                      <td>
                        <span className={`badge ${isCompleted ? 'badge-success' : 'badge-primary'}`}>
                          {isCompleted ? 'Completed' : 'In Progress'}
                        </span>
                      </td>

                      <td style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                        {new Date(enr.enrolledAt).toLocaleDateString()}
                      </td>

                      <td style={{ textAlign: 'right' }}>
                        <button
                          onClick={() => handleDeleteEnrollment(enr._id, enr.student?.name, enr.course?.title)}
                          className="btn btn-danger btn-sm btn-icon"
                          title="Unenroll / Cancel Enrollment"
                        >
                          <Trash2 size={15} />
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
    </div>
  );
};

export default ManageEnrollments;
