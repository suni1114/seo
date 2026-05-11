import type {
  CheckContext,
  CheckDefinition,
  CheckOutput,
} from "../types";
import { isMarketingPage, SKIP_INFORMATIONAL_MESSAGE } from "./_helpers";

const QUESTION_PREFIX = /^(왜|어떻게|무엇|어떤|언제|어디|누가|why|how|what|when|where|who)\b/i;

function shouldSkipAsMarketing(ctx: CheckContext): boolean {
  if (isMarketingPage(ctx)) return true;
  const path = ctx.parsedUrl.pathname;
  if ((path === "/" || path === "") && ctx.doc.wordCount < 3000) return true;
  return false;
}

function jsonLdHasType(items: unknown[], type: string): boolean {
  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    const t = (item as { "@type"?: unknown })["@type"];
    if (typeof t === "string" && t === type) return true;
    if (Array.isArray(t) && t.includes(type)) return true;
    const graph = (item as { "@graph"?: unknown })["@graph"];
    if (Array.isArray(graph) && jsonLdHasType(graph, type)) return true;
  }
  return false;
}

function jsonLdHasField(items: unknown[], field: string): boolean {
  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    if (field in (item as Record<string, unknown>)) return true;
    const graph = (item as { "@graph"?: unknown })["@graph"];
    if (Array.isArray(graph) && jsonLdHasField(graph, field)) return true;
  }
  return false;
}

