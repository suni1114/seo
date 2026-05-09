# SEO 진단 검사 항목

> 본 문서는 디애드 SEO 진단(이하 "엔진")이 URL 한 개에 대해 수행하는 룰 기반 검사 항목 전체를 정리한 명세서다. 모든 항목은 LLM을 사용하지 않고 결정적(deterministic)으로 동작한다.

## 카테고리 가중치

| Key | 라벨 | shortLabel | 가중치 | 설명 |
|---|---|---|---|---|
| seo | 검색엔진 최적화 | SEO | 0.22 | 검색엔진이 페이지를 정확히 인식하고 색인할 수 있는지 확인합니다. |
| aeo | 답변엔진 최적화 | AEO | 0.18 | 검색결과의 즉답 영역(피처드 스니펫·FAQ)에 채택될 가능성을 측정합니다. |
| geo | AI 검색 최적화 | GEO | 0.15 | ChatGPT·Perplexity·Google AI Overviews 같은 AI 검색이 콘텐츠를 인용·요약할 수 있는지 확인합니다. |
| performance | 성능 | Performance | 0.20 | Core Web Vitals 기준의 로딩·반응성·시각 안정성을 점검합니다. |
| accessibility | 접근성 | A11y | 0.15 | 스크린리더 사용자와 키보드 사용자 모두에게 안전하게 도달하는지 점검합니다. |
| content | 콘텐츠 품질 | Content | 0.10 | 글의 깊이·신선도·E-E-A-T 신호 등 본문 품질 자체를 평가합니다. |

전체 점수 = Σ(카테고리 점수 × 가중치). 등급은 A(85+), B(70-84), C(60-69), D(50-59), F(0-49).

## R/L/H 분류

- **R** (Rule-based): HTTP 상태/헤더, 정규식, 스키마, 임계값 비교 등 결정적 검증
- **H** (Hybrid): 룰로 시그널 추출 후 의미 평가가 일부 필요 — 본 엔진에서는 단순화된 휴리스틱으로 처리
- **L** (LLM-based): 자연어 의미 판단 — 본 엔진에서는 사용하지 않음

본 엔진의 모든 항목은 R로 동작한다. claude-seo의 H/L 항목 중 일부는 정적 분석 휴리스틱으로 근사화한 R로 표기한다(메시지에 "정적 분석 기반 추정" 명시).

## 검사 항목 (총 106개)

> 항목 `#`은 카테고리별 로컬 번호다. ID(예: `seo-title`)는 전역 식별자이며 룰 엔진과 결과 페이로드에서도 동일하게 사용된다.

### SEO — 20개

| # | ID | 라벨 | 분류 | 임계값 / 룰 | Pass 메시지(예) | Warn 메시지(예) | Fail 메시지(예) | 권장 액션 |
|---|---|---|---|---|---|---|---|---|
| 1 | seo-title | 타이틀 태그 | R | `<title>` 길이 30-60자 pass / 1-29 또는 61-70 warn / 0 또는 71+ fail (코드포인트 기준) | 제목 50자로 적정 길이를 만족합니다. | 제목이 25자로 다소 짧아 키워드를 충분히 담기 어렵습니다. | 타이틀 태그가 비어 있습니다. / 제목이 80자로 검색 결과에서 잘릴 가능성이 큽니다. | 30~60자 사이로 핵심 키워드를 앞쪽에 배치하고 페이지마다 고유하게 작성하세요. |
| 2 | seo-description | 메타 설명 | R | `<meta name="description">` 길이 120-160 pass / 60-119 또는 161-200 warn / 0 또는 60 미만 또는 200 초과 fail | 메타 설명 140자로 적정 길이를 만족합니다. | 메타 설명이 100자로 권장 범위(120~160자)에서 벗어납니다. | 메타 설명이 누락되어 있습니다. / 메타 설명이 30자로 권장 범위를 크게 벗어납니다. | 120~160자 사이로 행동을 유도하는 한 줄 요약을 추가하세요. |
| 3 | seo-h1 | H1 단일 사용 | R | `<h1>` 개수: 1 pass / 2-3 warn / 0 또는 4+ fail | 페이지에 H1이 하나만 사용되었습니다. | H1이 2개 감지됐습니다. 본문 핵심 메시지가 분산될 수 있습니다. | H1 태그가 발견되지 않았습니다. / H1이 4개 사용되어 본문 핵심이 분산됩니다. | 페이지 주제를 대표하는 H1을 단 하나만 두고, 나머지는 H2~H4로 계층화하세요. |
| 4 | seo-headings | 헤딩 계층 구조 | R | 단계 건너뜀(이전 레벨+1 초과) 0회 pass / 1회 이상 warn / 헤딩 자체 부재 fail | 헤딩 12개가 단계 누락 없이 구성되어 있습니다. | 헤딩 단계가 2곳에서 건너뛰어졌습니다. | 헤딩 태그가 발견되지 않아 본문 구조 파악이 어렵습니다. | H1 → H2 → H3 순서로 계층을 유지하고, 단계를 건너뛰지 마세요. |
| 5 | seo-canonical | Canonical URL | R | `<link rel="canonical">` 존재 + 최종 URL과 동일 호스트 pass / 다른 도메인 또는 파싱 실패 warn / 부재 fail | 정상적인 canonical URL이 지정되어 있습니다. | canonical이 다른 도메인(example.com)을 가리키고 있습니다. / canonical URL을 해석할 수 없습니다. | canonical 태그가 누락되었습니다. | 중복 URL이 있을 때 표준 URL을 명시해 색인 분산을 방지하세요. |
| 6 | seo-robots | robots 메타 | R | `<meta name="robots">`에 noindex 부재 pass / nofollow 단독(index 없이) warn / noindex 포함 fail | 검색엔진이 페이지를 색인할 수 있도록 설정되어 있습니다. | 메타 robots에 nofollow가 단독으로 지정되어 있습니다. | 메타 robots에 noindex가 적용되어 색인이 차단됩니다. | 공개 페이지에는 noindex를 제거하고 robots.txt 정책을 점검하세요. |
| 7 | seo-sitemap | XML 사이트맵 | R | robots.txt에 `Sitemap:` 라인 존재 pass / robots.txt는 있지만 Sitemap 라인 없음 warn / robots.txt 부재 fail | robots.txt에 사이트맵이 등록되어 있습니다. | robots.txt는 존재하지만 사이트맵 항목이 없습니다. | robots.txt 파일을 찾을 수 없습니다. | /sitemap.xml 또는 sitemap_index.xml을 생성하고 robots.txt에 등록하세요. |
| 8 | seo-internal-links | 내부 링크 | R | 본문 내 동일 호스트 `<a>` 5개+ pass / 2-4 warn / 0-1 fail | 내부 링크 8개가 발견되어 색인 도달이 양호합니다. | 내부 링크가 3개로 다소 부족합니다. | 내부 링크가 1개로 색인 도달이 어렵습니다. | 관련 콘텐츠로 향하는 본문 링크 3~10개를 자연스럽게 배치하세요. |
| 9 | seo-url | URL 가독성 | R | length(path+query) ≤ 90 + 추적 파라미터(utm_*, fbclid, gclid, yclid 등) 없음 + 16자+ hex ID-only path 아님 → pass / 91~130자 또는 추적 파라미터 포함 → warn / 130자 초과 또는 16자+ hex ID-only path → fail | URL 60자로 짧고 가독성이 양호합니다. | URL에 utm 등 추적 파라미터가 포함되어 있습니다. / URL이 100자로 다소 깁니다. | URL 경로가 의미 없는 식별자만으로 구성되어 있습니다. / URL이 150자로 너무 깁니다. | kebab-case로 의미 있는 키워드를 포함시키고 추적 파라미터는 제거하세요. |
| 10 | seo-og | Open Graph | R | og:title/description/image/url 4개 모두 존재 pass / 2-3개만 존재 warn / 0-1개 fail | Open Graph 필수 태그 4종이 모두 설정되어 있습니다. | Open Graph 태그 중 image, url가 누락되었습니다. | Open Graph 태그가 1개만 설정되어 거의 비어 있습니다. | og:title, og:description, og:image, og:url을 페이지마다 설정하세요. |
| 11 | seo-favicon | 파비콘 | R | `<link rel="icon\|shortcut icon\|apple-touch-icon">` 1개+ → pass / 부재 → fail | 파비콘이 설정되어 있습니다. | (warn 단계 없음) | 파비콘 link 태그가 발견되지 않았습니다. | 16x16, 32x32, 192x192 아이콘과 manifest를 최소 1개 이상 제공하세요. |
| 12 | seo-charset | 문자 인코딩 | R | `<meta charset=utf-8>` 또는 `<meta http-equiv="content-type" ... utf-8>` → pass / 부재 → warn | UTF-8 문자 인코딩이 선언되어 있습니다. | UTF-8 문자 인코딩 선언이 발견되지 않았습니다. | (fail 단계 없음) | <meta charset="utf-8"> 를 head 최상단에 선언하세요. |
| 13 | seo-doctype | DOCTYPE 선언 | R | 문서 시작이 `<!DOCTYPE html` → pass / 그 외 → fail | HTML5 DOCTYPE이 올바르게 선언되어 있습니다. | (warn 단계 없음) | DOCTYPE 선언이 누락되었거나 HTML5가 아닙니다. | <!DOCTYPE html> 선언을 문서 최상단에 추가하세요. |
| 14 | seo-https | HTTPS 사용 | R | parsedUrl.protocol === "https:" → pass / 그 외 → fail | HTTPS로 제공되고 있습니다. | (warn 단계 없음) | 현재 http: 프로토콜을 사용 중입니다. | 사이트 전체를 HTTPS로 전환하고 HTTP 요청은 301 리다이렉트하세요. |
| 15 | seo-twitter-card | Twitter 카드 | R | twitter:card/title/description 3종 모두 → pass / 1-2종 → warn / 0종 → fail | Twitter 카드 핵심 태그가 모두 설정되었습니다. | Twitter 카드 2/3 태그만 설정되어 있습니다. | Twitter 카드 메타 태그가 설정되어 있지 않습니다. | twitter:card, twitter:title, twitter:description 메타 태그를 모두 설정하세요. |
| 16 | seo-favicon-multi | 파비콘 다중 사이즈 | R | (sizes 속성 distinct 값 2종+) 또는 apple-touch-icon 존재 또는 manifest icons 1+ → pass / sizes 1종만 → warn / 모두 부재 → fail (sizes 없어도 apple-touch-icon/manifest로 multi-icon 인정) | 3종 사이즈의 파비콘이 제공됩니다. / apple-touch-icon이 제공됩니다. | 파비콘 사이즈가 1종만 선언되어 있습니다. | 다중 사이즈 파비콘 신호가 발견되지 않았습니다. | 16x16, 32x32, 192x192, 512x512 등 다양한 사이즈의 아이콘을 제공하세요. |
| 17 | seo-meta-keywords | meta keywords | R | `<meta name="keywords">` 부재 → pass / 사용 중 → warn (Google이 무시) | meta keywords 태그가 사용되지 않았습니다. | meta keywords 태그가 사용 중입니다. Google은 이를 무시합니다. | (fail 단계 없음) | Google이 무시하므로 meta keywords 태그는 제거하는 것이 좋습니다. |
| 18 | seo-meta-author | meta author | R (마케팅 면제) | 마케팅/홈 페이지로 판단되면 자동 pass(검사 건너뜀). 그 외: meta author 값 존재 → pass / 부재 → warn | 저자 정보: 홍길동 / 마케팅/홈 페이지로 판단되어 정보성 항목 검사를 건너뜁니다. | meta author 태그가 설정되어 있지 않습니다. | (fail 단계 없음) | <meta name="author"> 또는 schema.org author 정보를 제공해 신뢰도를 높이세요. |
| 19 | seo-language-meta | 언어 선언 방식 | R | http-equiv content-language 사용 → warn(deprecated) / 그것은 없고 html lang 존재 → pass / 둘 다 부재 → warn | html lang="ko" 으로 언어가 선언되어 있습니다. | deprecated된 content-language 메타 태그가 사용되고 있습니다. / 언어 선언이 발견되지 않았습니다. | (fail 단계 없음) | deprecated된 http-equiv content-language 대신 html 태그의 lang 속성을 사용하세요. |
| 20 | seo-text-html-ratio | 텍스트/HTML 비율 | R | bodyText.length / html.length × 100 ≥ 8% → pass / 1.5-8% → warn / 1.5% 미만 → fail | 텍스트/HTML 비율 22.3% 로 양호합니다. | 텍스트/HTML 비율 5.0% 로 다소 낮습니다. | 텍스트/HTML 비율 1.0% 로 매우 낮습니다. | 본문 텍스트 비중을 8% 이상으로 유지하고, 불필요한 인라인 스크립트/스타일을 줄이세요. |

