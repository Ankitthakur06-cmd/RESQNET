import React, { useState } from 'react';
import { Siren, Phone, Pencil } from 'lucide-react';
import { useAsync } from '../hooks/useAsync';
import { fetchEmergencyPreferences, updateEmergencyPreferences } from '../services/settingsService';
import Modal from './Modal';
import Toggle from './Toggle';

const COMMUNICATION_OPTIONS = [
  { value: 'COMMAND_CENTER_CALL', label: 'Command Center Call' },
  { value: 'IN_APP_MESSAGE', label: 'In-App Message' },
];

function EditContactModal({ initial, onClose, onSave }) {
  const [name, setName] = useState(initial?.name || '');
  const [phone, setPhone] = useState(initial?.phone || '');

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    onSave({ name: name.trim(), phone: phone.trim() });
  }

  return (
    <Modal title="Emergency Contact" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <label className="form-label">Name *</label>
          <input className="form-input" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="form-row">
          <label className="form-label">Phone *</label>
          <input className="form-input" value={phone} onChange={(e) => setPhone(e.target.value)} required />
        </div>
        <button type="submit" className="btn btn-primary" disabled={!name.trim() || !phone.trim()}>
          Save Contact
        </button>
      </form>
    </Modal>
  );
}

export default function EmergencyPreferencesPanel({ onSaved }) {
  const { data: prefs, loading, reload } = useAsync(fetchEmergencyPreferences, []);
  const [editingContact, setEditingContact] = useState(false);

  async function handleSaveContact(contact) {
    await updateEmergencyPreferences({ emergencyContact: contact });
    reload();
    onSaved?.();
    setEditingContact(false);
  }

  async function handleCommunicationChange(value) {
    if (value === prefs.preferredCommunication) return;
    await updateEmergencyPreferences({ preferredCommunication: value });
    reload();
    onSaved?.();
  }

  async function handleMedicalToggle(value) {
    await updateEmergencyPreferences({ medicalAssistanceRequired: value });
    reload();
    onSaved?.();
  }

  return (
    <div className="card card-pad">
      <div className="card-header">
        <div className="card-title">
          <Siren size={15} />
          Emergency Preferences
        </div>
      </div>

      {loading && <div className="empty-state" style={{ padding: '14px 8px' }}>Loading...</div>}

      {!loading && prefs && (
        <>
          <div className="form-row">
            <label className="form-label">Emergency Contact</label>
            {prefs.emergencyContact ? (
              <div className="emergency-contact-box">
                <div>
                  <div className="field-value">{prefs.emergencyContact.name}</div>
                  <div className="setting-row-sub">
                    <Phone size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {prefs.emergencyContact.phone}
                  </div>
                </div>
                <button type="button" className="btn btn-secondary" onClick={() => setEditingContact(true)}>
                  <Pencil size={13} />
                  Edit
                </button>
              </div>
            ) : (
              <>
                <div className="location-capture-box">No emergency contact added.</div>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ marginTop: 8 }}
                  onClick={() => setEditingContact(true)}
                >
                  Add Emergency Contact
                </button>
              </>
            )}
          </div>

          <div className="form-row">
            <label className="form-label">Preferred Communication</label>
            <div className="option-group">
              {COMMUNICATION_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`option-pill ${prefs.preferredCommunication === opt.value ? 'active' : ''}`}
                  onClick={() => handleCommunicationChange(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="setting-row">
            <span className="setting-row-label">Medical Assistance Required</span>
            <Toggle
              checked={!!prefs.medicalAssistanceRequired}
              onChange={handleMedicalToggle}
              label="Medical Assistance Required"
            />
          </div>
        </>
      )}

      {editingContact && (
        <EditContactModal
          initial={prefs?.emergencyContact}
          onClose={() => setEditingContact(false)}
          onSave={handleSaveContact}
        />
      )}
    </div>
  );
}
