import type { CheckDefinition, CheckOutput } from "../types";
import { isMarketingPage, SKIP_INFORMATIONAL_MESSAGE } from "./_helpers";

export const seoExtraRules: CheckDefinition[] = [
  {
    id: "seo-favicon",
    category: "seo",
    label: "파비콘",
    severity: "normal",
    defaultRecommendation:
      "16x16, 32x32, 192x192 아이콘과 manifest를 최소 1개 이상 제공하세요.",
    run: (ctx): CheckOutput => {
      const hasIcon =
        /<link[^>]+rel=["'](?:icon|shortcut icon|apple-touch-icon)["']/i.test(
          ctx.html,
        );
      if (!hasIcon) {
        return {
          status: "fail",
          message: "파비콘 link 태그가 발견되지 않았습니다.",
        };
      }
      return { status: "pass", message: "파비콘이 설정되어 있습니다." };
    },
  },
  {
    id: "seo-charset",
    category: "seo",
    label: "문자 인코딩",
    severity: "normal",
    defaultRecommendation:
      "<meta charset=\"utf-8\"> 를 head 최상단에 선언하세요.",
    run: (ctx): CheckOutput => {
      const hasCharsetMeta = /<meta[^>]+charset=["']?utf-?8/i.test(ctx.html);
      const hasHttpEquiv =
        /<meta[^>]+http-equiv=["']content-type["'][^>]+utf-?8/i.test(ctx.html);
      if (hasCharsetMeta || hasHttpEquiv) {
        return { status: "pass", message: "UTF-8 문자 인코딩이 선언되어 있습니다." };
      }
      return {
        status: "warn",
        message: "UTF-8 문자 인코딩 선언이 발견되지 않았습니다.",
      };
    },
  },
  {
    id: "seo-doctype",
    category: "seo",
    label: "DOCTYPE 선언",
    severity: "normal",
    defaultRecommendation:
      "<!DOCTYPE html> 선언을 문서 최상단에 추가하세요.",
    run: (ctx): CheckOutput => {
      const trimmed = ctx.html.trimStart();
      if (/^<!DOCTYPE\s+html/i.test(trimmed)) {
        return { status: "pass", message: "HTML5 DOCTYPE이 올바르게 선언되어 있습니다." };
      }
      return {
        status: "fail",
        message: "DOCTYPE 선언이 누락되었거나 HTML5가 아닙니다.",
      };
    },
  },
  {
    id: "seo-https",
    category: "seo",
    label: "HTTPS 사용",
    severity: "critical",
    defaultRecommendation:
      "사이트 전체를 HTTPS로 전환하고 HTTP 요청은 301 리다이렉트하세요.",
    run: (ctx): CheckOutput => {
      if (ctx.parsedUrl.protocol === "https:") {
        return { status: "pass", message: "HTTPS로 제공되고 있습니다." };
      }
      return {
        status: "fail",
        message: `현재 ${ctx.parsedUrl.protocol} 프로토콜을 사용 중입니다.`,
      };
    },
  },
  {
    id: "seo-twitter-card",
    category: "seo",
    label: "Twitter 카드",
    severity: "normal",
    defaultRecommendation:
      "twitter:card, twitter:title, twitter:description 메타 태그를 모두 설정하세요.",
    run: (ctx): CheckOutput => {
      const t = ctx.doc.twitterTags;
      const present = ["card", "title", "description"].filter(
        (k) => t[k] && t[k].trim().length > 0,
      );
      if (present.length === 3) {
        return { status: "pass", message: "Twitter 카드 핵심 태그가 모두 설정되었습니다." };
      }
      if (present.length >= 1) {
        return {
          status: "warn",
          message: `Twitter 카드 ${present.length}/3 태그만 설정되어 있습니다.`,
        };
      }
      return {
        status: "fail",
        message: "Twitter 카드 메타 태그가 설정되어 있지 않습니다.",
      };
    },
  },
  {
    id: "seo-favicon-multi",
    category: "seo",
    label: "파비콘 다중 사이즈",
    severity: "minor",
    defaultRecommendation:
      "16x16, 32x32, 192x192, 512x512 등 다양한 사이즈의 아이콘이나 apple-touch-icon, web manifest를 제공하세요.",
    run: (ctx): CheckOutput => {
      const sizeMatches = ctx.html.match(
        /<link[^>]+rel=["'](?:icon|apple-touch-icon)["'][^>]*sizes=["']([^"']+)["']/gi,
      );
      const sizes = new Set<string>();
      if (sizeMatches) {
        for (const m of sizeMatches) {
          const sm = /sizes=["']([^"']+)["']/i.exec(m);
          if (sm) sizes.add(sm[1].trim().toLowerCase());
        }
      }
      const distinct = sizes.size;
      const hasAppleTouchIcon =
        /<link[^>]+rel=["']apple-touch-icon["']/i.test(ctx.html);
      const hasManifest = /<link[^>]+rel=["']manifest["']/i.test(ctx.html);
      const hasAuxiliaryIcon = hasAppleTouchIcon || hasManifest;
      if (distinct >= 2 || (distinct >= 1 && hasAuxiliaryIcon) || hasAuxiliaryIcon) {
        const detail =
          distinct > 0
            ? `사이즈 ${distinct}종`
            : hasAppleTouchIcon
              ? "apple-touch-icon"
              : "web manifest";
        return { status: "pass", message: `다중 파비콘이 제공됩니다 (${detail}).` };
      }
      if (distinct === 1) {
        return { status: "warn", message: "파비콘 사이즈가 1종만 선언되어 있습니다." };
      }
      return {
        status: "fail",
        message: "사이즈 속성을 가진 파비콘 링크나 apple-touch-icon/manifest가 발견되지 않았습니다.",
      };
    },
  },
  {
    id: "seo-meta-keywords",
    category: "seo",
    label: "meta keywords",
    severity: "minor",
    defaultRecommendation:
      "Google이 무시하므로 meta keywords 태그는 제거하는 것이 좋습니다.",
    run: (ctx): CheckOutput => {
      const has = /<meta[^>]+name=["']keywords["']/i.test(ctx.html);
      if (has) {
        return {
          status: "warn",
          message: "meta keywords 태그가 사용 중입니다. Google은 이를 무시합니다.",
        };
      }
      return { status: "pass", message: "meta keywords 태그가 사용되지 않았습니다." };
    },
  },
  {
    id: "seo-meta-author",
    category: "seo",
    label: "meta author",
    severity: "minor",
    defaultRecommendation:
      "<meta name=\"author\"> 또는 schema.org author 정보를 제공해 신뢰도를 높이세요.",
    run: (ctx): CheckOutput => {
      if (ctx.doc.metaAuthor && ctx.doc.metaAuthor.trim().length > 0) {
        return { status: "pass", message: `저자 정보: ${ctx.doc.metaAuthor.trim()}` };
      }
      if (isMarketingPage(ctx)) {
        return { status: "pass", message: SKIP_INFORMATIONAL_MESSAGE };
      }
      return {
        status: "warn",
        message: "meta author 태그가 설정되어 있지 않습니다.",
      };
    },
  },
  {
    id: "seo-language-meta",
    category: "seo",
    label: "언어 선언 방식",
    severity: "normal",
    defaultRecommendation:
      "deprecated된 http-equiv content-language 대신 html 태그의 lang 속성을 사용하세요.",
    run: (ctx): CheckOutput => {
      const hasLegacy =
        /<meta[^>]+http-equiv=["']content-language["']/i.test(ctx.html);
      const hasLang = ctx.doc.lang && ctx.doc.lang.trim().length > 0;
      if (hasLegacy) {
        return {
          status: "warn",
          message: "deprecated된 content-language 메타 태그가 사용되고 있습니다.",
        };
      }
      if (hasLang) {
        return { status: "pass", message: `html lang="${ctx.doc.lang}" 으로 언어가 선언되어 있습니다.` };
      }
      return { status: "warn", message: "언어 선언이 발견되지 않았습니다." };
    },
  },
  {
    id: "seo-text-html-ratio",
    category: "seo",
    label: "텍스트/HTML 비율",
    severity: "normal",
    defaultRecommendation:
      "본문 텍스트 비중을 8% 이상으로 유지하고, 불필요한 인라인 스크립트/스타일을 줄이세요.",
    run: (ctx): CheckOutput => {
      const htmlLen = ctx.html.length || 1;
      const textLen = ctx.doc.bodyText.length;
      const ratio = (textLen / htmlLen) * 100;
      const pct = ratio.toFixed(1);
      if (ratio >= 8) {
        return {
          status: "pass",
          message: `텍스트/HTML 비율 ${pct}% 로 양호합니다.`,
        };
      }
      if (ratio >= 1.5) {
        return {
          status: "warn",
          message: `텍스트/HTML 비율 ${pct}% 로 다소 낮습니다.`,
        };
      }
      return {
        status: "fail",
        message: `텍스트/HTML 비율 ${pct}% 로 매우 낮습니다.`,
      };
    },
  },
];