### AEO — 17개

| # | ID | 라벨 | 분류 | 임계값 / 룰 | Pass 메시지(예) | Warn 메시지(예) | Fail 메시지(예) | 권장 액션 |
|---|---|---|---|---|---|---|---|---|
| 1 | aeo-faq | FAQ 스키마 | R | JSON-LD `@type=FAQPage` 존재 pass / FAQ 본문/헤딩 텍스트만 있고 스키마 부재 warn / FAQ 자체 부재 fail | FAQPage 구조화 데이터가 적용되어 있습니다. | FAQ 콘텐츠는 있지만 FAQPage 구조화 데이터가 없습니다. | FAQ 영역과 스키마가 모두 없습니다. | 주요 질문 3~6개를 JSON-LD FAQPage 스키마로 마크업하세요. |
| 2 | aeo-concise-answer | 선두 한 줄 정의 | R (정적 분석 기반 추정) | 첫 단락 단어 수 12-40 pass / 1-11 또는 41-80 warn / 0 또는 80 초과 fail | 첫 단락 25단어로 즉답 후보로 적합합니다. | 첫 단락이 50단어로 다소 길어 즉답 추출이 어렵습니다. / 첫 단락이 8단어로 너무 짧아 정의가 부족합니다. | 첫 단락이 비어 있어 즉답 후보를 찾을 수 없습니다. / 첫 단락이 100단어로 답변 추출이 어렵습니다. | 첫 문단을 50~70자 한 문장 정의로 시작하면 스니펫 채택률이 높아집니다. |
| 3 | aeo-question-headings | 질문형 헤딩 | R (마케팅 면제) | 마케팅/홈 페이지로 판단되면 자동 pass. 그 외: H2/H3 중 `?`/`？` 끝맺음 또는 (왜/어떻게/무엇/어떤/언제/어디/누가/why/how/what/when/where/who) 시작 비율 20%+ pass / 0% 초과 20% 미만 warn / 0% fail | H2/H3의 25%가 질문형으로 구성되어 있습니다. / 마케팅/홈 페이지로 판단되어 정보성 항목 검사를 건너뜁니다. | 질문형 헤딩 비율이 10%로 낮습니다. | 질문형 H2/H3가 전혀 없습니다. / H2/H3 헤딩이 없어 질문형 헤딩을 측정할 수 없습니다. | "무엇을", "어떻게", "왜" 같은 질문형 H2 2~4개를 추가하세요. |
| 4 | aeo-list | 목록·표 스니펫 | R | `<ul>+<ol>+<table>` 합 3개+ pass / 1-2개 warn / 0개 fail | 목록·표가 총 4개로 즉답 후보가 충분합니다. | 목록·표가 1개로 다소 부족합니다. | 주요 답변이 모두 단락문으로만 작성되어 있습니다. | 단계나 비교 정보는 ol/ul/table로 변환해 즉답 후보로 만드세요. |
| 5 | aeo-howto | HowTo 단계 | R | JSON-LD `@type=HowTo` 또는 (단계 키워드 `\d+단계`/`step \d` + `<ol>` 1개+) 동시 만족 pass / `<ol>` 있으나 단계 키워드 부재 warn / 둘 다 부재 fail | 단계별 절차가 명확히 정의되어 있습니다. | 정렬 목록은 있지만 단계 키워드가 보이지 않습니다. | 절차 콘텐츠임에도 단계 구분이나 HowTo 스키마가 없습니다. | 각 단계를 H3 + 번호 + 1~2문장 설명으로 정리하고 HowTo 스키마를 적용하세요. |
| 6 | aeo-author | 저자 표기 | R | meta author 또는 JSON-LD author 또는 byline/author 클래스 HTML 존재 pass / 그것은 없으나 dateModified 노출됨 warn / 모두 부재 fail | 저자 정보가 페이지에서 확인됩니다. | 수정일은 있지만 저자 정보가 노출되지 않습니다. | 저자 정보가 전혀 없습니다. | 본문 상단에 저자명·소속·갱신일을 노출하면 신뢰도가 올라갑니다. |
| 7 | aeo-tldr | TL;DR 요약 | R (정적 분석 기반 추정, 마케팅 면제) | 마케팅/홈 페이지로 판단되면 자동 pass. 그 외: 본문 앞 1500자 안에 (`tl;dr`/`요약`/`한 줄 요약`/`핵심 요약`) 키워드 매칭 pass / 본문 다른 위치에만 매칭 warn / 어디에도 부재 fail | 본문 첫 화면에 핵심 요약이 노출됩니다. / 마케팅/홈 페이지로 판단되어 정보성 항목 검사를 건너뜁니다. | 요약 블록이 본문 후반에만 위치합니다. | 요약 블록이 발견되지 않습니다. | 스크롤 없이 보이는 영역에 3~5줄 요약 박스를 배치하세요. |
| 8 | aeo-entity | 엔터티 명시 | R (정적 분석 기반 추정) | score = (외부 링크 텍스트 수 × 2) + min(고유명사 후보, 10). score 5+ pass / 1-4 warn / 0 fail. 고유명사 후보는 `[A-Z][a-z]{2,}` 토큰 매칭. | 엔터티 신호가 8개로 충분합니다. | 엔터티 신호가 3개로 부족합니다. | 엔터티 신호를 찾을 수 없습니다. | 첫 등장 시 풀네임을 쓰고 위키데이터·공식 페이지로 외부 링크를 거세요. |
| 9 | aeo-citations | 출처 인용 | R | 본문 내 외부 도메인 `<a>` 3개+ pass / 1-2개 warn / 0개 fail | 외부 출처 링크 4개가 본문에 포함되어 있습니다. | 외부 출처 링크가 2개로 부족합니다. | 외부 출처 링크가 없습니다. | 수치·인용에는 1차 출처 링크를 본문에 함께 노출하세요. |
| 10 | aeo-key-takeaways | 핵심 요점 섹션 | R (마케팅 면제) | 마케팅/홈 페이지로 판단되면 자동 pass. 그 외: 헤딩 또는 본문 앞 4000자 안에 (`핵심 요약/핵심 정리/핵심 요점/주요 내용/주요 포인트/key takeaways/takeaways`) 매칭 → pass / 부재 → warn | 핵심 요점 표현이 본문에 포함되어 있습니다. / 마케팅/홈 페이지로 판단되어 정보성 항목 검사를 건너뜁니다. | 핵심 요약/요점 섹션이 발견되지 않았습니다. | (fail 단계 없음) | 본문 상단에 '핵심 요약' 또는 'Key takeaways' 섹션을 추가하면 AI 검색에 인용되기 좋습니다. |
| 11 | aeo-definition-pattern | 정의 패턴 | R (마케팅 면제) | 마케팅/홈 페이지로 판단되면 자동 pass. 그 외: "X은/는/이/가 ~이다/입니다/이란/란." 한국어 패턴 + "X is ~." 영어 패턴 합계: 3+ → pass / 1-2 → warn / 0 → fail | 정의 패턴이 5회 발견되었습니다. / 마케팅/홈 페이지로 판단되어 정보성 항목 검사를 건너뜁니다. | 정의 패턴이 2회만 발견되었습니다. | 명확한 정의 패턴이 발견되지 않았습니다. | 주요 용어를 'X는 ~이다.' 또는 'X is ~.' 형태로 명확히 정의하면 답변형 검색에 유리합니다. |
| 12 | aeo-numbered-list | 순서형 리스트 사용 | R | `<ol>` 1+ → pass / `<ol>` 0이지만 `<ul>` 1+ → warn / 둘 다 0 → fail | 순서형 리스트(<ol>) 2개가 사용되었습니다. | 순서형 리스트는 없고 비순서형 <ul> 3개만 있습니다. | 리스트 요소가 사용되지 않았습니다. | 단계별 절차나 순위 정보는 <ol>로 표현하면 답변형 검색에 인용되기 좋습니다. |
| 13 | aeo-comparison-pattern | 비교 콘텐츠 표현 | R (마케팅 면제) | 마케팅/홈 페이지로 판단되면 자동 pass. 그 외: 본문에 (`vs/versus/비교/차이(점)/대비`) 키워드 또는 `<table>` 1+ → pass / 둘 다 부재 → warn | 비교 표현(키워드: Y, 표: 1개)이 사용되었습니다. / 마케팅/홈 페이지로 판단되어 정보성 항목 검사를 건너뜁니다. | 비교/대조 콘텐츠 패턴이 발견되지 않았습니다. | (fail 단계 없음) | 비교/차이 설명에는 표 또는 'A vs B' 패턴을 사용하면 AI 답변에 활용되기 쉽습니다. |
| 14 | aeo-statistics | 통계/수치 인용 | R | 퍼센트(`\d+%`) + 단위 표현(`\d+ 배/명/달러/원/건/회/개/시간/분`) 합계: 5+ → pass / 1-4 → warn / 0 → warn | 수치 표현이 7회 발견되었습니다. | 수치 표현이 2회로 다소 적습니다. / 구체적인 수치/통계 표현이 발견되지 않았습니다. | (fail 단계 없음) | 본문에 구체적인 수치/통계를 포함하면 AI 답변의 인용 후보로 적합해집니다. |
| 15 | aeo-quotation | 인용 사용 | R (마케팅 면제) | 마케팅/홈 페이지로 판단되면 자동 pass. 그 외: `<blockquote>` 카운트 + (`라고 말했다/밝혔다/said/stated/claimed`) 동사 합계 1+ → pass / 0 → warn | 인용 표현이 3회 발견되었습니다 (blockquote 1, 동사 2). / 마케팅/홈 페이지로 판단되어 정보성 항목 검사를 건너뜁니다. | 인용 표현이 발견되지 않았습니다. | (fail 단계 없음) | 전문가 발언이나 출처 인용은 <blockquote>로 표시하면 신뢰도가 높아집니다. |
| 16 | aeo-glossary | 용어 사전 | R (마케팅 면제) | 마케팅/홈 페이지로 판단되면 자동 pass. 그 외: `<dl>` 존재 또는 헤딩에 (`용어/약어/glossary`) → pass / 부재 → warn | 용어 사전 또는 정의 목록이 포함되어 있습니다. / 마케팅/홈 페이지로 판단되어 정보성 항목 검사를 건너뜁니다. | 용어 사전 섹션이 발견되지 않았습니다. | (fail 단계 없음) | <dl>/<dt>/<dd> 또는 '용어 정리' 섹션을 추가하면 답변형 검색에 도움이 됩니다. |
| 17 | aeo-summary-headings | 요약/결론 헤딩 | R (마케팅 면제) | 마케팅/홈 페이지로 판단되면 자동 pass. 그 외: h2/h3에 (`요약/결론/마무리/summary/conclusion/wrap up`) 매칭 → pass / 부재 → warn | 요약/결론 헤딩이 포함되어 있습니다. / 마케팅/홈 페이지로 판단되어 정보성 항목 검사를 건너뜁니다. | 요약/결론 헤딩이 발견되지 않았습니다. | (fail 단계 없음) | 본문 끝에 '요약', '결론' 같은 헤딩을 두면 AI가 핵심을 추출하기 쉽습니다. |

