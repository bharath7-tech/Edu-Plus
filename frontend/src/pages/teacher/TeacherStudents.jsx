import React, { useState, useEffect } from 'react';
import DashboardHeader from '../../components/DashboardHeader';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { courseService, enrollmentService } from '../../services/api';
import { Users, Mail, Phone, Calendar, BookOpen } from 'lucide-react';

const TeacherStudents = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('all');
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeacherStudents();
  }, []);

  const fetchTeacherStudents = async () => {
    setLoading(true);
    try {
      const cRes = await courseService.getTeacherCourses();
      const teacherCourses = cRes.data?.data || [];
      setCourses(teacherCourses);

      let allEnrollments = [];
      for (const c of teacherCourses) {
        const eRes = await enrollmentService.getCourseEnrollments(c._id);
        if (eRes.data?.success) {
          allEnrollments = allEnrollments.concat(eRes.data.data);
        }
      }
      setEnrollments(allEnrollments);
    } catch (err) {
      console.error('Error loading students:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredEnrollments = selectedCourseId === 'all'
    ? enrollments
    : enrollments.filter((e) => e.course?._id === selectedCourseId || e.course === selectedCourseId);

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading student roster..." />;
  }

  return (
    <div>
      <DashboardHeader
        title="Enrolled Students Roster"
        subtitle="View students actively registered in your course offerings."
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Filter Course:</span>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="form-select"
              style={{ width: 'auto', padding: '0.375rem 2rem 0.375rem 0.75rem', fontSize: '0.875rem' }}
            >
              <option value="all">All Courses ({enrollments.length})</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>{c.title}</option>
              ))}
            </select>
          </div>
        }
      />

      <div className="dashboard-content">
        {filteredEnrollments.length === 0 ? (
          <EmptyState
            icon={<Users size={28} />}
            title="No students enrolled yet"
            description="When students register and enroll in your published courses, they will appear here."
          />
        ) : (
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Course Enrolled</th>
                  <th>Contact Email</th>
                  <th>Phone</th>
                  <th>Enrolled On</th>
                </tr>
              </thead>
              <tbody>
                {filteredEnrollments.map((enr) => (
                  <tr key={enr._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <img
                          src={enr.student?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80'}
                          alt={enr.student?.name}
                          style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                          {enr.student?.name || 'Student'}
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="badge badge-primary">{enr.course?.title || 'Course'}</span>
                    </td>

                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>
                      {enr.student?.email}
                    </td>

                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                      {enr.student?.phone || '—'}
                    </td>

                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                      {new Date(enr.enrolledAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherStudents;
