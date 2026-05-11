import type {
  CategoryScore,
  DiagnosticItem,
  DiagnosticNotice,
  DiagnosticResult,
} from "@/lib/types";
import { getCached, setCached } from "./cache";
import { hashUrl } from "./hash";
import { fetchPage, fetchTextOptional, FetchError } from "./fetcher";
import { parseDocument } from "./parser";
import { fetchPSIData } from "./psi";
import { ALL_CATEGORIES, ALL_CHECKS } from "./registry";
import { computeCategoryScore, computeOverallScore } from "./score";
import type { CheckContext, ParsedDoc } from "./types";

const BOT_BLOCK_PATTERNS = [
  /Just a moment\.\.\./i,
  /Verifying you are human/i,
  /Checking your browser/i,
  /cf-chl-bypass/i,
  /cf-mitigated/i,
  /Access denied/i,
];

function detectBotBlocked(html: string, doc: ParsedDoc, status: number): boolean {
  const head = html.slice(0, 5000);
  if (BOT_BLOCK_PATTERNS.some((re) => re.test(head))) return true;
  if (status !== 200) return false;
  if (html.length >= 5000) return false;
  const titleLower = doc.title.toLowerCase().trim();
  const titleMatches = titleLower === "" || titleLower.includes("just a moment");
  if (!titleMatches) return false;
  if (doc.wordCount >= 30) return false;
  const hasCfScript = /cdn-cgi\/(challenge-platform|scripts)/i.test(html);
  return hasCfScript;
}

function detectSparseShell(html: string, doc: ParsedDoc): boolean {
  if (html.length >= 8000) return false;
  if (doc.wordCount >= 80) return false;
  const minimalShell = doc.title.trim() === "" && doc.h1Texts.length === 0;
  const emptyBody = doc.bodyText.trim() === "";
  return doc.scripts.length >= 5 || minimalShell || emptyBody;
}

function buildFetchDegradedNotice(status: number): DiagnosticNotice {
  let detail: string;
  if (status >= 500) {
    detail = "서버 오류로 페이지를 가져오지 못해 진단 결과의 신뢰도가 낮습니다.";
  } else if (status >= 400) {
    detail =
      "페이지가 존재하지 않거나 접근 권한이 없을 수 있어 진단 결과의 신뢰도가 낮습니다.";
  } else {
    detail = "진단 결과의 신뢰도가 낮을 수 있습니다.";
  }
  return {
    type: "fetch-degraded",
    title: "응답 상태 비정상",
    message: `최종 응답 상태 ${status} 입니다. ${detail}`,
  };
}

function decideNotice(
  html: string,
  doc: ParsedDoc,
  status: number,
): DiagnosticNotice | undefined {
  if (status >= 400) {
    return buildFetchDegradedNotice(status);
  }
  if (detectBotBlocked(html, doc, status)) {
    return {
      type: "bot-blocked",
      title: "봇 차단으로 부정확할 수 있습니다",
      message:
        "대상 사이트가 자동 진단 봇을 차단해 빈 챌린지 페이지를 응답했습니다. 본 점수는 챌린지 페이지 기준이라 실제 사이트 SEO 상태와 다를 수 있습니다.",
    };
  }
  if (detectSparseShell(html, doc)) {
    return {
      type: "sparse-shell",
      title: "SSR 콘텐츠가 부족합니다",
      message:
        "서버에서 렌더링된 HTML에 본문 콘텐츠가 거의 없습니다. SPA 형태로 보이며, 검색엔진/AI 봇은 이 빈 HTML을 보게 되어 실제 인덱싱 품질이 낮을 가능성이 높습니다. SSR 또는 prerender 적용을 권장합니다.",
    };
  }
  return undefined;
}

