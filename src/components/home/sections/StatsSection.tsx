"use client";

import { Container } from "@/components/ui/Container";
import CountUp from "@/components/animations/CountUp";
import RevealOnScroll from "@/components/animations/RevealOnScroll";

const STATS = [
  { sub: "Brands", end: 120, suffix: "+", label: "함께한 브랜드" },
  { sub: "Checks", end: 100, suffix: "+", label: "진단 항목" },
  { sub: "Diagnosed", end: 1500, suffix: "+", label: "누적 진단" },
] as const;

export function StatsSection() {
  return (
    <section className="bg-bg py-24 sm:py-32">
      <Container>
        <RevealOnScroll>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-fg-subtle">
              Insight
            </p>
            <h2 className="mt-4 break-keep text-3xl font-black tracking-tight text-fg sm:text-5xl">
              추측은 그만,
              <br />
              측정부터 합니다.
            </h2>
            <p className="mt-4 break-keep text-fg-muted">
              6개 영역을 100개 이상의 목록으로 상세하게 점검합니다.
              <br />
              어디가 새고 있는지, 무엇부터 고쳐야 하는지 — 한 화면에서 확인하세요.
            </p>
          </div>
        </RevealOnScroll>

        <div className="mx-auto mt-16 grid max-w-4xl grid-cols-1 gap-12 sm:grid-cols-3 sm:gap-8">
          {STATS.map((stat) => (
            <div key={stat.sub} className="text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-fg-subtle">
                {stat.sub}
              </p>
              <p className="mt-4 text-6xl font-black leading-none tracking-tight tabular-nums text-brand sm:text-7xl">
                <CountUp end={stat.end} suffix={stat.suffix} duration={1.6} />
              </p>
              <p className="mt-3 text-sm text-fg-muted sm:text-base">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mx-auto mt-12 max-w-4xl border-t border-fg-faint/25" />
      </Container>
    </section>
  );
}
