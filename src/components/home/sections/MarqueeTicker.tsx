"use client";

import Marquee from "@/components/animations/Marquee";

const ITEMS = [
  "검색 노출",
  "측정",
  "인사이트",
  "AEO",
  "GEO",
  "성능",
  "접근성",
  "콘텐츠",
];

export function MarqueeTicker() {
  return (
    <section
      aria-hidden="true"
      className="border-y border-fg-faint/30 bg-bg py-6"
    >
      <Marquee
        items={ITEMS}
        speed={70}
        separator="·"
        className="text-2xl font-black tracking-tight text-fg sm:text-4xl lg:text-5xl"
        itemClassName="inline-flex items-center"
      />
    </section>
  );
}
