"use client";

import { useEffect, useState } from "react";
import { Container } from "@/components/ui/Container";
import RevealOnScroll from "@/components/animations/RevealOnScroll";
import StaggerChildren from "@/components/animations/StaggerChildren";

const CARDS = [
  {
    short: "SEO",
    title: "검색엔진 최적화",
    body: "구글·네이버 노출의 기본기. 메타·헤딩·구조·내부 링크.",
    chips: ["메타 태그", "H1/H2", "캐노니컬", "내부 링크"],
  },
  {
    short: "AEO",
    title: "답변엔진 최적화",
    body: "스니펫·FAQ에 채택될 가능성.",
    chips: ["FAQ 스키마", "정의 문장", "목록·표"],
  },
  {
    short: "GEO",
    title: "AI 검색 최적화",
    body: "ChatGPT·Claude·Gemini·Perplexity 인용 가능성.",
    chips: ["llms.txt", "인용성", "브랜드 멘션"],
  },
  {
    short: "Performance",
    title: "성능",
    body: "LCP·INP·CLS 등 핵심 웹 지표.",
    chips: ["LCP", "INP", "CLS", "TTFB"],
  },
  {
    short: "A11y",
    title: "접근성",
    body: "장애·키보드 사용자도 동일한 경험.",
    chips: ["alt 텍스트", "명도 대비", "ARIA"],
  },
  {
    short: "Content",
    title: "콘텐츠 품질",
    body: "E-E-A-T·깊이·신선도.",
    chips: ["경험", "전문성", "권위", "신뢰성"],
  },
] as const;

export function WhatSection() {
  // 가만히 있어도 한 장씩 차례대로 검정 배경이 흐르는 효과
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      setActiveIndex((i) => (i + 1) % CARDS.length);
    }, 1500);
    return () => clearInterval(id);
  }, []);

  return (
    <section id="what" className="scroll-mt-20 bg-bg-soft py-24 sm:py-32">
      <Container>
        <RevealOnScroll>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs uppercase tracking-[0.2em] text-fg-subtle">
              MEASURE
            </p>
            <h2 className="mt-4 break-keep text-3xl font-black tracking-tight text-fg sm:text-5xl">
              모르고 지나친 6가지,
              <br />한 번에 점검합니다.
            </h2>
            <p className="mt-4 break-keep text-fg-muted">
              검색·답변·AI 검색까지. 마케터가 챙겨야 할 모든 영역.
            </p>
          </div>
        </RevealOnScroll>

        <StaggerChildren className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {CARDS.map((card, i) => (
            <article
              key={card.short}
              data-state={i === activeIndex ? "dark" : "default"}
              className="group border border-fg-faint/30 bg-white p-6 transition-colors duration-500 ease-out hover:bg-[#222222] data-[state=dark]:bg-[#222222] sm:p-8"
            >
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand transition-colors duration-500 group-hover:text-[#797a8e] group-data-[state=dark]:text-[#797a8e]">
                {card.short}
              </p>
              <h3 className="mt-2 text-xl font-bold text-fg transition-colors duration-500 group-hover:text-white group-data-[state=dark]:text-white">
                {card.title}
              </h3>
              <p className="mt-3 break-keep text-sm leading-relaxed text-fg-muted transition-colors duration-500 group-hover:text-white/80 group-data-[state=dark]:text-white/80">
                {card.body}
              </p>
              <ul className="mt-5 flex flex-wrap gap-1.5">
                {card.chips.map((chip) => (
                  <li key={chip}>
                    <span className="inline-flex items-center rounded-full border border-fg-faint/40 px-2.5 py-1 text-[11px] text-fg-muted transition-colors duration-500 group-hover:border-white/30 group-hover:text-white/80 group-data-[state=dark]:border-white/30 group-data-[state=dark]:text-white/80">
                      #{chip}
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </StaggerChildren>
      </Container>
    </section>
  );
}
