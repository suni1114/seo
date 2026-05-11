"use client";

import { Container } from "@/components/ui/Container";
import CountUp from "@/components/animations/CountUp";

const STATS = [
  {
    sub: "Brands",
    end: 120,
    suffix: "+",
    label: "함께한 브랜드",
  },
  {
    sub: "Checks",
    end: 100,
    suffix: "+",
    label: "진단 항목",
  },
  {
    sub: "Diagnosed",
    end: 1500,
    suffix: "+",
    label: "누적 진단",
  },
] as const;

export function StatsSection() {
  return (
    <section className="bg-brand py-24 text-white sm:py-32">
      <Container>
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-14 md:grid-cols-3 md:gap-10 lg:gap-16">
          {STATS.map((stat) => (
            <div
              key={stat.sub}
              className="flex flex-col items-center text-center"
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-white/60">
                {stat.sub}
              </p>
              <p className="mt-5 text-7xl font-black leading-none tracking-tight tabular-nums sm:text-8xl">
                <CountUp end={stat.end} suffix={stat.suffix} duration={1.6} />
              </p>
              <p className="mt-5 break-keep text-base text-white/85 sm:text-lg">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
