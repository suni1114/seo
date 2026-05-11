import type { CheckDefinition, CheckOutput } from "../types";

const AUTHORITY_DOMAINS = /(\.gov(\.|$)|\.edu(\.|$)|wikipedia\.org|wikidata\.org|nih\.gov|who\.int)/i;
const CTA_KEYWORDS =
  /(지금\s*시작|문의|구매|신청|다운로드|가입|체험|견적|예약|상담|구독|시작하기|무료\s*체험)/i;

function jsonLdGetDates(items: unknown[]): {
  modified: string | null;
  published: string | null;
} {
  let modified: string | null = null;
  let published: string | null = null;
  const visit = (list: unknown[]) => {
    for (const it of list) {
      if (!it || typeof it !== "object") continue;
      const obj = it as Record<string, unknown>;
      if (typeof obj.dateModified === "string" && !modified) {
        modified = obj.dateModified;
      }
      if (typeof obj.datePublished === "string" && !published) {
        published = obj.datePublished;
      }
      const graph = obj["@graph"];
      if (Array.isArray(graph)) visit(graph);
    }
  };
  visit(items);
  return { modified, published };
}

function jsonLdHasAuthor(items: unknown[]): boolean {
  for (const it of items) {
    if (!it || typeof it !== "object") continue;
    const obj = it as Record<string, unknown>;
    if (obj.author !== undefined && obj.author !== null) return true;
    const graph = obj["@graph"];
    if (Array.isArray(graph) && jsonLdHasAuthor(graph)) return true;
  }
  return false;
}

const INFORMATIONAL_TYPES = ["Article", "NewsArticle", "BlogPosting"];

function isInformationalPage(items: unknown[]): boolean {
  const visit = (list: unknown[]): boolean => {
    for (const it of list) {
      if (!it || typeof it !== "object") continue;
      const obj = it as Record<string, unknown>;
      const t = obj["@type"];
      if (typeof t === "string" && INFORMATIONAL_TYPES.includes(t)) return true;
      if (Array.isArray(t) && t.some((x) => INFORMATIONAL_TYPES.includes(x as string))) {
        return true;
      }
      const graph = obj["@graph"];
      if (Array.isArray(graph) && visit(graph)) return true;
    }
    return false;
  };
  return visit(items);
}

function countCtaInHtml(html: string): number {
  if (!html) return 0;
  let count = 0;
  const anchorRe = /<a\b[^>]*>([\s\S]*?)<\/a>/gi;
  const buttonRe = /<button\b[^>]*>([\s\S]*?)<\/button>/gi;
  let m: RegExpExecArray | null;
  while ((m = anchorRe.exec(html)) !== null) {
    const text = m[1].replace(/<[^>]+>/g, "").trim();
    if (CTA_KEYWORDS.test(text)) count += 1;
  }
  while ((m = buttonRe.exec(html)) !== null) {
    const text = m[1].replace(/<[^>]+>/g, "").trim();
    if (CTA_KEYWORDS.test(text)) count += 1;
  }
  return count;
}

function countInternalLinksInHtml(html: string, hostname: string): number {
  if (!html) return 0;
  let count = 0;
  const re = /<a\b[^>]*href\s*=\s*"([^"]+)"/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const href = m[1];
    if (href.startsWith("/") && !href.startsWith("//")) {
      count += 1;
      continue;
    }
    try {
      const u = new URL(href);
      if (u.hostname === hostname) count += 1;
    } catch {
      // ignore
    }
  }
  return count;
}

