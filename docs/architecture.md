# 진단 시스템 아키텍처

## 전체 흐름

```
[사용자] URL 입력 (홈)
   │
   ▼
/diagnose?url=... (클라이언트 진행 UI)
   │
   ▼ (mount 시 server action 호출)
src/app/actions/diagnose.ts (Server Action — 'use server')
   │
   ▼
src/lib/seo/runner.ts: runDiagnose(url)
   ├─ 1. cache.ts: 캐시 hit 시 즉시 반환 (TTL 5분)
   ├─ 2. fetcher.ts: SSRF 검증 → 15초 timeout HTTP GET
   ├─ 3. fetcher.ts: /robots.txt, /llms.txt 부가 페치 (실패 허용)
   ├─ 4. parser.ts: node-html-parser로 ParsedDoc 추출
   ├─ 5. registry.ts: 6개 카테고리 106개 룰 순차 실행 (모두 동기)
   ├─ 6. score.ts: 카테고리 점수 + 전체 가중 평균
   └─ 7. cache.ts: 결과 저장
   │
   ▼ (server action 완료)
/result?url=... (Server Component)
   │
   ▼ (캐시에서 결과 읽고 ResultClient에 prop으로 전달)
[화면 렌더] 점수 게이지 + 카테고리 카드 + 항목 상세
```

## 컴포넌트 책임

| 모듈 | 역할 |
|---|---|
| `src/lib/seo/types.ts` | CheckDefinition, CheckContext, ParsedDoc 등 엔진 내부 타입 |
| `src/lib/seo/fetcher.ts` | SSRF-safe HTTP 페치, robots.txt/llms.txt 부가 페치 |
| `src/lib/seo/parser.ts` | HTML → ParsedDoc 추출 (node-html-parser 사용) |
| `src/lib/seo/cache.ts` | URL 해시 키 → DiagnosticResult, TTL 5분 |
| `src/lib/seo/hash.ts` | URL → 짧은 16진수 키 (FNV-1a) |
| `src/lib/seo/score.ts` | 항목 status 가중치(pass=100/warn=60/fail=20) → 카테고리·전체 점수 |
| `src/lib/seo/registry.ts` | 6개 카테고리 모든 룰 정의 한곳에 모음 |
| `src/lib/seo/rules/*.ts` | 카테고리별 CheckDefinition 배열. 카테고리당 기본 룰(예: `seo.ts`) + 확장 룰(`seo-extra.ts`) 두 파일로 분리 |
| `src/lib/seo/runner.ts` | fetch → parse → run all checks → DiagnosticResult |
| `src/app/actions/diagnose.ts` | 'use server' Server Action |
| `src/app/diagnose/page.tsx` | 진행 UI 클라이언트 컴포넌트 |
| `src/app/result/page.tsx` | 결과 Server Component (searchParams await) |
| `src/components/result/ResultClient.tsx` | 결과 렌더링 클라이언트 컴포넌트 (prop으로 데이터 받음) |

## SSRF 보호

서버사이드 페치는 사설 IP를 향해 임의 요청이 가능한 SSRF 위험이 있어 다음을 강제한다.

1. 프로토콜 화이트리스트: http/https만 허용
2. 호스트네임이 IP인 경우 사설 대역 차단:
   - IPv4: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 127.0.0.0/8, 169.254.0.0/16, 0.0.0.0/8
   - IPv6: ::1, fe80::/10, fc00::/7, ::
3. 호스트네임이 도메인인 경우 DNS lookup 후 결과 IP에 동일 차단 적용

15초 timeout과 redirect-follow가 기본 설정. UA는 `SEODiagnoseBot/1.0`.

## 캐시 정책

- 키: URL을 정규화 후 FNV-1a 32비트 해시(8자리 16진수)
- TTL: 300초(5분)
- 최대 100개 항목, 초과 시 가장 오래된 항목부터 제거
- 프로세스 메모리에만 존재(서버 재시작 시 초기화). 동일 URL 5분 내 재진단 시 즉시 반환 → /diagnose 진행 UI는 그래도 최소 1초 노출.

## 페치 실패 시 동작

DNS 실패, 4xx/5xx, timeout 등으로 페이지를 가져올 수 없을 때:
- 모든 카테고리에 fail 항목 1개("페이지를 가져올 수 없습니다") 삽입
- 카테고리 점수 0, 전체 점수 0, 등급 F
- UI는 그대로 정상 렌더링되어 사용자에게 페치 실패임을 안내

## 진단 결과 안내 배너 (notice)

페치는 성공했지만 결과의 정확도를 신뢰하기 어려운 두 가지 케이스를 자동 감지해 결과 화면 상단에 안내 배너로 노출한다. 결과 객체의 `notice` 필드(`DiagnosticResult.notice`)에 타입과 메시지가 담긴다.

| 타입 | 트리거 조건 | 메시지 톤 |
|---|---|---|
| `bot-blocked` | "Just a moment.../Verifying you are human/cf-chl-bypass" 등 챌린지 마커 검출 또는 (HTML<5KB + status 200 + title 빈/챌린지 + wordCount<30 + cdn-cgi 참조) | 봇 차단으로 부정확할 수 있음 |
| `sparse-shell` | bot-blocked 아닌데 (HTML<8KB + wordCount<80 + (script>=5 OR (title 빈 + h1 0) OR bodyText="")) | SSR 콘텐츠 부족, SPA로 추정 |
| `fetch-degraded` | 위 두 케이스 아닌데 status>=400 | 응답 상태 비정상 |

배너는 룰 실행 결과를 가리지 않고 정보성으로만 표시되며, 사용자가 "이 점수는 자동 감지된 한계 때문일 수 있다"는 점을 인지하도록 돕는다.

## 알려진 한계 (정적 분석)

서버 단일 페치 + HTML 파싱만으로는 다음을 정확히 측정할 수 없다:

- **Core Web Vitals 실측** — 진짜 LCP/INP/CLS는 사용자 단말의 PerformanceObserver가 필요. CrUX 또는 Lighthouse 헤드리스 통합이 향후 개선 방향.
- **색 대비** — CSS computed style + 실제 렌더 화면이 필요.
- **동작 감소 옵션** — 실제 미디어 쿼리 매칭 환경 필요.
- **포커스 표시** — 인터랙션 후 outline 가시성 검사.
- **콘텐츠 고유성** — 외부 페이지와의 비교 또는 임베딩 비교 필요.

이 항목들은 정적 분석 가능한 근사 신호로 대체하고, 메시지에 "정적 분석 기반 추정"임을 명시한다.

## 향후 확장 포인트

| 기능 | 추가 의존성 |
|---|---|
| 진짜 CWV | Google PageSpeed Insights API (Tier 0 무료) |
| 색 대비/접근성 정밀 검사 | axe-core + Playwright |
| 백링크 | Moz API 또는 Common Crawl |
| AI 검색 인용 검증 | Perplexity/ChatGPT API |
