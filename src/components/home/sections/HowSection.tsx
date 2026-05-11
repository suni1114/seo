"use client";

import { Container } from "@/components/ui/Container";
import RevealOnScroll from "@/components/animations/RevealOnScroll";
import StaggerChildren from "@/components/animations/StaggerChildren";
import CountUp from "@/components/animations/CountUp";

const STEPS = [
  {
    no: 1,
    title: "URL 입력",
    body: "검사할 페이지 주소를 한 줄 입력합니다.",
  },
  {
    no: 2,
    title: "자동 진단",
    body: "6개 영역을 100개 이상의 목록으로 상세하게 검사합니다.",
  },
  {
    no: 3,
    title: "결과 받기",
    body: "종합 점수와 우선순위 권장사항을 받습니다.",
  },
] as const;

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

export function HowSection() {
  return (
    <section className="bg-bg-soft py-24 sm:py-32">
      <Container>
        <RevealOnScroll>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs uppercase tracking-[0.2em] text-fg-subtle">
              HOW
            </p>
            <h2 className="mt-4 break-keep text-3xl font-black tracking-tight text-fg sm:text-5xl">
              3분이면 충분합니다.
            </h2>
          </div>
        </RevealOnScroll>

        <StaggerChildren className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3 lg:gap-12">
          {STEPS.map((step) => (
            <div key={step.no}>
              <p
                className="text-7xl font-black leading-none tracking-tight text-brand"
                aria-label={pad(step.no)}
              >
                <span aria-hidden="true">0</span>
                <CountUp end={step.no} duration={1} />
              </p>
              <h3 className="mt-6 text-2xl font-black text-fg">{step.title}</h3>
              <p className="mt-3 break-keep leading-relaxed text-fg-muted">
                {step.body}
              </p>
            </div>
          ))}
        </StaggerChildren>
      </Container>
    </section>
  );
}
