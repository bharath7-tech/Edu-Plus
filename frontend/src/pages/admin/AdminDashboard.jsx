import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardHeader from '../../components/DashboardHeader';
import StatCard from '../../components/StatCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { reportService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Users,
  GraduationCap,
  BookOpen,
  Layers,
  Award,
  HelpCircle,
  TrendingUp,
  UserPlus,
  ShieldCheck
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Title, Tooltip, Legend);

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminStats();
  }, []);

  const fetchAdminStats = async () => {
    setLoading(true);
    try {
      const res = await reportService.getAdminStats();
      if (res.data?.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load admin stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading administrative analytics..." />;
  }

  const summary = stats?.summary || {
    totalStudents: 0,
    totalTeachers: 0,
    totalCourses: 0,
    totalEnrollments: 0,
    totalAssignments: 0,
    totalQuizzes: 0,
    totalCertificates: 0
  };

  // User Distribution Doughnut Chart Data
  const userChartData = {
    labels: ['Students', 'Teachers', 'Admins'],
    datasets: [
      {
        data: [summary.totalStudents, summary.totalTeachers, 1],
        backgroundColor: ['#10b981', '#4f46e5', '#f59e0b'],
        borderWidth: 0
      }
    ]
  };

  // Category Distribution Bar Chart Data
  const categoryChartData = {
    labels: stats?.categoryDistribution?.map((c) => c.category) || [],
    datasets: [
      {
        label: 'Courses Offered',
        data: stats?.categoryDistribution?.map((c) => c.count) || [],
        backgroundColor: '#4f46e5',
        borderRadius: 6
      }
    ]
  };

  return (
    <div>
      <DashboardHeader
        title="Admin Control Center"
        subtitle="Platform-wide oversight, user role authority, course catalog audits, and academic metrics."
        actions={
          <Link to="/admin/users" className="btn btn-primary btn-sm">
            <UserPlus size={16} /> Manage All Users
          </Link>
        }
      />

      <div className="dashboard-content">
        {/* KPI Metrics */}
        <div className="grid grid-cols-4" style={{ marginBottom: '2rem' }}>
          <StatCard
            title="Total Students"
            value={summary.totalStudents}
            icon={<GraduationCap size={24} />}
            color="var(--success)"
            bgTint="var(--success-light)"
          />
          <StatCard
            title="Total Faculty / Teachers"
            value={summary.totalTeachers}
            icon={<Users size={24} />}
            color="var(--primary)"
            bgTint="var(--primary-light)"
          />
          <StatCard
            title="Total Courses"
            value={summary.totalCourses}
            icon={<BookOpen size={24} />}
            color="var(--info)"
            bgTint="var(--info-light)"
          />
          <StatCard
            title="Total Enrollments"
            value={summary.totalEnrollments}
            icon={<Layers size={24} />}
            color="var(--warning)"
            bgTint="var(--warning-light)"
            subtitle={`${summary.totalCertificates} Diplomas Issued`}
          />
        </div>

        {/* Charts Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem', marginBottom: '2rem' }}>
          {/* User Distribution Chart */}
          <div className="card" style={{ height: '340px', display: 'flex', flexDirection: 'column' }}>
            <div className="card-header">
              <h3 className="card-title">User Role Demographics</h3>
            </div>
            <div style={{ flex: 1, minHeight: '220px', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Doughnut
                data={userChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { position: 'bottom' } }
                }}
              />
            </div>
          </div>

          {/* Courses By Category Chart */}
          <div className="card" style={{ height: '340px', display: 'flex', flexDirection: 'column' }}>
            <div className="card-header">
              <h3 className="card-title">Course Distribution by Domain</h3>
            </div>
            <div style={{ flex: 1, minHeight: '220px', position: 'relative' }}>
              <Bar
                data={categoryChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
                }}
              />
            </div>
          </div>
        </div>

        {/* Recent Platform Activity */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          {/* Recent Registrations */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Recent User Registrations</h3>
              <Link to="/admin/users" className="btn btn-ghost btn-sm" style={{ fontSize: '0.75rem' }}>
                View All
              </Link>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {stats?.recentUsers?.map((u) => (
                <div
                  key={u._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.625rem',
                    backgroundColor: '#f8fafc',
                    borderRadius: 'var(--radius-sm)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                    <img
                      src={u.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80'}
                      alt={u.name}
                      style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.8125rem' }}>{u.name}</div>
                      <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>{u.email}</div>
                    </div>
                  </div>
                  <span className={`badge badge-${u.role === 'admin' ? 'danger' : u.role === 'teacher' ? 'primary' : 'success'}`}>
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Course Enrollments */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Live Student Enrollments</h3>
              <Link to="/admin/enrollments" className="btn btn-ghost btn-sm" style={{ fontSize: '0.75rem' }}>
                View All
              </Link>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {stats?.recentEnrollments?.map((enr) => (
                <div
                  key={enr._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.625rem',
                    backgroundColor: '#f8fafc',
                    borderRadius: 'var(--radius-sm)'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.8125rem', color: 'var(--text-primary)' }}>
                      {enr.student?.name || 'Student'}
                    </div>
                    <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
                      {enr.course?.title}
                    </div>
                  </div>
                  <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
                    {new Date(enr.enrolledAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
