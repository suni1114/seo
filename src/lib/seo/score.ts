import type { CategoryScore, DiagnosticItem, OverallScore } from "@/lib/types";
import { getGrade } from "@/lib/score";

export function computeCategoryScore(items: DiagnosticItem[]): number {
  if (items.length === 0) return 0;
  const total = items.reduce((sum, it) => {
    if (it.status === "pass") return sum + 100;
    if (it.status === "warn") return sum + 60;
    return sum + 20;
  }, 0);
  return Math.round(total / items.length);
}

export function computeOverallScore(categories: CategoryScore[]): OverallScore {
  const weighted = categories.reduce(
    (sum, c) => sum + c.score * c.weight,
    0,
  );
  const score = Math.round(weighted);
  return { score, grade: getGrade(score) };
}
