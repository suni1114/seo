'use client';

import { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';

export interface MarqueeProps {
  items: string[];
  speed?: number;
  separator?: string;
  className?: string;
  itemClassName?: string;
}

function Marquee({
  items,
  speed = 60,
  separator = '·',
  className,
  itemClassName,
}: MarqueeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const track = trackRef.current;
      if (!track) return;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const trackWidth = track.scrollWidth;
        const distance = trackWidth / 2;
        if (distance <= 0 || speed <= 0) return;

        const duration = distance / speed;

        const tween = gsap.to(track, {
          x: -distance,
          duration,
          ease: 'none',
          repeat: -1,
        });

        return () => {
          tween.kill();
          gsap.set(track, { x: 0 });
        };
      });

      return () => mm.revert();
    },
    { scope: containerRef, dependencies: [items, speed] },
  );

  const renderItems = (keyPrefix: string) =>
    items.map((item, i) => (
      <span key={`${keyPrefix}-${i}`} className={itemClassName}>
        <span>{item}</span>
        <span aria-hidden="true" className="mx-4 opacity-40">
          {separator}
        </span>
      </span>
    ));

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ overflow: 'hidden', whiteSpace: 'nowrap' }}
    >
      <div
        ref={trackRef}
        style={{ display: 'inline-flex', willChange: 'transform' }}
      >
        {renderItems('a')}
        {renderItems('b')}
      </div>
    </div>
  );
}

Marquee.displayName = 'Marquee';

export default Marquee;
