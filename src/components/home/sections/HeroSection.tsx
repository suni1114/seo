"use client";

import { useEffect, useState } from "react";
import { Container } from "@/components/ui/Container";
import { UrlForm } from "@/components/home/UrlForm";
import HeroIntro from "@/components/animations/HeroIntro";
import FloatingObject from "@/components/animations/FloatingObject";

const CHIPS = ["SEO", "AEO", "GEO", "성능", "접근성", "콘텐츠"] as const;

const HEADLINE = "검색이 모르는 브랜드는,\n없는 브랜드입니다.";

function TypewriterHeadline() {
  const [count, setCount] = useState(0);

  useEffect(() => {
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
        const delay =
          ch === "," || ch === "." ? 260 : ch === "\n" ? 300 : 70;
        timeoutId = setTimeout(() => tick(i + 1), delay);
      }
    };
    timeoutId = setTimeout(() => tick(1), 500);
    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, []);

  const visible = HEADLINE.slice(0, count);
  const newlineIdx = visible.indexOf("\n");
  const beforeBreak =
    newlineIdx >= 0 ? visible.slice(0, newlineIdx) : visible;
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
  return (
    <section
      id="hero"
      className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-bg"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        {/* 1. 노란 글래스 구체 (천천히 회전) */}
        <FloatingObject
          className="absolute left-[6%] top-[18%]"
          duration={16}
          waypoints={[
            { x: 0, y: 0 },
            { x: 24, y: -18 },
            { x: 8, y: -36 },
            { x: -18, y: -16 },
            { x: 0, y: 0 },
          ]}
        >
          <span
            className="block h-16 w-16 animate-[spin_42s_linear_infinite] rounded-full sm:h-24 sm:w-24"
            style={{
              background:
                "radial-gradient(circle at 30% 25%, rgba(255,255,255,0.85), rgba(242,194,0,0.45) 45%, rgba(242,194,0,0.18) 100%)",
              border: "1px solid rgba(255,255,255,0.55)",
              boxShadow:
                "inset 0 8px 14px rgba(255,255,255,0.55), inset 0 -6px 12px rgba(180,140,0,0.2), 0 24px 40px -16px rgba(180,140,0,0.25)",
              backdropFilter: "blur(2px)",
            }}
          />
        </FloatingObject>

        {/* 2. 보라 글래스 큐브 (회전) */}
        <FloatingObject
          className="absolute right-[8%] top-[14%] hidden sm:block"
          duration={18}
          delay={1.2}
          waypoints={[
            { x: 0, y: 0 },
            { x: -22, y: 16 },
            { x: -10, y: 36 },
            { x: 18, y: 22 },
            { x: 0, y: 0 },
          ]}
        >
          <span
            className="block h-16 w-16 animate-[spin_55s_linear_infinite] rounded-2xl sm:h-24 sm:w-24"
            style={{
              background:
                "linear-gradient(135deg, rgba(255,255,255,0.6), rgba(200,183,255,0.35) 50%, rgba(200,183,255,0.15) 100%)",
              border: "1px solid rgba(255,255,255,0.55)",
              boxShadow:
                "inset 0 6px 14px rgba(255,255,255,0.55), inset 0 -4px 10px rgba(75,30,138,0.15), 0 22px 36px -14px rgba(75,30,138,0.2)",
              backdropFilter: "blur(2px)",
            }}
          />
        </FloatingObject>

        {/* 3. 코랄 ring */}
        <FloatingObject
          className="absolute left-[10%] bottom-[16%] hidden sm:block"
          duration={20}
          delay={0.6}
          waypoints={[
            { x: 0, y: 0 },
            { x: 18, y: -14 },
            { x: -6, y: -28 },
            { x: -22, y: -10 },
            { x: 0, y: 0 },
          ]}
        >
          <span
            className="block h-16 w-16 animate-[spin_70s_linear_infinite] rounded-full border-[8px] sm:h-20 sm:w-20 sm:border-[10px]"
            style={{
              borderColor: "rgba(244,168,156,0.55)",
              background:
                "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.5), rgba(244,168,156,0.05) 70%)",
              boxShadow:
                "inset 0 4px 8px rgba(255,255,255,0.5), 0 18px 30px -14px rgba(212,93,73,0.25)",
              backdropFilter: "blur(2px)",
            }}
          />
        </FloatingObject>

        {/* 4. 민트 글래스 둥근 사각 (천천히 회전) */}
        <FloatingObject
          className="absolute right-[12%] bottom-[20%]"
          duration={17}
          delay={2}
          waypoints={[
            { x: 0, y: 0 },
            { x: -16, y: -20 },
            { x: 6, y: -34 },
            { x: 22, y: -12 },
            { x: 0, y: 0 },
          ]}
        >
          <span
            className="block h-14 w-14 animate-[spin_48s_linear_infinite] rounded-[35%] sm:h-20 sm:w-20"
            style={{
              background:
                "linear-gradient(140deg, rgba(255,255,255,0.7), rgba(199,223,212,0.3) 55%, rgba(199,223,212,0.1) 100%)",
              border: "1px solid rgba(255,255,255,0.55)",
              boxShadow:
                "inset 0 8px 14px rgba(255,255,255,0.55), inset 0 -4px 10px rgba(40,90,75,0.12), 0 22px 38px -16px rgba(40,90,75,0.2)",
              backdropFilter: "blur(2px)",
            }}
          />
        </FloatingObject>

        {/* 5. 블루 글래스 캡슐 */}
        <FloatingObject
          className="absolute right-[4%] top-[46%] hidden lg:block"
          duration={22}
          delay={1.6}
          waypoints={[
            { x: 0, y: 0 },
            { x: -28, y: 14 },
            { x: -12, y: -22 },
            { x: 18, y: -10 },
            { x: 0, y: 0 },
          ]}
        >
          <span
            className="block h-12 w-28 animate-[spin_60s_linear_infinite] rounded-full"
            style={{
              background:
                "linear-gradient(135deg, rgba(255,255,255,0.55), rgba(27,66,222,0.4) 45%, rgba(27,66,222,0.18) 100%)",
              border: "1px solid rgba(255,255,255,0.5)",
              boxShadow:
                "inset 0 6px 12px rgba(255,255,255,0.5), inset 0 -4px 10px rgba(20,40,140,0.2), 0 22px 36px -14px rgba(20,40,140,0.25)",
              backdropFilter: "blur(2px)",
            }}
          />
        </FloatingObject>

        {/* 6. 코랄 글래스 삼각형 (천천히 회전) */}
        <FloatingObject
          className="absolute left-[28%] top-[8%] hidden sm:block"
          duration={24}
          delay={0.4}
          waypoints={[
            { x: 0, y: 0 },
            { x: 14, y: 22 },
            { x: -8, y: 36 },
            { x: -20, y: 16 },
            { x: 0, y: 0 },
          ]}
        >
          <span
            className="block h-16 w-16 animate-[spin_38s_linear_infinite] sm:h-20 sm:w-20"
            style={{
              background:
                "linear-gradient(135deg, rgba(255,255,255,0.7), rgba(244,168,156,0.45) 50%, rgba(244,168,156,0.2) 100%)",
              clipPath: "polygon(50% 4%, 96% 96%, 4% 96%)",
              filter: "drop-shadow(0 18px 26px rgba(212,93,73,0.22))",
            }}
          />
        </FloatingObject>

        {/* 7. 옐로 글래스 삼각형 (반대 방향 회전) */}
        <FloatingObject
          className="absolute left-[40%] bottom-[8%] hidden lg:block"
          duration={26}
          delay={1}
          waypoints={[
            { x: 0, y: 0 },
            { x: -16, y: -20 },
            { x: 12, y: -36 },
            { x: 22, y: -12 },
            { x: 0, y: 0 },
          ]}
        >
          <span
            className="block h-14 w-14 animate-[spin_44s_linear_infinite_reverse] sm:h-16 sm:w-16"
            style={{
              background:
                "linear-gradient(160deg, rgba(255,255,255,0.7), rgba(242,194,0,0.45) 50%, rgba(242,194,0,0.18) 100%)",
              clipPath: "polygon(50% 4%, 96% 96%, 4% 96%)",
              transform: "rotate(20deg)",
              filter: "drop-shadow(0 16px 24px rgba(180,140,0,0.22))",
            }}
          />
        </FloatingObject>
      </div>

      <Container>
        <div className="relative z-10 mx-auto max-w-3xl py-12 text-center sm:py-16 lg:py-24">
          <HeroIntro className="flex flex-col items-center gap-6 sm:gap-8">
            <TypewriterHeadline />
            <p className="mx-auto max-w-xl break-keep text-base leading-relaxed text-fg-muted sm:text-lg">
              URL 한 줄로, 어디가 막혀 있는지 3초 만에 확인하세요.
            </p>

            <div className="w-full">
              <UrlForm />
            </div>

            <ul
              className="flex flex-wrap justify-center gap-2"
              aria-label="진단 영역"
            >
              {CHIPS.map((chip) => (
                <li key={chip}>
                  <span className="inline-flex items-center rounded-full border border-fg-faint/40 px-3.5 py-1.5 text-xs text-fg-muted sm:text-sm">
                    #{chip}
                  </span>
                </li>
              ))}
            </ul>
          </HeroIntro>
        </div>
      </Container>
    </section>
  );
}