### GEO — 16개

| # | ID | 라벨 | 분류 | 임계값 / 룰 | Pass 메시지(예) | Warn 메시지(예) | Fail 메시지(예) | 권장 액션 |
|---|---|---|---|---|---|---|---|---|
| 1 | geo-llms-txt | llms.txt | R | /llms.txt HTTP 200 + 본문 50자+ pass / 200이지만 50자 미만 warn / 404 또는 페치 실패 fail | llms.txt가 800자로 게시되어 있습니다. | llms.txt가 있지만 내용이 너무 짧습니다. | llms.txt 파일이 없습니다. | /llms.txt에 사이트 개요와 가장 인용시킬 페이지 5~20개를 정리하세요. |
| 2 | geo-citability | 인용 가능 단락 | R (정적 분석 기반 추정) | 단락 단어 수 30-200 범위 비율 50%+ → pass / 20-49% → warn / 0-19% → fail (단락 자체 부재 시 fail) | 단락 12개 중 8개(67%)가 인용 적합 길이입니다. | 인용 적합 단락 비율이 30%로 낮습니다. | AI가 인용할 만한 단락이 거의 없습니다. / 본문 단락이 없어 측정할 수 없습니다. | 각 섹션 첫 문단을 1~2문장의 자급자족(self-contained) 답변으로 다듬으세요. |
| 3 | geo-brand-mention | 브랜드 명시 횟수 | R (정적 분석 기반 추정) | 본문에서 og:site_name 또는 도메인 호스트 첫 라벨이 5회+ 등장 pass / 1-4회 warn / 0회 fail | 브랜드명이 본문에 7회 등장합니다. | 브랜드명 노출이 2회로 부족합니다. | 본문에서 브랜드명을 찾을 수 없습니다. | 본문·캡션·CTA에 브랜드명을 자연스럽게 5회 이상 노출하세요. |
| 4 | geo-passage-clarity | 패시지 명확성 | R | 평균 단락 단어수 25-100 pass / 100-200 warn / 200+ fail / 25 미만 warn | 평균 단락 길이 60단어로 적정합니다. | 평균 단락 길이 150단어로 다소 깁니다. / 평균 단락 길이 15단어로 너무 짧습니다. | 평균 단락 길이 250단어로 너무 깁니다. / 단락 자체가 없어 측정 불가합니다. | 한 단락당 한 가지 주제, 3~5문장을 유지하세요. |
| 5 | geo-jsonld | JSON-LD 스키마 | R | JSON-LD 1개+ + 파싱 오류 0건 pass / JSON-LD는 있지만 일부 블록 파싱 오류 warn / JSON-LD 부재 fail | JSON-LD 스키마 2개가 정상적으로 적용되어 있습니다. | JSON-LD 스키마는 있지만 1개 블록에서 파싱 오류가 발생했습니다. | 구조화 데이터가 전혀 없습니다. | Article·Product·Organization 등 페이지 유형 스키마를 JSON-LD로 추가하세요. |
| 6 | geo-bot-access | AI 크롤러 접근 | R | robots.txt 부재(전부 허용으로 간주) 또는 GPTBot/PerplexityBot/ClaudeBot/CCBot 모두 / 차단 없음 pass / 일부만 차단 warn / 4종 모두 차단 fail | robots.txt가 없어 AI 크롤러는 기본적으로 허용됩니다. / 주요 AI 크롤러가 robots.txt에서 차단되지 않습니다. | GPTBot, CCBot이(가) robots.txt에서 차단됩니다. | 주요 AI 크롤러가 모두 차단되어 있습니다. | 공개 콘텐츠라면 GPTBot·CCBot·PerplexityBot을 허용해 인용 가능성을 높이세요. |
| 7 | geo-freshness-signal | 최신성 신호 | R | (article:modified_time meta 또는 JSON-LD dateModified) + (article:published_time meta 또는 JSON-LD datePublished) 모두 존재 pass / 둘 중 하나만 warn / 모두 부재 fail | datePublished와 dateModified가 모두 노출됩니다. | 발행일·수정일 중 한 가지만 노출됩니다. | 어떤 날짜 정보도 노출되지 않습니다. | 정기적으로 dateModified를 갱신하고 본문 상단에도 표시하세요. |
| 8 | geo-external-mentions | 외부 언급 | R (정적 분석 기반 추정) | 본문 외부 링크 도메인 다양성 3개+ pass / 1-2개 warn / 0개 fail. 실제 백링크는 외부 API 필요. | 외부 도메인 5곳으로 인용·언급 신호가 풍부합니다. | 외부 인용 도메인이 1곳으로 부족합니다. | 외부 매체와의 연결 흔적이 확인되지 않습니다. | 보도자료·인터뷰·기고를 통해 신뢰도 높은 외부 인용을 확보하세요. |
| 9 | geo-gptbot-explicit | GPTBot 정책 | R | robots.txt에 GPTBot 미언급 → pass / 명시되어 있고 `Disallow: /` 전체 차단 → warn / 명시되어 있고 부분 정책 → pass | GPTBot 차단 규칙이 없어 기본 허용 상태입니다. / GPTBot 정책이 robots.txt에 명시되어 있습니다. | GPTBot이(가) robots.txt에서 전체 차단되어 있습니다. | (fail 단계 없음) | GPTBot의 접근 정책을 robots.txt에 명시적으로 작성해 의도치 않은 차단을 방지하세요. |
| 10 | geo-claudebot-explicit | ClaudeBot 정책 | R | robots.txt에 ClaudeBot 미언급 → pass / 명시 + `Disallow: /` 전체 차단 → warn / 명시 + 부분 정책 → pass | ClaudeBot 차단 규칙이 없어 기본 허용 상태입니다. / ClaudeBot 정책이 robots.txt에 명시되어 있습니다. | ClaudeBot이(가) robots.txt에서 전체 차단되어 있습니다. | (fail 단계 없음) | ClaudeBot의 접근 정책을 robots.txt에 명시적으로 작성해 의도치 않은 차단을 방지하세요. |
| 11 | geo-perplexitybot-explicit | PerplexityBot 정책 | R | robots.txt에 PerplexityBot 미언급 → pass / 명시 + `Disallow: /` 전체 차단 → warn / 명시 + 부분 정책 → pass | PerplexityBot 차단 규칙이 없어 기본 허용 상태입니다. / PerplexityBot 정책이 robots.txt에 명시되어 있습니다. | PerplexityBot이(가) robots.txt에서 전체 차단되어 있습니다. | (fail 단계 없음) | PerplexityBot의 접근 정책을 robots.txt에 명시적으로 작성해 의도치 않은 차단을 방지하세요. |
| 12 | geo-llms-full-txt | llms.txt 섹션 구성 | R | llms.txt 본문 `^## ` 헤딩 5개+ → pass / 1-4개 → warn / 0개 또는 llms.txt 부재 → fail | llms.txt가 8개 섹션으로 구성되어 있습니다. | llms.txt 섹션이 2개로 구조가 빈약합니다. | /llms.txt 가 발견되지 않았습니다. / llms.txt 본문에 ## 섹션 헤딩이 발견되지 않았습니다. | /llms.txt 또는 /llms-full.txt에 ## 섹션 5개 이상으로 구조화된 가이드를 제공하세요. |
| 13 | geo-article-tag | `<article>` 시맨틱 태그 | R | `<article>` 1+ → pass / `<article>` 0이지만 `<main>` 1+ → warn / 둘 다 부재 → fail | <article> 태그 1개가 사용되었습니다. | <article>은 없지만 <main>이 사용되어 있습니다. | <article>/<main> 시맨틱 태그가 모두 발견되지 않았습니다. | 본문 영역을 <article>로 감싸 AI 검색이 본문 영역을 명확히 식별할 수 있도록 하세요. |
| 14 | geo-author-schema | JSON-LD 저자 정보 | R (마케팅 면제) | 마케팅/홈 페이지로 판단되면 자동 pass. 그 외: JSON-LD `author.name` 비어있지 않음 1+ → pass / `author` 필드는 있지만 name 부재 → warn / author 필드 자체 없음 → fail | JSON-LD에 저자 이름이 1건 포함되어 있습니다. / 마케팅/홈 페이지로 판단되어 정보성 항목 검사를 건너뜁니다. | author 필드는 있지만 name이 비어 있습니다. | JSON-LD에 author 정보가 발견되지 않았습니다. | JSON-LD 스키마에 author 객체와 name 필드를 채워 신뢰도를 높이세요. |
| 15 | geo-citation-density | 권위 외부 링크 | R (마케팅 면제) | 마케팅/홈 페이지로 판단되면 자동 pass. 그 외: 외부 링크 5+ + 권위 도메인(`.gov/.edu/wikipedia/scholar.google/nih.gov/who.int/nature.com/sciencedirect.com`) 1+ → pass / 외부 링크 5+ but 권위 0 → warn / 외부 링크 5 미만 → warn | 외부 8개 중 권위 도메인 링크 2개가 포함되었습니다. / 마케팅/홈 페이지로 판단되어 정보성 항목 검사를 건너뜁니다. | 외부 링크가 3개로 평가에 충분하지 않습니다. / 외부 링크 10개 중 권위 도메인 링크가 없습니다. | (fail 단계 없음) | .gov, .edu, wikipedia, scholar 등 권위 도메인을 인용해 AI 답변에서의 신뢰도를 높이세요. |
| 16 | geo-question-answer-pairs | Q&A 헤딩 패턴 | R (마케팅 면제) | 마케팅/홈 페이지로 판단되면 자동 pass. 그 외: h2/h3 중 `?`/`？` 끝나고 직후 800자 안에 30단어+ 답변 단락 → 쌍. 2쌍+ → pass / 1쌍 → warn / 0쌍 → fail | 질문형 Q&A 패턴이 3쌍 발견되었습니다. / 마케팅/홈 페이지로 판단되어 정보성 항목 검사를 건너뜁니다. | Q&A 패턴이 1쌍만 발견되었습니다. | 질문형 헤딩과 답변 단락 쌍이 발견되지 않았습니다. | 헤딩을 질문 형태로 작성하고 그 아래에 30단어 이상 답변 단락을 두면 AI 답변에 인용되기 쉽습니다. |

