import React, { useState } from 'react';
import Modal from './Modal';
import PriorityPicker from './PriorityPicker';
import { CheckCircle2, XCircle } from 'lucide-react';
import { submitAssistanceRequest } from '../services/commandCenterService';

const RESOURCE_TYPES = [
  'Medical Kit',
  'Rescue Equipment',
  'Rope',
  'Boat',
  'Food & Water',
  'Lighting Equipment',
  'Transport',
  'Other',
];

const TITLES = {
  UNITS: 'Request More Rescue Units',
  RESOURCES: 'Request More Resources',
  OTHER: 'Other Assistance',
};

/**
 * One modal, three shapes — `requestType` is 'UNITS' | 'RESOURCES' | 'OTHER'.
 * All three submit through the same `submitAssistanceRequest` service call.
 */
export default function AssistanceRequestModal({ requestType, onClose, onSubmitted }) {
  const [reason, setReason] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [resourceType, setResourceType] = useState('');
  const [assistanceType, setAssistanceType] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('NORMAL');
  const [state, setState] = useState('idle'); // idle | submitting | success | error

  const canSubmit =
    state !== 'submitting' &&
    priority &&
    (requestType === 'UNITS'
      ? reason.trim() && quantity > 0
      : requestType === 'RESOURCES'
      ? resourceType && quantity > 0 && reason.trim()
      : assistanceType.trim() && description.trim());

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit) return;
    setState('submitting');
    try {
      const record = await submitAssistanceRequest({
        type: requestType,
        reason: requestType !== 'OTHER' ? reason.trim() : undefined,
        quantity: requestType !== 'OTHER' ? quantity : undefined,
        resourceType: requestType === 'RESOURCES' ? resourceType : undefined,
        assistanceType: requestType === 'OTHER' ? assistanceType.trim() : undefined,
        description: requestType === 'OTHER' ? description.trim() : undefined,
        priority,
      });
      setState('success');
      onSubmitted?.(record);
    } catch (err) {
      setState('error');
    }
  }

  if (state === 'success') {
    return (
      <Modal title={TITLES[requestType]} onClose={onClose}>
        <div className="status-banner success" style={{ marginBottom: 0 }}>
          <CheckCircle2 size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
          {requestType === 'RESOURCES' ? 'Resource request sent to Command Center.' : 'Assistance request sent to Command Center.'}
        </div>
        <button type="button" className="btn btn-secondary" style={{ marginTop: 14 }} onClick={onClose}>
          Close
        </button>
      </Modal>
    );
  }

  return (
    <Modal title={TITLES[requestType]} onClose={onClose}>
      {state === 'error' && (
        <div className="status-banner error">
          <XCircle size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
          Unable to send request. Please try again.
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {requestType === 'RESOURCES' && (
          <div className="form-row">
            <label className="form-label">Resource Type *</label>
            <select className="form-select" value={resourceType} onChange={(e) => setResourceType(e.target.value)} required>
              <option value="">Select resource</option>
              {RESOURCE_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        )}

        {requestType === 'OTHER' && (
          <div className="form-row">
            <label className="form-label">Assistance Required *</label>
            <input
              className="form-input"
              type="text"
              placeholder="e.g. Medical evacuation support"
              value={assistanceType}
              onChange={(e) => setAssistanceType(e.target.value)}
              required
            />
          </div>
        )}

        {(requestType === 'UNITS' || requestType === 'RESOURCES') && (
          <div className="form-row">
            <label className="form-label">
              {requestType === 'UNITS' ? 'Number of Additional Units *' : 'Quantity *'}
            </label>
            <input
              className="form-input"
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
              required
            />
          </div>
        )}

        {requestType === 'OTHER' ? (
          <div className="form-row">
            <label className="form-label">Description *</label>
            <textarea
              className="form-textarea"
              placeholder="Describe the assistance needed…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>
        ) : (
          <div className="form-row">
            <label className="form-label">Reason *</label>
            <textarea
              className="form-textarea"
              placeholder="Why is this needed?"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
          </div>
        )}

        <PriorityPicker value={priority} onChange={setPriority} />

        <button type="submit" className="btn btn-primary" disabled={!canSubmit}>
          {state === 'submitting' ? 'Sending…' : 'Send Request'}
        </button>
      </form>
    </Modal>
  );
}
