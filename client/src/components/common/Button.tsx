import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "critical" | "ghost";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary: "bg-ops-700 text-white hover:bg-ops-600 disabled:bg-ink-200 disabled:text-ink-400",
  secondary:
    "bg-white text-ink-900 border border-ink-200 hover:bg-ink-50 disabled:text-ink-400",
  // Reserved for SOS / life-safety actions — do not reuse for ordinary destructive actions.
  critical: "bg-critical-600 text-white hover:bg-critical-700 disabled:bg-ink-200 disabled:text-ink-400",
  ghost: "bg-transparent text-ink-600 hover:bg-ink-100 disabled:text-ink-400",
};

const SIZE_CLASSES: Record<Size, string> = {
  sm: "text-sm px-3 py-1.5 gap-1.5",
  md: "text-sm px-4 py-2.5 gap-2",
  lg: "text-base px-6 py-3.5 gap-2.5",
};

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={[
        "inline-flex items-center justify-center rounded-md font-semibold transition-colors",
        "disabled:cursor-not-allowed",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth ? "w-full" : "",
        className,
      ].join(" ")}
      {...rest}
    >
      {children}
    </button>
  );
}