function buildFailureResult(url: string, err: unknown): DiagnosticResult {
  const reason =
    err instanceof FetchError
      ? err.message
      : err instanceof Error
        ? err.message
        : "알 수 없는 오류로 페이지를 가져올 수 없습니다.";
  const categories: CategoryScore[] = ALL_CATEGORIES.map((cat) => {
    const item: DiagnosticItem = {
      id: `${cat.key}-fetch-failed`,
      label: "페이지 페치",
      status: "fail",
      severity: "critical",
      message: `페이지를 가져올 수 없습니다: ${reason}`,
      recommendation:
        "URL이 올바른지, 외부에서 접근 가능한지(인증/방화벽/리다이렉트) 확인 후 다시 시도하세요.",
    };
    return {
      key: cat.key,
      label: cat.label,
      shortLabel: cat.shortLabel,
      description: cat.description,
      weight: cat.weight,
      score: 0,
      items: [item],
    };
  });
  const overall = computeOverallScore(categories);
  return {
    url,
    scannedAt: new Date().toISOString(),
    overall,
    categories,
    notice: {
      type: "fetch-degraded",
      title: "페이지 페치 실패",
      message: `${reason} URL이 올바른지, 외부 접근 가능 여부와 인증서 상태를 확인하세요.`,
    },
  };
}

export async function runDiagnose(rawUrl: string): Promise<DiagnosticResult> {
  const url = rawUrl.trim();
  const key = hashUrl(url);
  const cached = getCached(key);
  if (cached) return cached;

  let result: DiagnosticResult;
  try {
    const fetched = await fetchPage(url);
    if (fetched.status >= 400) {
      const failure = buildFailureResult(
        url,
        new Error(`HTTP ${fetched.status}`),
      );
      failure.notice = buildFetchDegradedNotice(fetched.status);
      setCached(key, failure);
      return failure;
    }
    const finalUrlObj = new URL(fetched.finalUrl);
    const docParsed = parseDocument(fetched.html, finalUrlObj);
    const [robotsRes, llmsRes, psiData] = await Promise.all([
      fetchTextOptional(new URL("/robots.txt", finalUrlObj).toString()),
      fetchTextOptional(new URL("/llms.txt", finalUrlObj).toString()),
      fetchPSIData(fetched.finalUrl),
    ]);
    const doc = docParsed;

    const ctx: CheckContext = {
      url,
      parsedUrl: finalUrlObj,
      html: fetched.html,
      doc,
      headers: fetched.headers,
      status: fetched.status,
      finalUrl: fetched.finalUrl,
      fetchTimeMs: fetched.fetchTimeMs,
      robotsTxt: robotsRes && robotsRes.status === 200 ? robotsRes.text : null,
      llmsTxt: llmsRes,
      psi: psiData,
    };

    const categories: CategoryScore[] = ALL_CATEGORIES.map((catDef) => {
      const items: DiagnosticItem[] = ALL_CHECKS.filter(
        (c) => c.category === catDef.key,
      ).map((check) => {
        try {
          const out = check.run(ctx);
          const item: DiagnosticItem = {
            id: check.id,
            label: check.label,
            status: out.status,
            severity: check.severity ?? "normal",
            message: out.message,
          };
          if (out.status !== "pass") {
            item.recommendation =
              out.recommendation ?? check.defaultRecommendation;
          }
          return item;
        } catch {
          return {
            id: check.id,
            label: check.label,
            status: "warn" as const,
            severity: check.severity ?? "normal",
            message: "검사 중 일시적 오류가 발생했습니다.",
            recommendation: check.defaultRecommendation,
          };
        }
      });
      const score = computeCategoryScore(items);
      return {
        key: catDef.key,
        label: catDef.label,
        shortLabel: catDef.shortLabel,
        description: catDef.description,
        weight: catDef.weight,
        score,
        items,
      };
    });

    const overall = computeOverallScore(categories);
    const notice = decideNotice(fetched.html, doc, fetched.status);
    result = {
      url,
      scannedAt: new Date().toISOString(),
      overall,
      categories,
      ...(notice ? { notice } : {}),
    };
  } catch (err) {
    result = buildFailureResult(url, err);
    setCached(key, result);
    return result;
  }

  setCached(key, result);
  return result;
}

export { hashUrl, getCached, setCached };
