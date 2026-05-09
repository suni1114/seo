"use client";

import { useRef } from "react";
import type { Grade } from "@/lib/types";
import { gradeTone } from "@/lib/score";
import { gsap, useGSAP } from "@/lib/gsap";

interface ScoreGaugeProps {
  score: number;
  grade: Grade;
  size?: number;
  label?: string;
  className?: string;
}

export function ScoreGauge({
  score,
  grade,
  size = 240,
  label = "종합 점수",
  className = "",
}: ScoreGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);
  const center = size / 2;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const arcRef = useRef<SVGCircleElement | null>(null);
  const scoreRef = useRef<HTMLSpanElement | null>(null);
  const gradeRef = useRef<HTMLSpanElement | null>(null);

  useGSAP(
    () => {
      const arc = arcRef.current;
      const scoreEl = scoreRef.current;
      const gradeEl = gradeRef.current;
      if (!arc || !scoreEl || !gradeEl) return;

      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reduced) {
        arc.setAttribute("stroke-dashoffset", String(offset));
        scoreEl.textContent = String(clamped);
        gsap.set(gradeEl, { opacity: 1, scale: 1 });
        return;
      }

      gsap.set(arc, { attr: { "stroke-dashoffset": circumference } });
      gsap.set(gradeEl, { opacity: 0, scale: 0.6 });
      scoreEl.textContent = "0";

      const tl = gsap.timeline();

      tl.to(arc, {
        attr: { "stroke-dashoffset": offset },
        duration: 1.6,
        ease: "power3.out",
      }, 0);

      const counter = { value: 0 };
      tl.to(counter, {
        value: clamped,
        duration: 1.6,
        ease: "power3.out",
        onUpdate: () => {
          scoreEl.textContent = String(Math.round(counter.value));
        },
      }, 0);

      tl.to(gradeEl, {
        opacity: 1,
        scale: 1,
        duration: 0.5,
        ease: "back.out(2)",
      }, 1.35);

      return () => {
        tl.kill();
      };
    },
    { scope: rootRef, dependencies: [clamped, circumference, offset] },
  );

  return (
    <div
      ref={rootRef}
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`${label} ${score}점, 등급 ${grade}`}
      >
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="var(--color-brand-soft)"
          strokeWidth={stroke}
        />
        <circle
          ref={arcRef}
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="var(--color-brand)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
          transform={`rotate(-90 ${center} ${center})`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xs uppercase tracking-wide text-fg-subtle">
          {label}
        </span>
        <span
          ref={scoreRef}
          className="font-black tracking-tight text-fg leading-none mt-1 tabular-nums"
          style={{ fontSize: Math.round(size * 0.32) }}
        >
          0
        </span>
        <span
          ref={gradeRef}
          className={`mt-2 font-black tracking-tight ${gradeTone(grade)}`}
          style={{ fontSize: Math.round(size * 0.13), opacity: 0 }}
        >
          {grade}
        </span>
      </div>
    </div>
  );
}
