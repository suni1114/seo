'use client';

import { useMemo, useRef, type ReactNode } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';

export interface Waypoint {
  x: number;
  y: number;
}

export interface FloatingObjectProps {
  children: ReactNode;
  waypoints?: Waypoint[];
  duration?: number;
  delay?: number;
  curviness?: number;
  className?: string;
}

function generateDefaultWaypoints(): Waypoint[] {
  return [
    { x: 0, y: 0 },
    { x: 28, y: -22 },
    { x: 12, y: -44 },
    { x: -22, y: -28 },
    { x: -16, y: 8 },
    { x: 18, y: 22 },
    { x: 0, y: 0 },
  ];
}

function FloatingObject({
  children,
  waypoints,
  duration = 14,
  delay = 0,
  curviness = 1.5,
  className,
}: FloatingObjectProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const path = useMemo(
    () => (waypoints && waypoints.length > 0 ? waypoints : generateDefaultWaypoints()),
    [waypoints],
  );

  useGSAP(
    () => {
      if (!ref.current) return;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.to(ref.current, {
          motionPath: {
            path,
            curviness,
            autoRotate: false,
          },
          duration,
          repeat: -1,
          ease: 'none',
          delay,
        });
      });

      return () => mm.revert();
    },
    { scope: ref, dependencies: [path, duration, delay, curviness] },
  );

  return (
    <div ref={ref} className={className} style={{ willChange: 'transform' }}>
      {children}
    </div>
  );
}

FloatingObject.displayName = 'FloatingObject';

export default FloatingObject;
