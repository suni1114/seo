"use client";

import { Container } from "@/components/ui/Container";
import { UrlForm } from "@/components/home/UrlForm";
import HeroIntro from "@/components/animations/HeroIntro";
import FloatingObject from "@/components/animations/FloatingObject";

const CHIPS = ["SEO", "AEO", "GEO", "성능", "접근성", "콘텐츠"] as const;

export function HeroSection() {
  return (
    <section id="hero" className="relative overflow-hidden bg-bg">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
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
            className="block h-12 w-12 rounded-full sm:h-16 sm:w-16"
            style={{ background: "#F2C200" }}
          />
        </FloatingObject>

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
            className="block h-14 w-14 rotate-12 rounded-md sm:h-20 sm:w-20"
            style={{ background: "#C8B7FF" }}
          />
        </FloatingObject>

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
            className="block h-12 w-12 rounded-full border-[6px] sm:h-16 sm:w-16 sm:border-[8px]"
            style={{ borderColor: "#F4A89C" }}
          />
        </FloatingObject>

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
            className="block h-10 w-10 rounded-[35%] sm:h-14 sm:w-14"
            style={{
              background: "#C7DFD4",
              boxShadow: "0 14px 26px -14px rgba(15, 35, 30, 0.45)",
            }}
          />
        </FloatingObject>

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
            className="block h-9 w-20 rounded-full"
            style={{ background: "#1B42DE" }}
          />
        </FloatingObject>
      </div>

      <Container>
        <div className="relative z-10 mx-auto max-w-3xl py-12 text-center sm:py-16 lg:py-24">
          <HeroIntro className="flex flex-col items-center gap-6 sm:gap-8">
            <p className="text-xs uppercase tracking-[0.2em] text-fg-subtle sm:text-sm">
              D-AD / 마케팅 진단
            </p>
            <h1 className="break-keep text-4xl font-black leading-[1.05] tracking-tight text-fg sm:text-6xl lg:text-7xl">
              검색 노출,
              <br />
              <span className="text-brand">측정</span>에서 시작합니다.
            </h1>
            <p className="mx-auto max-w-xl break-keep text-base leading-relaxed text-fg-muted sm:text-lg">
              URL 한 줄 입력하면 SEO·AEO·GEO·성능·접근성·콘텐츠 6개 영역을 3초
              만에 진단합니다. 결과지가 나오면, 다음 단계는 d-ad 가 함께합니다.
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
