import { Loader2 } from "lucide-react";

interface LoaderProps {
  label?: string;
}

export function Loader({ label = "Loading" }: LoaderProps) {
  return (
    <div className="flex items-center justify-center gap-2 py-8 text-ink-600" role="status" aria-live="polite">
      <Loader2 className="animate-spin" size={20} />
      <span className="text-sm">{label}</span>
    </div>
  );
}
