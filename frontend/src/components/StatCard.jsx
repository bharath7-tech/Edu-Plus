import React from 'react';

const StatCard = ({ title, value, icon, color = '#4f46e5', bgTint = '#eef2ff', subtitle }) => {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{title}</div>
        <div className="stat-value">{value}</div>
        {subtitle && (
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            {subtitle}
          </div>
        )}
      </div>
      <div
        className="stat-icon-wrapper"
        style={{ backgroundColor: bgTint, color: color }}
      >
        {icon}
      </div>
    </div>
  );
};

export default StatCard;
