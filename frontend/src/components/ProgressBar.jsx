import React from 'react';

const ProgressBar = ({ percentage = 0, showLabel = true, height = 8, successAt100 = true }) => {
  const cleanPercentage = Math.min(100, Math.max(0, Number(percentage) || 0));

  return (
    <div style={{ width: '100%' }}>
      {showLabel && (
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 600, marginBottom: '6px' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Progress</span>
          <span style={{ color: cleanPercentage === 100 ? 'var(--success)' : 'var(--primary)' }}>
            {cleanPercentage}%
          </span>
        </div>
      )}
      <div className="progress-bar-container" style={{ height: `${height}px` }}>
        <div
          className={`progress-bar-fill ${cleanPercentage === 100 && successAt100 ? 'success' : ''}`}
          style={{ width: `${cleanPercentage}%` }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
