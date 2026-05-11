import type { CheckDefinition, CheckOutput } from "../types";

export const performanceExtraRules: CheckDefinition[] = [
  {
    id: "perf-preconnect",
    category: "performance",
    label: "preconnect 힌트",
    severity: "normal",
    defaultRecommendation:
      "타사 출처에 대해 <link rel=\"preconnect\">로 연결을 미리 수립하세요.",
    run: (ctx): CheckOutput => {
      const count = (ctx.html.match(/<link[^>]+rel=["']preconnect["']/gi) || []).length;
      if (count >= 1) {
        return { status: "pass", message: `preconnect 힌트가 ${count}개 사용되었습니다.` };
      }
      return { status: "warn", message: "preconnect 힌트가 사용되지 않았습니다." };
    },
  },
  {
    id: "perf-dns-prefetch",
    category: "performance",
    label: "dns-prefetch 힌트",
    severity: "normal",
    defaultRecommendation:
      "외부 도메인에 대해 <link rel=\"dns-prefetch\">로 DNS 조회 시간을 단축하세요.",
    run: (ctx): CheckOutput => {
      const count = (ctx.html.match(/<link[^>]+rel=["']dns-prefetch["']/gi) || []).length;
      if (count >= 1) {
        return { status: "pass", message: `dns-prefetch 힌트가 ${count}개 사용되었습니다.` };
      }
      return { status: "warn", message: "dns-prefetch 힌트가 사용되지 않았습니다." };
    },
  },
  {
    id: "perf-preload-critical",
    category: "performance",
    label: "preload 힌트",
    severity: "normal",
    defaultRecommendation:
      "LCP 이미지나 핵심 CSS는 <link rel=\"preload\"> 로 미리 로드하세요.",
    run: (ctx): CheckOutput => {
      const matches = ctx.html.match(/<link[^>]+rel=["']preload["'][^>]*>/gi) || [];
      const nonFont = matches.filter((m) => !/as=["']font["']/i.test(m));
      if (nonFont.length >= 1) {
        return {
          status: "pass",
          message: `폰트 외 preload 힌트가 ${nonFont.length}개 사용되었습니다.`,
        };
      }
      return { status: "warn", message: "폰트 외 preload 힌트가 사용되지 않았습니다." };
    },
  },
  {
    id: "perf-script-defer",
    category: "performance",
    label: "스크립트 defer/async",
    severity: "normal",
    defaultRecommendation:
      "head 안 외부 스크립트는 async 또는 defer를 적용해 렌더 차단을 피하세요.",
    run: (ctx): CheckOutput => {
      const headExternal = ctx.doc.scripts.filter(
        (s) => s.isExternal && s.isInHead,
      );
      if (headExternal.length === 0) {
        return { status: "pass", message: "head에 외부 스크립트가 없습니다." };
      }
      const deferred = headExternal.filter((s) => s.async || s.defer).length;
      const ratio = (deferred / headExternal.length) * 100;
      const pct = ratio.toFixed(0);
      if (ratio >= 80) {
        return {
          status: "pass",
          message: `head 외부 스크립트 ${headExternal.length}개 중 ${pct}%가 async/defer 적용됨.`,
        };
      }
      if (ratio >= 50) {
        return {
          status: "warn",
          message: `head 외부 스크립트 async/defer 적용률 ${pct}%로 부족합니다.`,
        };
      }
      return {
        status: "fail",
        message: `head 외부 스크립트 async/defer 적용률 ${pct}%로 매우 낮습니다.`,
      };
    },
  },
  {
    id: "perf-inline-css-size",
    category: "performance",
    label: "head 인라인 CSS 크기",
    severity: "minor",
    defaultRecommendation:
      "head의 인라인 <style> 누적 크기를 50KB 이내로 유지하세요.",
    run: (ctx): CheckOutput => {
      const headMatch = ctx.html.match(/<head[\s\S]*?<\/head>/i);
      const headHtml = headMatch ? headMatch[0] : ctx.html.slice(0, 50000);
      const styles = headHtml.match(/<style\b[^>]*>[\s\S]*?<\/style>/gi) || [];
      const total = styles.reduce((sum, s) => sum + s.length, 0);
      const kb = (total / 1024).toFixed(1);
      if (total < 50 * 1024) {
        return { status: "pass", message: `head 인라인 CSS ${kb}KB로 양호합니다.` };
      }
      if (total < 150 * 1024) {
        return { status: "warn", message: `head 인라인 CSS ${kb}KB로 다소 큽니다.` };
      }
      return { status: "fail", message: `head 인라인 CSS ${kb}KB로 과도합니다.` };
    },
  },
  {
    id: "perf-image-count",
    category: "performance",
    label: "이미지 개수",
    severity: "normal",
    defaultRecommendation:
      "한 페이지의 이미지 수를 40개 이하로 유지하고 lazy-load와 적절한 포맷을 적용하세요.",
    run: (ctx): CheckOutput => {
      const n = ctx.doc.images.length;
      if (n <= 40) {
        return { status: "pass", message: `이미지 ${n}개로 적정 수준입니다.` };
      }
      if (n <= 80) {
        return { status: "warn", message: `이미지 ${n}개로 다소 많습니다.` };
      }
      return { status: "fail", message: `이미지 ${n}개로 많은 편입니다.` };
    },
  },
  {
    id: "perf-script-count",
    category: "performance",
    label: "스크립트 개수",
    severity: "normal",
    defaultRecommendation:
      "외부 스크립트 수를 25개 이하로 유지하고 번들/지연 로드를 활용하세요.",
    run: (ctx): CheckOutput => {
      const n = ctx.doc.scripts.length;
      if (n <= 25) {
        return { status: "pass", message: `스크립트 ${n}개로 적정 수준입니다.` };
      }
      if (n <= 50) {
        return { status: "warn", message: `스크립트 ${n}개로 다소 많습니다.` };
      }
      return { status: "fail", message: `스크립트 ${n}개로 많은 편입니다.` };
    },
  },
  {
    id: "perf-tracking-pixels",
    category: "performance",
    label: "트래킹 픽셀",
    severity: "minor",
    defaultRecommendation:
      "트래킹 픽셀은 GTM 등 통합 태그 매니저로 묶어 개수를 줄이세요.",
    run: (ctx): CheckOutput => {
      const re = /<img[^>]+src=["'][^"']*(?:1x1\.gif|pixel|tracking|fbq|google-analytics|facebook\.com\/tr|doubleclick)/gi;
      const matches = ctx.html.match(re) || [];
      const pixelDims = ctx.html.match(/<img[^>]+width=["']1["'][^>]+height=["']1["']/gi) || [];
      const total = matches.length + pixelDims.length;
      if (total === 0) {
        return { status: "pass", message: "트래킹 픽셀이 발견되지 않았습니다." };
      }
      if (total <= 3) {
        return { status: "warn", message: `트래킹 픽셀이 ${total}개 발견되었습니다.` };
      }
      return { status: "fail", message: `트래킹 픽셀이 ${total}개로 과도합니다.` };
    },
  },
  {
    id: "perf-redirect-chain",
    category: "performance",
    label: "최종 URL 일치",
    severity: "normal",
    defaultRecommendation:
      "입력 URL이 곧바로 최종 URL이 되도록 정규화 리다이렉트를 줄이세요.",
    run: (ctx): CheckOutput => {
      try {
        const input = new URL(ctx.url);
        const final = new URL(ctx.finalUrl);
        if (input.href === final.href) {
          return { status: "pass", message: "리다이렉트 없이 최종 URL과 일치합니다." };
        }
        return {
          status: "warn",
          message: `최종 URL이 입력 URL과 다릅니다 (최종: ${final.href}).`,
        };
      } catch {
        return { status: "warn", message: "URL 비교에 실패했습니다." };
      }
    },
  },
  {
    id: "perf-html-size",
    category: "performance",
    label: "HTML 응답 크기",
    severity: "normal",
    defaultRecommendation:
      "HTML 응답을 200KB 이하로 유지하고 코드 분할/지연 로드를 적용하세요.",
    run: (ctx): CheckOutput => {
      const size = ctx.html.length;
      const kb = (size / 1024).toFixed(0);
      if (size < 200 * 1024) {
        return { status: "pass", message: `HTML 크기 ${kb}KB로 양호합니다.` };
      }
      if (size < 500 * 1024) {
        return { status: "warn", message: `HTML 크기 ${kb}KB로 다소 큽니다.` };
      }
      return { status: "fail", message: `HTML 크기 ${kb}KB로 과도합니다.` };
    },
  },
];
