"use client";

import Image from "next/image";
import { useRef } from "react";
import { Container } from "@/components/ui/Container";
import { gsap, useGSAP } from "@/lib/gsap";
import RevealOnScroll from "@/components/animations/RevealOnScroll";

export function ShowcaseBreak() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const imageRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (!imageRef.current || !sectionRef.current) return;
        gsap.fromTo(
          imageRef.current,
          { xPercent: 0 },
          {
            xPercent: -18,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#FCD9CB] py-24 text-fg sm:py-32"
    >
      <div
        ref={imageRef}
        className="absolute -inset-y-[8%] left-0 w-[140%] sm:w-[160%] lg:w-[180%]"
        style={{ willChange: "transform" }}
      >
        <div className="relative h-full w-full">
          <Image
            src="/images/showcase-band.webp"
            alt=""
            fill
            unoptimized
            sizes="180vw"
            className="object-cover"
          />
        </div>
      </div>

      <Container>
        <RevealOnScroll>
          <div className="relative z-20 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.32em] text-white">
              Insight
            </p>
            <h2 className="mt-6 break-keep text-3xl font-black leading-[1.05] tracking-tight text-white sm:text-4xl lg:text-5xl">
              추측은 그만,
              <br />
              측정부터 합니다.
            </h2>
            <p className="mt-6 max-w-md break-keep text-base font-medium leading-relaxed text-white sm:text-lg">
              6개 영역을 100개 이상의 목록으로 상세하게 점검합니다. 어디가 새고
              있는지, 무엇부터 고쳐야 하는지 — 한 화면에서 확인하세요.
            </p>
          </div>
        </RevealOnScroll>
      </Container>
    </section>
  );
}
