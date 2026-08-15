import React, { useState, useEffect } from 'react';
import DashboardHeader from '../../components/DashboardHeader';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatCard from '../../components/StatCard';
import { reportService } from '../../services/api';
import { BarChart3, TrendingUp, Award, Users, BookOpen, CheckCircle } from 'lucide-react';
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

const AdminReports = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await reportService.getAdminStats();
      if (res.data?.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching admin reports:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Generating system reports & analytics..." />;
  }

  const summary = stats?.summary || {
    totalStudents: 0,
    totalTeachers: 0,
    totalCourses: 0,
    totalEnrollments: 0,
    totalCertificates: 0,
    totalAssignments: 0,
    totalQuizzes: 0
  };

  const studentTeacherRatio = summary.totalTeachers > 0
    ? (summary.totalStudents / summary.totalTeachers).toFixed(1)
    : '0';

  const completionRate = summary.totalEnrollments > 0
    ? Math.round((summary.totalCertificates / summary.totalEnrollments) * 100)
    : 0;

  const categoryLabels = stats?.categoryDistribution?.map((c) => c.category) || [];
  const categoryCounts = stats?.categoryDistribution?.map((c) => c.count) || [];

  const categoryBarData = {
    labels: categoryLabels,
    datasets: [
      {
        label: 'Course Offerings',
        data: categoryCounts,
        backgroundColor: [
          '#4f46e5',
          '#06b6d4',
          '#10b981',
          '#f59e0b',
          '#ec4899',
          '#8b5cf6'
        ],
        borderRadius: 8
      }
    ]
  };

  return (
    <div>
      <DashboardHeader
        title="Institutional Reports & System Metrics"
        subtitle="Detailed audit breakdown of student engagement, faculty productivity, and course outcomes."
      />

      <div className="dashboard-content">
        {/* Ratios and Summary KPIs */}
        <div className="grid grid-cols-4" style={{ marginBottom: '2rem' }}>
          <StatCard
            title="Student-to-Faculty Ratio"
            value={`${studentTeacherRatio} : 1`}
            icon={<Users size={24} />}
            color="var(--primary)"
            bgTint="var(--primary-light)"
          />
          <StatCard
            title="Course Completion Rate"
            value={`${completionRate}%`}
            icon={<CheckCircle size={24} />}
            color="var(--success)"
            bgTint="var(--success-light)"
          />
          <StatCard
            title="Verified Diplomas Issued"
            value={summary.totalCertificates}
            icon={<Award size={24} />}
            color="var(--warning)"
            bgTint="var(--warning-light)"
          />
          <StatCard
            title="Evaluations Created"
            value={summary.totalAssignments + summary.totalQuizzes}
            icon={<BarChart3 size={24} />}
            color="var(--info)"
            bgTint="var(--info-light)"
            subtitle={`${summary.totalQuizzes} Quizzes, ${summary.totalAssignments} Tasks`}
          />
        </div>

        {/* Detailed Chart Section */}
        <div className="card" style={{ marginBottom: '2rem' }}>
          <div className="card-header">
            <h3 className="card-title">Academic Domain Distribution</h3>
          </div>
          <div style={{ height: '320px', position: 'relative' }}>
            <Bar
              data={categoryBarData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false }
                },
                scales: {
                  y: { beginAtZero: true, ticks: { stepSize: 1 } }
                }
              }}
            />
          </div>
        </div>

        {/* System Summary Table */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Platform Operations Summary</h3>
          </div>
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Metric Name</th>
                  <th>Value</th>
                  <th>Operational Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ fontWeight: 600 }}>Active Student Accounts</td>
                  <td style={{ fontWeight: 700 }}>{summary.totalStudents}</td>
                  <td><span className="badge badge-success">Optimal</span></td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 600 }}>Faculty / Instructors</td>
                  <td style={{ fontWeight: 700 }}>{summary.totalTeachers}</td>
                  <td><span className="badge badge-primary">Active</span></td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 600 }}>Total Curriculum Offerings</td>
                  <td style={{ fontWeight: 700 }}>{summary.totalCourses}</td>
                  <td><span className="badge badge-info">Audited</span></td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 600 }}>Course Enrollments Recorded</td>
                  <td style={{ fontWeight: 700 }}>{summary.totalEnrollments}</td>
                  <td><span className="badge badge-success">Growing</span></td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 600 }}>Official Certificates Generated</td>
                  <td style={{ fontWeight: 700 }}>{summary.totalCertificates}</td>
                  <td><span className="badge badge-warning">Cryptographically Verified</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
