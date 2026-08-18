import type { ReactNode } from "react";

type Tone = "neutral" | "info" | "safe" | "warning" | "critical";

interface BadgeProps {
  tone?: Tone;
  children: ReactNode;
}

const TONE_CLASSES: Record<Tone, string> = {
  neutral: "bg-ink-100 text-ink-600",
  info: "bg-ops-100 text-ops-700",
  safe: "bg-safe-100 text-safe-600",
  warning: "bg-warn-100 text-warn-600",
  critical: "bg-critical-100 text-critical-700",
};

export function Badge({ tone = "neutral", children }: BadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide",
        TONE_CLASSES[tone],
      ].join(" ")}
    >
      {children}
    </span>
  );
}
