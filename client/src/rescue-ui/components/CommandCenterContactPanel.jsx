import React, { useState } from 'react';
import { Radio, Phone, MessageSquare, Loader2, CheckCircle2 } from 'lucide-react';
import Modal from './Modal';

export default function CommandCenterContactPanel({ status, loading, error, onFocusComposer }) {
  const [showCallModal, setShowCallModal] = useState(false);
  const [callState, setCallState] = useState('confirm'); // confirm | connecting | done

  function openCall() {
    setCallState('confirm');
    setShowCallModal(true);
  }

  function handleConfirmCall() {
    setCallState('connecting');
    // No real telephony backend yet — this simulates the handoff point
    // where a real call-initiation service would be invoked.
    setTimeout(() => setCallState('done'), 900);
  }

  function closeCallModal() {
    setShowCallModal(false);
  }

  return (
    <div className="card card-pad">
      <div className="card-header">
        <div className="card-title">
          <Radio size={15} />
          Command Center
        </div>
      </div>

      {loading && (
        <div className="empty-state" style={{ padding: '14px 8px' }}>
          <Loader2 size={18} className="spin" />
          <span>Checking connection…</span>
        </div>
      )}

      {!loading && error && (
        <div className="empty-state" style={{ padding: '14px 8px' }}>
          <span>Unable to reach Command Center status.</span>
        </div>
      )}

      {!loading && !error && status && (
        <>
          <div className={`connection-pill ${status.connected ? 'connected' : 'disconnected'}`}>
            <span className="connection-dot" />
            {status.connected ? 'Connected' : 'Disconnected'}
          </div>

          <div className="field-label" style={{ marginTop: 14 }}>Control Officer</div>
          <div className="field-value">{status.controlOfficer}</div>

          <div className="cc-contact-actions">
            <button type="button" className="btn btn-secondary" onClick={openCall}>
              <Phone size={14} />
              Call Command Center
            </button>
            <button type="button" className="btn btn-primary" onClick={onFocusComposer}>
              <MessageSquare size={14} />
              Send Message
            </button>
          </div>
        </>
      )}

      {showCallModal && (
        <Modal title="Contact Command Center" onClose={closeCallModal} width={360}>
          {callState === 'confirm' && (
            <>
              <p style={{ fontSize: 13.5, color: 'var(--ink-700)', margin: '0 0 16px 0' }}>
                Contact {status?.controlOfficer || 'Command Center'}?
              </p>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={closeCallModal}>Cancel</button>
                <button type="button" className="btn btn-primary" onClick={handleConfirmCall}>Call</button>
              </div>
            </>
          )}
          {callState === 'connecting' && (
            <div className="empty-state" style={{ padding: '10px 4px' }}>
              <Loader2 size={20} className="spin" />
              <span>Connecting…</span>
            </div>
          )}
          {callState === 'done' && (
            <>
              <div className="status-banner info" style={{ marginBottom: 12 }}>
                <CheckCircle2 size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                Ready to connect to {status?.controlOfficer}.
              </div>
              <p style={{ fontSize: 12, color: 'var(--ink-500)', margin: '0 0 14px 0' }}>
                Live telephony isn't wired up in this build yet — no call has actually been placed. This confirms the interaction is ready to connect to a real calling service.
              </p>
              <button type="button" className="btn btn-secondary" onClick={closeCallModal}>Close</button>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
