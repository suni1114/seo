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
    body: "robots.txt, sitemap.xml, 캐노니컬, 스키마, 인덱싱 차단까지. 검색엔진이 우리 사이트를 제대로 읽고 이해할 수 있도록 구조와 시그널을 처음부터 다시 정비합니다.",
    image: "/images/service-tech.webp",
  },
  {
    title: "AEO·GEO 최적화",
    body: "ChatGPT·Perplexity 같은 AI 검색이 우리를 인용하도록, 구글 답변 박스에 채택되도록. FAQ 스키마, 정의 문장, 인용 가능한 구조로 콘텐츠를 다시 설계합니다.",
    image: "/images/service-aeogeo.webp",
  },
  {
    title: "콘텐츠 전략·작성",
    body: "방문자가 실제로 검색하는 키워드를 발견하고, 의도에 맞춰 콘텐츠 캘린더를 짜고, 직접 작성·편집까지. 검색 노출과 전환 두 가지를 동시에 잡습니다.",
    image: "/images/service-content.webp",
  },
  {
    title: "성능·접근성 개선",
    body: "LCP·INP·CLS 등 핵심 웹 지표가 기준선을 넘도록 최적화하고, WCAG 기준에 맞춰 키보드·스크린리더 사용자도 동일한 경험을 받도록 사이트를 다듬습니다.",
    image: "/images/service-perf.webp",
  },
] as const;

const HEADLINE_WORDS = [
  "결과가",
  "안",
  "좋다고,",
  "걱정하지",
  "마세요.",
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
        <div className="mx-auto max-w-5xl text-center">
          <RevealOnScroll>
            <p className="text-xs uppercase tracking-[0.2em] text-fg-subtle">
              NEXT
            </p>
          </RevealOnScroll>

          <HeadlineReveal />

          <RevealOnScroll delay={0.1}>
            <p className="mt-4 break-keep leading-relaxed text-fg-muted">
              진단은 시작일 뿐. 디애드가 검색 노출 개선부터 콘텐츠 제작, 기술 SEO
              구현까지 함께합니다.
            </p>
          </RevealOnScroll>
        </div>

        <StaggerChildren className="mt-16 grid grid-cols-1 gap-10 sm:grid-cols-2 sm:gap-12 lg:gap-16">
          {SERVICES.map((service) => (
            <article key={service.title} className="group text-left">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-bg-soft">
                <Image
                  src={service.image}
                  alt=""
                  fill
                  unoptimized
                  sizes="(min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="mt-8 max-w-xl">
                <h3 className="text-2xl font-black tracking-tight text-fg sm:text-3xl">
                  {service.title}
                </h3>
                <p className="mt-4 break-keep text-base leading-relaxed text-fg-muted sm:text-lg">
                  {service.body}
                </p>
              </div>
            </article>
          ))}
        </StaggerChildren>
      </Container>
    </section>
  );
}
