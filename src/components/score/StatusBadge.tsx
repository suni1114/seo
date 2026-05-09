import type { DiagnosticStatus } from "@/lib/types";
import { statusLabel, statusTone } from "@/lib/score";

interface StatusBadgeProps {
  status: DiagnosticStatus;
  withLabel?: boolean;
  className?: string;
}

export function StatusBadge({
  status,
  withLabel = true,
  className = "",
}: StatusBadgeProps) {
  const tone = statusTone(status);
  const label = statusLabel(status);

  if (!withLabel) {
    return (
      <span
        role="img"
        aria-label={label}
        className={`inline-block w-2.5 h-2.5 rounded-full ${tone.dot} ${className}`}
      />
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${tone.badge} ${className}`}
    >
      <span className={`inline-block w-1.5 h-1.5 rounded-full ${tone.dot}`} aria-hidden />
      {label}
    </span>
  );
}
