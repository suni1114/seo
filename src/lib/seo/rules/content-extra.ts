import type { CheckDefinition, CheckOutput } from "../types";
import { isMarketingPage, SKIP_INFORMATIONAL_MESSAGE } from "./_helpers";

export const contentExtraRules: CheckDefinition[] = [
  {
    id: "content-paragraph-count",
    category: "content",
    label: "단락 개수",
    severity: "normal",
    defaultRecommendation:
      "본문을 5개 이상의 단락으로 나눠 가독성을 확보하세요.",
    run: (ctx): CheckOutput => {
      const n = ctx.doc.paragraphLengths.length;
      const marketing = isMarketingPage(ctx);
      const passThreshold = marketing ? 3 : 5;
      const warnThreshold = marketing ? 1 : 2;
      if (n >= passThreshold) {
        return { status: "pass", message: `본문이 ${n}개 단락으로 구성되어 있습니다.` };
      }
      if (n >= warnThreshold) {
        return { status: "warn", message: `본문이 ${n}개 단락으로 다소 적습니다.` };
      }
      return { status: "fail", message: `본문 단락이 ${n}개로 매우 적습니다.` };
    },
  },
  {
    id: "content-vocabulary-diversity",
    category: "content",
    label: "어휘 다양성",
    severity: "normal",
    defaultRecommendation:
      "동일 표현을 줄이고 더 다양한 어휘를 시도해 보세요.",
    run: (ctx): CheckOutput => {
      const tokens = ctx.doc.bodyText
        .toLowerCase()
        .split(/\s+/)
        .map((t) => t.replace(/[^\p{L}\p{N}]+/gu, ""))
        .filter((t) => t.length > 0);
      if (tokens.length < 100) {
        return {
          status: "pass",
          message: `본문 토큰이 ${tokens.length}개로 평가 대상이 아닙니다.`,
        };
      }
      const unique = new Set(tokens).size;
      const ttr = unique / tokens.length;
      const pct = (ttr * 100).toFixed(1);
      if (ttr >= 0.35) {
        return { status: "pass", message: `어휘 다양성(TTR) ${pct}%로 양호합니다.` };
      }
      if (ttr >= 0.20) {
        return { status: "warn", message: `어휘 다양성(TTR) ${pct}%로 약간 낮은 편입니다.` };
      }
      return { status: "fail", message: `어휘 다양성(TTR) ${pct}%로 낮은 편입니다.` };
    },
  },
  {
    id: "content-emphasis",
    category: "content",
    label: "강조 표현",
    severity: "minor",
    defaultRecommendation:
      "<strong>, <em>, <mark> 등으로 핵심 키워드를 강조해 가독성을 높이세요.",
    run: (ctx): CheckOutput => {
      const count = (ctx.html.match(/<(?:strong|b|em|i|mark)\b/gi) || []).length;
      if (count >= 1) {
        return { status: "pass", message: `강조 태그가 ${count}회 사용되었습니다.` };
      }
      if (ctx.doc.wordCount < 500) {
        return { status: "pass", message: "짧은 페이지로 강조 표현 평가 대상이 아닙니다." };
      }
      return { status: "warn", message: "강조 태그가 사용되지 않았습니다." };
    },
  },
  {
    id: "content-bullet-count",
    category: "content",
    label: "목록 항목 수",
    severity: "normal",
    defaultRecommendation:
      "주요 정보는 목록(<li>)으로 정리해 스캐닝 가능성을 높이세요.",
    run: (ctx): CheckOutput => {
      const count = (ctx.html.match(/<li\b/gi) || []).length;
      if (count >= 5) {
        return { status: "pass", message: `목록 항목 ${count}개가 사용되었습니다.` };
      }
      if (count >= 1) {
        return { status: "warn", message: `목록 항목이 ${count}개로 적습니다.` };
      }
      if (isMarketingPage(ctx)) {
        return { status: "pass", message: SKIP_INFORMATIONAL_MESSAGE };
      }
      return { status: "warn", message: "목록 항목이 사용되지 않았습니다." };
    },
  },
  {
    id: "content-toc-headings",
    category: "content",
    label: "목차 구성",
    severity: "normal",
    defaultRecommendation:
      "h2 3개 이상 + h3 1개 이상으로 구조화하면 목차/스캐닝에 유리합니다.",
    run: (ctx): CheckOutput => {
      const h2 = ctx.doc.h2Texts.length;
      const h3 = ctx.doc.h3Texts.length;
      if (h2 >= 3 && h3 >= 1) {
        return { status: "pass", message: `h2 ${h2}개, h3 ${h3}개로 구조가 잘 잡혀 있습니다.` };
      }
      const marketing = isMarketingPage(ctx);
      if (marketing && h2 >= 2) {
        return { status: "pass", message: `h2 ${h2}개로 마케팅 페이지 기준 양호합니다.` };
      }
      if (h2 >= 1) {
        return { status: "warn", message: `h2 ${h2}개, h3 ${h3}개로 구조가 다소 빈약합니다.` };
      }
      if (marketing) {
        return { status: "pass", message: SKIP_INFORMATIONAL_MESSAGE };
      }
      return { status: "fail", message: "h2 헤딩이 사용되지 않았습니다." };
    },
  },
  {
    id: "content-anchor-text-quality",
    category: "content",
    label: "앵커 텍스트 품질",
    severity: "normal",
    defaultRecommendation:
      "'여기', 'click here' 같은 일반 표현 대신 링크 대상이 드러나는 구체적인 앵커 텍스트를 사용하세요.",
    run: (ctx): CheckOutput => {
      const links = ctx.doc.links.filter((l) => l.text.trim().length > 0);
      if (links.length < 5) {
        return {
          status: "pass",
          message: `링크가 ${links.length}개로 평가 대상이 아닙니다.`,
        };
      }
      const generic = /^(여기|클릭|click here|read more|here|more|자세히)$/i;
      const bad = links.filter((l) => generic.test(l.text.trim())).length;
      const ratio = (bad / links.length) * 100;
      const pct = ratio.toFixed(0);
      if (bad === 0) {
        return { status: "pass", message: `링크 ${links.length}개 모두 구체적 앵커 텍스트입니다.` };
      }
      if (ratio < 30) {
        return {
          status: "warn",
          message: `링크 ${links.length}개 중 ${bad}개(${pct}%)가 일반적 앵커 텍스트입니다.`,
        };
      }
      return {
        status: "fail",
        message: `링크 ${links.length}개 중 ${bad}개(${pct}%)가 일반적 앵커 텍스트입니다.`,
      };
    },
  },
  {
    id: "content-image-text-balance",
    category: "content",
    label: "이미지/단락 균형",
    severity: "minor",
    defaultRecommendation:
      "단락 대비 이미지 비율을 0.05~0.5 범위로 유지해 텍스트와 시각 자료의 균형을 맞추세요.",
    run: (ctx): CheckOutput => {
      const paragraphs = Math.max(1, ctx.doc.paragraphLengths.length);
      const ratio = ctx.doc.images.length / paragraphs;
      const r = ratio.toFixed(2);
      const marketing = isMarketingPage(ctx);
      const upper = marketing ? 2.0 : 0.5;
      if (ratio >= 0.05 && ratio <= upper) {
        return { status: "pass", message: `이미지/단락 비율 ${r}로 균형이 맞습니다.` };
      }
      if (ratio < 0.05) {
        if (marketing) {
          return { status: "pass", message: SKIP_INFORMATIONAL_MESSAGE };
        }
        return {
          status: "warn",
          message: `이미지/단락 비율 ${r}로 시각 자료가 부족합니다.`,
        };
      }
      return {
        status: "warn",
        message: `이미지/단락 비율 ${r}로 이미지가 과도합니다.`,
      };
    },
  },
  {
    id: "content-content-id",
    category: "content",
    label: "본문 영역 식별",
    severity: "normal",
    defaultRecommendation:
      "<main>, <article>, 또는 id=\"content\"/id=\"main\" 으로 본문 영역을 명확히 식별 가능하게 하세요.",
    run: (ctx): CheckOutput => {
      const hasMain = ctx.doc.semanticLandmarks.main >= 1;
      const hasArticle = ctx.doc.semanticLandmarks.article >= 1;
      const hasContentId = /<[a-zA-Z]+[^>]+id=["'](?:content|main|main-content)["']/i.test(ctx.html);
      if (hasMain || hasArticle || hasContentId) {
        return {
          status: "pass",
          message: "본문 영역이 식별 가능한 마크업으로 표시되어 있습니다.",
        };
      }
      return {
        status: "warn",
        message: "<main>/<article>/식별 id가 모두 발견되지 않았습니다.",
      };
    },
  },
];
