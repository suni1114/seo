import type {
  CategoryScore,
  CheckSeverity,
  DiagnosticItem,
  OverallScore,
} from "@/lib/types";
import { getGrade } from "@/lib/score";

const STATUS_SCORE = { pass: 100, warn: 50, fail: 0 } as const;
const SEVERITY_WEIGHT: Record<CheckSeverity, number> = {
  critical: 2.0,
  normal: 1.0,
  minor: 0.5,
};

export function computeCategoryScore(items: DiagnosticItem[]): number {
  let total = 0;
  let divisor = 0;
  for (const it of items) {
    if (it.status === "na") continue;
    const w = SEVERITY_WEIGHT[it.severity];
    total += STATUS_SCORE[it.status] * w;
    divisor += w;
  }
  if (divisor === 0) return 100;
  return Math.round(total / divisor);
}

export function computeOverallScore(categories: CategoryScore[]): OverallScore {
  const weighted = categories.reduce((sum, c) => sum + c.score * c.weight, 0);
  const score = Math.round(weighted);
  return { score, grade: getGrade(score) };
}
