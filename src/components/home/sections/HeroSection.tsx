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
        gsap.fromTo(
          eyeShape,
          { scale: 4.859 },
          {
            scale: 10.41,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom bottom",
              scrub: 1,
            },
          },
        );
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
        gsap.set(eyeShape, { scale: 4.859, rotation: -12 });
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

      // 초기 상태: 검은 화면 + 눈 심벌(SSR 자연 크기 = scale 1, 줄이지 않음), 콘텐츠 숨김
      gsap.set(eyeGroup, { scaleY: 1 });
      gsap.set(eyeShape, { scale: 1, rotation: 0 });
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
      // 흰 눈 모양 확대 + 살짝 회전 (마스크처럼 흰 화면을 엶)
      // 부드럽게 가속·감속해 정지 지점에서 스크롤 확대로 자연스럽게 이어짐
      tl.to(
        eyeShape,
        { scale: 4.859, rotation: -12, duration: 1.1, ease: "power2.out" },
        1.62,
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
      className="relative -mt-16 min-h-[180vh] sm:-mt-20"
      style={{ background: "#000000" }}
    >
      <div className="sticky top-0 h-screen overflow-hidden" style={{ background: "#000000" }}>
        {/* 깜빡임 그룹 (흰 눈 + 디테일이 함께 세로로 납작) */}
        <div ref={eyeGroupRef} className="absolute inset-0 will-change-transform">
          {/* 흰 눈 모양 (SVG, 확대되어 마스크 역할) */}
          <div
            ref={eyeShapeRef}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 will-change-transform"
            style={{ width: "clamp(403px, 32.3vw, 438px)", aspectRatio: "1000 / 600" }}
          >
            <svg viewBox="0 0 1000 600" className="block h-full w-full" aria-hidden="true">
              <path d={EYE_PATH} fill="#ffffff" />
            </svg>
          </div>

          {/* 눈 심벌 디테일 (보라 동공 + 흰 체크 + 보라 점) — 확대 전 사라짐 */}
          <div
            ref={detailsRef}
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 will-change-transform"
            style={{ width: "clamp(88px, 9vw, 170px)", height: "clamp(88px, 9vw, 170px)" }}
          >
            <div
              className="relative flex h-full w-full items-center justify-center rounded-full"
              style={{ background: "#6366f1" }}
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
                  background: "#6366f1",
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
