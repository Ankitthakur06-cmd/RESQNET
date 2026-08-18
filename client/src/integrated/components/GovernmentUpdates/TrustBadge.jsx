import React from "react";
import { CheckCircle2 } from "lucide-react";
import { C } from "../../theme/colors";

// -----------------------------------------------------------------------
// TrustBadge — the "✓ Verified Government Source / <Authority>" indicator
// required on every alert, advisory, and guideline card so it's always
// clear the content is attributed to a named official authority (even
// though the underlying data is demo/seed data for now).
// -----------------------------------------------------------------------

export default function TrustBadge({ authority }) {
  return (
    <div className="flex items-center gap-1.5">
      <CheckCircle2 size={13} color={C.success} strokeWidth={2.5} />
      <span className="text-[11px] font-semibold" style={{ color: C.success }}>
        Verified Government Source
      </span>
      <span className="text-[11px]" style={{ color: C.textFaint }}>
        · {authority}
      </span>
    </div>
  );
}