### Performance — 20개

| # | ID | 라벨 | 분류 | 임계값 / 룰 | Pass 메시지(예) | Warn 메시지(예) | Fail 메시지(예) | 권장 액션 |
|---|---|---|---|---|---|---|---|---|
| 1 | perf-lcp | LCP (최대 콘텐츠풀 페인트) | R (정적 분석 기반 추정) | head에 `<link rel=preload as=image>` 또는 첫 이미지 fetchpriority="high"/loading="eager" pass / 첫 이미지 있고 우선 로드 신호 없음 warn / 첫 이미지 lazy 또는 명시적 dimensions 부재 fail. 실측은 Lighthouse 권장. | 정적 분석 기반 추정: 우선 로드 신호가 감지되었습니다. | 정적 분석 기반 추정: 첫 이미지에 우선 로드 신호가 보이지 않습니다. / 본문에 이미지가 없어 LCP 후보를 추정하기 어렵습니다. | 정적 분석 기반 추정: 첫 이미지가 lazy이거나 크기 지정이 없어 LCP 지연이 우려됩니다. | 히어로 이미지를 우선 로드(preload)하고 서버 응답 시간을 단축하세요. |
| 2 | perf-inp | INP (인터랙션 응답) | R (정적 분석 기반 추정) | 인라인 스크립트 총 ≤ 5KB + sync 외부 스크립트 ≤ 2 pass / ≤30KB + ≤5개 warn / 그 외 fail. 실측은 Lighthouse 권장. | 정적 분석 기반 추정: 인라인 스크립트 3.0KB, 동기 외부 스크립트 1개로 양호합니다. | 정적 분석 기반 추정: 인라인 15.0KB / 동기 외부 4개로 INP 저하 위험이 있습니다. | 정적 분석 기반 추정: 인라인 80KB / 동기 외부 7개로 메인 스레드 블로킹이 큽니다. | 메인 스레드 블로킹 스크립트를 분할하고 이벤트 핸들러를 가볍게 유지하세요. |
| 3 | perf-cls | CLS (시각 안정성) | R (정적 분석 기반 추정) | `<img>` 중 명시적 width+height 비율 90%+ pass / 60-89% warn / 60% 미만 fail. 이미지 0개면 pass. 실측은 Lighthouse 권장. | 정적 분석 기반 추정: 이미지 95%에 크기가 지정되어 있습니다. / 이미지가 없어 레이아웃 이동 위험이 낮습니다. | 정적 분석 기반 추정: 크기 지정 이미지 비율이 75%입니다. | 정적 분석 기반 추정: 크기 지정 이미지가 40%에 그쳐 CLS 위험이 큽니다. | 이미지·iframe에 width/height 또는 aspect-ratio를 지정해 레이아웃 이동을 막으세요. |
| 4 | perf-image-weight | 이미지 용량 | R (정적 분석 기반 추정) | png/jpg 중 srcset 미사용 비율 < 30% pass / 30-60% warn / 60%+ fail. 이미지 0개면 pass. 실제 바이트 측정 안 함. | 정적 분석 기반 추정: 반응형/현대 포맷 비율이 양호합니다. | 정적 분석 기반 추정: png/jpg 이미지 45%가 srcset 없이 사용됩니다. 실측은 Lighthouse 권장. | 정적 분석 기반 추정: png/jpg 이미지 80%가 최적화 신호 없이 사용됩니다. | WebP/AVIF로 변환하고 Next/Image의 자동 리사이즈를 활용하세요. |
| 5 | perf-render-blocking | 렌더 차단 리소스 | R | head 내 (sync 외부 스크립트 + blocking CSS) 합 ≤ 2 pass / 3-5 warn / 6+ fail | head 동기 스크립트 1개, 차단 CSS 1개로 양호합니다. | 렌더 차단 리소스 4개로 첫 페인트가 지연될 수 있습니다. | 렌더 차단 리소스 8개로 초기 로딩이 매우 느립니다. | 비핵심 CSS는 미디어 분할, JS는 defer/async로 처리하세요. |
| 6 | perf-cache | 캐시 헤더 | R | 응답 헤더 `Cache-Control`에 `max-age` 또는 `public` 포함 pass / no-store 단독 또는 비최적 값 warn / Cache-Control 부재 fail | Cache-Control 헤더가 적용되어 있습니다 (public, max-age=3600). | Cache-Control이 no-store만 지정되어 캐싱이 비활성화됩니다. / Cache-Control이 must-revalidate로 최적이 아닙니다. | Cache-Control 응답 헤더가 설정되어 있지 않습니다. | 정적 자산에 Cache-Control: public, max-age=31536000, immutable을 적용하세요. |
| 7 | perf-compression | 텍스트 압축 | R | 응답 헤더 `Content-Encoding`에 `br` 또는 `gzip` 포함 pass / 그 외 또는 부재 fail | gzip 압축이 적용되어 있습니다. | (warn 단계 없음) | Content-Encoding 헤더가 없어 압축이 적용되지 않습니다. / Content-Encoding이 identity로 brotli/gzip이 아닙니다. | CDN/서버에서 Brotli 압축을 활성화하세요. |
| 8 | perf-fonts | 폰트 로딩 | R | `<link rel="preload" as="font">` 1개+ 존재 + `@font-face` 안에 font-display: swap pass / 둘 중 하나만 warn / 모두 부재 fail | 폰트 preload와 font-display: swap이 모두 적용되어 있습니다. | 폰트 preload는 있지만 font-display: swap이 보이지 않습니다. / font-display: swap은 있지만 preload가 없습니다. | 폰트 최적화 신호가 없습니다. | next/font 또는 font-display: swap, preload, subset을 함께 사용하세요. |
| 9 | perf-third-party | 서드파티 스크립트 | R | 외부 도메인 `<script>` 카운트 ≤ 3 pass / 4-8 warn / 9+ fail | 서드파티 스크립트 2개로 최소화되어 있습니다. | 서드파티 스크립트 6개가 로드됩니다. | 서드파티 스크립트 12개로 페이지 로딩에 큰 부담을 줍니다. | next/script의 strategy=lazyOnload나 afterInteractive로 옮기세요. |
| 10 | perf-mobile | 모바일 성능 | R | viewport meta 존재 + width=device-width 포함 pass / viewport는 있으나 width=device-width 부재 warn / viewport meta 부재 fail | viewport 설정이 모바일 렌더링에 적합합니다. | viewport에 width=device-width가 지정되지 않았습니다. | viewport 메타 태그가 없어 모바일 렌더링이 깨질 수 있습니다. | 모바일 우선으로 이미지·CSS·JS 양을 점검하고 라이트하우스 모바일 점수를 추적하세요. |
| 11 | perf-preconnect | preconnect 힌트 | R | `<link rel="preconnect">` 1+ → pass / 0 → warn | preconnect 힌트가 2개 사용되었습니다. | preconnect 힌트가 사용되지 않았습니다. | (fail 단계 없음) | 타사 출처에 대해 <link rel="preconnect">로 연결을 미리 수립하세요. |
| 12 | perf-dns-prefetch | dns-prefetch 힌트 | R | `<link rel="dns-prefetch">` 1+ → pass / 0 → warn | dns-prefetch 힌트가 3개 사용되었습니다. | dns-prefetch 힌트가 사용되지 않았습니다. | (fail 단계 없음) | 외부 도메인에 대해 <link rel="dns-prefetch">로 DNS 조회 시간을 단축하세요. |
| 13 | perf-preload-critical | preload 힌트 | R | `<link rel="preload">` 중 폰트 외(as=font 아닌) 1+ → pass / 0 → warn | 폰트 외 preload 힌트가 2개 사용되었습니다. | 폰트 외 preload 힌트가 사용되지 않았습니다. | (fail 단계 없음) | LCP 이미지나 핵심 CSS는 <link rel="preload"> 로 미리 로드하세요. |
| 14 | perf-script-defer | 스크립트 defer/async | R | head 외부 스크립트 중 async/defer 비율 80%+ → pass / 50-79% → warn / 50% 미만 → fail. head 외부 스크립트 0개면 pass. | head 외부 스크립트 5개 중 100%가 async/defer 적용됨. / head에 외부 스크립트가 없습니다. | head 외부 스크립트 async/defer 적용률 60%로 부족합니다. | head 외부 스크립트 async/defer 적용률 20%로 매우 낮습니다. | head 안 외부 스크립트는 async 또는 defer를 적용해 렌더 차단을 피하세요. |
| 15 | perf-inline-css-size | head 인라인 CSS 크기 | R | head 인라인 `<style>` 누적 < 50KB → pass / 50-150KB → warn / 150KB+ → fail | head 인라인 CSS 25.0KB로 양호합니다. | head 인라인 CSS 80.0KB로 다소 큽니다. | head 인라인 CSS 200.0KB로 과도합니다. | head의 인라인 <style> 누적 크기를 50KB 이내로 유지하세요. |
| 16 | perf-image-count | 이미지 개수 | R | `<img>` ≤ 40 → pass / 41-80 → warn / 81+ → fail | 이미지 25개로 적정 수준입니다. | 이미지 60개로 다소 많습니다. | 이미지 100개로 과도합니다. | 한 페이지의 이미지 수를 40개 이하로 유지하고 lazy-load와 적절한 포맷을 적용하세요. |
| 17 | perf-script-count | 스크립트 개수 | R | `<script>` 전체 ≤ 25 → pass / 26-50 → warn / 51+ → fail | 스크립트 15개로 적정 수준입니다. | 스크립트 35개로 다소 많습니다. | 스크립트 60개로 과도합니다. | 외부 스크립트 수를 25개 이하로 유지하고 번들/지연 로드를 활용하세요. |
| 18 | perf-tracking-pixels | 트래킹 픽셀 | R | (1x1.gif/pixel/tracking/fbq/google-analytics/facebook.com\\/tr/doubleclick) src 매칭 + 1x1 dimension img 합계: 0 → pass / 1-3 → warn / 4+ → fail | 트래킹 픽셀이 발견되지 않았습니다. | 트래킹 픽셀이 2개 발견되었습니다. | 트래킹 픽셀이 6개로 과도합니다. | 트래킹 픽셀은 GTM 등 통합 태그 매니저로 묶어 개수를 줄이세요. |
| 19 | perf-redirect-chain | 최종 URL 일치 | R | 입력 URL.href === finalUrl.href → pass / 다름 또는 비교 실패 → warn | 리다이렉트 없이 최종 URL과 일치합니다. | 최종 URL이 입력 URL과 다릅니다 (최종: ...). / URL 비교에 실패했습니다. | (fail 단계 없음) | 입력 URL이 곧바로 최종 URL이 되도록 정규화 리다이렉트를 줄이세요. |
| 20 | perf-html-size | HTML 응답 크기 | R | html.length < 200KB → pass / 200-500KB → warn / 500KB+ → fail | HTML 크기 120KB로 양호합니다. | HTML 크기 350KB로 다소 큽니다. | HTML 크기 600KB로 과도합니다. | HTML 응답을 200KB 이하로 유지하고 코드 분할/지연 로드를 적용하세요. |

