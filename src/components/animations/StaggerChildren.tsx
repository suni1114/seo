'use client';

import { useRef, type ReactNode } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';

export interface StaggerChildrenProps {
  children: ReactNode;
  stagger?: number;
  y?: number;
  delay?: number;
  className?: string;
}

function StaggerChildren({
  children,
  stagger = 0.08,
  y = 40,
  delay = 0,
  className,
}: StaggerChildrenProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || el.children.length === 0) return;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(el.children, {
          opacity: 0,
          y,
          duration: 0.7,
          ease: 'power3.out',
          stagger,
          delay,
          scrollTrigger: {
            trigger: el,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        });
      });

      return () => mm.revert();
    },
    { scope: ref, dependencies: [stagger, y, delay] },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

StaggerChildren.displayName = 'StaggerChildren';

export default StaggerChildren;
