"use client";

import { useEffect, useRef, useState } from "react";
import { Container } from "@/components/ui/Container";
import { UrlForm } from "@/components/home/UrlForm";
import { gsap, useGSAP } from "@/lib/gsap";

const CHIPS = ["SEO", "AEO", "GEO", "성능", "접근성", "콘텐츠"] as const;
const HEADLINE = "검색이 모르는 브랜드는,\n없는 브랜드입니다.";
const SEEN_KEY = "voyo-intro-seen";
// 가장자리당 단일 곡선 = 중앙이 가장 높은 매끈한 아몬드(유선형) 눈 모양.
// (이전 path는 가장자리가 쌍봉이라 중앙이 움푹 들어가 '입술' 처럼 보였음)
const EYE_PATH = "M40 300C240 40 760 40 960 300C760 560 240 560 40 300Z";

function TypewriterHeadline({ start }: { start: boolean }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start) return;
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout>;
    if (reduced) {
      timeoutId = setTimeout(() => {
        if (!cancelled) setCount(HEADLINE.length);
      }, 0);
      return () => {
        cancelled = true;
        clearTimeout(timeoutId);
      };
    }
    const tick = (i: number) => {
      if (cancelled) return;
      setCount(i);
      if (i < HEADLINE.length) {
        const ch = HEADLINE[i];
        const delay = ch === "," || ch === "." ? 260 : ch === "\n" ? 300 : 70;
        timeoutId = setTimeout(() => tick(i + 1), delay);
      }
    };
    timeoutId = setTimeout(() => tick(1), 200);
    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [start]);

  const visible = HEADLINE.slice(0, count);
  const newlineIdx = visible.indexOf("\n");
  const beforeBreak = newlineIdx >= 0 ? visible.slice(0, newlineIdx) : visible;
  const afterBreak = newlineIdx >= 0 ? visible.slice(newlineIdx + 1) : "";
  const brandPart = afterBreak.slice(0, "없는 브랜드".length);
  const restPart = afterBreak.slice("없는 브랜드".length);
  const isComplete = count >= HEADLINE.length;

  return (
    <h1
      className="break-keep text-3xl font-black leading-[1.1] tracking-tight text-fg sm:text-5xl lg:text-6xl"
      aria-label={HEADLINE.replace("\n", " ")}
    >
      <span aria-hidden="true">{beforeBreak}</span>
      {newlineIdx >= 0 && <br aria-hidden="true" />}
      <span aria-hidden="true" className="text-brand">
        {brandPart}
      </span>
      <span aria-hidden="true">{restPart}</span>
      <span
        aria-hidden="true"
        className={`ml-[0.06em] inline-block align-[-0.08em] bg-brand ${
          isComplete ? "animate-[blink_1s_steps(2,end)_infinite]" : ""
        }`}
        style={{ width: "0.08em", height: "0.95em" }}
      />
    </h1>
  );
}

// 장식용 유선형(눈모양) 외곽선 — 아주 연한 회색 헤어라인.
// 어두운 회색 저투명도라 흰 영역에서만 은은하게 보이고 검은 코너에선 자연히 사라짐.
function EyeOutline({ className }: { className?: string }) {
  return (
    <span className={`absolute block aspect-[1000/600] ${className ?? ""}`}>
      <svg
        viewBox="0 0 1000 600"
        className="h-full w-full"
        fill="none"
        aria-hidden="true"
      >
        <path
          d={EYE_PATH}
          stroke="#222222"
          strokeOpacity="0.08"
          strokeWidth="1.2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </span>
  );
}

