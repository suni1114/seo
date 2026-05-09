import { getGrade } from "./score";
import type {
  CategoryKey,
  CategoryScore,
  DiagnosticItem,
  DiagnosticResult,
  DiagnosticStatus,
} from "./types";

interface CategoryDef {
  key: CategoryKey;
  label: string;
  shortLabel: string;
  description: string;
  weight: number;
  items: ItemTemplate[];
}

interface ItemTemplate {
  id: string;
  label: string;
  passMessage: string;
  warnMessage: string;
  failMessage: string;
  recommendation: string;
}

const CATEGORY_DEFS: CategoryDef[] = [
  {
    key: "seo",
    label: "검색엔진 최적화",
    shortLabel: "SEO",
    description:
      "검색엔진이 페이지를 정확히 인식하고 색인할 수 있는지 확인합니다.",
    weight: 0.22,
    items: [
      {
        id: "seo-title",
        label: "타이틀 태그",
        passMessage: "제목이 50자 내외로 핵심 키워드를 포함합니다.",
        warnMessage: "제목 길이가 검색 결과에서 잘릴 수 있습니다.",
        failMessage: "타이틀 태그가 비어 있거나 중복되었습니다.",
        recommendation:
          "30~60자 사이로 핵심 키워드를 앞쪽에 배치하고 페이지마다 고유하게 작성하세요.",
      },
      {
        id: "seo-description",
        label: "메타 설명",
        passMessage: "메타 설명이 명확하고 길이가 적정합니다.",
        warnMessage: "메타 설명이 너무 짧거나 키워드가 부족합니다.",
        failMessage: "메타 설명이 누락되어 있습니다.",
        recommendation:
          "120~160자 사이로 행동을 유도하는 한 줄 요약을 추가하세요.",
      },
      {
        id: "seo-h1",
        label: "H1 단일 사용",
        passMessage: "페이지에 H1이 하나만 사용되었습니다.",
        warnMessage: "H1이 두 개 감지됐습니다. 본문 핵심 메시지가 분산됩니다.",
        failMessage: "H1이 없거나 3개 이상입니다.",
        recommendation:
          "페이지 주제를 대표하는 H1을 단 하나만 두고, 나머지는 H2~H4로 계층화하세요.",
      },
      {
        id: "seo-headings",
        label: "헤딩 계층 구조",
        passMessage: "H2~H4가 논리적인 계층으로 구성되어 있습니다.",
        warnMessage: "헤딩 단계가 일부 건너뛰어졌습니다.",
        failMessage: "H2가 없어 본문 구조 파악이 어렵습니다.",
        recommendation:
          "H1 → H2 → H3 순서로 계층을 유지하고, 단계를 건너뛰지 마세요.",
      },
      {
        id: "seo-canonical",
        label: "Canonical URL",
        passMessage: "정상적인 canonical URL이 지정되어 있습니다.",
        warnMessage: "canonical이 다른 도메인을 가리키고 있습니다.",
        failMessage: "canonical 태그가 누락되었습니다.",
        recommendation:
          "중복 URL이 있을 때 표준 URL을 명시해 색인 분산을 방지하세요.",
      },
      {
        id: "seo-robots",
        label: "robots 메타",
        passMessage: "검색엔진이 페이지를 색인할 수 있습니다.",
        warnMessage: "noindex 또는 nofollow가 일부 페이지에 적용되어 있습니다.",
        failMessage: "전체 사이트에 noindex가 적용되어 있습니다.",
        recommendation:
          "공개 페이지에는 noindex를 제거하고 robots.txt 정책을 점검하세요.",
      },
      {
        id: "seo-sitemap",
        label: "XML 사이트맵",
        passMessage: "사이트맵이 robots.txt에 등록되어 있습니다.",
        warnMessage: "사이트맵이 있지만 일부 URL만 포함되어 있습니다.",
        failMessage: "사이트맵을 찾을 수 없습니다.",
        recommendation:
          "/sitemap.xml 또는 sitemap_index.xml을 생성하고 robots.txt에 등록하세요.",
      },
      {
        id: "seo-internal-links",
        label: "내부 링크",
        passMessage: "내부 링크가 풍부하고 관련성이 높습니다.",
        warnMessage: "본문에 비해 내부 링크 수가 적습니다.",
        failMessage: "내부 링크가 거의 없어 색인 도달이 어렵습니다.",
        recommendation:
          "관련 콘텐츠로 향하는 본문 링크 3~10개를 자연스럽게 배치하세요.",
      },
      {
        id: "seo-url",
        label: "URL 가독성",
        passMessage: "URL이 짧고 핵심 키워드를 포함합니다.",
        warnMessage: "URL에 불필요한 파라미터가 포함되어 있습니다.",
        failMessage: "URL이 의미 없는 ID로만 구성되어 있습니다.",
        recommendation:
          "kebab-case로 의미 있는 키워드를 포함시키고 추적 파라미터는 제거하세요.",
      },
      {
        id: "seo-og",
        label: "Open Graph",
        passMessage: "OG 태그가 모두 설정되어 있습니다.",
        warnMessage: "og:image 등 일부 태그가 누락되었습니다.",
        failMessage: "Open Graph 태그가 거의 없습니다.",
        recommendation:
          "og:title, og:description, og:image, og:url을 페이지마다 설정하세요.",
      },
    ],
  },
  {
    key: "aeo",
    label: "답변엔진 최적화",
    shortLabel: "AEO",
    description:
      "검색결과의 즉답 영역(피처드 스니펫·FAQ)에 채택될 가능성을 측정합니다.",
    weight: 0.18,
    items: [
      {
        id: "aeo-faq",
        label: "FAQ 스키마",
        passMessage: "FAQPage 구조화 데이터가 적용되어 있습니다.",
        warnMessage: "FAQ가 있지만 구조화 데이터로 마크업되지 않았습니다.",
        failMessage: "FAQ 영역이 없습니다.",
        recommendation:
          "주요 질문 3~6개를 JSON-LD FAQPage 스키마로 마크업하세요.",
      },
      {
        id: "aeo-concise-answer",
        label: "선두 한 줄 정의",
        passMessage: "본문 첫 문단이 1~2문장으로 핵심을 정의합니다.",
        warnMessage: "정의가 4문장 이상으로 길어 답변 추출이 어렵습니다.",
        failMessage: "정의 문장이 본문 어디에도 없습니다.",
        recommendation:
          "첫 문단을 50~70자 한 문장 정의로 시작하면 스니펫 채택률이 높아집니다.",
      },
      {
        id: "aeo-question-headings",
        label: "질문형 헤딩",
        passMessage: "H2/H3 일부가 질문형으로 구성되어 있습니다.",
        warnMessage: "질문형 헤딩 비율이 낮습니다.",
        failMessage: "헤딩 중 질문형이 전혀 없습니다.",
        recommendation:
          '"무엇을", "어떻게", "왜" 같은 질문형 H2 2~4개를 추가하세요.',
      },
      {
        id: "aeo-list",
        label: "목록·표 스니펫",
        passMessage: "정렬된 목록과 표가 답변에 적합한 형태로 사용됩니다.",
        warnMessage: "목록이 있지만 항목이 너무 길어 채택이 어렵습니다.",
        failMessage: "주요 답변이 모두 단락문으로만 작성되어 있습니다.",
        recommendation:
          "단계나 비교 정보는 ol/ul/table로 변환해 즉답 후보로 만드세요.",
      },
      {
        id: "aeo-howto",
        label: "HowTo 단계",
        passMessage: "단계별 절차가 명확히 정의되어 있습니다.",
        warnMessage: "단계가 있지만 번호가 누락되었습니다.",
        failMessage: "절차 콘텐츠인데도 단계 구분이 없습니다.",
        recommendation:
          "각 단계를 H3 + 번호 + 1~2문장 설명으로 정리하고 HowTo 스키마를 적용하세요.",
      },
      {
        id: "aeo-author",
        label: "저자 표기",
        passMessage: "저자와 작성/수정일이 명시되어 있습니다.",
        warnMessage: "저자는 있지만 갱신일이 표기되지 않았습니다.",
        failMessage: "저자 정보가 전혀 없습니다.",
        recommendation:
          "본문 상단에 저자명·소속·갱신일을 노출하면 신뢰도가 올라갑니다.",
      },
      {
        id: "aeo-tldr",
        label: "TL;DR 요약",
        passMessage: "본문 첫 화면에 핵심 요약이 있습니다.",
        warnMessage: "요약이 본문 끝에만 위치합니다.",
        failMessage: "요약 블록이 없습니다.",
        recommendation:
          "스크롤 없이 보이는 영역에 3~5줄 요약 박스를 배치하세요.",
      },
      {
        id: "aeo-entity",
        label: "엔터티 명시",
        passMessage: "주요 엔터티(인물·기관·장소)가 명시적으로 언급됩니다.",
        warnMessage: "대명사 위주로 작성되어 엔터티 식별이 어렵습니다.",
        failMessage: "본문 어디에도 엔터티가 명확히 등장하지 않습니다.",
        recommendation:
          "첫 등장 시 풀네임을 쓰고 위키데이터·공식 페이지로 외부 링크를 거세요.",
      },
      {
        id: "aeo-citations",
        label: "출처 인용",
        passMessage: "통계·주장에 출처 링크가 달려 있습니다.",
        warnMessage: "주장의 일부에만 출처가 있습니다.",
        failMessage: "주장에 출처가 전혀 없습니다.",
        recommendation:
          "수치·인용에는 1차 출처 링크를 본문에 함께 노출하세요.",
      },
    ],
  },
  {
    key: "geo",
    label: "AI 검색 최적화",
    shortLabel: "GEO",
    description:
      "ChatGPT·Perplexity·Google AI Overviews 같은 AI 검색이 콘텐츠를 인용·요약할 수 있는지 확인합니다.",
    weight: 0.15,
    items: [
      {
        id: "geo-llms-txt",
        label: "llms.txt",
        passMessage: "llms.txt가 게시되어 있고 핵심 페이지를 안내합니다.",
        warnMessage: "llms.txt가 있지만 항목이 부족합니다.",
        failMessage: "llms.txt 파일이 없습니다.",
        recommendation:
          "/llms.txt에 사이트 개요와 가장 인용시킬 페이지 5~20개를 정리하세요.",
      },
      {
        id: "geo-citability",
        label: "인용 가능 단락",
        passMessage: "각 H2 직후 단락이 80~120자로 인용에 적합합니다.",
        warnMessage: "인용 가능한 단락이 일부 섹션에만 존재합니다.",
        failMessage: "AI가 인용할 만한 짧은 정의 단락이 없습니다.",
        recommendation:
          "각 섹션 첫 문단을 1~2문장의 자급자족(self-contained) 답변으로 다듬으세요.",
      },
      {
        id: "geo-brand-mention",
        label: "브랜드 명시 횟수",
        passMessage: "브랜드명이 본문에 자연스럽게 5회 이상 등장합니다.",
        warnMessage: "브랜드명 노출이 1~2회로 부족합니다.",
        failMessage: "본문에서 브랜드명을 찾을 수 없습니다.",
        recommendation:
          "본문·캡션·CTA에 브랜드명을 자연스럽게 5회 이상 노출하세요.",
      },
      {
        id: "geo-passage-clarity",
        label: "패시지 명확성",
        passMessage: "단락 길이와 주제 단위가 일관됩니다.",
        warnMessage: "단락이 너무 길어 일부 단위가 흐려졌습니다.",
        failMessage: "단락 구분이 거의 없어 추출이 어렵습니다.",
        recommendation:
          "한 단락당 한 가지 주제, 3~5문장을 유지하세요.",
      },
      {
        id: "geo-jsonld",
        label: "JSON-LD 스키마",
        passMessage: "페이지 유형에 맞는 JSON-LD 스키마가 적용되어 있습니다.",
        warnMessage: "스키마가 있지만 필수 필드가 일부 누락되었습니다.",
        failMessage: "구조화 데이터가 전혀 없습니다.",
        recommendation:
          "Article·Product·Organization 등 페이지 유형 스키마를 JSON-LD로 추가하세요.",
      },
      {
        id: "geo-bot-access",
        label: "AI 크롤러 접근",
        passMessage: "GPTBot·PerplexityBot이 robots.txt에서 허용되어 있습니다.",
        warnMessage: "일부 AI 봇이 차단되어 있습니다.",
        failMessage: "주요 AI 크롤러가 모두 차단되어 있습니다.",
        recommendation:
          "공개 콘텐츠라면 GPTBot·CCBot·PerplexityBot을 허용해 인용 가능성을 높이세요.",
      },
      {
        id: "geo-freshness-signal",
        label: "최신성 신호",
        passMessage: "datePublished와 dateModified가 노출됩니다.",
        warnMessage: "수정일이 1년 이상 오래되었습니다.",
        failMessage: "어떤 날짜 정보도 노출되지 않습니다.",
        recommendation:
          "정기적으로 dateModified를 갱신하고 본문 상단에도 표시하세요.",
      },
      {
        id: "geo-external-mentions",
        label: "외부 언급",
        passMessage: "신뢰 가능한 외부 매체에서 브랜드가 인용되고 있습니다.",
        warnMessage: "외부 인용이 매우 적습니다.",
        failMessage: "외부 매체에서의 언급이 확인되지 않습니다.",
        recommendation:
          "보도자료·인터뷰·기고를 통해 신뢰도 높은 외부 인용을 확보하세요.",
      },
    ],
  },
  {
    key: "performance",
    label: "성능",
    shortLabel: "Performance",
    description:
      "Core Web Vitals 기준의 로딩·반응성·시각 안정성을 점검합니다.",
    weight: 0.2,
    items: [
      {
        id: "perf-lcp",
        label: "LCP (최대 콘텐츠풀 페인트)",
        passMessage: "LCP가 2.5초 이내로 우수합니다.",
        warnMessage: "LCP가 2.5~4초 사이로 개선이 필요합니다.",
        failMessage: "LCP가 4초를 초과해 사용자 이탈 위험이 큽니다.",
        recommendation:
          "히어로 이미지를 우선 로드(preload)하고 서버 응답 시간을 단축하세요.",
      },
      {
        id: "perf-inp",
        label: "INP (인터랙션 응답)",
        passMessage: "INP가 200ms 이내입니다.",
        warnMessage: "INP가 200~500ms 사이로 개선 여지가 있습니다.",
        failMessage: "INP가 500ms를 초과해 입력이 끊겨 보입니다.",
        recommendation:
          "메인 스레드 블로킹 스크립트를 분할하고 이벤트 핸들러를 가볍게 유지하세요.",
      },
      {
        id: "perf-cls",
        label: "CLS (시각 안정성)",
        passMessage: "CLS가 0.1 이하로 매우 안정적입니다.",
        warnMessage: "CLS가 0.1~0.25 사이입니다.",
        failMessage: "CLS가 0.25를 초과합니다.",
        recommendation:
          "이미지·iframe에 width/height 또는 aspect-ratio를 지정해 레이아웃 이동을 막으세요.",
      },
      {
        id: "perf-image-weight",
        label: "이미지 용량",
        passMessage: "주요 이미지가 모두 200KB 이하로 압축되어 있습니다.",
        warnMessage: "이미지 일부가 500KB를 넘습니다.",
        failMessage: "1MB 이상 이미지가 다수 발견되었습니다.",
        recommendation:
          "WebP/AVIF로 변환하고 Next/Image의 자동 리사이즈를 활용하세요.",
      },
      {
        id: "perf-render-blocking",
        label: "렌더 차단 리소스",
        passMessage: "렌더 차단 CSS·JS가 거의 없습니다.",
        warnMessage: "차단 리소스가 일부 있어 첫 페인트가 지연됩니다.",
        failMessage: "차단 리소스가 많아 초기 로딩이 매우 느립니다.",
        recommendation:
          "비핵심 CSS는 미디어 분할, JS는 defer/async로 처리하세요.",
      },
      {
        id: "perf-cache",
        label: "캐시 헤더",
        passMessage: "정적 자산에 장기 캐시가 적용되어 있습니다.",
        warnMessage: "일부 자산에 Cache-Control이 빠져 있습니다.",
        failMessage: "캐시 헤더가 거의 설정되어 있지 않습니다.",
        recommendation:
          "정적 자산에 Cache-Control: public, max-age=31536000, immutable을 적용하세요.",
      },
      {
        id: "perf-compression",
        label: "텍스트 압축",
        passMessage: "Brotli/Gzip 압축이 적용되어 있습니다.",
        warnMessage: "일부 응답이 비압축 상태입니다.",
        failMessage: "텍스트 응답에 압축이 적용되어 있지 않습니다.",
        recommendation:
          "CDN/서버에서 Brotli 압축을 활성화하세요.",
      },
      {
        id: "perf-fonts",
        label: "폰트 로딩",
        passMessage: "주요 폰트가 preload 및 swap으로 로드됩니다.",
        warnMessage: "font-display 설정이 누락되었습니다.",
        failMessage: "FOIT가 발생해 텍스트가 한참 보이지 않습니다.",
        recommendation:
          "next/font 또는 font-display: swap, preload, subset을 함께 사용하세요.",
      },
      {
        id: "perf-third-party",
        label: "서드파티 스크립트",
        passMessage: "서드파티 스크립트가 최소한으로 유지되고 지연 로드됩니다.",
        warnMessage: "분석·광고 스크립트가 다수 동기 로드됩니다.",
        failMessage: "서드파티 스크립트가 페이지 로딩의 50% 이상을 차지합니다.",
        recommendation:
          "next/script의 strategy=lazyOnload나 afterInteractive로 옮기세요.",
      },
      {
        id: "perf-mobile",
        label: "모바일 성능",
        passMessage: "모바일 LCP가 3초 이내입니다.",
        warnMessage: "모바일에서 일부 지표가 저하됩니다.",
        failMessage: "모바일 LCP가 6초를 초과합니다.",
        recommendation:
          "모바일 우선으로 이미지·CSS·JS 양을 점검하고 라이트하우스 모바일 점수를 추적하세요.",
      },
    ],
  },
  {
    key: "accessibility",
    label: "접근성",
    shortLabel: "A11y",
    description:
      "스크린리더 사용자와 키보드 사용자 모두에게 안전하게 도달하는지 점검합니다.",
    weight: 0.15,
    items: [
      {
        id: "a11y-alt",
        label: "이미지 대체 텍스트",
        passMessage: "의미 있는 이미지에 alt가 모두 채워져 있습니다.",
        warnMessage: "alt가 빈 문자열인 이미지가 다수입니다.",
        failMessage: "alt 속성이 누락된 이미지가 다수입니다.",
        recommendation:
          "장식용은 alt='', 의미 있는 이미지는 1문장 설명으로 채우세요.",
      },
      {
        id: "a11y-contrast",
        label: "색 대비",
        passMessage: "본문 대비비가 4.5:1을 충족합니다.",
        warnMessage: "보조 텍스트 일부가 4.5:1 미만입니다.",
        failMessage: "본문 대비비가 3:1 미만으로 가독성이 매우 낮습니다.",
        recommendation:
          "텍스트/배경 대비를 최소 4.5:1, 큰 텍스트는 3:1 이상으로 맞추세요.",
      },
      {
        id: "a11y-semantic",
        label: "시맨틱 마크업",
        passMessage: "header/main/footer/nav 등 랜드마크가 사용되었습니다.",
        warnMessage: "일부 랜드마크가 div로만 구성되어 있습니다.",
        failMessage: "전체 페이지가 div와 span으로만 구성되어 있습니다.",
        recommendation:
          "header·nav·main·section·footer 같은 시맨틱 태그를 사용하세요.",
      },
      {
        id: "a11y-focus",
        label: "포커스 표시",
        passMessage: "키보드 포커스 인디케이터가 명확합니다.",
        warnMessage: "포커스 링이 약하게 표시됩니다.",
        failMessage: "outline:none 처리로 포커스 표시가 사라졌습니다.",
        recommendation:
          ":focus-visible에 두께 2px 이상의 링을 적용하세요.",
      },
      {
        id: "a11y-aria",
        label: "ARIA 사용",
        passMessage: "ARIA 속성이 필요한 곳에만 정확히 사용되었습니다.",
        warnMessage: "역할이 중복되거나 잘못 지정된 ARIA가 있습니다.",
        failMessage: "ARIA 속성이 잘못 사용되어 스크린리더가 혼란스럽습니다.",
        recommendation:
          "기본 시맨틱 요소를 우선 사용하고 ARIA는 보조적으로만 추가하세요.",
      },
      {
        id: "a11y-form-label",
        label: "폼 라벨",
        passMessage: "모든 입력 요소에 연결된 라벨이 있습니다.",
        warnMessage: "placeholder만으로 라벨을 대체한 입력이 있습니다.",
        failMessage: "라벨이 없는 입력 요소가 다수입니다.",
        recommendation:
          "label 요소 또는 aria-label을 입력마다 명시적으로 연결하세요.",
      },
      {
        id: "a11y-skip-link",
        label: "스킵 링크",
        passMessage: "본문으로 바로 이동하는 스킵 링크가 있습니다.",
        warnMessage: "스킵 링크가 시각적으로 잘 보이지 않습니다.",
        failMessage: "본문 스킵 링크가 없습니다.",
        recommendation:
          "키보드 포커스 시 노출되는 \"본문 바로가기\" 링크를 추가하세요.",
      },
      {
        id: "a11y-language",
        label: "lang 속성",
        passMessage: "html에 lang='ko'가 설정되어 있습니다.",
        warnMessage: "lang 속성이 일부 영역에만 다르게 지정되어 있습니다.",
        failMessage: "lang 속성이 누락되었습니다.",
        recommendation:
          "html에 lang='ko'를, 외국어 인용에는 별도 lang을 지정하세요.",
      },
      {
        id: "a11y-motion",
        label: "동작 감소 옵션",
        passMessage: "prefers-reduced-motion에 대한 처리가 있습니다.",
        warnMessage: "일부 애니메이션은 감소 옵션을 무시합니다.",
        failMessage: "감소 옵션과 무관하게 강한 모션이 재생됩니다.",
        recommendation:
          "@media (prefers-reduced-motion: reduce)에서 비필수 모션을 비활성화하세요.",
      },
    ],
  },
  {
    key: "content",
    label: "콘텐츠 품질",
    shortLabel: "Content",
    description:
      "글의 깊이·신선도·E-E-A-T 신호 등 본문 품질 자체를 평가합니다.",
    weight: 0.1,
    items: [
      {
        id: "content-depth",
        label: "본문 깊이",
        passMessage: "주제를 충분히 다루는 분량(800자 이상)입니다.",
        warnMessage: "본문이 다소 짧아 검색의도를 일부만 충족합니다.",
        failMessage: "본문이 200자 미만으로 얇습니다.",
        recommendation:
          "검색의도에 맞춰 800~1500자 이상으로 정보를 보강하세요.",
      },
      {
        id: "content-freshness",
        label: "신선도",
        passMessage: "최근 90일 이내 갱신된 정보가 포함되어 있습니다.",
        warnMessage: "갱신일이 1년 이상 오래되었습니다.",
        failMessage: "정보가 2년 이상 갱신되지 않았습니다.",
        recommendation:
          "주기적으로 통계·예시·링크를 검토하고 dateModified를 갱신하세요.",
      },
      {
        id: "content-eeat",
        label: "E-E-A-T 신호",
        passMessage: "저자 약력·기관·신뢰 링크가 충분히 노출됩니다.",
        warnMessage: "저자 정보 또는 신뢰 링크 일부가 누락되었습니다.",
        failMessage: "저자·기관·근거가 모두 비어 있습니다.",
        recommendation:
          "저자 페이지·자격·1차 출처를 추가하고 외부 신뢰 사이트와 연결하세요.",
      },
      {
        id: "content-readability",
        label: "가독성",
        passMessage: "문장이 짧고 단락 구분이 명확합니다.",
        warnMessage: "장문 문장이 다수 발견됩니다.",
        failMessage: "한 문장이 너무 길어 읽기가 어렵습니다.",
        recommendation:
          "문장을 50자 이내로 끊고 핵심은 굵게/리스트로 강조하세요.",
      },
      {
        id: "content-uniqueness",
        label: "고유성",
        passMessage: "유사 페이지와 중복되지 않는 고유 콘텐츠입니다.",
        warnMessage: "다른 페이지와 중복되는 단락이 일부 있습니다.",
        failMessage: "외부 사이트와 본문이 70% 이상 중복됩니다.",
        recommendation:
          "고유 인사이트·예시·이미지를 추가해 차별화하세요.",
      },
      {
        id: "content-multimedia",
        label: "멀티미디어",
        passMessage: "이미지·도표·동영상이 본문 흐름을 보강합니다.",
        warnMessage: "이미지만 있고 도표나 영상이 부족합니다.",
        failMessage: "본문에 어떤 시각 자료도 없습니다.",
        recommendation:
          "핵심 단락마다 한 개의 시각 자료(차트·다이어그램·스크린샷)를 추가하세요.",
      },
      {
        id: "content-cta",
        label: "다음 행동 제시",
        passMessage: "본문 끝에 명확한 CTA가 있습니다.",
        warnMessage: "CTA가 모호하게 표현되어 있습니다.",
        failMessage: "본문이 어떤 행동도 유도하지 않고 끝납니다.",
        recommendation:
          "독자가 다음에 할 행동을 한 문장으로 명확히 제시하세요.",
      },
      {
        id: "content-related",
        label: "관련 글 연결",
        passMessage: "본문 끝에 관련 글이 잘 연결되어 있습니다.",
        warnMessage: "관련 글이 카테고리 단위로만 노출됩니다.",
        failMessage: "관련 글 영역이 없습니다.",
        recommendation:
          "주제별로 관련 글 3~5개를 본문 하단에 추천하세요.",
      },
    ],
  },
];

