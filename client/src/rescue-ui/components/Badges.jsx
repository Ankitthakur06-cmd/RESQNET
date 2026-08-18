import React from 'react';

export function StatusChip({ status }) {
  if (!status) return null;
  const label = status.replace(/_/g, ' ');
  return <span className={`status-chip status-${status}`}>{label}</span>;
}

export function SeverityChip({ severity }) {
  if (!severity) return null;
  return <span className={`severity-chip severity-${severity}`}>{severity}</span>;
}
