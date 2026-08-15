import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardHeader from '../../components/DashboardHeader';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { certificateService } from '../../services/api';
import { Award, Printer, ExternalLink, Calendar, CheckCircle2 } from 'lucide-react';

const StudentCertificates = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    setLoading(true);
    try {
      const res = await certificateService.getMyCertificates();
      if (res.data?.success) {
        setCertificates(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load certificates:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading your earned credentials..." />;
  }

  return (
    <div>
      <DashboardHeader
        title="My Earned Certificates"
        subtitle="Download, print, or share your officially verified course completion diplomas."
      />

      <div className="dashboard-content">
        {certificates.length === 0 ? (
          <EmptyState
            icon={<Award size={28} />}
            title="No certificates earned yet"
            description="Complete 100% of the lessons in any course to automatically unlock your official certificate of completion."
            action={
              <Link to="/student/my-courses" className="btn btn-primary btn-sm">
                Resume In-Progress Courses
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-2">
            {certificates.map((cert) => (
              <div
                key={cert._id}
                className="card"
                style={{
                  padding: '1.75rem',
                  border: '1px solid #cbd5e1',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '50%',
                        backgroundColor: '#fef3c7',
                        color: '#d97706',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <Award size={24} />
                    </div>
                    <span className="badge badge-success">
                      <CheckCircle2 size={12} /> 100% Completed
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                    {cert.course?.title || 'Academic Course'}
                  </h3>

                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                    Instructor: {cert.instructorName || cert.course?.teacher?.name || 'Faculty Professor'}
                  </div>

                  <div style={{ backgroundColor: '#ffffff', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', marginBottom: '1.25rem' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>VERIFICATION ID</div>
                    <div style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                      {cert.certificateId}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                      Issued: {new Date(cert.issueDate).toLocaleDateString()}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <Link
                    to={`/certificate/${cert._id}`}
                    className="btn btn-primary"
                    style={{ flex: 1, display: 'flex', gap: '0.5rem' }}
                  >
                    <Printer size={16} /> View & Print Certificate
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentCertificates;
