"use client";

import Image from "next/image";
import { useRef } from "react";
import { Container } from "@/components/ui/Container";
import { gsap, useGSAP } from "@/lib/gsap";
import RevealOnScroll from "@/components/animations/RevealOnScroll";
import StaggerChildren from "@/components/animations/StaggerChildren";

const SERVICES = [
  {
    title: "기술 SEO 컨설팅",
    body: "사이트 구조·인덱싱·성능 진단과 개선.",
    image: "/images/service-tech.png",
  },
  {
    title: "AEO·GEO 최적화",
    body: "AI 검색 시대의 답변 후보가 되는 콘텐츠 설계.",
    image: "/images/service-aeogeo.png",
  },
  {
    title: "콘텐츠 전략·작성",
    body: "검색 의도 기반 키워드 매핑부터 작성까지.",
    image: "/images/service-content.png",
  },
  {
    title: "성능·접근성 개선",
    body: "Core Web Vitals 와 WCAG 기준 충족.",
    image: "/images/service-perf.png",
  },
] as const;

const HEADLINE_WORDS = [
  "측정은",
  "시작일 뿐,",
  "실행은",
  "함께합니다.",
] as const;

function HeadlineReveal() {
  const ref = useRef<HTMLHeadingElement | null>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const words = el.querySelectorAll("[data-word]");
      if (words.length === 0) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(words, {
          opacity: 0,
          y: 32,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.1,
          scrollTrigger: {
            trigger: el,
            start: "top 82%",
            toggleActions: "play none none none",
          },
        });
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <h2
      ref={ref}
      className="mt-4 break-keep text-3xl font-black tracking-tight text-fg sm:text-5xl"
    >
      {HEADLINE_WORDS.map((word, i) => (
        <span key={i} data-word className="mr-[0.25em] inline-block">
          {word}
        </span>
      ))}
    </h2>
  );
}

export function HelpSection() {
  return (
    <section className="bg-bg py-24 sm:py-32">
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <RevealOnScroll>
            <p className="text-xs uppercase tracking-[0.2em] text-fg-subtle">
              NEXT
            </p>
          </RevealOnScroll>

          <HeadlineReveal />

          <RevealOnScroll delay={0.1}>
            <p className="mt-4 break-keep leading-relaxed text-fg-muted">
              진단 결과가 빨간색으로 가득해도 괜찮습니다. d-ad 가 검색 노출
              개선부터 콘텐츠 제작, 기술 SEO 구현까지 함께합니다.
            </p>
          </RevealOnScroll>
        </div>

        <StaggerChildren className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 lg:gap-10">
          {SERVICES.map((service) => (
            <article
              key={service.title}
              className="group rounded-[2rem] border border-fg-faint/30 bg-bg p-8 transition-colors hover:border-fg sm:p-10"
            >
              <div className="relative mb-8 aspect-[4/3] overflow-hidden rounded-3xl bg-bg-soft">
                <Image
                  src={service.image}
                  alt=""
                  fill
                  unoptimized
                  sizes="(min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <h3 className="text-2xl font-black tracking-tight text-fg sm:text-3xl">
                {service.title}
              </h3>
              <p className="mt-4 break-keep text-base leading-relaxed text-fg-muted sm:text-lg">
                {service.body}
              </p>
            </article>
          ))}
        </StaggerChildren>
      </Container>
    </section>
  );
}
