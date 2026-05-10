import type {
  PSICategory,
  PSIData,
  PSIMetric,
  PSIOutcome,
  PSIResult,
  PSIStrategy,
} from "./types";

const PSI_ENDPOINT =
  "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";
const TIMEOUT_MS = 60_000;

function isPSICategory(value: unknown): value is PSICategory {
  return (
    value === "FAST" ||
    value === "AVERAGE" ||
    value === "SLOW" ||
    value === "UNKNOWN"
  );
}

function toPSIMetric(raw: unknown): PSIMetric | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as { percentile?: unknown; category?: unknown };
  const numericValue =
    typeof r.percentile === "number" ? r.percentile : null;
  const category = isPSICategory(r.category) ? r.category : "UNKNOWN";
  return { numericValue, category };
}

// CrUX의 CUMULATIVE_LAYOUT_SHIFT_SCORE.percentile 은 100배 정수(11 = CLS 0.11). 0~1 스케일로 변환.
function scaleCLSMetric(metric: PSIMetric | null): PSIMetric | null {
  if (!metric || metric.numericValue == null) return metric;
  return { ...metric, numericValue: metric.numericValue / 100 };
}

function readLabAuditNumber(
  audits: Record<string, unknown>,
  key: string,
): number | null {
  const audit = audits[key];
  if (!audit || typeof audit !== "object") return null;
  const value = (audit as { numericValue?: unknown }).numericValue;
  return typeof value === "number" ? value : null;
}

function readCategoryScore100(
  cats: Record<string, unknown>,
  key: string,
): number | null {
  const cat = cats[key];
  if (!cat || typeof cat !== "object") return null;
  const score = (cat as { score?: unknown }).score;
  return typeof score === "number" ? Math.round(score * 100) : null;
}

function asObject(value: unknown): Record<string, unknown> {
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

function normalizePSI(json: unknown, strategy: PSIStrategy): PSIResult {
  const root = asObject(json);
  const lhr = asObject(root.lighthouseResult);
  const audits = asObject(lhr.audits);
  const cats = asObject(lhr.categories);
  const exp = asObject(root.loadingExperience);
  const metrics = asObject(exp.metrics);
  const overall = isPSICategory(exp.overall_category)
    ? exp.overall_category
    : null;

  const inpMetric =
    toPSIMetric(metrics.INTERACTION_TO_NEXT_PAINT) ??
    toPSIMetric(metrics.INTERACTION_TO_NEXT_PAINT_MS) ??
    null;

  return {
    strategy,
    fetchedAt: new Date().toISOString(),
    field: {
      lcp: toPSIMetric(metrics.LARGEST_CONTENTFUL_PAINT_MS),
      inp: inpMetric,
      cls: scaleCLSMetric(toPSIMetric(metrics.CUMULATIVE_LAYOUT_SHIFT_SCORE)),
      fcp: toPSIMetric(metrics.FIRST_CONTENTFUL_PAINT_MS),
      ttfb: toPSIMetric(metrics.EXPERIMENTAL_TIME_TO_FIRST_BYTE),
      overall,
    },
    lab: {
      performanceScore: readCategoryScore100(cats, "performance"),
      accessibilityScore: readCategoryScore100(cats, "accessibility"),
      seoScore: readCategoryScore100(cats, "seo"),
      bestPracticesScore: readCategoryScore100(cats, "best-practices"),
      lcpMs: readLabAuditNumber(audits, "largest-contentful-paint"),
      clsScore: readLabAuditNumber(audits, "cumulative-layout-shift"),
      tbtMs: readLabAuditNumber(audits, "total-blocking-time"),
      fcpMs: readLabAuditNumber(audits, "first-contentful-paint"),
      speedIndex: readLabAuditNumber(audits, "speed-index"),
    },
  };
}

export async function fetchPSI(
  url: string,
  strategy: PSIStrategy,
): Promise<PSIOutcome> {
  const apiKey = process.env.PSI_API_KEY?.trim();
  if (!apiKey) {
    return {
      ok: false,
      error: {
        strategy,
        reason: "PSI API 키가 설정되지 않았습니다.",
        code: "NO_KEY",
      },
    };
  }
  const sp = new URLSearchParams();
  sp.set("url", url);
  sp.set("strategy", strategy);
  sp.set("key", apiKey);
  for (const c of ["performance", "accessibility", "seo", "best-practices"]) {
    sp.append("category", c);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${PSI_ENDPOINT}?${sp.toString()}`, {
      headers: { accept: "application/json" },
      signal: controller.signal,
    });
    if (!res.ok) {
      const body = await res.text();
      return {
        ok: false,
        error: {
          strategy,
          reason: `PSI API 응답 ${res.status}: ${body.slice(0, 200)}`,
          code: String(res.status),
        },
      };
    }
    const json = (await res.json()) as unknown;
    return { ok: true, result: normalizePSI(json, strategy) };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return {
        ok: false,
        error: {
          strategy,
          reason: `PSI API 응답이 ${TIMEOUT_MS / 1000}초 안에 오지 않았습니다.`,
          code: "TIMEOUT",
        },
      };
    }
    const cause = (err as { cause?: { code?: string } })?.cause?.code;
    const message = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      error: {
        strategy,
        reason: `PSI 호출 실패: ${message}`,
        code: cause,
      },
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchPSIData(url: string): Promise<PSIData> {
  const [mobile, desktop] = await Promise.all([
    fetchPSI(url, "mobile"),
    fetchPSI(url, "desktop"),
  ]);
  return { mobile, desktop };
}
