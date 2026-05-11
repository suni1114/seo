import type { CheckDefinition, CheckOutput } from "../types";

const STATIC_NOTE_SUFFIX = "(정적 분석 추정)";
const LIGHTHOUSE_NOTE_SUFFIX = "(정적 분석 한계)";

export const a11yRules: CheckDefinition[] = [
  {
    id: "a11y-alt",
    category: "accessibility",
    label: "이미지 대체 텍스트",
    severity: "critical",
    defaultRecommendation:
      "장식용은 alt='', 의미 있는 이미지는 1문장 설명으로 채우세요.",
    run: (ctx): CheckOutput => {
      const imgs = ctx.doc.images;
      if (imgs.length === 0) {
        return {
          status: "pass",
          message: "검사할 이미지가 없습니다.",
        };
      }
      const withAlt = imgs.filter((i) => i.alt !== null).length;
      const ratio = (withAlt / imgs.length) * 100;
      if (ratio >= 95) {
        return {
          status: "pass",
          message: `이미지 ${imgs.length}개 중 ${withAlt}개(${ratio.toFixed(0)}%)에 alt가 정의되어 있습니다.`,
        };
      }
      if (ratio >= 70) {
        return {
          status: "warn",
          message: `alt가 정의된 이미지 비율이 ${ratio.toFixed(0)}%입니다.`,
        };
      }
      return {
        status: "fail",
        message: `이미지 ${imgs.length}개 중 ${imgs.length - withAlt}개에 alt가 없습니다.`,
      };
    },
  },
  {
    id: "a11y-contrast",
    category: "accessibility",
    label: "색 대비",
    severity: "minor",
    defaultRecommendation:
      "텍스트/배경 대비를 최소 4.5:1, 큰 텍스트는 3:1 이상으로 맞추세요.",
    run: (ctx): CheckOutput => {
      const pairs = ctx.doc.inlineColorPairCount;
      if (pairs === 0) {
        return {
          status: "pass",
          message: `인라인 color/background 쌍이 검출되지 않았습니다 ${LIGHTHOUSE_NOTE_SUFFIX}.`,
        };
      }
      return {
        status: "warn",
        message: `인라인 color/background 쌍 ${pairs}건이 발견되어 대비 검토가 필요합니다 ${LIGHTHOUSE_NOTE_SUFFIX}.`,
      };
    },
  },
  {
    id: "a11y-semantic",
    category: "accessibility",
    label: "시맨틱 마크업",
    severity: "normal",
    defaultRecommendation:
      "header·nav·main·section·footer 같은 시맨틱 태그를 사용하세요.",
    run: (ctx): CheckOutput => {
      const lm = ctx.doc.semanticLandmarks;
      const present = ["header", "main", "footer", "nav"].filter((k) => {
        return (lm as unknown as Record<string, number>)[k] >= 1;
      }).length;
      if (present === 4) {
        return {
          status: "pass",
          message: "header/main/footer/nav 랜드마크가 모두 사용되었습니다.",
        };
      }
      if (present >= 2) {
        return {
          status: "warn",
          message: `핵심 랜드마크 4종 중 ${present}개만 사용되고 있습니다.`,
        };
      }
      return {
        status: "fail",
        message: `핵심 랜드마크가 ${present}개만 사용되어 시맨틱 구조가 부족합니다.`,
      };
    },
  },
  {
    id: "a11y-focus",
    category: "accessibility",
    label: "포커스 표시",
    severity: "minor",
    defaultRecommendation: ":focus-visible에 두께 2px 이상의 링을 적용하세요.",
    run: (ctx): CheckOutput => {
      const count = ctx.doc.outlineNoneCount;
      if (count === 0) {
        return {
          status: "pass",
          message: `outline:none 처리가 검출되지 않았습니다 ${STATIC_NOTE_SUFFIX}.`,
        };
      }
      if (count <= 2) {
        return {
          status: "warn",
          message: `outline:none 처리가 ${count}곳에서 감지됩니다 ${STATIC_NOTE_SUFFIX}.`,
        };
      }
      return {
        status: "fail",
        message: `outline:none 처리가 ${count}곳에서 감지되어 포커스 표시가 사라질 수 있습니다 ${STATIC_NOTE_SUFFIX}.`,
      };
    },
  },
  {
    id: "a11y-aria",
    category: "accessibility",
    label: "ARIA 사용",
    severity: "minor",
    defaultRecommendation:
      "기본 시맨틱 요소를 우선 사용하고 ARIA는 보조적으로만 추가하세요.",
    run: (ctx): CheckOutput => {
      const total = ctx.doc.ariaAttributeCount;
      const invalid = ctx.doc.invalidRoleCount;
      const presentation = ctx.doc.presentationRoleCount;
      if (invalid > 0) {
        return {
          status: "fail",
          message: `유효하지 않은 ARIA role이 ${invalid}곳에서 발견되었습니다.`,
        };
      }
      if (total === 0) {
        return {
          status: "warn",
          message: "ARIA 속성이 전혀 사용되지 않아 보조 의미 전달이 부족할 수 있습니다.",
        };
      }
      if (presentation >= 5) {
        return {
          status: "warn",
          message: `role="presentation"/"none"이 ${presentation}곳에서 남용되고 있습니다.`,
        };
      }
      return {
        status: "pass",
        message: `ARIA 속성 ${total}개가 비교적 적절히 사용되었습니다.`,
      };
    },
  },
  {
    id: "a11y-form-label",
    category: "accessibility",
    label: "폼 라벨",
    severity: "critical",
    defaultRecommendation:
      "label 요소 또는 aria-label을 입력마다 명시적으로 연결하세요.",
    run: (ctx): CheckOutput => {
      const inputs = ctx.doc.formInputs;
      if (inputs.length === 0) {
        return { status: "pass", message: "폼 입력 요소가 없어 검사 대상이 없습니다." };
      }
      const labeled = inputs.filter((i) => i.hasLabel).length;
      const ratio = (labeled / inputs.length) * 100;
      if (ratio === 100) {
        return {
          status: "pass",
          message: `폼 입력 ${inputs.length}개 모두 라벨이 연결되어 있습니다.`,
        };
      }
      if (ratio >= 50) {
        return {
          status: "warn",
          message: `라벨 연결 비율이 ${ratio.toFixed(0)}%입니다.`,
        };
      }
      return {
        status: "fail",
        message: `폼 입력 ${inputs.length}개 중 ${inputs.length - labeled}개에 라벨이 없습니다.`,
      };
    },
  },
  {
    id: "a11y-skip-link",
    category: "accessibility",
    label: "스킵 링크",
    severity: "critical",
    defaultRecommendation:
      "키보드 포커스 시 노출되는 \"본문 바로가기\" 링크를 추가하세요.",
    run: (ctx): CheckOutput => {
      if (ctx.doc.skipLinkPresent) {
        return {
          status: "pass",
          message: "본문으로 바로 이동하는 스킵 링크가 있습니다.",
        };
      }
      return { status: "fail", message: "본문 스킵 링크가 없습니다." };
    },
  },
  {
    id: "a11y-language",
    category: "accessibility",
    label: "lang 속성",
    severity: "critical",
    defaultRecommendation:
      "html에 lang='ko'를, 외국어 인용에는 별도 lang을 지정하세요.",
    run: (ctx): CheckOutput => {
      const lang = ctx.doc.lang.trim();
      if (!lang) {
        return { status: "fail", message: "html lang 속성이 누락되었습니다." };
      }
      if (!/^[a-z]{2,3}(-[A-Za-z0-9]+)*$/i.test(lang)) {
        return {
          status: "warn",
          message: `lang 값이 "${lang}"로 표준 형식이 아닙니다.`,
        };
      }
      return {
        status: "pass",
        message: `html lang="${lang}"가 설정되어 있습니다.`,
      };
    },
  },
  {
    id: "a11y-motion",
    category: "accessibility",
    label: "동작 감소 옵션",
    severity: "minor",
    defaultRecommendation:
      "@media (prefers-reduced-motion: reduce)에서 비필수 모션을 비활성화하세요.",
    run: (ctx): CheckOutput => {
      if (ctx.doc.prefersReducedMotion) {
        return {
          status: "pass",
          message: `prefers-reduced-motion 처리가 감지되었습니다 ${STATIC_NOTE_SUFFIX}.`,
        };
      }
      return {
        status: "warn",
        message: `prefers-reduced-motion 처리가 보이지 않습니다 ${STATIC_NOTE_SUFFIX}.`,
      };
    },
  },
];
