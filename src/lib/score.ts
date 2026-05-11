import type { DiagnosticStatus, Grade } from "./types";

export function getGrade(score: number): Grade {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

export function statusLabel(status: DiagnosticStatus): string {
  switch (status) {
    case "pass":
      return "양호";
    case "warn":
      return "주의";
    case "fail":
      return "개선 필요";
    case "na":
      return "측정 불가";
  }
}

export interface StatusTone {
  badge: string;
  text: string;
  dot: string;
  border: string;
}

export function statusTone(status: DiagnosticStatus): StatusTone {
  switch (status) {
    case "pass":
      return {
        badge: "bg-success-soft text-success",
        text: "text-success",
        dot: "bg-success",
        border: "border-success/30",
      };
    case "warn":
      return {
        badge: "bg-warning-soft text-warning",
        text: "text-warning",
        dot: "bg-warning",
        border: "border-warning/30",
      };
    case "fail":
      return {
        badge: "bg-danger-soft text-danger",
        text: "text-danger",
        dot: "bg-danger",
        border: "border-danger/30",
      };
    case "na":
      return {
        badge: "bg-bg-soft text-fg-subtle",
        text: "text-fg-subtle",
        dot: "bg-fg-faint",
        border: "border-fg-faint/30",
      };
  }
}

export function gradeTone(grade: Grade): string {
  switch (grade) {
    case "A":
      return "text-success";
    case "B":
      return "text-brand";
    case "C":
      return "text-warning";
    case "D":
    case "F":
      return "text-danger";
  }
}
