import type { CheckDefinition, CheckOutput } from "../types";

export const a11yExtraRules: CheckDefinition[] = [
  {
    id: "a11y-doctype",
    category: "accessibility",
    label: "HTML5 DOCTYPE (a11y)",
    severity: "normal",
    defaultRecommendation:
      "<!DOCTYPE html> 선언을 추가해 보조 기술이 표준 모드로 페이지를 해석하도록 하세요.",
    run: (ctx): CheckOutput => {
      const trimmed = ctx.html.trimStart();
      if (/^<!DOCTYPE\s+html/i.test(trimmed)) {
        return { status: "pass", message: "HTML5 DOCTYPE이 선언되어 있습니다." };
      }
      return { status: "fail", message: "HTML5 DOCTYPE이 선언되어 있지 않습니다." };
    },
  },
  {
    id: "a11y-iframe-title",
    category: "accessibility",
    label: "iframe title 속성",
    severity: "normal",
    defaultRecommendation:
      "모든 <iframe>에 의미를 설명하는 title 속성을 추가하세요.",
    run: (ctx): CheckOutput => {
      const total = (ctx.html.match(/<iframe\b[^>]*>/gi) || []).length;
      if (total === 0) {
        return { status: "pass", message: "페이지에 iframe이 없습니다." };
      }
      const withTitle = (ctx.html.match(/<iframe\b[^>]+title=["'][^"']+["']/gi) || []).length;
      const ratio = (withTitle / total) * 100;
      const pct = ratio.toFixed(0);
      if (ratio === 100) {
        return { status: "pass", message: `iframe ${total}개 모두 title이 설정되어 있습니다.` };
      }
      if (ratio >= 50) {
        return {
          status: "warn",
          message: `iframe ${total}개 중 ${withTitle}개(${pct}%)에만 title이 있습니다.`,
        };
      }
      return {
        status: "fail",
        message: `iframe ${total}개 중 ${withTitle}개(${pct}%)에만 title이 있습니다.`,
      };
    },
  },
  {
    id: "a11y-img-empty-alt",
    category: "accessibility",
    label: "장식 이미지 빈 alt",
    severity: "minor",
    defaultRecommendation:
      "장식용 이미지는 alt=\"\"로 명시하고, 의미 있는 이미지는 의미를 담은 alt를 작성하세요.",
    run: (ctx): CheckOutput => {
      const imgs = ctx.doc.images;
      if (imgs.length === 0) {
        return { status: "pass", message: "이미지가 없습니다." };
      }
      const emptyAlt = imgs.filter((i) => i.alt !== null && i.alt.trim() === "").length;
      const ratio = (emptyAlt / imgs.length) * 100;
      const pct = ratio.toFixed(0);
      return {
        status: "warn",
        message: `이미지 ${imgs.length}개 중 ${emptyAlt}개(${pct}%)가 빈 alt입니다. 장식/의미 구분이 적절한지 확인하세요.`,
      };
    },
  },
  {
    id: "a11y-target-blank-rel",
    category: "accessibility",
    label: "target=_blank rel 보안",
    severity: "normal",
    defaultRecommendation:
      "target=\"_blank\" 링크에는 rel=\"noopener\" 또는 rel=\"noreferrer\"를 함께 지정하세요.",
    run: (ctx): CheckOutput => {
      const blankLinks = ctx.html.match(/<a\b[^>]*target=["']_blank["'][^>]*>/gi) || [];
      if (blankLinks.length === 0) {
        return { status: "pass", message: "target=\"_blank\" 링크가 없습니다." };
      }
      const safe = blankLinks.filter((tag) =>
        /rel=["'][^"']*(?:noopener|noreferrer)[^"']*["']/i.test(tag),
      ).length;
      const ratio = (safe / blankLinks.length) * 100;
      const pct = ratio.toFixed(0);
      if (ratio === 100) {
        return {
          status: "pass",
          message: `target=\"_blank\" 링크 ${blankLinks.length}개 모두 noopener/noreferrer가 설정되어 있습니다.`,
        };
      }
      if (ratio >= 50) {
        return {
          status: "warn",
          message: `target=\"_blank\" 링크 ${blankLinks.length}개 중 ${safe}개(${pct}%)에만 rel이 있습니다.`,
        };
      }
      return {
        status: "fail",
        message: `target=\"_blank\" 링크 ${blankLinks.length}개 중 ${safe}개(${pct}%)에만 rel이 있습니다.`,
      };
    },
  },
  {
    id: "a11y-button-text",
    category: "accessibility",
    label: "버튼 접근 가능한 이름",
    severity: "normal",
    defaultRecommendation:
      "<button>에 텍스트 또는 aria-label로 명확한 이름을 부여하세요.",
    run: (ctx): CheckOutput => {
      const buttons = ctx.html.match(/<button\b[^>]*>[\s\S]*?<\/button>/gi) || [];
      if (buttons.length === 0) {
        return { status: "pass", message: "<button> 요소가 없습니다." };
      }
      let empty = 0;
      for (const b of buttons) {
        const inner = b
          .replace(/<button\b[^>]*>/i, "")
          .replace(/<\/button>/i, "")
          .replace(/<[^>]+>/g, "")
          .trim();
        const hasAriaLabel = /aria-label=["'][^"']+["']/i.test(b);
        const hasAriaLabelledby = /aria-labelledby=["'][^"']+["']/i.test(b);
        if (inner.length === 0 && !hasAriaLabel && !hasAriaLabelledby) {
          empty += 1;
        }
      }
      if (empty === 0) {
        return {
          status: "pass",
          message: `버튼 ${buttons.length}개 모두 접근 가능한 이름이 있습니다.`,
        };
      }
      if (empty < buttons.length) {
        return {
          status: "warn",
          message: `버튼 ${buttons.length}개 중 ${empty}개에 접근 가능한 이름이 없습니다.`,
        };
      }
      return {
        status: "fail",
        message: `버튼 ${buttons.length}개 모두 접근 가능한 이름이 없습니다.`,
      };
    },
  },
  {
    id: "a11y-table-caption",
    category: "accessibility",
    label: "표 caption",
    severity: "normal",
    defaultRecommendation:
      "데이터 표에는 <caption>으로 표의 목적을 명확히 설명하세요.",
    run: (ctx): CheckOutput => {
      const tables = ctx.html.match(/<table\b[\s\S]*?<\/table>/gi) || [];
      if (tables.length === 0) {
        return { status: "pass", message: "표가 사용되지 않았습니다." };
      }
      const withCaption = tables.filter((t) => /<caption\b/i.test(t)).length;
      const ratio = (withCaption / tables.length) * 100;
      const pct = ratio.toFixed(0);
      if (ratio === 100) {
        return { status: "pass", message: `표 ${tables.length}개 모두 caption이 있습니다.` };
      }
      if (ratio >= 50) {
        return {
          status: "warn",
          message: `표 ${tables.length}개 중 ${withCaption}개(${pct}%)만 caption이 있습니다.`,
        };
      }
      return {
        status: "fail",
        message: `표 ${tables.length}개 중 ${withCaption}개(${pct}%)만 caption이 있습니다.`,
      };
    },
  },
  {
    id: "a11y-heading-empty",
    category: "accessibility",
    label: "빈 헤딩",
    severity: "normal",
    defaultRecommendation:
      "텍스트가 없는 헤딩은 제거하거나 적절한 텍스트를 채우세요.",
    run: (ctx): CheckOutput => {
      const empty = ctx.doc.allHeadings.filter((h) => h.text.trim().length === 0).length;
      if (empty === 0) {
        return { status: "pass", message: "빈 헤딩이 없습니다." };
      }
      if (empty <= 2) {
        return { status: "warn", message: `빈 헤딩이 ${empty}개 발견되었습니다.` };
      }
      return { status: "fail", message: `빈 헤딩이 ${empty}개 발견되었습니다.` };
    },
  },
  {
    id: "a11y-meta-refresh",
    category: "accessibility",
    label: "meta refresh 사용",
    severity: "minor",
    defaultRecommendation:
      "사용자의 통제권을 빼앗는 meta refresh 대신 클라이언트/서버 측 리다이렉트를 사용하세요.",
    run: (ctx): CheckOutput => {
      if (/<meta[^>]+http-equiv=["']refresh["']/i.test(ctx.html)) {
        return {
          status: "fail",
          message: "meta refresh 태그가 사용되고 있습니다 (접근성 안티 패턴).",
        };
      }
      return { status: "pass", message: "meta refresh 태그가 사용되지 않았습니다." };
    },
  },
];
