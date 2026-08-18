import React from 'react';
import { ShieldCheck, LayoutDashboard, Radio, History, Settings, X } from 'lucide-react';

const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'command-center', label: 'Command Center Updates', icon: Radio },
  { key: 'response-history', label: 'Response History', icon: History },
  { key: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ activePage, onNavigate, responderName, responderId, open, onClose }) {
  return (
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand">
        <div className="brand-mark">
          <ShieldCheck size={18} />
        </div>
        <div>
          <div className="brand-text">RESQNET</div>
          <div className="brand-sub">RESCUE TEAM</div>
        </div>
        <button className="sidebar-close-btn" onClick={onClose} aria-label="Close navigation">
          <X size={18} />
        </button>
      </div>

      <nav>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              className={`nav-item ${activePage === item.key ? 'active' : ''}`}
              onClick={() => onNavigate(item.key)}
            >
              <Icon size={16} />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="avatar-circle">
          {responderName ? responderName.replace(/[^A-Z0-9]/gi, '').slice(0, 2).toUpperCase() : 'RT'}
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700 }}>{responderName || 'Rescue Team'}</div>
          <div style={{ fontSize: 11, color: 'var(--ink-500)' }}>
            {responderId ? `Responder ID: ${responderId}` : ''}
          </div>
        </div>
      </div>
    </aside>
  );
}