### Accessibility — 17개

| # | ID | 라벨 | 분류 | 임계값 / 룰 | Pass 메시지(예) | Warn 메시지(예) | Fail 메시지(예) | 권장 액션 |
|---|---|---|---|---|---|---|---|---|
| 1 | a11y-alt | 이미지 대체 텍스트 | R | `<img>` 중 alt 속성이 정의된(빈 문자열 포함) 비율 95%+ pass / 70-94% warn / 70% 미만 fail. 이미지 0개면 pass. | 이미지 20개 중 20개(100%)에 alt가 정의되어 있습니다. / 검사할 이미지가 없습니다. | alt가 정의된 이미지 비율이 80%입니다. | 이미지 20개 중 8개에 alt가 없습니다. | 장식용은 alt='', 의미 있는 이미지는 1문장 설명으로 채우세요. |
| 2 | a11y-contrast | 색 대비 | R (정적 분석 한계) | 인라인 color/background 쌍 0건 pass / 1건+ warn(검토 필요). 실제 대비비 측정은 안 함, axe/Lighthouse 권장. | 정적 분석 한계: 인라인 color/background 쌍이 검출되지 않았습니다. 실측은 axe/Lighthouse 필요. | 정적 분석 한계: 인라인 color/background 쌍 3건이 발견되어 대비 검토가 필요합니다. | (fail 단계 없음) | 텍스트/배경 대비를 최소 4.5:1, 큰 텍스트는 3:1 이상으로 맞추세요. |
| 3 | a11y-semantic | 시맨틱 마크업 | R | header/main/footer/nav 4종 모두 1개+ 사용 pass / 2-3종 warn / 0-1종 fail | header/main/footer/nav 랜드마크가 모두 사용되었습니다. | 핵심 랜드마크 4종 중 3개만 사용되고 있습니다. | 핵심 랜드마크가 1개만 사용되어 시맨틱 구조가 부족합니다. | header·nav·main·section·footer 같은 시맨틱 태그를 사용하세요. |
| 4 | a11y-focus | 포커스 표시 | R (정적 분석 한계) | `outline:none` 카운트 0건 pass / 1-2건 warn / 3건+ fail. 런타임 포커스 동작 검사 안 함. | 정적 분석 한계: outline:none 처리가 검출되지 않았습니다. | 정적 분석 한계: outline:none 처리가 2곳에서 감지됩니다. | 정적 분석 한계: outline:none 처리가 5곳에서 감지되어 포커스 표시가 사라질 수 있습니다. | :focus-visible에 두께 2px 이상의 링을 적용하세요. |
| 5 | a11y-aria | ARIA 사용 | R | invalid role 1+ → 즉시 fail. 그 외: ARIA 속성 0개 또는 role="presentation"/"none" 5개+ → warn. 그 외 → pass. | ARIA 속성 12개가 비교적 적절히 사용되었습니다. | ARIA 속성이 전혀 사용되지 않아 보조 의미 전달이 부족할 수 있습니다. / role="presentation"/"none"이 7곳에서 남용되고 있습니다. | 유효하지 않은 ARIA role이 2곳에서 발견되었습니다. | 기본 시맨틱 요소를 우선 사용하고 ARIA는 보조적으로만 추가하세요. |
| 6 | a11y-form-label | 폼 라벨 | R | 라벨 인정 시그널 6종 검사: ① label[for=id] ② 부모 `<label>` 래핑 ③ aria-label ④ aria-labelledby + 참조 textContent ⑤ title ⑥ name↔다른 label[for]. placeholder만 있는 입력은 라벨 부족으로 간주. 같은 form action+type+name 조합은 dedupe(중복 마크업 회피). 라벨 연결 비율 100% → pass / 50-99% → warn / 50% 미만 → fail. 입력 요소 0개면 pass. | 폼 입력 4개 모두 라벨이 연결되어 있습니다. / 폼 입력 요소가 없어 검사 대상이 없습니다. | 라벨 연결 비율이 75%입니다. | 폼 입력 4개 중 3개에 라벨이 없습니다. | label 요소 또는 aria-label을 입력마다 명시적으로 연결하세요. |
| 7 | a11y-skip-link | 스킵 링크 | R | parser가 식별한 skipLinkPresent 플래그(`#main`/`#content` 같은 내부 앵커 + "본문/skip" 텍스트) true → pass / false → fail (warn 단계 없음) | 본문으로 바로 이동하는 스킵 링크가 있습니다. | (warn 단계 없음) | 본문 스킵 링크가 없습니다. | 키보드 포커스 시 노출되는 "본문 바로가기" 링크를 추가하세요. |
| 8 | a11y-language | lang 속성 | R | `<html lang>` 존재 + BCP47 형식(`^[a-z]{2,3}(-...)*$`) → pass / 존재하지만 형식 불일치 → warn / 부재 → fail | html lang="ko"가 설정되어 있습니다. | lang 값이 "ZZ"로 표준 형식이 아닙니다. | html lang 속성이 누락되었습니다. | html에 lang='ko'를, 외국어 인용에는 별도 lang을 지정하세요. |
| 9 | a11y-motion | 동작 감소 옵션 | R (정적 분석 한계) | CSS에 `@media (prefers-reduced-motion: reduce)` 규칙 존재 → pass / 부재 → warn (실제 모션 동작은 미실행이라 fail은 사용 안 함) | 정적 분석 한계: prefers-reduced-motion 처리가 감지되었습니다. | 정적 분석 한계: prefers-reduced-motion 처리가 보이지 않습니다. | (fail 단계 없음) | @media (prefers-reduced-motion: reduce)에서 비필수 모션을 비활성화하세요. |
| 10 | a11y-doctype | HTML5 DOCTYPE (a11y) | R | 문서 시작이 `<!DOCTYPE html` → pass / 그 외 → fail | HTML5 DOCTYPE이 선언되어 있습니다. | (warn 단계 없음) | HTML5 DOCTYPE이 선언되어 있지 않습니다. | <!DOCTYPE html> 선언을 추가해 보조 기술이 표준 모드로 페이지를 해석하도록 하세요. |
| 11 | a11y-iframe-title | iframe title 속성 | R | iframe 0개면 pass. title 속성 보유 비율 100% → pass / 50-99% → warn / 50% 미만 → fail | iframe 3개 모두 title이 설정되어 있습니다. / 페이지에 iframe이 없습니다. | iframe 4개 중 3개(75%)에만 title이 있습니다. | iframe 4개 중 1개(25%)에만 title이 있습니다. | 모든 <iframe>에 의미를 설명하는 title 속성을 추가하세요. |
| 12 | a11y-img-empty-alt | 장식 이미지 빈 alt | R | 빈 alt 비율 정보성 warn. 이미지 0개면 pass. (장식/의미 구분 검토 안내) | 이미지가 없습니다. | 이미지 20개 중 5개(25%)가 빈 alt입니다. 장식/의미 구분이 적절한지 확인하세요. | (fail 단계 없음) | 장식용 이미지는 alt=""로 명시하고, 의미 있는 이미지는 의미를 담은 alt를 작성하세요. |
| 13 | a11y-target-blank-rel | target=_blank rel 보안 | R | `target="_blank"` 링크 0개면 pass. rel="noopener\|noreferrer" 보유 비율 100% → pass / 50-99% → warn / 50% 미만 → fail | target="_blank" 링크 5개 모두 noopener/noreferrer가 설정되어 있습니다. / target="_blank" 링크가 없습니다. | target="_blank" 링크 4개 중 3개(75%)에만 rel이 있습니다. | target="_blank" 링크 4개 중 1개(25%)에만 rel이 있습니다. | target="_blank" 링크에는 rel="noopener" 또는 rel="noreferrer"를 함께 지정하세요. |
| 14 | a11y-button-text | 버튼 접근 가능한 이름 | R | `<button>` 0개면 pass. 텍스트/aria-label/aria-labelledby가 모두 비어있는 button: 0 → pass / 일부만 → warn / 모두 비어있음 → fail | 버튼 8개 모두 접근 가능한 이름이 있습니다. / <button> 요소가 없습니다. | 버튼 8개 중 2개에 접근 가능한 이름이 없습니다. | 버튼 5개 모두 접근 가능한 이름이 없습니다. | <button>에 텍스트 또는 aria-label로 명확한 이름을 부여하세요. |
| 15 | a11y-table-caption | 표 caption | R | `<table>` 0개면 pass. `<caption>` 보유 비율 100% → pass / 50-99% → warn / 50% 미만 → fail | 표 2개 모두 caption이 있습니다. / 표가 사용되지 않았습니다. | 표 4개 중 3개(75%)만 caption이 있습니다. | 표 4개 중 1개(25%)만 caption이 있습니다. | 데이터 표에는 <caption>으로 표의 목적을 명확히 설명하세요. |
| 16 | a11y-heading-empty | 빈 헤딩 | R | 빈 헤딩 0개 → pass / 1-2개 → warn / 3개+ → fail | 빈 헤딩이 없습니다. | 빈 헤딩이 2개 발견되었습니다. | 빈 헤딩이 4개 발견되었습니다. | 텍스트가 없는 헤딩은 제거하거나 적절한 텍스트를 채우세요. |
| 17 | a11y-meta-refresh | meta refresh 사용 | R | `<meta http-equiv="refresh">` 부재 → pass / 사용 중 → fail (접근성 안티 패턴) | meta refresh 태그가 사용되지 않았습니다. | (warn 단계 없음) | meta refresh 태그가 사용되고 있습니다 (접근성 안티 패턴). | 사용자의 통제권을 빼앗는 meta refresh 대신 클라이언트/서버 측 리다이렉트를 사용하세요. |

