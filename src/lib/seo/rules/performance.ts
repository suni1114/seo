import type { CheckDefinition, CheckOutput } from "../types";

const STATIC_SUFFIX = "(정적 분석 추정)";
const LIGHTHOUSE_SUFFIX = "(정적 분석 한계)";

export const performanceRules: CheckDefinition[] = [
  {
    id: "perf-lcp",
    category: "performance",
    label: "LCP (최대 콘텐츠풀 페인트)",
    severity: "normal",
    defaultRecommendation:
      "히어로 이미지를 우선 로드(preload)하고 서버 응답 시간을 단축하세요.",
    run: (ctx): CheckOutput => {
      const images = ctx.doc.images;
      if (images.length === 0) {
        return {
          status: "pass",
          message:
            "이미지가 없어 LCP는 텍스트가 후보가 될 가능성이 높습니다 (정적 분석 한계).",
        };
      }
      const firstImg = images[0];
      const head = ctx.html.split(/<\/head>/i)[0] ?? "";
      const hasPreloadImage = /<link[^>]+rel\s*=\s*"?preload"?[^>]+as\s*=\s*"?image"?/i.test(
        head,
      );
      if (
        hasPreloadImage ||
        firstImg.fetchpriority === "high" ||
        (firstImg.loading ?? "").toLowerCase() === "eager"
      ) {
        return {
          status: "pass",
          message: `우선 로드 신호가 감지되었습니다 ${STATIC_SUFFIX}.`,
        };
      }
      if (
        (firstImg.loading ?? "").toLowerCase() === "lazy" ||
        !firstImg.hasExplicitDimensions
      ) {
        return {
          status: "fail",
          message: `첫 이미지가 lazy이거나 크기 지정이 없어 LCP 지연이 우려됩니다 ${STATIC_SUFFIX}.`,
        };
      }
      return {
        status: "warn",
        message: `첫 이미지에 우선 로드 신호가 보이지 않습니다 ${STATIC_SUFFIX}.`,
      };
    },
  },
  {
    id: "perf-inp",
    category: "performance",
    label: "INP (인터랙션 응답)",
    severity: "normal",
    defaultRecommendation:
      "메인 스레드 블로킹 스크립트를 분할하고 이벤트 핸들러를 가볍게 유지하세요.",
    run: (ctx): CheckOutput => {
      const inlineSize = ctx.doc.scripts.reduce(
        (s, sc) => s + (sc.isInline ? sc.inlineSize : 0),
        0,
      );
      const syncExternal = ctx.doc.scripts.filter(
        (sc) => sc.isExternal && !sc.async && !sc.defer,
      ).length;
      const sizeKB = inlineSize / 1024;
      if (sizeKB <= 5 && syncExternal <= 2) {
        return {
          status: "pass",
          message: `인라인 스크립트 ${sizeKB.toFixed(1)}KB, 동기 외부 스크립트 ${syncExternal}개로 양호합니다 ${STATIC_SUFFIX}.`,
        };
      }
      if (sizeKB <= 30 && syncExternal <= 5) {
        return {
          status: "warn",
          message: `인라인 ${sizeKB.toFixed(1)}KB / 동기 외부 ${syncExternal}개로 INP 저하 위험이 있습니다 ${STATIC_SUFFIX}.`,
        };
      }
      return {
        status: "fail",
        message: `인라인 ${sizeKB.toFixed(1)}KB / 동기 외부 ${syncExternal}개로 메인 스레드 블로킹이 큽니다 ${STATIC_SUFFIX}.`,
      };
    },
  },
  {
    id: "perf-cls",
    category: "performance",
    label: "CLS (시각 안정성)",
    severity: "normal",
    defaultRecommendation:
      "이미지·iframe에 width/height 또는 aspect-ratio를 지정해 레이아웃 이동을 막으세요.",
    run: (ctx): CheckOutput => {
      const imgs = ctx.doc.images;
      if (imgs.length === 0) {
        return {
          status: "pass",
          message: `이미지가 없어 레이아웃 이동 위험이 낮습니다 ${STATIC_SUFFIX}.`,
        };
      }
      const sized = imgs.filter((i) => i.hasExplicitDimensions).length;
      const ratio = (sized / imgs.length) * 100;
      if (ratio >= 90) {
        return {
          status: "pass",
          message: `이미지 ${ratio.toFixed(0)}%에 크기가 지정되어 있습니다 ${STATIC_SUFFIX}.`,
        };
      }
      if (ratio >= 60) {
        return {
          status: "warn",
          message: `크기 지정 이미지 비율이 ${ratio.toFixed(0)}%입니다 ${STATIC_SUFFIX}.`,
        };
      }
      return {
        status: "fail",
        message: `크기 지정 이미지가 ${ratio.toFixed(0)}%에 그쳐 CLS 위험이 큽니다 ${STATIC_SUFFIX}.`,
      };
    },
  },
  {
    id: "perf-image-weight",
    category: "performance",
    label: "이미지 용량",
    severity: "normal",
    defaultRecommendation:
      "WebP/AVIF로 변환하고 Next/Image의 자동 리사이즈를 활용하세요.",
    run: (ctx): CheckOutput => {
      const imgs = ctx.doc.images;
      if (imgs.length === 0) {
        return {
          status: "pass",
          message: `이미지가 없어 용량 위험이 낮습니다 ${STATIC_SUFFIX}.`,
        };
      }
      const raster = imgs.filter((i) => i.format === "raster");
      if (raster.length === 0) {
        return {
          status: "pass",
          message: `raster(png/jpg/gif) 이미지가 없어 SVG/WebP/AVIF 위주로 사용 중입니다 ${LIGHTHOUSE_SUFFIX}.`,
        };
      }
      const noSrcset = raster.filter((i) => !i.hasSrcset);
      const ratio = (noSrcset.length / raster.length) * 100;
      if (ratio < 30) {
        return {
          status: "pass",
          message: `raster 이미지 ${raster.length}개 중 ${noSrcset.length}개(${ratio.toFixed(0)}%)만 srcset 미사용으로 양호합니다 ${LIGHTHOUSE_SUFFIX}.`,
        };
      }
      if (ratio < 60) {
        return {
          status: "warn",
          message: `raster 이미지 ${ratio.toFixed(0)}%가 srcset 없이 사용됩니다 ${LIGHTHOUSE_SUFFIX}.`,
        };
      }
      return {
        status: "fail",
        message: `raster 이미지 ${ratio.toFixed(0)}%가 최적화 신호 없이 사용됩니다 ${LIGHTHOUSE_SUFFIX}.`,
      };
    },
  },
  {
    id: "perf-render-blocking",
    category: "performance",
    label: "렌더 차단 리소스",
    severity: "normal",
    defaultRecommendation:
      "비핵심 CSS는 미디어 분할, JS는 defer/async로 처리하세요.",
    run: (ctx): CheckOutput => {
      const headSyncScripts = ctx.doc.scripts.filter(
        (s) => s.isInHead && !s.async && !s.defer && !s.isInline,
      ).length;
      const blockingCss = ctx.doc.stylesheets.filter(
        (s) => s.isInHead && s.isBlocking,
      ).length;
      const total = headSyncScripts + blockingCss;
      if (total <= 2) {
        return {
          status: "pass",
          message: `head 동기 스크립트 ${headSyncScripts}개, 차단 CSS ${blockingCss}개로 양호합니다.`,
        };
      }
      if (total <= 5) {
        return {
          status: "warn",
          message: `렌더 차단 리소스 ${total}개로 첫 페인트가 지연될 수 있습니다.`,
        };
      }
      return {
        status: "fail",
        message: `렌더 차단 리소스 ${total}개로 초기 로딩이 매우 느립니다.`,
      };
    },
  },
  {
    id: "perf-cache",
    category: "performance",
    label: "캐시 헤더",
    severity: "normal",
    defaultRecommendation:
      "정적 자산에 Cache-Control: public, max-age=31536000, immutable을 적용하세요.",
    run: (ctx): CheckOutput => {
      const cc = (ctx.headers["cache-control"] ?? "").toLowerCase();
      if (!cc) {
        return {
          status: "fail",
          message: "Cache-Control 응답 헤더가 설정되어 있지 않습니다.",
        };
      }
      if (cc.includes("max-age") || cc.includes("public")) {
        return {
          status: "pass",
          message: `Cache-Control 헤더가 적용되어 있습니다 (${cc}).`,
        };
      }
      if (cc.includes("no-store")) {
        return {
          status: "warn",
          message: "Cache-Control이 no-store만 지정되어 캐싱이 비활성화됩니다.",
        };
      }
      return {
        status: "warn",
        message: `Cache-Control이 ${cc}로 최적이 아닙니다.`,
      };
    },
  },
  {
    id: "perf-compression",
    category: "performance",
    label: "텍스트 압축",
    severity: "normal",
    defaultRecommendation: "CDN/서버에서 Brotli 압축을 활성화하세요.",
    run: (ctx): CheckOutput => {
      const enc = (ctx.headers["content-encoding"] ?? "").toLowerCase();
      if (enc.includes("br") || enc.includes("gzip")) {
        return {
          status: "pass",
          message: `${enc} 압축이 적용되어 있습니다.`,
        };
      }
      return {
        status: "fail",
        message: enc
          ? `Content-Encoding이 ${enc}로 brotli/gzip이 아닙니다.`
          : "Content-Encoding 헤더가 없어 압축이 적용되지 않습니다.",
      };
    },
  },
  {
    id: "perf-fonts",
    category: "performance",
    label: "폰트 로딩",
    severity: "normal",
    defaultRecommendation:
      "next/font 또는 font-display: swap, preload, subset을 함께 사용하세요.",
    run: (ctx): CheckOutput => {
      const preload = ctx.doc.preloadFonts > 0;
      const swap = ctx.doc.fontFaceWithSwap;
      if (preload && swap) {
        return {
          status: "pass",
          message: "폰트 preload와 font-display: swap이 모두 적용되어 있습니다.",
        };
      }
      if (preload || swap) {
        return {
          status: "warn",
          message: preload
            ? "폰트 preload는 있지만 font-display: swap이 보이지 않습니다."
            : "font-display: swap은 있지만 preload가 없습니다.",
        };
      }
      return { status: "fail", message: "폰트 최적화 신호가 없습니다." };
    },
  },
  {
    id: "perf-third-party",
    category: "performance",
    label: "서드파티 스크립트",
    severity: "normal",
    defaultRecommendation:
      "next/script의 strategy=lazyOnload나 afterInteractive로 옮기세요.",
    run: (ctx): CheckOutput => {
      const ext = ctx.doc.scripts.filter((s) => s.isExternal).length;
      if (ext <= 3) {
        return {
          status: "pass",
          message: `서드파티 스크립트 ${ext}개로 최소화되어 있습니다.`,
        };
      }
      if (ext <= 8) {
        return {
          status: "warn",
          message: `서드파티 스크립트 ${ext}개가 로드됩니다.`,
        };
      }
      return {
        status: "fail",
        message: `서드파티 스크립트 ${ext}개로 페이지 로딩에 큰 부담을 줍니다.`,
      };
    },
  },
  {
    id: "perf-mobile",
    category: "performance",
    label: "모바일 성능",
    severity: "critical",
    defaultRecommendation:
      "모바일 우선으로 이미지·CSS·JS 양을 점검하고 라이트하우스 모바일 점수를 추적하세요.",
    run: (ctx): CheckOutput => {
      if (!ctx.doc.viewport) {
        return {
          status: "fail",
          message: "viewport 메타 태그가 없어 모바일 렌더링이 깨질 수 있습니다.",
        };
      }
      if (!ctx.doc.hasViewportWidthDevice) {
        return {
          status: "warn",
          message: "viewport에 width=device-width가 지정되지 않았습니다.",
        };
      }
      return {
        status: "pass",
        message: "viewport 설정이 모바일 렌더링에 적합합니다.",
      };
    },
  },
];