export const contentRules: CheckDefinition[] = [
  {
    id: "content-depth",
    category: "content",
    label: "본문 깊이",
    severity: "critical",
    defaultRecommendation:
      "검색의도에 맞춰 800~1500자 이상으로 정보를 보강하세요.",
    run: (ctx): CheckOutput => {
      const wc = ctx.doc.wordCount;
      if (wc >= 800) {
        return { status: "pass", message: `본문이 ${wc}단어로 충분합니다.` };
      }
      if (wc >= 200) {
        return {
          status: "warn",
          message: `본문이 ${wc}단어로 다소 짧습니다.`,
        };
      }
      return {
        status: "fail",
        message: `본문이 ${wc}단어로 매우 얇습니다.`,
      };
    },
  },
  {
    id: "content-freshness",
    category: "content",
    label: "신선도",
    severity: "normal",
    defaultRecommendation:
      "주기적으로 통계·예시·링크를 검토하고 dateModified를 갱신하세요.",
    run: (ctx): CheckOutput => {
      const dates = jsonLdGetDates(ctx.doc.jsonLd);
      const candidate = dates.modified ?? ctx.doc.articleModifiedTime;
      if (!candidate) {
        return {
          status: "fail",
          message: "수정일 정보를 찾을 수 없습니다.",
        };
      }
      const ts = Date.parse(candidate);
      if (Number.isNaN(ts)) {
        return {
          status: "fail",
          message: `수정일 값(${candidate})을 해석할 수 없습니다.`,
        };
      }
      const ageDays = (Date.now() - ts) / (1000 * 60 * 60 * 24);
      if (ageDays <= 90) {
        return {
          status: "pass",
          message: `최근 ${Math.round(ageDays)}일 이내에 갱신되었습니다.`,
        };
      }
      if (ageDays <= 365) {
        return {
          status: "warn",
          message: `갱신 후 ${Math.round(ageDays)}일이 지났습니다.`,
        };
      }
      return {
        status: "fail",
        message: `갱신 후 ${Math.round(ageDays)}일이 지나 정보가 오래되었습니다.`,
      };
    },
  },
  {
    id: "content-eeat",
    category: "content",
    label: "E-E-A-T 신호",
    severity: "normal",
    defaultRecommendation:
      "저자 페이지·자격·1차 출처를 추가하고 외부 신뢰 사이트와 연결하세요.",
    run: (ctx): CheckOutput => {
      let signals = 0;
      if (ctx.doc.metaAuthor || jsonLdHasAuthor(ctx.doc.jsonLd)) signals += 1;
      const aboutLink = ctx.doc.links.some((l) =>
        /\/(about|team|회사|회사소개|팀)/i.test(l.absoluteHref),
      );
      if (aboutLink) signals += 1;
      const contactLink = ctx.doc.links.some((l) =>
        /\/(contact|문의|고객센터)/i.test(l.absoluteHref),
      );
      if (contactLink) signals += 1;
      if (ctx.parsedUrl.protocol === "https:") signals += 1;
      const authority = ctx.doc.links.some((l) =>
        AUTHORITY_DOMAINS.test(l.absoluteHref),
      );
      if (authority) signals += 1;
      if (signals >= 4) {
        return {
          status: "pass",
          message: `E-E-A-T 신호 ${signals}/5 항목이 충족됩니다.`,
        };
      }
      if (signals >= 2) {
        return {
          status: "warn",
          message: `E-E-A-T 신호 ${signals}/5 항목만 충족됩니다.`,
        };
      }
      return {
        status: "fail",
        message: `E-E-A-T 신호가 ${signals}/5로 매우 부족합니다.`,
      };
    },
  },
  {
    id: "content-readability",
    category: "content",
    label: "가독성",
    severity: "normal",
    defaultRecommendation:
      "문장을 50자 이내로 끊고 핵심은 굵게/리스트로 강조하세요.",
    run: (ctx): CheckOutput => {
      const avg = ctx.doc.avgSentenceLength;
      if (avg === 0) {
        return {
          status: "fail",
          message: "본문 문장을 측정할 수 없습니다.",
        };
      }
      if (avg <= 25) {
        return {
          status: "pass",
          message: `평균 문장 길이 ${avg.toFixed(1)}단어로 짧고 명확합니다.`,
        };
      }
      if (avg <= 40) {
        return {
          status: "warn",
          message: `평균 문장 길이 ${avg.toFixed(1)}단어로 다소 깁니다.`,
        };
      }
      return {
        status: "fail",
        message: `평균 문장 길이 ${avg.toFixed(1)}단어로 너무 깁니다.`,
      };
    },
  },
  {
    id: "content-uniqueness",
    category: "content",
    label: "고유성",
    severity: "normal",
    defaultRecommendation:
      "고유 인사이트·예시·이미지를 추가해 차별화하세요.",
    run: (ctx): CheckOutput => {
      if (ctx.doc.wordCount === 0) {
        return {
          status: "fail",
          message: "본문이 비어 있어 고유성을 측정할 수 없습니다.",
        };
      }
      const mainWords = ctx.doc.mainText.split(/\s+/).filter(Boolean).length;
      const ratio = mainWords === 0
        ? 0
        : (mainWords / ctx.doc.wordCount) * 100;
      const suffix = "(정적 분석 추정)";
      if (mainWords === 0) {
        return {
          status: "warn",
          message: `<main> 영역이 없어 고유 본문 비율을 추정하기 어렵습니다 ${suffix}.`,
        };
      }
      if (ratio >= 60) {
        return {
          status: "pass",
          message: `본문 중 main 영역이 ${ratio.toFixed(0)}%를 차지합니다 ${suffix}.`,
        };
      }
      if (ratio >= 30) {
        return {
          status: "warn",
          message: `main 영역 비중이 ${ratio.toFixed(0)}%로 보일러플레이트 비중이 높습니다 ${suffix}.`,
        };
      }
      return {
        status: "fail",
        message: `main 영역 비중이 ${ratio.toFixed(0)}%로 보일러플레이트가 본문을 압도합니다 ${suffix}.`,
      };
    },
  },
  {
    id: "content-multimedia",
    category: "content",
    label: "멀티미디어",
    severity: "normal",
    defaultRecommendation:
      "핵심 단락마다 한 개의 시각 자료(차트·다이어그램·스크린샷)를 추가하세요.",
    run: (ctx): CheckOutput => {
      const total =
        ctx.doc.images.length + ctx.doc.iframes + ctx.doc.videos;
      if (total >= 3) {
        return {
          status: "pass",
          message: `이미지·iframe·동영상이 총 ${total}개로 본문 흐름을 보강합니다.`,
        };
      }
      if (total >= 1) {
        return {
          status: "warn",
          message: `시각 자료가 ${total}개로 부족합니다.`,
        };
      }
      return {
        status: "fail",
        message: "본문에 어떤 시각 자료도 없습니다.",
      };
    },
  },
  {
    id: "content-cta",
    category: "content",
    label: "다음 행동 제시",
    severity: "normal",
    defaultRecommendation:
      "독자가 다음에 할 행동을 한 문장으로 명확히 제시하세요.",
    run: (ctx): CheckOutput => {
      const informationalSchema = isInformationalPage(ctx.doc.jsonLd);
      const informationalHeuristic =
        ctx.doc.externalHostsCount >= 5 && ctx.doc.wordCount >= 1500;
      if (informationalSchema || informationalHeuristic) {
        return {
          status: "pass",
          message: "정보성 페이지로 판단되어 CTA 필수 검사를 건너뜁니다.",
        };
      }
      const count = countCtaInHtml(ctx.doc.bodyLastThirdHtml);
      if (count >= 2) {
        return {
          status: "pass",
          message: `본문 마지막 영역에 CTA가 ${count}개 노출됩니다.`,
        };
      }
      if (count === 1) {
        return {
          status: "warn",
          message: "본문 마지막 영역에 CTA가 1개 노출되어 다소 약합니다.",
        };
      }
      return {
        status: "fail",
        message: "본문 끝부에 CTA로 볼 만한 링크/버튼이 없습니다.",
      };
    },
  },
  {
    id: "content-related",
    category: "content",
    label: "관련 글 연결",
    severity: "normal",
    defaultRecommendation:
      "주제별로 관련 글 3~5개를 본문 하단에 추천하세요.",
    run: (ctx): CheckOutput => {
      const count = countInternalLinksInHtml(
        ctx.doc.bodyLastTwentyHtml,
        ctx.parsedUrl.hostname,
      );
      if (count >= 3) {
        return {
          status: "pass",
          message: `본문 하단에 같은 도메인 링크가 ${count}개 연결되어 있습니다.`,
        };
      }
      if (count >= 1) {
        return {
          status: "warn",
          message: `본문 하단 내부 링크가 ${count}개로 부족합니다.`,
        };
      }
      return {
        status: "fail",
        message: "본문 하단에 관련 글로 볼 만한 내부 링크가 없습니다.",
      };
    },
  },
];
