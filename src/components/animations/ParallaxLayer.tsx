'use client';

import { useRef, type ReactNode, type RefObject } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';

export interface ParallaxLayerProps {
  children: ReactNode;
  speed?: number;
  direction?: 'y' | 'x';
  className?: string;
  scope?: HTMLElement | RefObject<HTMLElement | null> | null;
}

function resolveTrigger(
  scope: ParallaxLayerProps['scope'],
  fallback: HTMLElement | null,
): HTMLElement | null {
  if (!scope) return fallback;
  if (scope instanceof HTMLElement) return scope;
  if ('current' in scope) return scope.current ?? fallback;
  return fallback;
}

function ParallaxLayer({
  children,
  speed = 0.5,
  direction = 'y',
  className,
  scope,
}: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      if (!ref.current) return;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const trigger = resolveTrigger(scope, ref.current);
        if (!trigger) return;

        const prop = direction === 'y' ? 'yPercent' : 'xPercent';
        gsap.to(ref.current, {
          [prop]: -50 * speed,
          ease: 'none',
          scrollTrigger: {
            trigger,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: ref, dependencies: [speed, direction, scope] },
  );

  return (
    <div ref={ref} className={className} style={{ willChange: 'transform' }}>
      {children}
    </div>
  );
}

ParallaxLayer.displayName = 'ParallaxLayer';

export default ParallaxLayer;