### Content — 16개

| # | ID | 라벨 | 분류 | 임계값 / 룰 | Pass 메시지(예) | Warn 메시지(예) | Fail 메시지(예) | 권장 액션 |
|---|---|---|---|---|---|---|---|---|
| 1 | content-depth | 본문 깊이 | R | 본문 단어 수 800+ pass / 200-799 warn / 200 미만 fail (mock.ts는 글자 단위로 표기되었으나 룰 엔진은 단어 기준) | 본문이 1200단어로 충분합니다. | 본문이 500단어로 다소 짧습니다. | 본문이 80단어로 매우 얇습니다. | 검색의도에 맞춰 800~1500자 이상으로 정보를 보강하세요. |
| 2 | content-freshness | 신선도 | R | JSON-LD `dateModified` 또는 `article:modified_time` 메타 기준 ageDays ≤ 90 → pass / 90 < ageDays ≤ 365 → warn / 365 초과·부재·파싱 실패 → fail | 최근 30일 이내에 갱신되었습니다. | 갱신 후 200일이 지났습니다. | 수정일 정보를 찾을 수 없습니다. / 갱신 후 600일이 지나 정보가 오래되었습니다. / 수정일 값(...)을 해석할 수 없습니다. | 주기적으로 통계·예시·링크를 검토하고 dateModified를 갱신하세요. |
| 3 | content-eeat | E-E-A-T 신호 | R | 5개 신호 충족 개수: ① meta author 또는 JSON-LD author ② about/team/회사/회사소개/팀 링크 ③ contact/문의/고객센터 링크 ④ HTTPS 프로토콜 ⑤ 권위 도메인 링크(`.gov`/`.edu`/wikipedia/wikidata/nih.gov/who.int). 4-5개 → pass / 2-3개 → warn / 0-1개 → fail | E-E-A-T 신호 5/5 항목이 충족됩니다. | E-E-A-T 신호 3/5 항목만 충족됩니다. | E-E-A-T 신호가 1/5로 매우 부족합니다. | 저자 페이지·자격·1차 출처를 추가하고 외부 신뢰 사이트와 연결하세요. |
| 4 | content-readability | 가독성 | R | 평균 문장 길이(단어) ≤ 25 → pass / 25 초과 ≤ 40 → warn / 40 초과 또는 측정 불가 → fail | 평균 문장 길이 18.5단어로 짧고 명확합니다. | 평균 문장 길이 32.0단어로 다소 깁니다. | 평균 문장 길이 50.0단어로 너무 깁니다. / 본문 문장을 측정할 수 없습니다. | 문장을 50자 이내로 끊고 핵심은 굵게/리스트로 강조하세요. |
| 5 | content-uniqueness | 고유성 | R (정적 분석 추정) | main 영역 단어 수 / 전체 본문 단어 수 비율 60%+ → pass / 30-59% → warn / 30% 미만 → fail. main 영역 부재 시 warn. 외부 페이지 비교 안 함. | 정적 분석 추정: 본문 중 main 영역이 75%를 차지합니다. | 정적 분석 추정: main 영역 비중이 40%로 보일러플레이트 비중이 높습니다. / main 영역이 없어 고유 본문 비율을 추정하기 어렵습니다. | 정적 분석 추정: main 영역 비중이 15%로 보일러플레이트가 본문을 압도합니다. / 본문이 비어 있어 고유성을 측정할 수 없습니다. | 고유 인사이트·예시·이미지를 추가해 차별화하세요. |
| 6 | content-multimedia | 멀티미디어 | R | (이미지 + iframe + video) 합 3+ → pass / 1-2 → warn / 0 → fail | 이미지·iframe·동영상이 총 5개로 본문 흐름을 보강합니다. | 시각 자료가 1개로 부족합니다. | 본문에 어떤 시각 자료도 없습니다. | 핵심 단락마다 한 개의 시각 자료(차트·다이어그램·스크린샷)를 추가하세요. |
| 7 | content-cta | 다음 행동 제시 | R | 본문 마지막 1/3 영역(`bodyLastThirdHtml`) 안의 `<a>`/`<button>` 텍스트에 CTA 키워드(지금 시작·문의·구매·신청·다운로드·가입·체험·견적·예약·상담·구독·시작하기·무료 체험) 매칭 카운트 2+ → pass / 1 → warn / 0 → fail | 본문 마지막 영역에 CTA가 3개 노출됩니다. | 본문 마지막 영역에 CTA가 1개 노출되어 다소 약합니다. | 본문 끝부에 CTA로 볼 만한 링크/버튼이 없습니다. | 독자가 다음에 할 행동을 한 문장으로 명확히 제시하세요. |
| 8 | content-related | 관련 글 연결 | R | 본문 마지막 20% 영역(`bodyLastTwentyHtml`) 안의 동일 호스트 또는 루트 상대 경로 `<a>` 카운트 3+ → pass / 1-2 → warn / 0 → fail | 본문 하단에 같은 도메인 링크가 4개 연결되어 있습니다. | 본문 하단 내부 링크가 2개로 부족합니다. | 본문 하단에 관련 글로 볼 만한 내부 링크가 없습니다. | 주제별로 관련 글 3~5개를 본문 하단에 추천하세요. |
| 9 | content-paragraph-count | 단락 개수 | R (마케팅 임계값 완화) | 마케팅/홈 페이지: 단락 3+ → pass / 1-2 → warn / 0 → fail. 그 외(정보성 등): 단락 5+ → pass / 2-4 → warn / 0-1 → fail | 본문이 7개 단락으로 구성되어 있습니다. | 본문이 3개 단락으로 다소 적습니다. | 본문 단락이 1개로 매우 적습니다. | 본문을 5개 이상의 단락으로 나눠 가독성을 확보하세요. |
| 10 | content-vocabulary-diversity | 어휘 다양성 | R | 본문 토큰 50 미만 → warn(평가 부족). 그 외: TTR(unique/total) > 35% → pass / 20-35% → warn / 20% 미만 → fail | 어휘 다양성(TTR) 45.0%로 양호합니다. | 본문 토큰이 30개로 평가하기에 부족합니다. / 어휘 다양성(TTR) 28.0%로 다소 낮습니다. | 어휘 다양성(TTR) 15.0%로 매우 낮습니다. | 동일 표현 반복을 줄이고 다양한 어휘로 풍부한 콘텐츠를 작성하세요. |
| 11 | content-emphasis | 강조 표현 | R | `<strong/b/em/i/mark>` 1+ → pass. 0개여도 wordCount<300이면 pass(평가 대상 아님). 그 외 → warn | 강조 태그가 12회 사용되었습니다. / 짧은 페이지로 강조 표현 평가 대상이 아닙니다. | 강조 태그가 사용되지 않았습니다. | (fail 단계 없음) | <strong>, <em>, <mark> 등으로 핵심 키워드를 강조해 가독성을 높이세요. |
| 12 | content-bullet-count | 목록 항목 수 | R (마케팅 면제) | 마케팅/홈 페이지로 판단되면 자동 pass. 그 외: `<li>` 5+ → pass / 1-4 → warn / 0 → warn | 목록 항목 12개가 사용되었습니다. / 마케팅/홈 페이지로 판단되어 정보성 항목 검사를 건너뜁니다. | 목록 항목이 3개로 적습니다. / 목록 항목이 사용되지 않았습니다. | (fail 단계 없음) | 주요 정보는 목록(<li>)으로 정리해 스캐닝 가능성을 높이세요. |
| 13 | content-toc-headings | 목차 구성 | R (마케팅 면제) | 마케팅/홈 페이지로 판단되면 자동 pass. 그 외: h2 ≥ 3 + h3 ≥ 1 → pass / h2 ≥ 1 → warn / h2 0 → fail | h2 5개, h3 3개로 구조가 잘 잡혀 있습니다. / 마케팅/홈 페이지로 판단되어 정보성 항목 검사를 건너뜁니다. | h2 2개, h3 0개로 구조가 다소 빈약합니다. | h2 헤딩이 사용되지 않았습니다. | h2 3개 이상 + h3 1개 이상으로 구조화하면 목차/스캐닝에 유리합니다. |
| 14 | content-anchor-text-quality | 앵커 텍스트 품질 | R | 텍스트 있는 링크 5 미만 → pass(평가 대상 아님). 그 외: 일반 표현(`여기/클릭/click here/read more/here/more/자세히`) 매칭 0 → pass / 1-29% → warn / 30%+ → fail | 링크 8개 모두 구체적 앵커 텍스트입니다. / 링크가 3개로 평가 대상이 아닙니다. | 링크 10개 중 2개(20%)가 일반적 앵커 텍스트입니다. | 링크 10개 중 5개(50%)가 일반적 앵커 텍스트입니다. | '여기', 'click here' 같은 일반 표현 대신 링크 대상이 드러나는 구체적인 앵커 텍스트를 사용하세요. |
| 15 | content-image-text-balance | 이미지/단락 균형 | R (마케팅 면제) | 마케팅/홈 페이지로 판단되면 자동 pass(이미지 비중이 높을 수 있어 평가 제외). 그 외: (이미지 수 / max(1, 단락 수)) 0.05~0.5 범위 → pass / 0.05 미만(부족) → warn / 0.5 초과(과도) → warn | 이미지/단락 비율 0.20로 균형이 맞습니다. / 마케팅/홈 페이지로 판단되어 정보성 항목 검사를 건너뜁니다. | 이미지/단락 비율 0.02로 시각 자료가 부족합니다. / 이미지/단락 비율 0.80로 이미지가 과도합니다. | (fail 단계 없음) | 단락 대비 이미지 비율을 0.05~0.5 범위로 유지해 텍스트와 시각 자료의 균형을 맞추세요. |
| 16 | content-content-id | 본문 영역 식별 | R | `<main>` 또는 `<article>` 또는 id="content"/id="main"/id="main-content" 1+ → pass / 모두 부재 → warn | 본문 영역이 식별 가능한 마크업으로 표시되어 있습니다. | <main>/<article>/식별 id가 모두 발견되지 않았습니다. | (fail 단계 없음) | <main>, <article>, 또는 id="content"/id="main" 으로 본문 영역을 명확히 식별 가능하게 하세요. |

