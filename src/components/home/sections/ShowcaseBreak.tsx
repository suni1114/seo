"use client";

import Image from "next/image";
import { useRef } from "react";
import { Container } from "@/components/ui/Container";
import RevealOnScroll from "@/components/animations/RevealOnScroll";
import ParallaxLayer from "@/components/animations/ParallaxLayer";
import FloatingObject from "@/components/animations/FloatingObject";

export function ShowcaseBreak() {
  const bandRef = useRef<HTMLDivElement | null>(null);

  return (
    <section className="bg-bg-soft py-24 sm:py-32">
      <Container>
        <div className="mx-auto max-w-6xl">
          <div
            ref={bandRef}
            className="relative w-full overflow-hidden rounded-[2rem] aspect-[5/2] sm:aspect-[5/1.6]"
          >
            <ParallaxLayer
              speed={0.4}
              scope={bandRef}
              className="absolute inset-0 -top-[8%] -bottom-[8%]"
            >
              <div className="relative h-full w-full">
                <Image
                  src="/images/showcase-band.png"
                  alt=""
                  fill
                  unoptimized
                  sizes="(min-width: 1024px) 1024px, 100vw"
                  className="object-cover"
                />
              </div>
            </ParallaxLayer>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10"
            >
              <FloatingObject
                className="absolute left-[10%] top-[24%] hidden sm:block"
                duration={19}
                waypoints={[
                  { x: 0, y: 0 },
                  { x: 22, y: -18 },
                  { x: 6, y: -34 },
                  { x: -20, y: -14 },
                  { x: 0, y: 0 },
                ]}
              >
                <span
                  className="block h-10 w-10 rounded-full sm:h-14 sm:w-14"
                  style={{ background: "#F2C200" }}
                />
              </FloatingObject>

              <FloatingObject
                className="absolute right-[12%] top-[18%]"
                duration={23}
                delay={1.2}
                waypoints={[
                  { x: 0, y: 0 },
                  { x: -18, y: 16 },
                  { x: 4, y: 32 },
                  { x: 20, y: 12 },
                  { x: 0, y: 0 },
                ]}
              >
                <span
                  className="block h-10 w-10 -rotate-12 rounded-md sm:h-14 sm:w-14"
                  style={{ background: "#C8B7FF" }}
                />
              </FloatingObject>

              <FloatingObject
                className="absolute left-[44%] bottom-[20%] hidden lg:block"
                duration={21}
                delay={0.6}
                waypoints={[
                  { x: 0, y: 0 },
                  { x: 16, y: -14 },
                  { x: -6, y: -28 },
                  { x: -20, y: -8 },
                  { x: 0, y: 0 },
                ]}
              >
                <span
                  className="block h-9 w-9 rounded-full border-[5px] sm:h-12 sm:w-12 sm:border-[6px]"
                  style={{ borderColor: "#1B42DE" }}
                />
              </FloatingObject>
            </div>
          </div>

          <RevealOnScroll delay={0.1}>
            <div className="mt-12 text-center sm:mt-16">
              <p className="text-xs uppercase tracking-[0.2em] text-fg-subtle">
                INSIGHT
              </p>
              <h2 className="mt-4 break-keep text-3xl font-black tracking-tight text-fg sm:text-5xl">
                측정 없이는, 개선도 없습니다.
              </h2>
              <p className="mt-4 break-keep text-fg-muted">
                60+ 항목을 60초 안에 점검합니다.
              </p>
            </div>
          </RevealOnScroll>
        </div>
      </Container>
    </section>
  );
}
