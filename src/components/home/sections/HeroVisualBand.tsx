"use client";

import Image from "next/image";
import { useRef } from "react";
import ParallaxLayer from "@/components/animations/ParallaxLayer";
import FloatingObject from "@/components/animations/FloatingObject";

export function HeroVisualBand() {
  const ref = useRef<HTMLDivElement | null>(null);

  return (
    <section
      aria-hidden="true"
      className="relative w-full overflow-hidden bg-bg"
    >
      <div
        ref={ref}
        className="relative h-[60vh] w-full sm:h-[80vh] lg:h-[90vh]"
      >
        <ParallaxLayer
          speed={0.3}
          scope={ref}
          className="absolute inset-0 -top-[10%] -bottom-[10%]"
        >
          <div className="relative h-full w-full">
            <Image
              src="/images/hero.webp"
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </div>
        </ParallaxLayer>

        <div className="pointer-events-none absolute inset-0 z-10">
          <FloatingObject
            className="absolute left-[12%] top-[24%] hidden sm:block"
            duration={18}
            waypoints={[
              { x: 0, y: 0 },
              { x: 26, y: -22 },
              { x: 8, y: -44 },
              { x: -20, y: -18 },
              { x: 0, y: 0 },
            ]}
          >
            <span
              className="block h-14 w-14 rounded-full sm:h-20 sm:w-20"
              style={{ background: "#1B42DE", opacity: 0.85 }}
            />
          </FloatingObject>

          <FloatingObject
            className="absolute right-[16%] top-[18%]"
            duration={22}
            delay={1.4}
            waypoints={[
              { x: 0, y: 0 },
              { x: -22, y: 18 },
              { x: 4, y: 36 },
              { x: 22, y: 14 },
              { x: 0, y: 0 },
            ]}
          >
            <span
              className="block h-12 w-12 -rotate-6 rounded-md sm:h-16 sm:w-16"
              style={{ background: "#F2C200" }}
            />
          </FloatingObject>

          <FloatingObject
            className="absolute left-[20%] bottom-[18%] hidden lg:block"
            duration={20}
            delay={0.8}
            waypoints={[
              { x: 0, y: 0 },
              { x: 18, y: -16 },
              { x: -6, y: -30 },
              { x: -22, y: -10 },
              { x: 0, y: 0 },
            ]}
          >
            <span
              className="block h-10 w-10 rounded-full border-[6px] sm:h-14 sm:w-14"
              style={{ borderColor: "#F4A89C" }}
            />
          </FloatingObject>
        </div>

        <ParallaxLayer
          speed={1.2}
          scope={ref}
          className="absolute inset-0 z-20 flex items-center justify-center"
        >
          <span className="rounded-full bg-bg/80 px-5 py-2 text-xs uppercase tracking-[0.32em] text-fg backdrop-blur-sm sm:text-sm">
            측정의 시작
          </span>
        </ParallaxLayer>
      </div>
    </section>
  );
}
