"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

export interface SectionRiseProps {
  children: ReactNode;
}

// 스크롤로 섹션이 뷰포트에 들어올 때 약 45px 살짝 올라오는 미세 모션 (페이드 없음)
function SectionRise({ children }: SectionRiseProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      if (!ref.current) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(ref.current, {
          y: 45,
          duration: 0.85,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ref.current,
            start: "top 92%",
            toggleActions: "play none none none",
          },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return <div ref={ref}>{children}</div>;
}

SectionRise.displayName = "SectionRise";

export default SectionRise;
