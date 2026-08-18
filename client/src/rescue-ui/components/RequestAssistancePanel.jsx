import React from 'react';
import { Truck, Package, LifeBuoy, ChevronRight } from 'lucide-react';

const ACTIONS = [
  { type: 'UNITS', icon: Truck, label: 'Request More Rescue Units', sub: 'Ask Command Center for additional responder units' },
  { type: 'RESOURCES', icon: Package, label: 'Request More Resources', sub: 'Medical kits, boats, ropes, transport, and more' },
  { type: 'OTHER', icon: LifeBuoy, label: 'Other Assistance', sub: 'Anything else you need from Command Center' },
];

export default function RequestAssistancePanel({ onOpenRequest }) {
  return (
    <div className="card card-pad">
      <div className="card-header">
        <div className="card-title">Request Assistance</div>
      </div>

      <div className="request-actions-grid">
        {ACTIONS.map((a) => {
          const Icon = a.icon;
          return (
            <button key={a.type} type="button" className="request-action-card" onClick={() => onOpenRequest(a.type)}>
              <span className="request-action-icon">
                <Icon size={16} />
              </span>
              <span className="request-action-text">
                <span className="request-action-label">{a.label}</span>
                <span className="request-action-sub">{a.sub}</span>
              </span>
              <ChevronRight size={15} className="request-action-chevron" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
