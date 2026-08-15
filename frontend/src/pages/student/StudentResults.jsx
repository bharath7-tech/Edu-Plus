import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardHeader from '../../components/DashboardHeader';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { quizService } from '../../services/api';
import { ListChecks, Award, Calendar, BookOpen, ArrowRight } from 'lucide-react';

const StudentResults = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    setLoading(true);
    try {
      const res = await quizService.getMyResults();
      if (res.data?.success) {
        setResults(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching quiz results:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading your academic quiz results..." />;
  }

  return (
    <div>
      <DashboardHeader
        title="My Quiz & Assessment Results"
        subtitle="Review your historical test performance, accuracy scores, and completion certificates."
      />

      <div className="dashboard-content">
        {results.length === 0 ? (
          <EmptyState
            icon={<ListChecks size={28} />}
            title="No quiz results recorded"
            description="You haven't completed any quizzes yet. Head over to the Quizzes tab to take your first test."
            action={
              <Link to="/student/quizzes" className="btn btn-primary btn-sm">
                View Available Quizzes
              </Link>
            }
          />
        ) : (
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Quiz Title</th>
                  <th>Course</th>
                  <th>Score</th>
                  <th>Percentage</th>
                  <th>Status</th>
                  <th>Completion Date</th>
                </tr>
              </thead>
              <tbody>
                {results.map((result) => {
                  const isPassed = result.percentage >= 70;
                  return (
                    <tr key={result._id}>
                      <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {result.quiz?.title || 'Course Quiz'}
                      </td>
                      <td>
                        <span className="badge badge-gray">{result.course?.title || 'Academic Course'}</span>
                      </td>
                      <td style={{ fontWeight: 700 }}>
                        {result.score} / {result.totalMarks}
                      </td>
                      <td>
                        <span style={{ fontWeight: 700, color: isPassed ? 'var(--success)' : 'var(--warning)' }}>
                          {result.percentage}%
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${isPassed ? 'badge-success' : 'badge-warning'}`}>
                          {isPassed ? 'Passed' : 'Needs Review'}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                        {new Date(result.completedAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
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

export default StudentResults;
