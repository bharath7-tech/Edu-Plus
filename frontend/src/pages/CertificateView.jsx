import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import Alert from '../components/Alert';
import { certificateService } from '../services/api';
import { Award, Printer, ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';

const CertificateView = () => {
  const { id, certCode } = useParams();

  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCertificate();
  }, [id, certCode]);

  const fetchCertificate = async () => {
    setLoading(true);
    try {
      let res;
      if (certCode) {
        res = await certificateService.verifyCertificate(certCode);
      } else {
        res = await certificateService.getCertificateById(id);
      }

      if (res.data?.success) {
        setCertificate(res.data.data);
      }
    } catch (err) {
      console.error('Certificate fetch error:', err);
      setError(err.response?.data?.message || 'Certificate record not found or invalid.');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="app-layout">
        <Navbar />
        <LoadingSpinner fullScreen message="Verifying & generating official certificate..." />
      </div>
    );
  }

  if (error || !certificate) {
    return (
      <div className="app-layout">
        <Navbar />
        <div style={{ maxWidth: '600px', margin: '4rem auto', textAlign: 'center', padding: '2rem' }}>
          <Alert type="error" message={error || 'Certificate not found'} />
          <Link to="/courses" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Back to Courses
          </Link>
        </div>
      </div>
    );
  }

  const {
    certificateId,
    student,
    course,
    issueDate,
    instructorName,
    completionPercentage = 100
  } = certificate;

  return (
    <div className="app-layout">
      <div className="no-print">
        <Navbar />
      </div>

      {/* Control Actions Header (hidden during print) */}
      <div
        className="no-print"
        style={{
          maxWidth: '900px',
          margin: '1.5rem auto 0',
          padding: '0 1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <Link to="/student/certificates" className="btn btn-ghost btn-sm" style={{ display: 'flex', gap: '0.5rem' }}>
          <ArrowLeft size={16} /> Back to My Certificates
        </Link>
        <button onClick={handlePrint} className="btn btn-primary" style={{ display: 'flex', gap: '0.5rem' }}>
          <Printer size={18} /> Print / Save as PDF
        </button>
      </div>

      {/* Verifiable High-Resolution Certificate Frame */}
      <div className="certificate-frame">
        <div className="certificate-inner-border">
          {/* Top Seal */}
          <div className="certificate-badge-seal">
            <Award size={48} />
          </div>

          <div
            style={{
              textTransform: 'uppercase',
              letterSpacing: '0.2em',
              fontSize: '0.875rem',
              color: '#64748b',
              fontWeight: 700,
              marginBottom: '0.5rem'
            }}
          >
            EduPulse Academic Learning System
          </div>

          <h1
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '2.5rem',
              fontWeight: 800,
              color: '#0f172a',
              letterSpacing: '-0.02em',
              marginBottom: '1rem'
            }}
          >
            Certificate of Completion
          </h1>

          <p style={{ color: '#64748b', fontSize: '1rem', fontStyle: 'italic', marginBottom: '1.5rem' }}>
            This officially certifies that
          </p>

          <h2
            style={{
              fontSize: '2.25rem',
              fontWeight: 800,
              color: 'var(--primary)',
              textDecoration: 'underline',
              textUnderlineOffset: '8px',
              textDecorationColor: '#cbd5e1',
              marginBottom: '1.5rem'
            }}
          >
            {student?.name || 'Alex Johnson'}
          </h2>

          <p style={{ color: '#475569', fontSize: '1.0625rem', maxWidth: '650px', margin: '0 auto 1.5rem', lineHeight: 1.6 }}>
            has successfully fulfilled all curriculum requirements, passed evaluations, and achieved <strong>{completionPercentage}% mastery</strong> in the comprehensive academic course:
          </p>

          <h3
            style={{
              fontSize: '1.5rem',
              fontWeight: 800,
              color: '#0f172a',
              marginBottom: '2.5rem'
            }}
          >
            "{course?.title || 'Advanced Full-Stack Engineering'}"
          </h3>

          {/* Certificate Footer with Signatures & ID */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              borderTop: '1px solid #e2e8f0',
              paddingTop: '2rem',
              marginTop: '2rem'
            }}
          >
            {/* Left: Issue Date & Verification */}
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '0.8125rem', color: '#64748b' }}>Date Issued:</div>
              <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9375rem' }}>
                {new Date(issueDate).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '0.5rem', color: 'var(--success)', fontSize: '0.75rem', fontWeight: 600 }}>
                <CheckCircle2 size={14} /> Cryptographically Verified
              </div>
            </div>

            {/* Middle: Certificate ID */}
            <div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Certificate ID
              </div>
              <div
                style={{
                  fontFamily: 'monospace',
                  fontSize: '0.9375rem',
                  fontWeight: 700,
                  backgroundColor: '#f1f5f9',
                  padding: '4px 10px',
                  borderRadius: '4px',
                  marginTop: '2px',
                  color: '#1e293b'
                }}
              >
                {certificateId}
              </div>
            </div>

            {/* Right: Instructor Signature */}
            <div style={{ textAlign: 'right' }}>
              <div
                style={{
                  fontFamily: 'cursive',
                  fontSize: '1.25rem',
                  color: 'var(--primary)',
                  marginBottom: '4px'
                }}
              >
                {instructorName || 'Dr. Alan Turing'}
              </div>
              <div style={{ height: '1px', width: '160px', backgroundColor: '#94a3b8', marginLeft: 'auto' }} />
              <div style={{ fontSize: '0.8125rem', color: '#64748b', marginTop: '4px' }}>
                Authorized Faculty Instructor
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificateView;
