import type {
  CheckContext,
  CheckDefinition,
  CheckOutput,
  PSIError,
  PSIOutcome,
  PSIResult,
  PSIStrategy,
} from "../types";

type MetricKey = "lcp" | "inp" | "cls" | "ttfb";

interface MetricSpec {
  key: MetricKey;
  shortLabel: string;
  unit: "ms" | "cls";
  passMax: number;
  warnMax: number;
  recommendation: string;
}

const METRIC_SPECS: Record<MetricKey, MetricSpec> = {
  lcp: {
    key: "lcp",
    shortLabel: "LCP",
    unit: "ms",
    passMax: 2500,
    warnMax: 4000,
    recommendation:
      "히어로 이미지 우선 로드(preload), 서버 응답 시간 단축, 큰 이미지 압축으로 LCP를 개선하세요.",
  },
  inp: {
    key: "inp",
    shortLabel: "INP",
    unit: "ms",
    passMax: 200,
    warnMax: 500,
    recommendation:
      "메인 스레드 블로킹 자바스크립트를 분할하고 이벤트 핸들러를 가볍게 유지하세요.",
  },
  cls: {
    key: "cls",
    shortLabel: "CLS",
    unit: "cls",
    passMax: 0.1,
    warnMax: 0.25,
    recommendation:
      "이미지/광고/iframe에 width/height 또는 aspect-ratio를 지정해 레이아웃 이동을 막으세요.",
  },
  ttfb: {
    key: "ttfb",
    shortLabel: "TTFB",
    unit: "ms",
    passMax: 800,
    warnMax: 1800,
    recommendation:
      "서버 응답 시간을 개선하고 CDN 캐싱·HTTP/2를 활용하세요.",
  },
};

const SCORE_RECOMMENDATION =
  "성능 진단의 개선 항목을 우선순위 순으로 적용하세요.";

function strategyLabel(strategy: PSIStrategy): string {
  return strategy === "mobile" ? "모바일" : "PC";
}

function formatValue(spec: MetricSpec, value: number): string {
  if (spec.unit === "ms") return `${(value / 1000).toFixed(2)}초`;
  return value.toFixed(2);
}

function formatThreshold(spec: MetricSpec, threshold: number): string {
  if (spec.unit === "ms") return `${(threshold / 1000).toFixed(1)}초`;
  return threshold.toFixed(2);
}

interface ResolvedMetric {
  value: number;
  source: "field" | "lab";
}

function resolveMetric(
  result: PSIResult,
  key: MetricKey,
): ResolvedMetric | null {
  const fieldMetric = result.field[key];
  if (fieldMetric && fieldMetric.numericValue !== null) {
    return { value: fieldMetric.numericValue, source: "field" };
  }
  if (key === "lcp" && result.lab.lcpMs !== null) {
    return { value: result.lab.lcpMs, source: "lab" };
  }
  if (key === "cls" && result.lab.clsScore !== null) {
    return { value: result.lab.clsScore, source: "lab" };
  }
  return null;
}

function classifyMetric(
  spec: MetricSpec,
  value: number,
): "pass" | "warn" | "fail" {
  if (value <= spec.passMax) return "pass";
  if (value <= spec.warnMax) return "warn";
  return "fail";
}

function severityVerdict(status: "pass" | "warn" | "fail"): string {
  if (status === "pass") return "양호합니다";
  if (status === "warn") return "개선이 필요합니다";
  return "사용자 이탈 위험이 큽니다";
}

function handleError(strategy: PSIStrategy, error: PSIError): CheckOutput {
  if (error.code === "NO_KEY") {
    return {
      status: "pass",
      message: "실측 데이터 미사용. 정적 분석만 사용합니다.",
    };
  }
  return {
    status: "warn",
    message: `${strategyLabel(strategy)} 실측 데이터 호출 실패: ${error.reason}`,
    recommendation: "잠시 후 다시 시도해 주세요.",
  };
}

function getOutcome(ctx: CheckContext, strategy: PSIStrategy): PSIOutcome {
  return strategy === "mobile" ? ctx.psi.mobile : ctx.psi.desktop;
}

function makeMetricRule(
  strategy: PSIStrategy,
  spec: MetricSpec,
): CheckDefinition {
  const id = `perf-psi-${strategy}-${spec.key}`;
  const label = `${strategyLabel(strategy)} ${spec.shortLabel} (실측)`;
  return {
    id,
    category: "performance",
    label,
    defaultRecommendation: spec.recommendation,
    run: (ctx): CheckOutput => {
      const outcome = getOutcome(ctx, strategy);
      if (!outcome.ok) return handleError(strategy, outcome.error);
      const resolved = resolveMetric(outcome.result, spec.key);
      if (!resolved) {
        return {
          status: "warn",
          message: `${strategyLabel(strategy)} ${spec.shortLabel} 실측 데이터 부족 (CrUX 트래픽 부족 또는 메트릭 누락).`,
        };
      }
      const status = classifyMetric(spec, resolved.value);
      const valueStr = formatValue(spec, resolved.value);
      const sourceStr =
        resolved.source === "field" ? "실측 p75" : "기본 측정";
      const verdict = severityVerdict(status);
      let message = `${strategyLabel(strategy)} ${spec.shortLabel} ${sourceStr} ${valueStr}로 ${verdict}.`;
      if (status === "warn") {
        message += ` 양호 임계값 ${formatThreshold(spec, spec.passMax)} 이하 권장.`;
      } else if (status === "fail") {
        message += ` 임계값 ${formatThreshold(spec, spec.warnMax)} 초과.`;
      }
      return { status, message };
    },
  };
}

function makeScoreRule(strategy: PSIStrategy): CheckDefinition {
  const id = `perf-psi-${strategy}-score`;
  const label = `${strategyLabel(strategy)} 성능 점수`;
  return {
    id,
    category: "performance",
    label,
    defaultRecommendation: SCORE_RECOMMENDATION,
    run: (ctx): CheckOutput => {
      const outcome = getOutcome(ctx, strategy);
      if (!outcome.ok) return handleError(strategy, outcome.error);
      const raw = outcome.result.lab.performanceScore;
      if (raw === null || raw === undefined) {
        return {
          status: "warn",
          message: `${strategyLabel(strategy)} 성능 점수 데이터가 응답에 포함되지 않았습니다.`,
        };
      }
      const score = raw <= 1 ? raw * 100 : raw;
      const rounded = Math.round(score);
      if (score >= 90) {
        return {
          status: "pass",
          message: `${strategyLabel(strategy)} 성능 점수 ${rounded}/100으로 양호합니다.`,
        };
      }
      if (score >= 50) {
        return {
          status: "warn",
          message: `${strategyLabel(strategy)} 성능 점수 ${rounded}/100으로 개선이 필요합니다.`,
        };
      }
      return {
        status: "fail",
        message: `${strategyLabel(strategy)} 성능 점수 ${rounded}/100으로 사용자 이탈 위험이 큽니다.`,
      };
    },
  };
}

const STRATEGIES: PSIStrategy[] = ["mobile", "desktop"];
const METRIC_KEYS: MetricKey[] = ["lcp", "inp", "cls", "ttfb"];

export const perfPsiRules: CheckDefinition[] = STRATEGIES.flatMap((s) => [
  ...METRIC_KEYS.map((key) => makeMetricRule(s, METRIC_SPECS[key])),
  makeScoreRule(s),
]);