## 점수 산출 방식

| 상태 | 항목별 부여 점수 |
|---|---|
| pass | 100 |
| warn | 60 |
| fail | 20 |

카테고리 점수 = 항목 점수 평균 (round). 전체 점수 = Σ(카테고리 점수 × 가중치) (round).

## 정적 분석의 한계 (의도적으로 단순화한 항목)

서버사이드 단일 페치만으로는 정확히 측정할 수 없는 항목들. 메시지에 "정적 분석 기반 추정" 또는 "실측은 Lighthouse 권장" 명시.

| ID | 한계 | 대체 휴리스틱 |
|---|---|---|
| perf-lcp | LCP 실측 불가 | hero 이미지 preload/eager/dimensions 신호 |
| perf-inp | INP 실측 불가 | 인라인 스크립트 양 + sync 외부 스크립트 수 |
| perf-cls | 실제 레이아웃 시프트 측정 불가 | img width/height 또는 aspect-ratio 비율 |
| perf-image-weight | 실제 바이트 측정 안함 | srcset 미사용/포맷 휴리스틱 |
| a11y-contrast | DOM 렌더링 후 실제 색 추출 불가 | inline color/background 쌍 카운트 — 1건 이상 시 warn(보수적 평가) |
| a11y-focus | 런타임 포커스 동작 검사 불가 | `outline:none` 카운트 |
| a11y-motion | 실제 모션 동작 미실행 | `@media (prefers-reduced-motion)` 규칙 검출 |
| aeo-concise-answer | 첫 단락 의미 평가 불가 | 첫 단락 단어 수(12-40 범위) |
| aeo-tldr | 요약 의미 판별 불가 | 본문 앞 1500자 안의 키워드 매칭 |
| aeo-entity | 엔터티 인식 불가 | 외부 링크 텍스트 + 고유명사 후보 토큰 |
| geo-citability | 단락 자급자족 여부 판단 불가 | 단락 단어 수 30-200 범위 비율 |
| geo-brand-mention | 브랜드 동의어 처리 불가 | og:site_name 또는 호스트 첫 라벨 카운트 |
| geo-external-mentions | 백링크 데이터 미보유 | 본문 외부 링크 도메인 다양성 |
| content-uniqueness | 외부 페이지 비교 안함 | main 영역 단어 수 비율 |

