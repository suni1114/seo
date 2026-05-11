import type { CheckDefinition, CheckOutput } from "../types";
import { isMarketingPage, SKIP_INFORMATIONAL_MESSAGE } from "./_helpers";

interface BotPolicy {
  mentioned: boolean;
  fullyDisallowed: boolean;
}

function checkBotPolicy(robotsTxt: string | null, botName: string): BotPolicy {
  if (!robotsTxt) return { mentioned: false, fullyDisallowed: false };
  const lines = robotsTxt.split(/\r?\n/);
  let inBlock = false;
  let fullyDisallowed = false;
  let mentioned = false;
  for (const raw of lines) {
    const line = raw.replace(/#.*$/, "").trim();
    if (!line) continue;
    const m = /^User-agent:\s*(.+)$/i.exec(line);
    if (m) {
      const ua = m[1].trim().toLowerCase();
      inBlock = ua === botName.toLowerCase();
      if (inBlock) mentioned = true;
      continue;
    }
    if (inBlock) {
      const dis = /^Disallow:\s*(.*)$/i.exec(line);
      if (dis && dis[1].trim() === "/") {
        fullyDisallowed = true;
      }
    }
  }
  return { mentioned, fullyDisallowed };
}

function makeBotRule(
  id: string,
  label: string,
  botName: string,
): CheckDefinition {
  return {
    id,
    category: "geo",
    label,
    severity: "minor",
    defaultRecommendation: `${botName}의 접근 정책을 robots.txt에 명시적으로 작성해 의도치 않은 차단을 방지하세요.`,
    run: (ctx): CheckOutput => {
      const policy = checkBotPolicy(ctx.robotsTxt, botName);
      if (!policy.mentioned) {
        return {
          status: "pass",
          message: `${botName} 차단 규칙이 없어 기본 허용 상태입니다.`,
        };
      }
      if (policy.fullyDisallowed) {
        return {
          status: "warn",
          message: `${botName}이(가) robots.txt에서 전체 차단되어 있습니다.`,
        };
      }
      return {
        status: "pass",
        message: `${botName} 정책이 robots.txt에 명시되어 있습니다.`,
      };
    },
  };
}

export const geoExtraRules: CheckDefinition[] = [
  makeBotRule("geo-gptbot-explicit", "GPTBot 정책", "GPTBot"),
  makeBotRule("geo-claudebot-explicit", "ClaudeBot 정책", "ClaudeBot"),
  makeBotRule(
    "geo-perplexitybot-explicit",
    "PerplexityBot 정책",
    "PerplexityBot",
  ),
  {
    id: "geo-llms-full-txt",
    category: "geo",
    label: "llms.txt 섹션 구성",
    severity: "normal",
    defaultRecommendation:
      "/llms.txt 또는 /llms-full.txt에 ## 섹션 5개 이상으로 구조화된 가이드를 제공하세요.",
    run: (ctx): CheckOutput => {
      if (!ctx.llmsTxt || ctx.llmsTxt.status >= 400) {
        return {
          status: "fail",
          message: "/llms.txt 가 발견되지 않았습니다.",
        };
      }
      const sectionCount = (ctx.llmsTxt.text.match(/^##\s+/gm) || []).length;
      if (sectionCount >= 5) {
        return {
          status: "pass",
          message: `llms.txt가 ${sectionCount}개 섹션으로 구성되어 있습니다.`,
        };
      }
      if (sectionCount >= 1) {
        return {
          status: "warn",
          message: `llms.txt 섹션이 ${sectionCount}개로 구조가 빈약합니다.`,
        };
      }
      return {
        status: "fail",
        message: "llms.txt 본문에 ## 섹션 헤딩이 발견되지 않았습니다.",
      };
    },
  },
  {
    id: "geo-article-tag",
    category: "geo",
    label: "<article> 시맨틱 태그",
    severity: "minor",
    defaultRecommendation:
      "본문 영역을 <article>로 감싸 AI 검색이 본문 영역을 명확히 식별할 수 있도록 하세요.",
    run: (ctx): CheckOutput => {
      const a = ctx.doc.semanticLandmarks.article;
      const m = ctx.doc.semanticLandmarks.main;
      if (a >= 1) {
        return { status: "pass", message: `<article> 태그 ${a}개가 사용되었습니다.` };
      }
      if (m >= 1) {
        return {
          status: "warn",
          message: "<article>은 없지만 <main>이 사용되어 있습니다.",
        };
      }
      return {
        status: "fail",
        message: "<article>/<main> 시맨틱 태그가 모두 발견되지 않았습니다.",
      };
    },
  },
  {
    id: "geo-author-schema",
    category: "geo",
    label: "JSON-LD 저자 정보",
    severity: "normal",
    defaultRecommendation:
      "JSON-LD 스키마에 author 객체와 name 필드를 채워 신뢰도를 높이세요.",
    run: (ctx): CheckOutput => {
      let withAuthor = 0;
      let withName = 0;
      const visit = (node: unknown): void => {
        if (!node || typeof node !== "object") return;
        if (Array.isArray(node)) {
          for (const item of node) visit(item);
          return;
        }
        const obj = node as Record<string, unknown>;
        if ("author" in obj) {
          withAuthor += 1;
          const author = obj.author;
          if (Array.isArray(author)) {
            if (
              author.some(
                (a) =>
                  a &&
                  typeof a === "object" &&
                  typeof (a as Record<string, unknown>).name === "string" &&
                  ((a as Record<string, unknown>).name as string).trim().length > 0,
              )
            ) {
              withName += 1;
            }
          } else if (author && typeof author === "object") {
            const name = (author as Record<string, unknown>).name;
            if (typeof name === "string" && name.trim().length > 0) {
              withName += 1;
            }
          } else if (typeof author === "string" && author.trim().length > 0) {
            withName += 1;
          }
        }
        for (const v of Object.values(obj)) visit(v);
      };
      for (const item of ctx.doc.jsonLd) visit(item);
      if (withName >= 1) {
        return {
          status: "pass",
          message: `JSON-LD에 저자 이름이 ${withName}건 포함되어 있습니다.`,
        };
      }
      if (withAuthor >= 1) {
        return {
          status: "warn",
          message: "author 필드는 있지만 name이 비어 있습니다.",
        };
      }
      if (isMarketingPage(ctx)) {
        return { status: "pass", message: SKIP_INFORMATIONAL_MESSAGE };
      }
      return {
        status: "fail",
        message: "JSON-LD에 author 정보가 발견되지 않았습니다.",
      };
    },
  },
  {
    id: "geo-citation-density",
    category: "geo",
    label: "권위 외부 링크",
    severity: "normal",
    defaultRecommendation:
      ".gov, .edu, wikipedia, scholar 등 권위 도메인을 인용해 AI 답변에서의 신뢰도를 높이세요.",
    run: (ctx): CheckOutput => {
      const externalLinks = ctx.doc.links.filter((l) => l.isExternal);
      if (externalLinks.length < 5) {
        if (isMarketingPage(ctx)) {
          return { status: "pass", message: SKIP_INFORMATIONAL_MESSAGE };
        }
        return {
          status: "warn",
          message: `외부 링크가 ${externalLinks.length}개로 평가에 충분하지 않습니다.`,
        };
      }
      const authorityRe = /(\.gov(?:\.[a-z]{2})?|\.edu(?:\.[a-z]{2})?|wikipedia\.org|scholar\.google|nih\.gov|who\.int|nature\.com|sciencedirect\.com)/i;
      const authority = externalLinks.filter((l) =>
        authorityRe.test(l.absoluteHref),
      );
      if (authority.length >= 1) {
        return {
          status: "pass",
          message: `외부 ${externalLinks.length}개 중 권위 도메인 링크 ${authority.length}개가 포함되었습니다.`,
        };
      }
      return {
        status: "warn",
        message: `외부 링크 ${externalLinks.length}개 중 권위 도메인 링크가 없습니다.`,
      };
    },
  },
  {
    id: "geo-question-answer-pairs",
    category: "geo",
    label: "Q&A 헤딩 패턴",
    severity: "normal",
    defaultRecommendation:
      "헤딩을 질문 형태로 작성하고 그 아래에 30단어 이상 답변 단락을 두면 AI 답변에 인용되기 쉽습니다.",
    run: (ctx): CheckOutput => {
      const headings = ctx.doc.allHeadings.filter(
        (h) => h.level === 2 || h.level === 3,
      );
      const text = ctx.doc.bodyText;
      let pairs = 0;
      for (const h of headings) {
        if (!/[?？]\s*$/.test(h.text.trim())) continue;
        const idx = text.indexOf(h.text.trim());
        if (idx === -1) continue;
        const after = text.slice(idx + h.text.length, idx + h.text.length + 800);
        const wordCount = after
          .split(/\s+/)
          .filter((w) => w.trim().length > 0).length;
        if (wordCount >= 30) pairs += 1;
      }
      if (pairs >= 2) {
        return { status: "pass", message: `질문형 Q&A 패턴이 ${pairs}쌍 발견되었습니다.` };
      }
      if (pairs >= 1) {
        return { status: "warn", message: `Q&A 패턴이 ${pairs}쌍만 발견되었습니다.` };
      }
      if (isMarketingPage(ctx)) {
        return { status: "pass", message: SKIP_INFORMATIONAL_MESSAGE };
      }
      return { status: "fail", message: "질문형 헤딩과 답변 단락 쌍이 발견되지 않았습니다." };
    },
  },
  {
    id: "geo-author-byline",
    category: "geo",
    label: "작성자 표기",
    severity: "normal",
    defaultRecommendation:
      "meta author 또는 schema.org Article의 author 필드로 작성자/조직을 명시하세요.",
    run: (ctx): CheckOutput => {
      if (ctx.doc.metaAuthor && ctx.doc.metaAuthor.trim().length > 0) {
        return {
          status: "pass",
          message:
            "작성자 정보가 명시되어 있어 AI 답변에서 인용 신뢰도가 높습니다.",
        };
      }
      const hasJsonLdAuthor = (() => {
        const visit = (node: unknown): boolean => {
          if (!node || typeof node !== "object") return false;
          if (Array.isArray(node)) {
            return node.some(visit);
          }
          const obj = node as Record<string, unknown>;
          if ("author" in obj) {
            const author = obj.author;
            if (typeof author === "string" && author.trim().length > 0) {
              return true;
            }
            if (Array.isArray(author)) {
              if (
                author.some(
                  (a) =>
                    a &&
                    typeof a === "object" &&
                    typeof (a as Record<string, unknown>).name === "string" &&
                    ((a as Record<string, unknown>).name as string).trim()
                      .length > 0,
                )
              ) {
                return true;
              }
            } else if (author && typeof author === "object") {
              const name = (author as Record<string, unknown>).name;
              if (typeof name === "string" && name.trim().length > 0) {
                return true;
              }
            }
          }
          return Object.values(obj).some(visit);
        };
        return ctx.doc.jsonLd.some(visit);
      })();
      if (hasJsonLdAuthor) {
        return {
          status: "pass",
          message:
            "작성자 정보가 명시되어 있어 AI 답변에서 인용 신뢰도가 높습니다.",
        };
      }
      if (/\bby\s+[A-Z가-힣][\w가-힣\s.\-]{1,40}/.test(ctx.doc.bodyText)) {
        return {
          status: "pass",
          message:
            "작성자 정보가 명시되어 있어 AI 답변에서 인용 신뢰도가 높습니다.",
        };
      }
      return {
        status: "fail",
        message:
          "작성자 정보가 명시되지 않아 AI 검색 신뢰성 점수가 낮아질 수 있습니다.",
      };
    },
  },
  {
    id: "geo-publication-date",
    category: "geo",
    label: "게시일/업데이트일 표기",
    severity: "normal",
    defaultRecommendation:
      "article:published_time 또는 schema.org datePublished/dateModified를 추가하세요.",
    run: (ctx): CheckOutput => {
      if (ctx.doc.articlePublishedTime || ctx.doc.articleModifiedTime) {
        return {
          status: "pass",
          message: "게시일/업데이트일이 명시되어 있어 신선도 시그널이 있습니다.",
        };
      }
      return {
        status: "fail",
        message: "게시일이 명시되지 않아 AI가 정보 신선도를 판단하기 어렵습니다.",
      };
    },
  },
  {
    id: "geo-citation-source",
    category: "geo",
    label: "외부 출처 인용",
    severity: "minor",
    defaultRecommendation: "본문에 권위 있는 외부 출처 1~2개를 인용하세요.",
    run: (ctx): CheckOutput => {
      const count = ctx.doc.externalLinksCount;
      if (count >= 1) {
        return {
          status: "pass",
          message: `외부 출처 ${count}개 인용. AI가 신뢰성 신호로 활용 가능.`,
        };
      }
      return {
        status: "warn",
        message: "외부 출처 인용이 없어 사실성 신호가 약합니다.",
      };
    },
  },
  {
    id: "geo-definition-block",
    category: "geo",
    label: "정의 문장 패턴",
    severity: "normal",
    defaultRecommendation:
      "핵심 개념을 정의하는 1~2문장을 본문 상단에 배치하세요. 예: 'OOO란 ...입니다.'",
    run: (ctx): CheckOutput => {
      const text = ctx.doc.mainText || ctx.doc.bodyText;
      const koreanDef =
        /[가-힣A-Za-z0-9_]+(?:란|이란|는|은)\s*[^.?!]{5,80}[입이다]/;
      const englishDef = /\b(is|are|means|refers to)\b/;
      const matched = ctx.doc.isKoreanPage
        ? koreanDef.test(text)
        : koreanDef.test(text) || englishDef.test(text);
      if (matched) {
        return {
          status: "pass",
          message: "정의 문장 패턴이 발견되어 AI 즉답 인용에 유리합니다.",
        };
      }
      return {
        status: "warn",
        message: "정의 문장 패턴이 없어 AI 발췌 가능성이 낮습니다.",
      };
    },
  },
  {
    id: "geo-list-density",
    category: "geo",
    label: "목록 구조 밀도",
    severity: "minor",
    defaultRecommendation:
      "단계/체크리스트 형식을 ul/ol 태그로 명시적으로 구조화하세요.",
    run: (ctx): CheckOutput => {
      const listCount = ctx.doc.ulCount + ctx.doc.olCount;
      const ratio = listCount / Math.max(ctx.doc.sentenceCount, 1);
      if (ratio >= 0.05) {
        return {
          status: "pass",
          message: `본문에 구조화된 목록이 충분합니다 (UL/OL ${listCount}개).`,
        };
      }
      if (ratio >= 0.02) {
        return {
          status: "warn",
          message: `목록 구조가 부족해 AI가 항목별 답변을 생성하기 어렵습니다.`,
        };
      }
      return {
        status: "fail",
        message: "목록 구조가 부족해 AI가 항목별 답변을 생성하기 어렵습니다.",
      };
    },
  },
  {
    id: "geo-brand-context-intro",
    category: "geo",
    label: "도입부 브랜드 컨텍스트",
    severity: "critical",
    defaultRecommendation:
      "첫 단락 내에 사이트/브랜드명과 핵심 카테고리를 자연스럽게 언급하세요.",
    run: (ctx): CheckOutput => {
      const brand = ctx.doc.brandToken?.toLowerCase().trim();
      if (!brand) {
        return {
          status: "fail",
          message:
            "본문 도입부에 브랜드명이 없어 AI가 사이트 정체성을 인식하기 어렵습니다.",
        };
      }
      const intro = ctx.doc.bodyText.slice(0, 600).toLowerCase();
      if (intro.includes(brand)) {
        return {
          status: "pass",
          message:
            "본문 도입부에 브랜드/도메인이 명시되어 AI가 사이트 컨텍스트를 빠르게 파악합니다.",
        };
      }
      return {
        status: "fail",
        message:
          "본문 도입부에 브랜드명이 없어 AI가 사이트 정체성을 인식하기 어렵습니다.",
      };
    },
  },
];
