import React from 'react';
import { Construction } from 'lucide-react';

export default function Placeholder({ title }) {
  return (
    <div className="placeholder-page">
      <Construction size={30} />
      <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--ink-700)' }}>{title}</div>
      <div style={{ fontSize: 13 }}>This section is not part of the current build.</div>
    </div>
  );
}