## 페이지 타입 휴리스틱 (마케팅 면제용)

`src/lib/seo/rules/_helpers.ts`의 `isInformationalPage` / `isMarketingPage` 함수가 결정한다. `src/lib/seo/rules/page-type.ts`의 `detectPageType`/`isInformational`/`isMarketingOrShort` 헬퍼로 룰에서 호출.

| 분류 | 판정 조건 (OR) |
|---|---|
| 정보성 | ① JSON-LD `@type`이 `Article`/`NewsArticle`/`BlogPosting`/`TechArticle`/`ScholarlyArticle`/`Report` 중 하나 ② 외부 호스트 5개+ AND wordCount ≥ 1500 ③ URL path에 `/blog/`, `/article(s)/`, `/post(s)/`, `/news/`, `/docs/`, `/wiki/`, `/story|stories/`, `/guide(s)/` 포함 |
| 마케팅 | ① path가 `/` 또는 `""` (홈) ② 정보성 아니면서 wordCount < 800 AND 이미지 ≥ 3 |
| unknown | 위 어디에도 해당하지 않음 |

마케팅 페이지에서는 정보성 콘텐츠를 전제로 하는 일부 AEO/GEO/Content/SEO 항목이 자동 pass되며, 메시지에 "마케팅/홈 페이지로 판단되어 정보성 항목 검사를 건너뜁니다."가 표시된다.

### 마케팅 면제 적용 룰 일람

| 카테고리 | ID | 메모 |
|---|---|---|
| SEO | seo-meta-author | 마케팅에서 author 메타가 없는 게 정상 |
| AEO | aeo-question-headings | 정보성 글에서만 의미 있는 신호 |
| AEO | aeo-tldr | 마케팅 hero/copy는 TL;DR 패턴이 아님 |
| AEO | aeo-key-takeaways | 동일 |
| AEO | aeo-definition-pattern | 정보성 임계값도 5+ → 3+로 완화 |
| AEO | aeo-comparison-pattern | 마케팅에서는 직접 비교가 드물어 noise |
| AEO | aeo-quotation | 동일 |
| AEO | aeo-glossary | 동일 |
| AEO | aeo-summary-headings | 동일 |
| GEO | geo-question-answer-pairs | 정보성 임계값 3+ → 2+로 완화 |
| GEO | geo-author-schema | 마케팅에서 author 스키마는 부적합 |
| GEO | geo-citation-density | 마케팅에서 권위 외부 링크는 노이즈 신호 |
| Content | content-paragraph-count | 마케팅 임계값 3/1로 완화 |
| Content | content-bullet-count | 마케팅에서는 평가 제외 |
| Content | content-toc-headings | 동일 |
| Content | content-image-text-balance | 마케팅은 이미지 비중이 본래 높음 |

## 진단 결과 안내 배너 (notice)

서버 단일 페치만으로 정확한 평가가 어려운 두 가지 케이스를 자동 감지해 결과 화면 상단에 안내 배너로 노출한다(`DiagnosticResult.notice` 필드).

| 타입 | 트리거 조건 | 메시지 톤 |
|---|---|---|
| `bot-blocked` | "Just a moment.../Verifying you are human/cf-chl-bypass" 등 챌린지 마커 검출 또는 (HTML<5KB + status 200 + title 빈/챌린지 + wordCount<30 + cdn-cgi 참조) | 봇 차단으로 부정확할 수 있음 |
| `sparse-shell` | bot-blocked 아닌데 (HTML<8KB + wordCount<80 + (script>=5 OR (title 빈 + h1 0) OR bodyText="")) | SSR 콘텐츠 부족, SPA로 추정 |
| `fetch-degraded` | 위 두 케이스 아닌데 status>=400 | 응답 상태 비정상 |
