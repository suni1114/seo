"use client";

import { useRef } from "react";
import type { CategoryScore } from "@/lib/types";
import { getGrade, gradeTone } from "@/lib/score";
import { gsap, useGSAP } from "@/lib/gsap";

interface CategoryCardProps {
  category: CategoryScore;
  active?: boolean;
  onSelect?: (key: string) => void;
}

export function CategoryCard({ category, active, onSelect }: CategoryCardProps) {
  const grade = getGrade(category.score);
  const pct = Math.max(0, Math.min(100, category.score));

  const rootRef = useRef<HTMLButtonElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const scoreRef = useRef<HTMLSpanElement | null>(null);

  useGSAP(
    () => {
      const bar = barRef.current;
      const scoreEl = scoreRef.current;
      if (!bar || !scoreEl) return;

      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reduced) {
        bar.style.width = `${pct}%`;
        scoreEl.textContent = String(pct);
        return;
      }

      gsap.set(bar, { width: "0%" });
      scoreEl.textContent = "0";

      const tl = gsap.timeline();

      tl.to(bar, {
        width: `${pct}%`,
        duration: 1,
        ease: "power3.out",
      }, 0);

      const counter = { value: 0 };
      tl.to(counter, {
        value: pct,
        duration: 1,
        ease: "power3.out",
        onUpdate: () => {
          scoreEl.textContent = String(Math.round(counter.value));
        },
      }, 0);

      return () => {
        tl.kill();
      };
    },
    { scope: rootRef, dependencies: [pct] },
  );

  const handleClick = () => onSelect?.(category.key);
  const handleKey = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect?.(category.key);
    }
  };

  return (
    <button
      ref={rootRef}
      type="button"
      onClick={handleClick}
      onKeyDown={handleKey}
      aria-pressed={active}
      className={`group flex w-full flex-col items-stretch gap-4 rounded-3xl border bg-white p-5 sm:p-6 text-left transition-colors ${
        active
          ? "border-brand"
          : "border-fg-faint/40 hover:border-fg"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wide text-fg-subtle">
            {category.shortLabel}
          </p>
          <h3 className="mt-1 text-lg font-bold text-fg truncate">
            {category.label}
          </h3>
        </div>
        <span
          className={`shrink-0 text-xl font-black tracking-tight ${gradeTone(grade)}`}
          aria-label={`등급 ${grade}`}
        >
          {grade}
        </span>
      </div>

      <div className="flex items-baseline gap-1">
        <span
          ref={scoreRef}
          className="text-4xl font-black tracking-tight text-fg leading-none tabular-nums"
        >
          0
        </span>
        <span className="text-sm text-fg-subtle">/ 100</span>
      </div>

      <div className="h-1.5 w-full rounded-full bg-fg-faint/20 overflow-hidden">
        <div
          ref={barRef}
          className="h-full rounded-full bg-brand"
          style={{ width: "0%" }}
        />
      </div>
    </button>
  );
}
