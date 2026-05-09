'use client';

import { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';

export interface CountUpProps {
  end: number;
  duration?: number;
  suffix?: string;
  delay?: number;
  startOnScroll?: boolean;
  className?: string;
}

function CountUp({
  end,
  duration = 1.4,
  suffix = '',
  delay = 0,
  startOnScroll = true,
  className,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement | null>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (reduced) {
        el.textContent = `${Math.round(end)}${suffix}`;
        return;
      }

      const counter = { value: 0 };
      el.textContent = `0${suffix}`;

      const tween = gsap.to(counter, {
        value: end,
        duration,
        delay,
        ease: 'power2.out',
        onUpdate: () => {
          el.textContent = `${Math.round(counter.value)}${suffix}`;
        },
        paused: startOnScroll,
        scrollTrigger: startOnScroll
          ? {
              trigger: el,
              start: 'top 85%',
              toggleActions: 'play none none none',
            }
          : undefined,
      });

      return () => {
        tween.kill();
      };
    },
    { scope: ref, dependencies: [end, duration, suffix, delay, startOnScroll] },
  );

  return (
    <span ref={ref} className={className}>
      0{suffix}
    </span>
  );
}

CountUp.displayName = 'CountUp';

export default CountUp;
