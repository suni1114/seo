import type { CheckDefinition, CheckOutput } from "../types";
import { isMarketingPage, SKIP_INFORMATIONAL_MESSAGE } from "./_helpers";

export const aeoExtraRules: CheckDefinition[] = [
  {
    id: "aeo-key-takeaways",
    category: "aeo",
    label: "핵심 요점 섹션",
    severity: "normal",
    defaultRecommendation:
      "본문 상단에 '핵심 요약' 또는 'Key takeaways' 섹션을 추가하면 AI 검색에 인용되기 좋습니다.",
    run: (ctx): CheckOutput => {
      const haystack = `${ctx.doc.allHeadings.map((h) => h.text).join(" ")} ${ctx.doc.bodyText.slice(0, 4000)}`;
      const re = /(핵심\s*(?:요약|정리|요점)|주요\s*(?:내용|포인트)|key\s+takeaways?|takeaways?)/i;
      if (re.test(haystack)) {
        return { status: "pass", message: "핵심 요점 표현이 본문에 포함되어 있습니다." };
      }
      if (isMarketingPage(ctx)) {
        return { status: "pass", message: SKIP_INFORMATIONAL_MESSAGE };
      }
      return {
        status: "warn",
        message: "핵심 요약/요점 섹션이 발견되지 않았습니다.",
      };
    },
  },
  {
    id: "aeo-definition-pattern",
    category: "aeo",
    label: "정의 패턴",
    severity: "normal",
    defaultRecommendation:
      "주요 용어를 'X는 ~이다.' 또는 'X is ~.' 형태로 명확히 정의하면 답변형 검색에 유리합니다.",
    run: (ctx): CheckOutput => {
      const text = ctx.doc.bodyText;
      const krMatches = text.match(/[가-힣A-Za-z][가-힣A-Za-z0-9 ]{0,40}(?:은|는|이|가)\s+[^.。\n]{5,80}(?:이다|입니다|이란|란)[\.。]/g) || [];
      const enMatches = text.match(/\b[A-Z][A-Za-z0-9 ]{1,40}\s+is\s+[a-z][^.\n]{5,120}\./g) || [];
      const total = krMatches.length + enMatches.length;
      if (total >= 1) {
        return { status: "pass", message: `정의 패턴이 ${total}회 발견되었습니다.` };
      }
      if (isMarketingPage(ctx)) {
        return { status: "pass", message: SKIP_INFORMATIONAL_MESSAGE };
      }
      return { status: "fail", message: "명확한 정의 패턴이 발견되지 않았습니다." };
    },
  },
  {
    id: "aeo-numbered-list",
    category: "aeo",
    label: "순서형 리스트 사용",
    severity: "normal",
    defaultRecommendation:
      "단계별 절차나 순위 정보는 <ol>로 표현하면 답변형 검색에 인용되기 좋습니다.",
    run: (ctx): CheckOutput => {
      const ol = ctx.doc.olCount;
      const ul = ctx.doc.ulCount;
      if (ol >= 1) {
        return { status: "pass", message: `순서형 리스트(<ol>) ${ol}개가 사용되었습니다.` };
      }
      if (ul >= 1) {
        return {
          status: "warn",
          message: `순서형 리스트는 없고 비순서형 <ul> ${ul}개만 있습니다.`,
        };
      }
      if (isMarketingPage(ctx)) {
        return { status: "pass", message: SKIP_INFORMATIONAL_MESSAGE };
      }
      return { status: "fail", message: "리스트 요소가 사용되지 않았습니다." };
    },
  },
  {
    id: "aeo-comparison-pattern",
    category: "aeo",
    label: "비교 콘텐츠 표현",
    severity: "normal",
    defaultRecommendation:
      "비교/차이 설명에는 표 또는 'A vs B' 패턴을 사용하면 AI 답변에 활용되기 쉽습니다.",
    run: (ctx): CheckOutput => {
      const re = /(\bvs\b|versus|비교|차이(?:점)?|대비)/i;
      const hasKeyword = re.test(ctx.doc.bodyText);
      const hasTable = ctx.doc.tableCount >= 1;
      if (hasKeyword || hasTable) {
        return {
          status: "pass",
          message: `비교 표현(키워드: ${hasKeyword ? "Y" : "N"}, 표: ${ctx.doc.tableCount}개)이 사용되었습니다.`,
        };
      }
      if (isMarketingPage(ctx)) {
        return { status: "pass", message: SKIP_INFORMATIONAL_MESSAGE };
      }
      return { status: "warn", message: "비교/대조 콘텐츠 패턴이 발견되지 않았습니다." };
    },
  },
  {
    id: "aeo-statistics",
    category: "aeo",
    label: "통계/수치 인용",
    severity: "normal",
    defaultRecommendation:
      "본문에 구체적인 수치/통계를 포함하면 AI 답변의 인용 후보로 적합해집니다.",
    run: (ctx): CheckOutput => {
      const text = ctx.doc.bodyText;
      const m1 = text.match(/\b\d+(?:,\d{3})*(?:\.\d+)?\s*%/g) || [];
      const m2 = text.match(/\d+\s*(?:배|명|달러|원|건|회|개|시간|분)/g) || [];
      const total = m1.length + m2.length;
      if (total >= 5) {
        return { status: "pass", message: `수치 표현이 ${total}회 발견되었습니다.` };
      }
      if (total >= 1) {
        return { status: "warn", message: `수치 표현이 ${total}회로 다소 적습니다.` };
      }
      if (isMarketingPage(ctx)) {
        return { status: "pass", message: SKIP_INFORMATIONAL_MESSAGE };
      }
      return { status: "warn", message: "구체적인 수치/통계 표현이 발견되지 않았습니다." };
    },
  },
  {
    id: "aeo-quotation",
    category: "aeo",
    label: "인용 사용",
    severity: "minor",
    defaultRecommendation:
      "전문가 발언이나 출처 인용은 <blockquote>로 표시하면 신뢰도가 높아집니다.",
    run: (ctx): CheckOutput => {
      const blockquoteCount = (ctx.html.match(/<blockquote\b/gi) || []).length;
      const quoteVerbs = (ctx.doc.bodyText.match(/(라고\s*(?:말했다|밝혔다)|said|stated|claimed)/gi) || []).length;
      const total = blockquoteCount + quoteVerbs;
      if (total >= 1) {
        return {
          status: "pass",
          message: `인용 표현이 ${total}회 발견되었습니다 (blockquote ${blockquoteCount}, 동사 ${quoteVerbs}).`,
        };
      }
      if (isMarketingPage(ctx)) {
        return { status: "pass", message: SKIP_INFORMATIONAL_MESSAGE };
      }
      return { status: "warn", message: "인용 표현이 발견되지 않았습니다." };
    },
  },
  {
    id: "aeo-glossary",
    category: "aeo",
    label: "용어 사전",
    severity: "minor",
    defaultRecommendation:
      "<dl>/<dt>/<dd> 또는 '용어 정리' 섹션을 추가하면 답변형 검색에 도움이 됩니다.",
    run: (ctx): CheckOutput => {
      const hasDl = /<dl\b/i.test(ctx.html);
      const hasGlossaryHeading = ctx.doc.allHeadings.some((h) =>
        /(용어|약어|glossary)/i.test(h.text),
      );
      if (hasDl || hasGlossaryHeading) {
        return { status: "pass", message: "용어 사전 또는 정의 목록이 포함되어 있습니다." };
      }
      if (isMarketingPage(ctx)) {
        return { status: "pass", message: SKIP_INFORMATIONAL_MESSAGE };
      }
      return { status: "warn", message: "용어 사전 섹션이 발견되지 않았습니다." };
    },
  },
  {
    id: "aeo-summary-headings",
    category: "aeo",
    label: "요약/결론 헤딩",
    severity: "normal",
    defaultRecommendation:
      "본문 끝에 '요약', '결론' 같은 헤딩을 두면 AI가 핵심을 추출하기 쉽습니다.",
    run: (ctx): CheckOutput => {
      const re = /(요약|결론|마무리|summary|conclusion|wrap[\s-]?up)/i;
      const hit = [...ctx.doc.h2Texts, ...ctx.doc.h3Texts].some((t) =>
        re.test(t),
      );
      if (hit) {
        return { status: "pass", message: "요약/결론 헤딩이 포함되어 있습니다." };
      }
      if (isMarketingPage(ctx)) {
        return { status: "pass", message: SKIP_INFORMATIONAL_MESSAGE };
      }
      return { status: "warn", message: "요약/결론 헤딩이 발견되지 않았습니다." };
    },
  },
];