export const aeoRules: CheckDefinition[] = [
  {
    id: "aeo-faq",
    category: "aeo",
    label: "FAQ 스키마",
    severity: "critical",
    defaultRecommendation:
      "주요 질문 3~6개를 JSON-LD FAQPage 스키마로 마크업하세요.",
    run: (ctx): CheckOutput => {
      const hasSchema = jsonLdHasType(ctx.doc.jsonLd, "FAQPage");
      if (hasSchema) {
        return {
          status: "pass",
          message: "FAQPage 구조화 데이터가 적용되어 있습니다.",
        };
      }
      const hasFaqText =
        /faq|자주\s*묻는|자주\s*하는\s*질문|q&a/i.test(ctx.doc.bodyText) ||
        ctx.doc.h2Texts.concat(ctx.doc.h3Texts).some((h) =>
          /faq|q&a|자주\s*묻는|자주\s*하는\s*질문/i.test(h),
        );
      if (hasFaqText) {
        return {
          status: "warn",
          message: "FAQ 콘텐츠는 있지만 FAQPage 구조화 데이터가 없습니다.",
        };
      }
      return { status: "fail", message: "FAQ 영역과 스키마가 모두 없습니다." };
    },
  },
  {
    id: "aeo-concise-answer",
    category: "aeo",
    label: "선두 한 줄 정의",
    severity: "normal",
    defaultRecommendation:
      "첫 문단을 50~70자 한 문장 정의로 시작하면 스니펫 채택률이 높아집니다.",
    run: (ctx): CheckOutput => {
      const words = ctx.doc.firstMeaningfulParagraphWords;
      if (words === 0) {
        return {
          status: "fail",
          message: "의미 있는 첫 단락이 없어 즉답 후보를 찾을 수 없습니다.",
        };
      }
      if (words > 80) {
        return {
          status: "fail",
          message: `첫 단락이 ${words}단어로 답변 추출이 어렵습니다.`,
        };
      }
      if (words > 40) {
        return {
          status: "warn",
          message: `첫 단락이 ${words}단어로 다소 길어 즉답 추출이 어렵습니다.`,
        };
      }
      if (words < 12) {
        return {
          status: "warn",
          message: `첫 단락이 ${words}단어로 너무 짧아 정의가 부족합니다.`,
        };
      }
      return {
        status: "pass",
        message: `첫 단락 ${words}단어로 즉답 후보로 적합합니다.`,
      };
    },
  },
  {
    id: "aeo-question-headings",
    category: "aeo",
    label: "질문형 헤딩",
    severity: "normal",
    defaultRecommendation:
      '"무엇을", "어떻게", "왜" 같은 질문형 H2 2~4개를 추가하세요.',
    run: (ctx): CheckOutput => {
      if (shouldSkipAsMarketing(ctx)) {
        return { status: "pass", message: SKIP_INFORMATIONAL_MESSAGE };
      }
      const candidates = [...ctx.doc.h2Texts, ...ctx.doc.h3Texts];
      if (candidates.length === 0) {
        return {
          status: "fail",
          message: "H2/H3 헤딩이 없어 질문형 헤딩을 측정할 수 없습니다.",
        };
      }
      const questionCount = candidates.filter(
        (h) => h.endsWith("?") || h.endsWith("？") || QUESTION_PREFIX.test(h.trim()),
      ).length;
      const ratio = (questionCount / candidates.length) * 100;
      if (ratio >= 20) {
        return {
          status: "pass",
          message: `H2/H3의 ${ratio.toFixed(0)}%가 질문형으로 구성되어 있습니다.`,
        };
      }
      if (questionCount > 0) {
        return {
          status: "warn",
          message: `질문형 헤딩 비율이 ${ratio.toFixed(0)}%로 낮습니다.`,
        };
      }
      return { status: "fail", message: "질문형 H2/H3가 전혀 없습니다." };
    },
  },
  {
    id: "aeo-list",
    category: "aeo",
    label: "목록·표 스니펫",
    severity: "normal",
    defaultRecommendation:
      "단계나 비교 정보는 ol/ul/table로 변환해 즉답 후보로 만드세요.",
    run: (ctx): CheckOutput => {
      const total =
        ctx.doc.ulCount + ctx.doc.olCount + ctx.doc.tableCount;
      if (total >= 3) {
        return {
          status: "pass",
          message: `목록·표가 총 ${total}개로 즉답 후보가 충분합니다.`,
        };
      }
      if (total >= 1) {
        return {
          status: "warn",
          message: `목록·표가 ${total}개로 다소 부족합니다.`,
        };
      }
      return {
        status: "fail",
        message: "주요 답변이 모두 단락문으로만 작성되어 있습니다.",
      };
    },
  },
  {
    id: "aeo-howto",
    category: "aeo",
    label: "HowTo 단계",
    severity: "normal",
    defaultRecommendation:
      "각 단계를 H3 + 번호 + 1~2문장 설명으로 정리하고 HowTo 스키마를 적용하세요.",
    run: (ctx): CheckOutput => {
      const hasHowToSchema = jsonLdHasType(ctx.doc.jsonLd, "HowTo");
      const hasStepKeyword = /(단계\s*\d|step\s*\d|\d\s*단계)/i.test(
        ctx.doc.bodyText,
      );
      const hasOl = ctx.doc.olCount > 0;
      if (hasHowToSchema || (hasStepKeyword && hasOl)) {
        return {
          status: "pass",
          message: "단계별 절차가 명확히 정의되어 있습니다.",
        };
      }
      if (hasOl) {
        return {
          status: "warn",
          message: "정렬 목록은 있지만 단계 키워드가 보이지 않습니다.",
        };
      }
      return {
        status: "fail",
        message: "절차 콘텐츠임에도 단계 구분이나 HowTo 스키마가 없습니다.",
      };
    },
  },
  {
    id: "aeo-author",
    category: "aeo",
    label: "저자 표기",
    severity: "normal",
    defaultRecommendation:
      "본문 상단에 저자명·소속·갱신일을 노출하면 신뢰도가 올라갑니다.",
    run: (ctx): CheckOutput => {
      const hasAuthorMeta = !!ctx.doc.metaAuthor;
      const hasAuthorJsonLd = jsonLdHasField(ctx.doc.jsonLd, "author");
      const hasBylineHtml = /class\s*=\s*"[^"]*(byline|author)[^"]*"/i.test(
        ctx.html,
      );
      if (hasAuthorMeta || hasAuthorJsonLd || hasBylineHtml) {
        return {
          status: "pass",
          message: "저자 정보가 페이지에서 확인됩니다.",
        };
      }
      const hasModified =
        !!ctx.doc.articleModifiedTime ||
        jsonLdHasField(ctx.doc.jsonLd, "dateModified");
      if (hasModified) {
        return {
          status: "warn",
          message: "수정일은 있지만 저자 정보가 노출되지 않습니다.",
        };
      }
      return { status: "fail", message: "저자 정보가 전혀 없습니다." };
    },
  },
  {
    id: "aeo-tldr",
    category: "aeo",
    label: "TL;DR 요약",
    severity: "normal",
    defaultRecommendation:
      "스크롤 없이 보이는 영역에 3~5줄 요약 박스를 배치하세요.",
    run: (ctx): CheckOutput => {
      if (shouldSkipAsMarketing(ctx)) {
        return { status: "pass", message: SKIP_INFORMATIONAL_MESSAGE };
      }
      const text = ctx.doc.bodyText;
      const head = text.slice(0, 1500);
      const re = /(tl;dr|요약|한\s*줄\s*요약|핵심\s*요약)/i;
      if (re.test(head)) {
        return {
          status: "pass",
          message: "본문 첫 화면에 핵심 요약이 노출됩니다.",
        };
      }
      if (re.test(text)) {
        return {
          status: "warn",
          message: "요약 블록이 본문 후반에만 위치합니다.",
        };
      }
      return { status: "fail", message: "요약 블록이 발견되지 않습니다." };
    },
  },
  {
    id: "aeo-entity",
    category: "aeo",
    label: "엔터티 명시",
    severity: "normal",
    defaultRecommendation:
      "첫 등장 시 풀네임을 쓰고 위키데이터·공식 페이지로 외부 링크를 거세요.",
    run: (ctx): CheckOutput => {
      if (ctx.doc.isKoreanPage) {
        const hosts = ctx.doc.externalHostsCount;
        if (hosts >= 3) {
          return {
            status: "pass",
            message: `외부 링크 호스트 ${hosts}곳으로 엔터티 연결이 충분합니다 (한국어 페이지: 외부 링크 호스트 기반).`,
          };
        }
        if (hosts >= 1) {
          return {
            status: "warn",
            message: `외부 링크 호스트가 ${hosts}곳으로 부족합니다 (한국어 페이지: 외부 링크 호스트 기반).`,
          };
        }
        return {
          status: "fail",
          message:
            "외부 링크 호스트가 없어 엔터티 연결을 확인할 수 없습니다 (한국어 페이지: 외부 링크 호스트 기반).",
        };
      }
      const externalLinkText = ctx.doc.links
        .filter((l) => l.isExternal && l.text.length > 0)
        .map((l) => l.text);
      const properNouns =
        ctx.doc.bodyText.match(/\b[A-Z][a-z]{2,}(?:\s+[A-Z][a-z]+)?\b/g) ?? [];
      const score = externalLinkText.length * 2 + Math.min(properNouns.length, 10);
      if (score >= 5) {
        return {
          status: "pass",
          message: `엔터티 신호가 ${score}개로 충분합니다.`,
        };
      }
      if (score >= 1) {
        return {
          status: "warn",
          message: `엔터티 신호가 ${score}개로 부족합니다.`,
        };
      }
      return { status: "fail", message: "엔터티 신호를 찾을 수 없습니다." };
    },
  },
  {
    id: "aeo-citations",
    category: "aeo",
    label: "출처 인용",
    severity: "normal",
    defaultRecommendation:
      "수치·인용에는 1차 출처 링크를 본문에 함께 노출하세요.",
    run: (ctx): CheckOutput => {
      const ext = ctx.doc.externalLinksCount;
      if (ext >= 3) {
        return {
          status: "pass",
          message: `외부 출처 링크 ${ext}개가 본문에 포함되어 있습니다.`,
        };
      }
      if (ext >= 1) {
        return {
          status: "warn",
          message: `외부 출처 링크가 ${ext}개로 부족합니다.`,
        };
      }
      return { status: "fail", message: "외부 출처 링크가 없습니다." };
    },
  },
];
