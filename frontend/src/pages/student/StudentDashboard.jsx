import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardHeader from '../../components/DashboardHeader';
import StatCard from '../../components/StatCard';
import ProgressBar from '../../components/ProgressBar';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { reportService, enrollmentService } from '../../services/api';
import {
  BookOpen,
  CheckCircle,
  HelpCircle,
  FileText,
  PlayCircle,
  Clock,
  Award,
  ArrowRight,
  TrendingUp
} from 'lucide-react';

const StudentDashboard = () => {
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [reportRes, enrollRes] = await Promise.all([
        reportService.getStudentStats(),
        enrollmentService.getMyEnrollments()
      ]);

      if (reportRes.data?.success) {
        setStats(reportRes.data.data);
      }

      if (enrollRes.data?.success) {
        setEnrolledCourses(enrollRes.data.data);
      }
    } catch (err) {
      console.error('Failed to load student dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading student dashboard metrics..." />;
  }

  const summary = stats?.summary || {
    totalEnrolled: 0,
    completedCourses: 0,
    avgQuizScore: 0,
    pendingAssignments: 0
  };

  return (
    <div>
      <DashboardHeader
        title={`Welcome back, ${user?.name || 'Student'}! 👋`}
        subtitle="Here is your learning summary, current progress, and upcoming tasks."
        actions={
          <Link to="/courses" className="btn btn-primary btn-sm">
            <BookOpen size={16} /> Explore More Courses
          </Link>
        }
      />

      <div className="dashboard-content">
        {/* KPI Stat Cards Grid */}
        <div className="grid grid-cols-4" style={{ marginBottom: '2rem' }}>
          <StatCard
            title="Enrolled Courses"
            value={summary.totalEnrolled}
            icon={<BookOpen size={24} />}
            color="var(--primary)"
            bgTint="var(--primary-light)"
          />
          <StatCard
            title="Completed Courses"
            value={summary.completedCourses}
            icon={<CheckCircle size={24} />}
            color="var(--success)"
            bgTint="var(--success-light)"
          />
          <StatCard
            title="Average Quiz Score"
            value={`${summary.avgQuizScore}%`}
            icon={<TrendingUp size={24} />}
            color="var(--warning)"
            bgTint="var(--warning-light)"
          />
          <StatCard
            title="Pending Assignments"
            value={summary.pendingAssignments}
            icon={<FileText size={24} />}
            color="var(--danger)"
            bgTint="var(--danger-light)"
          />
        </div>

        {/* Main Grid: Current Courses & Tasks */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
          {/* Active Courses Progress */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">In-Progress Courses</h3>
              <Link to="/student/my-courses" className="btn btn-ghost btn-sm" style={{ color: 'var(--primary)' }}>
                View All <ArrowRight size={14} />
              </Link>
            </div>

            {enrolledCourses.length === 0 ? (
              <EmptyState
                icon={<BookOpen size={28} />}
                title="No active enrollments"
                description="You haven't enrolled in any courses yet. Explore the catalog to get started!"
                action={
                  <Link to="/courses" className="btn btn-primary btn-sm">
                    Browse Courses
                  </Link>
                }
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {enrolledCourses.slice(0, 3).map((item) => {
                  const course = item.course;
                  if (!course) return null;
                  const progress = item.progressDetails?.percentage || item.progress || 0;

                  return (
                    <div
                      key={item._id}
                      style={{
                        padding: '1rem',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-md)',
                        display: 'flex',
                        gap: '1rem',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        backgroundColor: '#ffffff'
                      }}
                    >
                      <img
                        src={course.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=400&q=80'}
                        alt={course.title}
                        style={{ width: '80px', height: '60px', borderRadius: 'var(--radius-sm)', objectFit: 'cover' }}
                      />

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {course.title}
                        </h4>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                          Instructor: {course.teacher?.name || 'Academic Faculty'}
                        </div>
                        <ProgressBar percentage={progress} showLabel={false} height={6} />
                      </div>

                      <div style={{ textAlign: 'right', minWidth: '90px' }}>
                        <div style={{ fontSize: '0.875rem', fontWeight: 700, color: progress === 100 ? 'var(--success)' : 'var(--primary)', marginBottom: '0.25rem' }}>
                          {progress}%
                        </div>
                        <Link to={`/student/learn/${course._id}`} className="btn btn-primary btn-sm">
                          <PlayCircle size={14} /> Resume
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Deadlines & Quiz Summary */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Upcoming Deadlines */}
            <div className="card">
              <div className="card-header">
                <h3 className="card-title" style={{ fontSize: '1rem' }}>Upcoming Deadlines</h3>
                <Link to="/student/assignments" className="btn btn-ghost btn-sm" style={{ fontSize: '0.75rem' }}>
                  View All
                </Link>
              </div>

              {(!stats?.upcomingAssignments || stats.upcomingAssignments.length === 0) ? (
                <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>
                  No upcoming deadlines! You're all caught up.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {stats.upcomingAssignments.map((a) => (
                    <div
                      key={a._id}
                      style={{
                        padding: '0.75rem',
                        backgroundColor: '#f8fafc',
                        borderRadius: 'var(--radius-sm)',
                        borderLeft: '3px solid var(--warning)'
                      }}
                    >
                      <div style={{ fontWeight: 600, fontSize: '0.8125rem', color: 'var(--text-primary)' }}>
                        {a.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                        {a.course?.title}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.6875rem', color: 'var(--warning)', marginTop: '4px', fontWeight: 600 }}>
                        <Clock size={12} /> Due {new Date(a.dueDate).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Quiz Scores */}
            <div className="card">
              <div className="card-header">
                <h3 className="card-title" style={{ fontSize: '1rem' }}>Recent Quiz Performance</h3>
                <Link to="/student/results" className="btn btn-ghost btn-sm" style={{ fontSize: '0.75rem' }}>
                  History
                </Link>
              </div>

              {(!stats?.recentQuizResults || stats.recentQuizResults.length === 0) ? (
                <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>
                  No completed quizzes yet.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {stats.recentQuizResults.map((r) => (
                    <div
                      key={r._id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.75rem',
                        borderBottom: '1px solid var(--border-light)'
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.8125rem' }}>{r.quiz?.title || 'Quiz'}</div>
                        <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>{r.course?.title}</div>
                      </div>
                      <span className={`badge ${r.percentage >= 70 ? 'badge-success' : 'badge-warning'}`}>
                        {r.score}/{r.totalMarks} ({r.percentage}%)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
