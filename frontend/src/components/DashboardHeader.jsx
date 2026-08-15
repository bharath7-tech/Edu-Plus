import React from 'react';
import { useAuth } from '../context/AuthContext';

const DashboardHeader = ({ title, subtitle, actions }) => {
  const { user } = useAuth();

  return (
    <div className="dashboard-header">
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            {subtitle}
          </p>
        )}
      </div>

      {actions && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {actions}
        </div>
      )}
    </div>
  );
};

export default DashboardHeader;
