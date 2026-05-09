'use client';

import { useRef, type ReactNode } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';

export interface RevealOnScrollProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  once?: boolean;
  className?: string;
}

function RevealOnScroll({
  children,
  delay = 0,
  y = 48,
  once = true,
  className,
}: RevealOnScrollProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      if (!ref.current) return;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(ref.current, {
          opacity: 0,
          y,
          duration: 0.9,
          ease: 'power3.out',
          delay,
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 82%',
            toggleActions: once
              ? 'play none none none'
              : 'play none none reverse',
          },
        });
      });

      return () => mm.revert();
    },
    { scope: ref, dependencies: [delay, y, once] },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

RevealOnScroll.displayName = 'RevealOnScroll';

export default RevealOnScroll;
