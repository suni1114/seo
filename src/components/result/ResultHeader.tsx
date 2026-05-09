import Link from "next/link";

interface ResultHeaderProps {
  url: string;
  scannedAt: string;
}

function formatScannedAt(iso: string): string {
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat("ko-KR", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(d);
  } catch {
    return iso;
  }
}

export function ResultHeader({ url, scannedAt }: ResultHeaderProps) {
  return (
    <div className="flex flex-col gap-4 border-b border-fg-faint/30 pb-8 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
      <div className="min-w-0 flex-1">
        <p className="text-xs uppercase tracking-wide text-fg-subtle">
          검사 결과
        </p>
        <h1 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-fg leading-tight">
          검사 결과
        </h1>
        <p
          className="mt-3 text-sm sm:text-base text-fg-muted truncate"
          title={url}
        >
          <span className="text-fg-subtle">대상 URL · </span>
          <span className="text-fg font-bold">{url}</span>
        </p>
        <p className="mt-1 text-xs text-fg-subtle">
          검사 시각 · {formatScannedAt(scannedAt)}
        </p>
      </div>
      <div className="shrink-0">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-fg-faint px-5 py-2.5 text-sm font-bold text-fg-muted transition-colors hover:border-fg hover:text-fg"
        >
          <span aria-hidden>↻</span>
          다시 검사
        </Link>
      </div>
    </div>
  );
}
