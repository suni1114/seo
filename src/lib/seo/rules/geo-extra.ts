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
];
