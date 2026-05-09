import type { DiagnosticNotice, DiagnosticNoticeType } from "@/lib/types";

interface Props {
  notice: DiagnosticNotice;
}

interface NoticeStyle {
  bg: string;
  border: string;
  icon: string;
  iconColor: string;
}

const STYLE: Record<DiagnosticNoticeType, NoticeStyle> = {
  "bot-blocked": {
    bg: "bg-amber-50",
    border: "border-amber-300",
    icon: "⚠",
    iconColor: "text-amber-600",
  },
  "sparse-shell": {
    bg: "bg-amber-50",
    border: "border-amber-300",
    icon: "⚠",
    iconColor: "text-amber-600",
  },
  "fetch-degraded": {
    bg: "bg-red-50",
    border: "border-red-300",
    icon: "✕",
    iconColor: "text-red-600",
  },
};

export function ResultNotice({ notice }: Props) {
  const style = STYLE[notice.type];
  return (
    <div
      role="status"
      className={`mt-6 border ${style.border} ${style.bg} px-5 py-4 sm:px-6 sm:py-5 rounded-md`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`text-lg font-black ${style.iconColor}`}
          aria-hidden="true"
        >
          {style.icon}
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-sm sm:text-base font-bold text-fg">
            {notice.title}
          </p>
          <p className="mt-1.5 text-xs sm:text-sm text-fg-muted leading-relaxed">
            {notice.message}
          </p>
        </div>
      </div>
    </div>
  );
}
