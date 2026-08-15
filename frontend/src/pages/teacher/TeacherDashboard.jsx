import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardHeader from '../../components/DashboardHeader';
import StatCard from '../../components/StatCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { reportService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  BookOpen,
  Users,
  FileText,
  HelpCircle,
  PlusCircle,
  Clock,
  ArrowRight,
  BarChart2
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const TeacherDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeacherStats();
  }, []);

  const fetchTeacherStats = async () => {
    setLoading(true);
    try {
      const res = await reportService.getTeacherStats();
      if (res.data?.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load teacher stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading faculty dashboard statistics..." />;
  }

  const summary = stats?.summary || {
    totalCourses: 0,
    totalStudents: 0,
    totalAssignments: 0,
    totalQuizzes: 0,
    pendingGradingCount: 0
  };

  const chartData = {
    labels: stats?.studentsPerCourse?.map((c) => c.courseTitle.length > 20 ? c.courseTitle.substring(0, 20) + '...' : c.courseTitle) || [],
    datasets: [
      {
        label: 'Enrolled Students',
        data: stats?.studentsPerCourse?.map((c) => c.studentCount) || [],
        backgroundColor: 'rgba(79, 70, 229, 0.85)',
        borderRadius: 8
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1 }
      }
    }
  };

  return (
    <div>
      <DashboardHeader
        title={`Faculty Dashboard | ${user?.name}`}
        subtitle="Manage your course offerings, grade assignments, build quizzes, and monitor student enrollment."
        actions={
          <Link to="/teacher/courses/new" className="btn btn-primary btn-sm">
            <PlusCircle size={16} /> Create New Course
          </Link>
        }
      />

      <div className="dashboard-content">
        {/* Metric Cards */}
        <div className="grid grid-cols-4" style={{ marginBottom: '2rem' }}>
          <StatCard
            title="Total Courses"
            value={summary.totalCourses}
            icon={<BookOpen size={24} />}
            color="var(--primary)"
            bgTint="var(--primary-light)"
          />
          <StatCard
            title="Total Enrolled Students"
            value={summary.totalStudents}
            icon={<Users size={24} />}
            color="var(--info)"
            bgTint="var(--info-light)"
          />
          <StatCard
            title="Total Assignments"
            value={summary.totalAssignments}
            icon={<FileText size={24} />}
            color="var(--warning)"
            bgTint="var(--warning-light)"
            subtitle={`${summary.pendingGradingCount} awaiting grading`}
          />
          <StatCard
            title="Published Quizzes"
            value={summary.totalQuizzes}
            icon={<HelpCircle size={24} />}
            color="var(--success)"
            bgTint="var(--success-light)"
          />
        </div>

        {/* Analytics Chart & Recent Enrollments */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
          {/* Chart */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '380px' }}>
            <div className="card-header">
              <h3 className="card-title">Enrollment Distribution per Course</h3>
            </div>
            <div style={{ flex: 1, minHeight: '260px', position: 'relative' }}>
              {stats?.studentsPerCourse?.length > 0 ? (
                <Bar data={chartData} options={chartOptions} />
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
                  No enrollment data available yet.
                </div>
              )}
            </div>
          </div>

          {/* Recent Enrollments */}
          <div className="card" style={{ height: '380px', overflowY: 'auto' }}>
            <div className="card-header">
              <h3 className="card-title" style={{ fontSize: '1rem' }}>Recent Course Enrollments</h3>
              <Link to="/teacher/students" className="btn btn-ghost btn-sm" style={{ fontSize: '0.75rem' }}>
                View All
              </Link>
            </div>

            {(!stats?.recentEnrollments || stats.recentEnrollments.length === 0) ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                No recent enrollments.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                {stats.recentEnrollments.map((enr) => (
                  <div
                    key={enr._id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      padding: '0.625rem',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: '#f8fafc',
                      border: '1px solid var(--border-light)'
                    }}
                  >
                    <img
                      src={enr.student?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100&q=80'}
                      alt={enr.student?.name}
                      style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.8125rem', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {enr.student?.name || 'Student'}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {enr.course?.title}
                      </div>
                    </div>
                    <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
                      {new Date(enr.enrolledAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
