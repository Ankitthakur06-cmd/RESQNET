import { Modal, Button } from "../common";
import type { SOSLevel } from "../../types";
import { SOS_LEVEL_DESCRIPTIONS, SOS_LEVEL_LABELS } from "../../utils/constants";

interface SOSConfirmModalProps {
  isOpen: boolean;
  level: SOSLevel;
  onConfirm: () => void;
  onCancel: () => void;
  isSending: boolean;
  /** Optional note about what will actually happen on confirm — used
   *  to keep authenticated citizen behavior explicit in the UI. */
  note?: string;
}

/**
 * Deliberate extra step before anything is sent — avoids accidental
 * activation from a single tap on an emergency screen.
 */
export function SOSConfirmModal({
  isOpen,
  level,
  onConfirm,
  onCancel,
  isSending,
  note,
}: SOSConfirmModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onCancel} title={`Send ${SOS_LEVEL_LABELS[level]} SOS?`}>
      <div className="flex flex-col gap-4">
        <p className="text-sm text-ink-600">{SOS_LEVEL_DESCRIPTIONS[level]}</p>
        {note && <p className="text-sm text-ink-600">{note}</p>}
        <div className="flex gap-3">
          <Button variant="secondary" fullWidth onClick={onCancel} disabled={isSending}>
            Cancel
          </Button>
          <Button variant="critical" fullWidth onClick={onConfirm} disabled={isSending}>
            {isSending ? "Sending..." : "Confirm & Send"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
