import { AlertCircle, AlertTriangle, Siren, HeartCrack } from "lucide-react";
import type { SOSLevel } from "../../types";
import { SOS_LEVEL_DESCRIPTIONS, SOS_LEVEL_LABELS } from "../../utils/constants";

interface SOSLevelGridProps {
  selectedLevel: SOSLevel | null;
  onSelect: (level: SOSLevel) => void;
  disabled?: boolean;
}

const LEVEL_ORDER: SOSLevel[] = ["LEVEL_1", "LEVEL_2", "LEVEL_3", "LEVEL_4"];

const LEVEL_ICON: Record<SOSLevel, typeof AlertCircle> = {
  LEVEL_1: AlertCircle,
  LEVEL_2: AlertTriangle,
  LEVEL_3: Siren,
  LEVEL_4: HeartCrack,
};

/** Selected-state ring/background per level — traffic-scale tokens only. */
const LEVEL_SELECTED_CLASSES: Record<SOSLevel, string> = {
  LEVEL_1: "border-safe-600 bg-safe-100",
  LEVEL_2: "border-warn-600 bg-warn-100",
  LEVEL_3: "border-critical-600 bg-critical-100",
  LEVEL_4: "border-critical-700 bg-critical-100",
};

const LEVEL_ICON_CLASSES: Record<SOSLevel, string> = {
  LEVEL_1: "text-safe-600",
  LEVEL_2: "text-warn-600",
  LEVEL_3: "text-critical-600",
  LEVEL_4: "text-critical-700",
};

/**
 * Four large, unambiguous severity options. This is the user's own
 * assessment of THEIR emergency — deliberately not pre-filled or
 * suggested from area-wide disaster risk data, which is a separate
 * concept shown elsewhere (the dashboard's risk badge).
 */
export function SOSLevelGrid({ selectedLevel, onSelect, disabled = false }: SOSLevelGridProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="SOS severity level">
      {LEVEL_ORDER.map((level) => {
        const Icon = LEVEL_ICON[level];
        const isSelected = selectedLevel === level;

        return (
          <button
            key={level}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={disabled}
            onClick={() => onSelect(level)}
            className={[
              "flex flex-col items-start gap-1.5 rounded-lg border-2 p-4 text-left transition-colors",
              "disabled:cursor-not-allowed disabled:opacity-60",
              isSelected ? LEVEL_SELECTED_CLASSES[level] : "border-ink-200 bg-white hover:bg-ink-50",
            ].join(" ")}
          >
            <Icon size={22} className={LEVEL_ICON_CLASSES[level]} />
            <span className="font-display text-base font-bold text-ink-900">
              {SOS_LEVEL_LABELS[level]}
            </span>
            <span className="text-sm text-ink-600">{SOS_LEVEL_DESCRIPTIONS[level]}</span>
          </button>
        );
      })}
    </div>
  );
}
