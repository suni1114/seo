import type { CheckDefinition, CheckOutput } from "../types";

const TRACKING_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "fbclid",
  "gclid",
  "yclid",
];

export const seoRules: CheckDefinition[] = [
  {
    id: "seo-title",
    category: "seo",
    label: "타이틀 태그",
    severity: "critical",
    defaultRecommendation:
      "30~60자 사이로 핵심 키워드를 앞쪽에 배치하고 페이지마다 고유하게 작성하세요.",
    run: (ctx): CheckOutput => {
      const title = ctx.doc.title.trim();
      const len = [...title].length;
      if (len === 0) {
        return { status: "fail", message: "타이틀 태그가 비어 있습니다." };
      }
      if (len > 70) {
        return {
          status: "fail",
          message: `제목이 ${len}자로 검색 결과에서 잘릴 가능성이 큽니다.`,
        };
      }
      if (len < 30) {
        return {
          status: "warn",
          message: `제목이 ${len}자로 다소 짧아 키워드를 충분히 담기 어렵습니다.`,
        };
      }
      if (len > 60) {
        return {
          status: "warn",
          message: `제목이 ${len}자로 검색 결과에서 일부 잘릴 수 있습니다.`,
        };
      }
      return {
        status: "pass",
        message: `제목 ${len}자로 적정 길이를 만족합니다.`,
      };
    },
  },
  {
    id: "seo-description",
    category: "seo",
    label: "메타 설명",
    severity: "critical",
    defaultRecommendation:
      "120~160자 사이로 행동을 유도하는 한 줄 요약을 추가하세요.",
    run: (ctx): CheckOutput => {
      const desc = ctx.doc.metaDescription.trim();
      const len = [...desc].length;
      if (len === 0) {
        return { status: "fail", message: "메타 설명이 누락되어 있습니다." };
      }
      if (len < 60 || len > 200) {
        return {
          status: "fail",
          message: `메타 설명이 ${len}자로 권장 범위를 크게 벗어납니다.`,
        };
      }
      if (len < 120 || len > 160) {
        return {
          status: "warn",
          message: `메타 설명이 ${len}자로 권장 범위(120~160자)에서 벗어납니다.`,
        };
      }
      return {
        status: "pass",
        message: `메타 설명 ${len}자로 적정 길이를 만족합니다.`,
      };
    },
  },
  {
    id: "seo-h1",
    category: "seo",
    label: "H1 단일 사용",
    severity: "critical",
    defaultRecommendation:
      "페이지 주제를 대표하는 H1을 단 하나만 두고, 나머지는 H2~H4로 계층화하세요.",
    run: (ctx): CheckOutput => {
      const count = ctx.doc.h1Texts.length;
      if (count === 0) {
        return { status: "fail", message: "H1 태그가 발견되지 않았습니다." };
      }
      if (count >= 4) {
        return {
          status: "fail",
          message: `H1이 ${count}개 사용되어 본문 핵심이 분산됩니다.`,
        };
      }
      if (count > 1) {
        return {
          status: "warn",
          message: `H1이 ${count}개 감지됐습니다. 본문 핵심 메시지가 분산될 수 있습니다.`,
        };
      }
      return {
        status: "pass",
        message: "페이지에 H1이 하나만 사용되었습니다.",
      };
    },
  },
  {
    id: "seo-headings",
    category: "seo",
    label: "헤딩 계층 구조",
    severity: "normal",
    defaultRecommendation:
      "H1 → H2 → H3 순서로 계층을 유지하고, 단계를 건너뛰지 마세요.",
    run: (ctx): CheckOutput => {
      const headings = ctx.doc.allHeadings;
      const nonH1 = headings.filter((h) => h.level !== 1);
      if (nonH1.length === 0 && ctx.doc.h1Texts.length === 0) {
        return {
          status: "fail",
          message: "헤딩 태그가 발견되지 않아 본문 구조 파악이 어렵습니다.",
        };
      }
      let prevLevel = 0;
      let skipped = 0;
      for (const h of headings) {
        if (prevLevel !== 0 && h.level > prevLevel + 1) skipped += 1;
        prevLevel = h.level;
      }
      if (skipped === 0) {
        return {
          status: "pass",
          message: `헤딩 ${headings.length}개가 단계 누락 없이 구성되어 있습니다.`,
        };
      }
      return {
        status: "warn",
        message: `헤딩 단계가 ${skipped}곳에서 건너뛰어졌습니다.`,
      };
    },
  },
  {
    id: "seo-canonical",
    category: "seo",
    label: "Canonical URL",
    severity: "critical",
    defaultRecommendation:
      "중복 URL이 있을 때 표준 URL을 명시해 색인 분산을 방지하세요.",
    run: (ctx): CheckOutput => {
      if (!ctx.doc.canonical) {
        return { status: "fail", message: "canonical 태그가 누락되었습니다." };
      }
      try {
        const canonical = new URL(ctx.doc.canonical);
        const final = new URL(ctx.finalUrl);
        if (canonical.hostname !== final.hostname) {
          return {
            status: "warn",
            message: `canonical이 다른 도메인(${canonical.hostname})을 가리키고 있습니다.`,
          };
        }
        return {
          status: "pass",
          message: "정상적인 canonical URL이 지정되어 있습니다.",
        };
      } catch {
        return {
          status: "warn",
          message: "canonical URL을 해석할 수 없습니다.",
        };
      }
    },
  },
  {
    id: "seo-robots",
    category: "seo",
    label: "robots 메타",
    severity: "critical",
    defaultRecommendation:
      "공개 페이지에는 noindex를 제거하고 robots.txt 정책을 점검하세요.",
    run: (ctx): CheckOutput => {
      const robots = (ctx.doc.metaRobots ?? "").toLowerCase();
      if (robots.includes("noindex")) {
        return {
          status: "fail",
          message: "메타 robots에 noindex가 적용되어 색인이 차단됩니다.",
        };
      }
      if (robots.includes("nofollow") && !robots.includes("index")) {
        return {
          status: "warn",
          message: "메타 robots에 nofollow가 단독으로 지정되어 있습니다.",
        };
      }
      return {
        status: "pass",
        message: "검색엔진이 페이지를 색인할 수 있도록 설정되어 있습니다.",
      };
    },
  },
  {
    id: "seo-sitemap",
    category: "seo",
    label: "XML 사이트맵",
    severity: "normal",
    defaultRecommendation:
      "/sitemap.xml 또는 sitemap_index.xml을 생성하고 robots.txt에 등록하세요.",
    run: (ctx): CheckOutput => {
      if (!ctx.robotsTxt) {
        return { status: "fail", message: "robots.txt 파일을 찾을 수 없습니다." };
      }
      const hasSitemap = /^sitemap\s*:/im.test(ctx.robotsTxt);
      if (hasSitemap) {
        return {
          status: "pass",
          message: "robots.txt에 사이트맵이 등록되어 있습니다.",
        };
      }
      return {
        status: "warn",
        message: "robots.txt는 존재하지만 사이트맵 항목이 없습니다.",
      };
    },
  },
  {
    id: "seo-internal-links",
    category: "seo",
    label: "내부 링크",
    severity: "normal",
    defaultRecommendation:
      "관련 콘텐츠로 향하는 본문 링크 3~10개를 자연스럽게 배치하세요.",
    run: (ctx): CheckOutput => {
      const count = ctx.doc.internalLinksCount;
      if (count >= 5) {
        return {
          status: "pass",
          message: `내부 링크 ${count}개가 발견되어 색인 도달이 양호합니다.`,
        };
      }
      if (count >= 2) {
        return {
          status: "warn",
          message: `내부 링크가 ${count}개로 다소 부족합니다.`,
        };
      }
      return {
        status: "fail",
        message: `내부 링크가 ${count}개로 색인 도달이 어렵습니다.`,
      };
    },
  },
  {
    id: "seo-url",
    category: "seo",
    label: "URL 가독성",
    severity: "normal",
    defaultRecommendation:
      "kebab-case로 의미 있는 키워드를 포함시키고 추적 파라미터는 제거하세요.",
    run: (ctx): CheckOutput => {
      const path = ctx.parsedUrl.pathname;
      const search = ctx.parsedUrl.searchParams;
      const length = path.length + (ctx.parsedUrl.search?.length ?? 0);
      const hasTracking = TRACKING_PARAMS.some((p) => search.has(p));
      const onlyId = /\/[0-9a-f]{16,}\/?$/i.test(path);
      if (length > 130 || onlyId) {
        return {
          status: "fail",
          message: onlyId
            ? "URL 경로가 의미 없는 식별자만으로 구성되어 있습니다."
            : `URL이 ${length}자로 너무 깁니다.`,
        };
      }
      if (length > 90 || hasTracking) {
        return {
          status: "warn",
          message: hasTracking
            ? "URL에 utm 등 추적 파라미터가 포함되어 있습니다."
            : `URL이 ${length}자로 다소 깁니다.`,
        };
      }
      return {
        status: "pass",
        message: `URL ${length}자로 짧고 가독성이 양호합니다.`,
      };
    },
  },
  {
    id: "seo-og",
    category: "seo",
    label: "Open Graph",
    severity: "normal",
    defaultRecommendation:
      "og:title, og:description, og:image, og:url을 페이지마다 설정하세요.",
    run: (ctx): CheckOutput => {
      const required = ["title", "description", "image", "url"];
      const og = ctx.doc.ogTags;
      const present = required.filter((k) => (og[k] ?? "").trim().length > 0);
      if (present.length === required.length) {
        return {
          status: "pass",
          message: "Open Graph 필수 태그 4종이 모두 설정되어 있습니다.",
        };
      }
      if (present.length <= 1) {
        return {
          status: "fail",
          message: `Open Graph 태그가 ${present.length}개만 설정되어 거의 비어 있습니다.`,
        };
      }
      const missing = required.filter((k) => !present.includes(k));
      return {
        status: "warn",
        message: `Open Graph 태그 중 ${missing.join(", ")}가 누락되었습니다.`,
      };
    },
  },
];
