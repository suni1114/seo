"use client";

import { Container } from "@/components/ui/Container";
import RevealOnScroll from "@/components/animations/RevealOnScroll";
import StaggerChildren from "@/components/animations/StaggerChildren";
import CountUp from "@/components/animations/CountUp";

const ITEMS = [
  {
    no: 1,
    title: "신호가 너무 많다",
    body: "메타·헤딩·스키마·Core Web Vitals·AEO·GEO… 어디부터 손대야 할지 막막합니다.",
  },
  {
    no: 2,
    title: "기준이 계속 바뀐다",
    body: "알고리즘 업데이트, AEO 등장, GEO. 매년 새로 학습해야 합니다.",
  },
  {
    no: 3,
    title: "측정 없이 시작한다",
    body: "무엇이 부족한지 모른 채 콘텐츠만 쌓다 보면, 노출은 그대로입니다.",
  },
] as const;

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

export function WhySection() {
  return (
    <section className="bg-bg-soft py-24 sm:py-32">
      <Container>
        <RevealOnScroll>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs uppercase tracking-[0.2em] text-fg-subtle">
              PROBLEM
            </p>
            <h2 className="mt-4 break-keep text-3xl font-black tracking-tight text-fg sm:text-5xl">
              왜 SEO 는 매번 어렵게 느껴질까요?
            </h2>
            <p className="mt-4 break-keep text-fg-muted">
              정답을 모르는 채로 콘텐츠만 쌓는 흔한 함정.
            </p>
          </div>
        </RevealOnScroll>

        <StaggerChildren className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          {ITEMS.map((item) => (
            <article
              key={item.no}
              className="rounded-3xl border border-fg-faint/30 bg-white p-8 sm:p-10"
            >
              <p
                className="text-5xl font-black tracking-tight text-brand"
                aria-label={pad(item.no)}
              >
                <span aria-hidden="true">0</span>
                <CountUp end={item.no} duration={1} />
              </p>
              <h3 className="mt-6 text-xl font-bold text-fg">{item.title}</h3>
              <p className="mt-3 break-keep leading-relaxed text-fg-muted">
                {item.body}
              </p>
            </article>
          ))}
        </StaggerChildren>
      </Container>
    </section>
  );
}