function hashUrl(url: string): number {
  let hash = 2166136261;
  for (let i = 0; i < url.length; i++) {
    hash ^= url.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function makeRng(seed: number): () => number {
  let state = seed || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

function pickStatus(score: number, rng: () => number): DiagnosticStatus {
  const r = rng();
  if (score >= 90) {
    if (r < 0.85) return "pass";
    if (r < 0.97) return "warn";
    return "fail";
  }
  if (score >= 80) {
    if (r < 0.7) return "pass";
    if (r < 0.92) return "warn";
    return "fail";
  }
  if (score >= 70) {
    if (r < 0.55) return "pass";
    if (r < 0.85) return "warn";
    return "fail";
  }
  if (score >= 60) {
    if (r < 0.4) return "pass";
    if (r < 0.75) return "warn";
    return "fail";
  }
  if (r < 0.25) return "pass";
  if (r < 0.55) return "warn";
  return "fail";
}

function buildItems(
  templates: ItemTemplate[],
  score: number,
  rng: () => number,
): DiagnosticItem[] {
  return templates.map((template) => {
    const status = pickStatus(score, rng);
    const message =
      status === "pass"
        ? template.passMessage
        : status === "warn"
          ? template.warnMessage
          : template.failMessage;
    const item: DiagnosticItem = {
      id: template.id,
      label: template.label,
      status,
      message,
    };
    if (status !== "pass") {
      item.recommendation = template.recommendation;
    }
    return item;
  });
}

function deriveScore(seed: number, offset: number): number {
  const min = 60;
  const max = 95;
  const range = max - min;
  const noise = ((seed >>> offset) & 0xffff) / 0xffff;
  return Math.round(min + noise * range);
}

export function buildMockResult(url: string): DiagnosticResult {
  const trimmed = url.trim();
  const seed = hashUrl(trimmed.toLowerCase());
  const rng = makeRng(seed);

  const categories: CategoryScore[] = CATEGORY_DEFS.map((def, idx) => {
    const score = deriveScore(seed, idx * 3);
    const items = buildItems(def.items, score, rng);
    return {
      key: def.key,
      label: def.label,
      shortLabel: def.shortLabel,
      description: def.description,
      score,
      weight: def.weight,
      items,
    };
  });

  const weighted = categories.reduce(
    (acc, c) => acc + c.score * c.weight,
    0,
  );
  const overallScore = Math.round(weighted);

  return {
    url: trimmed,
    scannedAt: new Date().toISOString(),
    overall: {
      score: overallScore,
      grade: getGrade(overallScore),
    },
    categories,
  };
}
