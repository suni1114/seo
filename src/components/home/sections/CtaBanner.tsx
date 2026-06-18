"use client";

import { useRef } from "react";
import { Container } from "@/components/ui/Container";
import { useContactModal } from "@/contexts/ContactModalContext";
import { gsap, useGSAP } from "@/lib/gsap";
import RevealOnScroll from "@/components/animations/RevealOnScroll";

const HEADLINE_LINES = [
  ["고민만", "쌓아두지", "말고,"],
  ["일단", "측정해", "보세요."],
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
          stagger: 0.08,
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
      className="break-keep text-3xl font-black tracking-tight text-white sm:text-5xl"
    >
      {HEADLINE_LINES.map((line, lineIdx) => (
        <span key={lineIdx} className="block">
          {line.map((word, wordIdx) => (
            <span
              key={wordIdx}
              data-word
              className="mr-[0.2em] inline-block"
            >
              {word}
            </span>
          ))}
        </span>
      ))}
    </h2>
  );
}

export function CtaBanner() {
  const { open: openContact } = useContactModal();

  return (
    <section id="contact" className="bg-brand py-24 text-white sm:py-32">
      <Container>
        <div className="mx-auto max-w-4xl text-center">
          <HeadlineReveal />

          <RevealOnScroll delay={0.15}>
            <p className="mx-auto mt-6 max-w-xl break-keep leading-relaxed text-white/85">
              URL 한 줄로 시작합니다. 결과가 나오면 함께 다음 단계를 그립니다.
            </p>
          </RevealOnScroll>

          <RevealOnScroll delay={0.25}>
            <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
              <a
                href="#hero"
                className="inline-flex h-14 items-center justify-center rounded-pill bg-white px-8 font-bold text-brand transition-transform duration-200 hover:scale-[1.02] active:translate-y-px"
              >
                URL 진단하기 →
              </a>
              <button
                type="button"
                onClick={openContact}
                className="inline-flex h-14 items-center justify-center rounded-pill border border-white px-8 font-bold text-white transition-colors hover:bg-white/10"
              >
                문의하기
              </button>
            </div>
          </RevealOnScroll>
        </div>
      </Container>
    </section>
  );
}
