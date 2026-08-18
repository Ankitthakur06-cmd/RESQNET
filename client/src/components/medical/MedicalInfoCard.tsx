import { ExternalLink, HeartPulse, ShieldAlert } from "lucide-react";
import { Badge, Card } from "../common";
import type { MedicalInformation } from "../../types";

const CATEGORY_LABELS: Record<MedicalInformation["category"], string> = {
  FIRST_AID: "First Aid",
  EMERGENCY_INSTRUCTIONS: "Emergency",
  SUPPLY_INFORMATION: "Kit & Medicines",
};

const CATEGORY_TONES: Record<MedicalInformation["category"], "critical" | "warning" | "info"> = {
  FIRST_AID: "critical",
  EMERGENCY_INSTRUCTIONS: "warning",
  SUPPLY_INFORMATION: "info",
};

export function MedicalInfoCard({ info }: { info: MedicalInformation }) {
  return (
    <Card className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="rounded-md bg-ops-100 p-2 text-ops-700">
            <HeartPulse size={18} />
          </span>
          <div>
            <Badge tone={CATEGORY_TONES[info.category]}>{CATEGORY_LABELS[info.category]}</Badge>
            <h2 className="mt-2 font-semibold text-ink-900">{info.title}</h2>
          </div>
        </div>
      </div>

      <p className="mt-3 text-sm leading-6 text-ink-700">{info.content}</p>

      {info.warnings && info.warnings.length > 0 && (
        <div className="mt-4 rounded-md border border-warn-100 bg-warn-100/60 p-3">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-warn-700">
            <ShieldAlert size={14} />
            Important
          </div>
          <ul className="list-disc space-y-1 pl-4 text-xs leading-5 text-ink-700">
            {info.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-auto pt-4 text-[11px] text-ink-500">
        <p>Source: {info.sourceName}</p>
        <a
          href={info.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-1 inline-flex items-center gap-1 font-medium text-ops-700 hover:underline"
        >
          Open verified source <ExternalLink size={12} />
        </a>
        <p className="mt-1">Last verified: {info.lastVerifiedAt}</p>
      </div>
    </Card>
  );
}
