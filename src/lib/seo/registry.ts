import type { CategoryDefinition, CheckDefinition } from "./types";
import { seoRules } from "./rules/seo";
import { seoExtraRules } from "./rules/seo-extra";
import { aeoRules } from "./rules/aeo";
import { aeoExtraRules } from "./rules/aeo-extra";
import { geoRules } from "./rules/geo";
import { geoExtraRules } from "./rules/geo-extra";
import { performanceRules } from "./rules/performance";
import { performanceExtraRules } from "./rules/performance-extra";
import { perfPsiRules } from "./rules/perf-psi";
import { a11yRules } from "./rules/accessibility";
import { a11yExtraRules } from "./rules/accessibility-extra";
import { contentRules } from "./rules/content";
import { contentExtraRules } from "./rules/content-extra";

export const ALL_CHECKS: CheckDefinition[] = [
  ...seoRules,
  ...seoExtraRules,
  ...aeoRules,
  ...aeoExtraRules,
  ...geoRules,
  ...geoExtraRules,
  ...performanceRules,
  ...performanceExtraRules,
  ...perfPsiRules,
  ...a11yRules,
  ...a11yExtraRules,
  ...contentRules,
  ...contentExtraRules,
];

export const ALL_CATEGORIES: CategoryDefinition[] = [
  {
    key: "seo",
    label: "검색엔진 최적화",
    shortLabel: "SEO",
    description:
      "검색엔진이 페이지를 정확히 인식하고 색인할 수 있는지 확인합니다.",
    weight: 0.22,
  },
  {
    key: "aeo",
    label: "답변엔진 최적화",
    shortLabel: "AEO",
    description:
      "검색결과의 즉답 영역(피처드 스니펫·FAQ)에 채택될 가능성을 측정합니다.",
    weight: 0.18,
  },
  {
    key: "geo",
    label: "AI 검색 최적화",
    shortLabel: "GEO",
    description:
      "ChatGPT·Perplexity·Google AI Overviews 같은 AI 검색이 콘텐츠를 인용·요약할 수 있는지 확인합니다.",
    weight: 0.15,
  },
  {
    key: "performance",
    label: "성능",
    shortLabel: "Performance",
    description:
      "Core Web Vitals 기준의 로딩·반응성·시각 안정성을 점검합니다.",
    weight: 0.2,
  },
  {
    key: "accessibility",
    label: "접근성",
    shortLabel: "A11y",
    description:
      "스크린리더 사용자와 키보드 사용자 모두에게 안전하게 도달하는지 점검합니다.",
    weight: 0.15,
  },
  {
    key: "content",
    label: "콘텐츠 품질",
    shortLabel: "Content",
    description:
      "글의 깊이·신선도·E-E-A-T 신호 등 본문 품질 자체를 평가합니다.",
    weight: 0.1,
  },
];
