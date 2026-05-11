"use client";

import { useRef } from "react";
import type { DiagnosticItem } from "@/lib/types";
import { StatusBadge } from "@/components/score/StatusBadge";
import { statusTone } from "@/lib/score";
import { gsap, useGSAP } from "@/lib/gsap";

interface DetailListProps {
  items: DiagnosticItem[];
}

export function DetailList({ items }: DetailListProps) {
  const ref = useRef<HTMLUListElement | null>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || el.children.length === 0) return;

      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reduced) return;

      const tween = gsap.from(el.children, {
        opacity: 0,
        y: 16,
        duration: 0.45,
        ease: "power3.out",
        stagger: 0.05,
      });

      return () => {
        tween.kill();
      };
    },
    { scope: ref, dependencies: [items] },
  );

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-fg-faint/30 bg-bg-soft py-12 px-6 text-center">
        <p className="text-base font-bold text-fg">표시할 항목이 없습니다</p>
        <p className="mt-2 text-sm text-fg-muted">
          상단 필터에서 양호/주의/위험 중 하나 이상을 선택해주세요.
        </p>
      </div>
    );
  }

  return (
    <ul ref={ref} className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {items.map((item) => {
        const tone = statusTone(item.status);
        return (
          <li
            key={item.id}
            className={`rounded-3xl border bg-white p-5 sm:p-6 ${tone.border}`}
          >
            <article className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base sm:text-lg font-bold text-fg">
                  {item.label}
                </h3>
                <StatusBadge status={item.status} />
              </div>
              <p className="text-sm text-fg-muted leading-relaxed">
                {item.message}
              </p>
              {item.recommendation && (
                <div className="mt-1 rounded-2xl bg-bg-soft border border-fg-faint/20 p-4">
                  <p className="text-xs uppercase tracking-wide text-fg-subtle">
                    권장 사항
                  </p>
                  <p className="mt-1 text-sm text-fg leading-relaxed">
                    {item.recommendation}
                  </p>
                </div>
              )}
            </article>
          </li>
        );
      })}
    </ul>
  );
}
