import React from 'react';

const PRIORITIES = [
  { value: 'NORMAL', label: 'Normal' },
  { value: 'URGENT', label: 'Urgent' },
  { value: 'CRITICAL', label: 'Critical' },
];

export default function PriorityPicker({ value, onChange }) {
  return (
    <div className="form-row">
      <label className="form-label">Priority</label>
      <div className="priority-group">
        {PRIORITIES.map((p) => (
          <button
            type="button"
            key={p.value}
            className={`priority-option priority-${p.value} ${value === p.value ? 'active' : ''}`}
            onClick={() => onChange(p.value)}
          >
            <span className="priority-dot" />
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
