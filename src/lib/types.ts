export type DiagnosticStatus = "pass" | "warn" | "fail" | "na";

export type CheckSeverity = "critical" | "normal" | "minor";

export type CategoryKey =
  | "seo"
  | "aeo"
  | "geo"
  | "performance"
  | "accessibility"
  | "content";

export interface DiagnosticItem {
  id: string;
  label: string;
  status: DiagnosticStatus;
  severity: CheckSeverity;
  message: string;
  recommendation?: string;
}

export interface CategoryScore {
  key: CategoryKey;
  label: string;
  shortLabel: string;
  description: string;
  score: number;
  weight: number;
  items: DiagnosticItem[];
}

export type Grade = "A" | "B" | "C" | "D" | "F";

export interface OverallScore {
  score: number;
  grade: Grade;
}

export type DiagnosticNoticeType =
  | "bot-blocked"
  | "sparse-shell"
  | "fetch-degraded";

export interface DiagnosticNotice {
  type: DiagnosticNoticeType;
  title: string;
  message: string;
}

export interface DiagnosticResult {
  url: string;
  scannedAt: string;
  overall: OverallScore;
  categories: CategoryScore[];
  notice?: DiagnosticNotice;
}
