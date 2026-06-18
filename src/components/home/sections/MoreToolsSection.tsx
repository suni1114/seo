"use client";

import { Container } from "@/components/ui/Container";
import RevealOnScroll from "@/components/animations/RevealOnScroll";
import StaggerChildren from "@/components/animations/StaggerChildren";

const TOOLS = [
  {
    eyebrow: "CODE SAFETY",
    title: "홈페이지 코드 안전성 진단",
    body: "검색 노출만큼 중요한 게 코드 안전성입니다. 내 사이트에 숨은 취약점은 없는지, URL 한 줄로 코드를 진단해보세요.",
    chips: ["취약점 점검", "보안 시그널", "코드 위생"],
    cta: "코드 안전성 진단하기",
    href: "https://cerberus-agent.vercel.app/",
  },
  {
    eyebrow: "EXPOSURE",
    title: "네이버 지식인 자동답변",
    body: "잠재 고객이 묻는 질문에 자동으로 답하며 노출을 늘립니다. 검색 밖에서 새로운 유입 채널을 여는 방법.",
    chips: ["지식인 노출", "자동 답변", "유입 확대"],
    cta: "지식인 자동답변 살펴보기",
    href: "https://pique.usefullabs.co.kr/",
  },
] as const;

export function MoreToolsSection() {
  return (
    <section className="bg-[#f1f1f1] py-24 sm:py-32">
      <Container>
        <RevealOnScroll>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs uppercase tracking-[0.2em] text-fg-subtle">
              ALSO CHECK
            </p>
            <h2 className="mt-4 break-keep text-3xl font-black tracking-tight text-fg sm:text-5xl">
              이것도 한번, 점검해볼까요?
            </h2>
            <p className="mt-4 break-keep text-fg-muted">
              검색 노출 다음으로 챙기면 좋은 것들. 우리가 즐겨 쓰는 도구를 살짝
              공유합니다.
            </p>
          </div>
        </RevealOnScroll>

        <StaggerChildren className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
          {TOOLS.map((tool) => (
            // Wrapper is the reveal (GSAP) target; the inner <a> owns the hover
            // transform/transition so the two never fight over `transform`.
            <div key={tool.href} className="h-full">
              <a
                href={tool.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col border-2 border-fg-faint/30 bg-white p-6 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-sticky sm:p-8"
              >
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">
                {tool.eyebrow}
              </p>
              <h3 className="mt-2 text-xl font-bold text-fg sm:text-2xl">
                {tool.title}
              </h3>
              <p className="mt-3 flex-1 break-keep text-sm leading-relaxed text-fg-muted">
                {tool.body}
              </p>
              <ul className="mt-5 flex flex-wrap gap-1.5">
                {tool.chips.map((chip) => (
                  <li key={chip}>
                    <span className="inline-flex items-center rounded-full border border-fg-faint/40 px-2.5 py-1 text-[11px] text-fg-muted">
                      #{chip}
                    </span>
                  </li>
                ))}
              </ul>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-brand">
                {tool.cta}
                  <span className="transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </span>
              </a>
            </div>
          ))}
        </StaggerChildren>

        <RevealOnScroll delay={0.1}>
          <p className="mt-8 text-center text-xs text-fg-subtle">
            * 외부 파트너 도구로 연결됩니다.
          </p>
        </RevealOnScroll>
      </Container>
    </section>
  );
}