export function HeroSection() {
  const rootRef = useRef<HTMLElement | null>(null);
  const eyeGroupRef = useRef<HTMLDivElement | null>(null);
  const eyeShapeRef = useRef<HTMLDivElement | null>(null);
  const detailsRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [typeStart, setTypeStart] = useState(false);

  useGSAP(
    () => {
      const root = rootRef.current;
      const eyeGroup = eyeGroupRef.current;
      const eyeShape = eyeShapeRef.current;
      const details = detailsRef.current;
      const content = contentRef.current;
      if (!root || !eyeGroup || !eyeShape || !details || !content) return;

      gsap.set(eyeGroup, { transformOrigin: "50% 50%" });
      gsap.set(eyeShape, { transformOrigin: "50% 50%" });

      // 스크롤 시 흰 눈이 더 커져 검은 모서리가 사라짐 (8 → 18)
      const setupScroll = () => {
        gsap.set(eyeShape, { rotation: -12 });
        // .to (fromTo 아님) — 현재 스케일에서 이어서 커지므로 핸드오프 시 튐 없음
        gsap.to(eyeShape, {
          scale: 3.065,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom bottom",
            scrub: 1,
          },
        });
      };

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      // 새로고침(F5/강제 새로고침) 여부 감지 — 새로고침이면 본 적 있어도 다시 재생
      const navEntries = performance.getEntriesByType(
        "navigation",
      ) as PerformanceNavigationTiming[];
      const isReload = navEntries[0]?.type === "reload";

      // 영구 저장: 한 번 본 뒤 일반 재방문(링크/새 탭 진입)은 인트로 생략
      let seen = false;
      try {
        seen = localStorage.getItem(SEEN_KEY) === "1";
      } catch {
        /* noop */
      }

      // 인트로 생략(모션감소 / 재방문이며 새로고침 아님): 최종 히어로 상태 즉시 표시
      if (reduced || (seen && !isReload)) {
        gsap.set(eyeShape, { scale: 1, rotation: -12, autoAlpha: 1 });
        gsap.set(details, { autoAlpha: 0 });
        gsap.set(content, { autoAlpha: 1 });
        setTypeStart(true);
        (window as unknown as { __voyoHeroReady?: boolean }).__voyoHeroReady = true;
        window.dispatchEvent(new Event("voyo:hero-ready"));
        setupScroll();
        return;
      }

      // 인트로 재생 — 본 적 있다는 플래그를 영구 저장
      try {
        localStorage.setItem(SEEN_KEY, "1");
      } catch {
        /* noop */
      }

      // 초기 상태: 검은 화면 + 눈 심벌(깜빡임 크기 = scale 0.2058, 똑바로 = rotation 0).
      // 박스를 키워 선명도 확보. 콘텐츠 숨김
      gsap.set(eyeGroup, { scaleY: 1 });
      gsap.set(eyeShape, { scale: 0.1752, rotation: 0, autoAlpha: 1 });
      gsap.set(details, { autoAlpha: 1, scale: 1 });
      gsap.set(content, { autoAlpha: 0 });

      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      const tl = gsap.timeline({
        onComplete: () => {
          document.body.style.overflow = prevOverflow;
          setupScroll();
        },
      });

      // 깜빡 1
      tl.to(eyeGroup, { scaleY: 0.08, duration: 0.16, ease: "power2.inOut" }, 0.4)
        .to(eyeGroup, { scaleY: 1, duration: 0.16, ease: "power2.inOut" }, 0.56);
      // 깜빡 2
      tl.to(eyeGroup, { scaleY: 0.08, duration: 0.16, ease: "power2.inOut" }, 1.0)
        .to(eyeGroup, { scaleY: 1, duration: 0.16, ease: "power2.inOut" }, 1.16);
      // 보라 동공/체크/점 사라짐
      tl.to(
        details,
        { autoAlpha: 0, scale: 0.85, duration: 0.22, ease: "power1.in" },
        1.45,
      );
      // 흰 눈 모양 확대 (마스크처럼 흰 화면을 엶)
      // power2.in: 깜빡임 후 정지 상태에서 속도 0부터 시작하되 끝으로 갈수록 가속
      // → 눈 속으로 빨려 들어가는 느낌. duration도 단축해 조금 더 빠르게 진행
      tl.to(
        eyeShape,
        { scale: 1, duration: 0.95, ease: "power2.in" },
        1.55,
      );
      // 열리면서 기울어짐(0° → -12°): 회전을 스케일과 분리하고, 눈이 작은 여는 초반에 몰아
      // 부드럽게 마무리(power2.out) → 큰 눈에서 급회전 스윕이 없어 끊김 방지
      tl.to(
        eyeShape,
        { rotation: -12, duration: 1.0, ease: "power2.out" },
        1.5,
      );
      // 히어로 콘텐츠 등장 + 타이핑 시작
      tl.add(() => {
        gsap.to(content, { autoAlpha: 1, duration: 0.45, ease: "power2.out" });
        setTypeStart(true);
        (window as unknown as { __voyoHeroReady?: boolean }).__voyoHeroReady = true;
        window.dispatchEvent(new Event("voyo:hero-ready"));
      }, 2.15);

      return () => {
        document.body.style.overflow = prevOverflow;
      };
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      id="hero"
      className="relative -mt-16 min-h-[130vh] sm:-mt-20"
      style={{ background: "#000000" }}
    >
      <div className="sticky top-0 h-screen overflow-hidden" style={{ background: "#000000" }}>
        {/* 깜빡임 그룹 (흰 눈 + 디테일이 함께 세로로 납작) */}
        <div ref={eyeGroupRef} className="absolute inset-0 will-change-transform">
          {/* 흰 눈 모양 (SVG, 확대되어 마스크 역할) */}
          <div
            ref={eyeShapeRef}
            id="hero-eye"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 will-change-transform"
            style={{ width: "clamp(2300px, 184.4vw, 2500px)", aspectRatio: "1000 / 600" }}
          >
            <svg viewBox="0 0 1000 600" className="block h-full w-full" aria-hidden="true">
              <path d={EYE_PATH} fill="#ffffff" />
            </svg>
          </div>

          {/* 눈 심벌 디테일 (보라 동공 + 흰 체크 + 보라 점) — 확대 전 사라짐 */}
          <div
            ref={detailsRef}
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 will-change-transform"
            style={{ width: "clamp(88px, 9vw, 170px)", height: "clamp(88px, 9vw, 170px)" }}
          >
            <div
              className="relative flex h-full w-full items-center justify-center rounded-full"
              style={{ background: "#0145b3" }}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-1/2 w-1/2"
                fill="none"
                stroke="#ffffff"
                strokeWidth="3.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12.5 L10 17.5 L19 7" />
              </svg>
              <span
                className="absolute rounded-full"
                style={{
                  right: "-20%",
                  top: "-12%",
                  width: "26%",
                  height: "26%",
                  background: "#0145b3",
                }}
              />
            </div>
          </div>
        </div>

        {/* 히어로 콘텐츠 (흰 면 위) */}
        <div
          ref={contentRef}
          className="absolute inset-0 z-10 flex items-center justify-center opacity-0"
        >
          {/* 트렌디한 오로라(mesh) 배경 — 중앙(글자)은 비우고 상·하·좌·우 가장자리 중앙에만 은은하게.
              검은 대각 코너와 겹치지 않도록 모서리 대신 가장자리 중앙에 배치 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <span className="absolute left-[-7%] top-1/2 h-[30rem] w-[30rem] -translate-y-1/2 rounded-full bg-[#0145b3]/14 blur-[90px]" />
            <span className="absolute right-[-7%] top-1/2 h-[28rem] w-[28rem] -translate-y-1/2 rounded-full bg-[#4b1e8a]/14 blur-[90px]" />
            <span className="absolute left-1/2 top-[-12%] h-72 w-[36rem] -translate-x-1/2 rounded-full bg-[#3f78d4]/12 blur-[80px]" />
            <span className="absolute bottom-[-14%] left-1/2 h-80 w-[38rem] -translate-x-1/2 rounded-full bg-[#0145b3]/10 blur-[90px]" />
          </div>

          {/* 유선형(눈모양) 외곽선 패턴 — 가장자리로 흘러나가게, 겹친 것과 동떨어진 것을 섞어 배치 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            {/* 좌측 클러스터(겹침) */}
            <EyeOutline className="left-[-13%] top-[12%] w-[34rem] rotate-[-12deg]" />
            <EyeOutline className="left-[-5%] top-[24%] w-[24rem] rotate-[9deg]" />
            <EyeOutline className="left-[-10%] top-[38%] w-[28rem] rotate-[4deg]" />
            <EyeOutline className="left-[-3%] top-[52%] w-[20rem] rotate-[-8deg]" />
            <EyeOutline className="left-[-14%] top-[62%] w-[32rem] rotate-[13deg]" />
            {/* 우측 클러스터(겹침) */}
            <EyeOutline className="right-[-15%] top-[14%] w-[36rem] rotate-[10deg]" />
            <EyeOutline className="right-[-4%] top-[28%] w-[22rem] rotate-[-11deg]" />
            <EyeOutline className="right-[-15%] top-[40%] w-[40rem] rotate-[11deg]" />
            <EyeOutline className="right-[-3%] top-[54%] w-[22rem] rotate-[-13deg]" />
            <EyeOutline className="right-[-11%] top-[66%] w-[30rem] rotate-[6deg]" />
            {/* 상단(동떨어짐 + 겹침) */}
            <EyeOutline className="left-[24%] top-[-17%] w-[30rem] rotate-[-6deg]" />
            <EyeOutline className="left-[44%] top-[-13%] w-[24rem] rotate-[8deg]" />
            <EyeOutline className="left-[60%] top-[-19%] w-[28rem] rotate-[-10deg]" />
            {/* 하단(겹침 + 동떨어짐) */}
            <EyeOutline className="bottom-[-19%] left-[12%] w-[36rem] rotate-[7deg]" />
            <EyeOutline className="bottom-[-9%] left-[26%] w-[24rem] rotate-[-9deg]" />
            <EyeOutline className="bottom-[-15%] left-[42%] w-[30rem] rotate-[5deg]" />
            <EyeOutline className="bottom-[-11%] right-[28%] w-[26rem] rotate-[-4deg]" />
            <EyeOutline className="bottom-[-20%] right-[10%] w-[34rem] rotate-[12deg]" />
          </div>
          <Container>
            <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-2 text-center sm:gap-8">
              <TypewriterHeadline start={typeStart} />
              <p className="mx-auto max-w-xl break-keep text-base leading-relaxed text-fg-muted sm:text-lg">
                URL 한 줄로, 어디가 막혀 있는지 3초 만에 확인하세요.
              </p>
              <div className="w-full">
                <UrlForm />
              </div>
              <ul className="flex flex-wrap justify-center gap-2" aria-label="진단 영역">
                {CHIPS.map((chip) => (
                  <li key={chip}>
                    <span className="inline-flex items-center rounded-full border border-fg-faint/40 px-3.5 py-1.5 text-xs text-fg-muted sm:text-sm">
                      #{chip}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Container>
        </div>
      </div>
    </section>
  );
}
