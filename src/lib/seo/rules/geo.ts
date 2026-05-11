import type { CheckDefinition, CheckOutput } from "../types";

const AI_BOTS = ["GPTBot", "PerplexityBot", "ClaudeBot", "CCBot"];

function jsonLdHasField(items: unknown[], field: string): boolean {
  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    if (field in (item as Record<string, unknown>)) return true;
    const graph = (item as { "@graph"?: unknown })["@graph"];
    if (Array.isArray(graph) && jsonLdHasField(graph, field)) return true;
  }
  return false;
}

function parseRobotsBlocks(robots: string): {
  agent: string;
  disallows: string[];
}[] {
  const lines = robots.split(/\r?\n/);
  const blocks: { agent: string; disallows: string[] }[] = [];
  let current: { agent: string; disallows: string[] } | null = null;
  for (const raw of lines) {
    const line = raw.replace(/#.*$/, "").trim();
    if (!line) continue;
    const ua = line.match(/^user-agent\s*:\s*(.+)$/i);
    if (ua) {
      current = { agent: ua[1].trim(), disallows: [] };
      blocks.push(current);
      continue;
    }
    if (!current) continue;
    const dis = line.match(/^disallow\s*:\s*(.*)$/i);
    if (dis) current.disallows.push(dis[1].trim());
  }
  return blocks;
}

function isBotBlocked(robots: string, agent: string): boolean {
  const blocks = parseRobotsBlocks(robots);
  for (const block of blocks) {
    if (block.agent.toLowerCase() === agent.toLowerCase()) {
      if (block.disallows.includes("/")) return true;
    }
  }
  return false;
}

export const geoRules: CheckDefinition[] = [
  {
    id: "geo-llms-txt",
    category: "geo",
    label: "llms.txt",
    severity: "normal",
    defaultRecommendation:
      "/llms.txt에 사이트 개요와 가장 인용시킬 페이지 5~20개를 정리하세요.",
    run: (ctx): CheckOutput => {
      const llms = ctx.llmsTxt;
      if (llms && llms.status === 200 && llms.text.trim().length >= 50) {
        return {
          status: "pass",
          message: `llms.txt가 ${llms.text.trim().length}자로 게시되어 있습니다.`,
        };
      }
      if (llms && llms.status === 200) {
        return {
          status: "warn",
          message: "llms.txt가 있지만 내용이 너무 짧습니다.",
        };
      }
      return { status: "fail", message: "llms.txt 파일이 없습니다." };
    },
  },
  {
    id: "geo-citability",
    category: "geo",
    label: "인용 가능 단락",
    severity: "critical",
    defaultRecommendation:
      "각 섹션 첫 문단을 1~2문장의 자급자족(self-contained) 답변으로 다듬으세요.",
    run: (ctx): CheckOutput => {
      const lengths = ctx.doc.paragraphLengths;
      if (lengths.length === 0) {
        return { status: "fail", message: "본문 단락이 없어 측정할 수 없습니다." };
      }
      const inRange = lengths.filter((n) => n >= 30 && n <= 200).length;
      const ratio = (inRange / lengths.length) * 100;
      if (ratio >= 50) {
        return {
          status: "pass",
          message: `단락 ${lengths.length}개 중 ${inRange}개(${ratio.toFixed(0)}%)가 인용 적합 길이입니다.`,
        };
      }
      if (ratio >= 20) {
        return {
          status: "warn",
          message: `인용 적합 단락 비율이 ${ratio.toFixed(0)}%로 낮습니다.`,
        };
      }
      return {
        status: "fail",
        message: "AI가 인용할 만한 단락이 거의 없습니다.",
      };
    },
  },
  {
    id: "geo-brand-mention",
    category: "geo",
    label: "브랜드 명시 횟수",
    severity: "critical",
    defaultRecommendation:
      "본문·캡션·CTA에 브랜드명을 자연스럽게 5회 이상 노출하세요.",
    run: (ctx): CheckOutput => {
      const count = ctx.doc.brandMentionCount;
      if (count >= 5) {
        return {
          status: "pass",
          message: `브랜드명이 본문에 ${count}회 등장합니다.`,
        };
      }
      if (count >= 1) {
        return {
          status: "warn",
          message: `브랜드명 노출이 ${count}회로 부족합니다.`,
        };
      }
      return { status: "fail", message: "본문에서 브랜드명을 찾을 수 없습니다." };
    },
  },
  {
    id: "geo-passage-clarity",
    category: "geo",
    label: "패시지 명확성",
    severity: "normal",
    defaultRecommendation: "한 단락당 한 가지 주제, 3~5문장을 유지하세요.",
    run: (ctx): CheckOutput => {
      const lengths = ctx.doc.paragraphLengths;
      if (lengths.length === 0) {
        return { status: "fail", message: "단락 자체가 없어 측정 불가합니다." };
      }
      const avg = lengths.reduce((a, b) => a + b, 0) / lengths.length;
      if (avg >= 25 && avg <= 100) {
        return {
          status: "pass",
          message: `평균 단락 길이 ${avg.toFixed(0)}단어로 적정합니다.`,
        };
      }
      if (avg > 100 && avg <= 200) {
        return {
          status: "warn",
          message: `평균 단락 길이 ${avg.toFixed(0)}단어로 다소 깁니다.`,
        };
      }
      if (avg > 200) {
        return {
          status: "fail",
          message: `평균 단락 길이 ${avg.toFixed(0)}단어로 너무 깁니다.`,
        };
      }
      return {
        status: "warn",
        message: `평균 단락 길이 ${avg.toFixed(0)}단어로 너무 짧습니다.`,
      };
    },
  },
  {
    id: "geo-jsonld",
    category: "geo",
    label: "JSON-LD 스키마",
    severity: "normal",
    defaultRecommendation:
      "Article·Product·Organization 등 페이지 유형 스키마를 JSON-LD로 추가하세요.",
    run: (ctx): CheckOutput => {
      const count = ctx.doc.jsonLd.length;
      const errors = ctx.doc.jsonLdParseErrors;
      if (count >= 1 && errors === 0) {
        return {
          status: "pass",
          message: `JSON-LD 스키마 ${count}개가 정상적으로 적용되어 있습니다.`,
        };
      }
      if (count >= 1) {
        return {
          status: "warn",
          message: `JSON-LD 스키마는 있지만 ${errors}개 블록에서 파싱 오류가 발생했습니다.`,
        };
      }
      return { status: "fail", message: "구조화 데이터가 전혀 없습니다." };
    },
  },
  {
    id: "geo-bot-access",
    category: "geo",
    label: "AI 크롤러 접근",
    severity: "critical",
    defaultRecommendation:
      "공개 콘텐츠라면 GPTBot·CCBot·PerplexityBot을 허용해 인용 가능성을 높이세요.",
    run: (ctx): CheckOutput => {
      if (!ctx.robotsTxt) {
        return {
          status: "pass",
          message: "robots.txt가 없어 AI 크롤러는 기본적으로 허용됩니다.",
        };
      }
      const blocked = AI_BOTS.filter((b) => isBotBlocked(ctx.robotsTxt!, b));
      if (blocked.length === 0) {
        return {
          status: "pass",
          message: "주요 AI 크롤러가 robots.txt에서 차단되지 않습니다.",
        };
      }
      if (blocked.length === AI_BOTS.length) {
        return {
          status: "fail",
          message: "주요 AI 크롤러가 모두 차단되어 있습니다.",
        };
      }
      return {
        status: "warn",
        message: `${blocked.join(", ")}이(가) robots.txt에서 차단됩니다.`,
      };
    },
  },
  {
    id: "geo-freshness-signal",
    category: "geo",
    label: "최신성 신호",
    severity: "normal",
    defaultRecommendation:
      "정기적으로 dateModified를 갱신하고 본문 상단에도 표시하세요.",
    run: (ctx): CheckOutput => {
      const hasMeta = !!ctx.doc.articleModifiedTime;
      const hasModifiedJsonLd = jsonLdHasField(ctx.doc.jsonLd, "dateModified");
      const hasPublishedJsonLd = jsonLdHasField(
        ctx.doc.jsonLd,
        "datePublished",
      );
      const hasPublishedMeta = !!ctx.doc.articlePublishedTime;
      const modifiedPresent = hasMeta || hasModifiedJsonLd;
      const publishedPresent = hasPublishedJsonLd || hasPublishedMeta;
      if (modifiedPresent && publishedPresent) {
        return {
          status: "pass",
          message: "datePublished와 dateModified가 모두 노출됩니다.",
        };
      }
      if (modifiedPresent || publishedPresent) {
        return {
          status: "warn",
          message: "발행일·수정일 중 한 가지만 노출됩니다.",
        };
      }
      return { status: "fail", message: "어떤 날짜 정보도 노출되지 않습니다." };
    },
  },
  {
    id: "geo-external-mentions",
    category: "geo",
    label: "외부 언급",
    severity: "normal",
    defaultRecommendation:
      "보도자료·인터뷰·기고를 통해 신뢰도 높은 외부 인용을 확보하세요.",
    run: (ctx): CheckOutput => {
      const hosts = ctx.doc.externalHostsCount;
      if (hosts >= 3) {
        return {
          status: "pass",
          message: `외부 도메인 ${hosts}곳으로 인용·언급 신호가 풍부합니다.`,
        };
      }
      if (hosts >= 1) {
        return {
          status: "warn",
          message: `외부 인용 도메인이 ${hosts}곳으로 부족합니다.`,
        };
      }
      return {
        status: "fail",
        message: "외부 매체와의 연결 흔적이 확인되지 않습니다.",
      };
    },
  },
];
