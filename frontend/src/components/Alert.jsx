import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';

const Alert = ({ type = 'info', message, onClose, style }) => {
  if (!message) return null;

  const config = {
    success: {
      bg: 'var(--success-light)',
      color: '#065f46',
      border: 'var(--success-border)',
      icon: <CheckCircle2 size={18} color="#10b981" />
    },
    error: {
      bg: 'var(--danger-light)',
      color: '#991b1b',
      border: 'var(--danger-border)',
      icon: <AlertCircle size={18} color="#ef4444" />
    },
    warning: {
      bg: 'var(--warning-light)',
      color: '#92400e',
      border: 'var(--warning-border)',
      icon: <AlertTriangle size={18} color="#f59e0b" />
    },
    info: {
      bg: 'var(--info-light)',
      color: '#075985',
      border: 'var(--info-border)',
      icon: <Info size={18} color="#0284c7" />
    }
  }[type] || {
    bg: '#f1f5f9',
    color: '#334155',
    border: '#e2e8f0',
    icon: <Info size={18} />
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.75rem 1rem',
        borderRadius: 'var(--radius-md)',
        backgroundColor: config.bg,
        border: `1px solid ${config.border}`,
        color: config.color,
        fontSize: '0.875rem',
        fontWeight: 500,
        marginBottom: '1rem',
        ...style
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
        {config.icon}
        <span>{message}</span>
      </div>

      {onClose && (
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            color: 'inherit',
            cursor: 'pointer',
            padding: '2px',
            display: 'flex'
          }}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
};

export default Alert;
