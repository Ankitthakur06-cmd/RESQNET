import { MapPinOff } from "lucide-react";
import { Badge, EmptyState } from "../common";
import type { SOSQueueItem } from "../../types";
import {
  SOS_LEVEL_LABELS,
  SOS_STATUS_BADGE_TONE,
  SOS_STATUS_LABELS,
} from "../../utils/constants";

const LEVEL_BADGE_TONE: Record<SOSQueueItem["level"], "safe" | "warning" | "critical"> = {
  LEVEL_1: "safe",
  LEVEL_2: "warning",
  LEVEL_3: "critical",
  LEVEL_4: "critical",
};

function formatCreatedAt(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export interface SOSQueueListProps {
  items: SOSQueueItem[];
  selectedId?: string | null;
  onSelect: (id: string) => void;
}

/**
 * The active (non-resolved) SOS queue, already priority-ordered by
 * the backend (severity desc, then oldest-first — see
 * sosService.getActiveQueue). This component renders that order as-is
 * rather than re-sorting client-side.
 */
export function SOSQueueList({ items, selectedId = null, onSelect }: SOSQueueListProps) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="No active incidents"
        description="The active SOS queue is empty right now."
      />
    );
  }

  return (
    <ul className="flex max-h-[420px] flex-col gap-2 overflow-y-auto pr-1" role="list">
      {items.map((item) => {
        const isSelected = item.id === selectedId;
        return (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onSelect(item.id)}
              aria-pressed={isSelected}
              className={[
                "flex w-full flex-col gap-1.5 rounded-lg border-2 p-3 text-left transition-colors",
                isSelected ? "border-ops-600 bg-ops-100" : "border-ink-200 bg-white hover:bg-ink-50",
              ].join(" ")}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-ink-900">{item.citizen.name}</span>
                <Badge tone={LEVEL_BADGE_TONE[item.level]}>{SOS_LEVEL_LABELS[item.level]}</Badge>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs text-ink-600">
                <Badge tone={SOS_STATUS_BADGE_TONE[item.status]}>{SOS_STATUS_LABELS[item.status]}</Badge>
                <span>{formatCreatedAt(item.createdAt)}</span>
              </div>
              {item.lat === undefined && (
                <span className="flex items-center gap-1 text-xs text-ink-400">
                  <MapPinOff size={12} />
                  No location shared
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
