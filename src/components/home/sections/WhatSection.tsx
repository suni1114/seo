"use client";

import type { PointerEvent as ReactPointerEvent } from "react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { Container } from "@/components/ui/Container";
import RevealOnScroll from "@/components/animations/RevealOnScroll";

const CARDS = [
  {
    short: "SEO",
    title: "검색엔진 최적화",
    body: "구글·네이버 노출의 기본기. 메타·헤딩·구조·내부 링크.",
    chips: ["메타 태그", "H1/H2", "캐노니컬", "내부 링크"],
  },
  {
    short: "AEO",
    title: "답변엔진 최적화",
    body: "스니펫·FAQ에 채택될 가능성.",
    chips: ["FAQ 스키마", "정의 문장", "목록·표"],
  },
  {
    short: "GEO",
    title: "AI 검색 최적화",
    body: "ChatGPT·Claude·Gemini·Perplexity 인용 가능성.",
    chips: ["llms.txt", "인용성", "브랜드 멘션"],
  },
  {
    short: "Performance",
    title: "성능",
    body: "LCP·INP·CLS 등 핵심 웹 지표.",
    chips: ["LCP", "INP", "CLS", "TTFB"],
  },
  {
    short: "A11y",
    title: "접근성",
    body: "장애·키보드 사용자도 동일한 경험.",
    chips: ["alt 텍스트", "명도 대비", "ARIA"],
  },
  {
    short: "Content",
    title: "콘텐츠 품질",
    body: "E-E-A-T·깊이·신선도.",
    chips: ["경험", "전문성", "권위", "신뢰성"],
  },
] as const;

type Card = (typeof CARDS)[number];

const N = CARDS.length;
// 원통을 촘촘하게: 6장을 2벌 배치(=12 슬롯) → 30° 간격의 완만한 곡면
const SLOTS = N * 2;
const SLOT_CARDS = Array.from({ length: SLOTS }, (_, i) => CARDS[i % N]);
const ANGLE = 360 / SLOTS; // 30°
const DRAG_K = 0.22; // px → deg (드래그 민감도)

// 단일 카드(가로형 landscape) — 위아래 스택 구성, 원통/그리드 양쪽에서 재사용
function CardFace({ c, num, active }: { c: Card; num: number; active: boolean }) {
  return (
    <article
      className={`flex h-full flex-col rounded-3xl border p-6 text-left antialiased subpixel-antialiased transition-[background,border,box-shadow,color] duration-500 ease-out sm:p-7 ${
        active
          ? "border-transparent bg-[#222222] shadow-[0_28px_70px_-32px_rgba(0,0,0,0.55)]"
          : "border-fg-faint/30 bg-white shadow-[0_16px_44px_-26px_rgba(0,0,0,0.22)]"
      }`}
    >
      {/* 번호 + 약어 */}
      <p className="flex items-center gap-2">
        <span
          className={`text-sm font-black tabular-nums ${
            active ? "text-white/55" : "text-brand"
          }`}
        >
          {`0${num}`}
        </span>
        <span
          className={`text-xs font-bold uppercase tracking-[0.2em] ${
            active ? "text-[#9b9caf]" : "text-brand"
          }`}
        >
          {c.short}
        </span>
      </p>

      {/* 제목 — 정면 카드는 z=0(배율 1×)이라 36px 그대로 선명 */}
      <h3
        className={`mt-2 text-[36px] font-bold leading-[1.15] tracking-tight ${
          active ? "text-white" : "text-fg"
        }`}
      >
        {c.title}
      </h3>

      {/* 설명 */}
      <p
        className={`mt-2.5 break-keep text-[18px] leading-relaxed ${
          active ? "text-white/85" : "text-fg-muted"
        }`}
      >
        {c.body}
      </p>

      {/* 칩 — 하단 좌측 정렬 */}
      <ul className="mt-auto flex flex-wrap justify-start gap-2 pt-4">
        {c.chips.map((chip) => (
          <li key={chip}>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs ${
                active
                  ? "border-white/30 text-white/80"
                  : "border-fg-faint/40 text-fg-muted"
              }`}
            >
              #{chip}
            </span>
          </li>
        ))}
      </ul>
    </article>
  );
}

function SectionHeader() {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-xs uppercase tracking-[0.2em] text-fg-subtle">MEASURE</p>
      <h2 className="mt-4 break-keep text-3xl font-black tracking-tight text-fg sm:text-5xl">
        모르고 지나친 6가지,
        <br />한 번에 점검합니다.
      </h2>
      <p className="mt-4 break-keep text-fg-muted">
        검색·답변·AI 검색까지. 마케터가 챙겨야 할 모든 영역.
      </p>
    </div>
  );
}

// 모션 감소 설정 구독 (effect 내 setState 회피 — SSR은 false)
function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export function WhatSection() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0); // 정면 슬롯 인덱스
  const [vw, setVw] = useState(0);
  const reduced = useReducedMotion();

  // 회전 상태 (드래그/관성, React 상태 아님)
  const rot = useRef(0);
  const target = useRef(0);
  const dragging = useRef(false);
  const startX = useRef(0);
  const startRot = useRef(0);
  const lastX = useRef(0);
  const vel = useRef(0);

  useEffect(() => {
    const onResize = () => setVw(window.innerWidth);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const isPC = vw >= 640;
  // 가로형 카드: 폭 > 높이 (약 5:3)
  // 카드 크기: 정면 카드 가로 상한 520px (풀스크린 기준)
  // 짝수 정수로 맞춰 translate(-50%) 시 반픽셀 블러 방지
  const rawW = vw
    ? isPC
      ? Math.min(Math.max(vw * 0.288, 324), 520)
      : Math.min(Math.max(vw * 0.84, 276), 396)
    : 460;
  const cardW = Math.round(rawW / 2) * 2;
  const cardH = Math.round((cardW * 0.66) / 2) * 2;
  // 30° 간격 링 반지름. 링을 translateZ(-radius)로 뒤로 밀어 정면 카드를 z=0(배율 1×)에 둠
  // → 정면 카드는 업스케일 없이 1:1 선명. 옆 카드만 다운스케일(=선명)되어 원통감 유지.
  const radius = Math.round((cardW / 2 + 18) / Math.tan(Math.PI / SLOTS));
  const perspective = radius * 4;

  // 렌더 루프: 목표각으로 보간 + 깊이 페이드(끝으로 갈수록 말려 사라짐)
  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const loop = () => {
      // 목표각에 거의 도달하면 정확히 스냅 → 정면 카드가 회전 0°로 픽셀 정렬되어 선명
      const d = target.current - rot.current;
      rot.current = Math.abs(d) < 0.01 ? target.current : rot.current + d * 0.12;
      const r = rot.current;
      const stage = stageRef.current;
      if (stage) stage.style.transform = `rotateY(${r}deg)`;

      for (let i = 0; i < SLOTS; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const wa = ((i * ANGLE + r) * Math.PI) / 180;
        const depth = Math.cos(wa); // 1=정면 … -1=뒷면
        const op = Math.max(0, Math.min(1, (depth + 0.35) / 0.9));
        el.style.opacity = String(op);
        el.style.visibility = op < 0.015 ? "hidden" : "visible";
        el.style.zIndex = String(Math.round((depth + 1) * 100));
      }

      const idx = ((Math.round(-r / ANGLE) % SLOTS) + SLOTS) % SLOTS;
      setActive((prev) => (prev === idx ? prev : idx));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  // 자동 넘김: 드래그하지 않을 때 2.8초마다 한 칸씩 회전
  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => {
      if (dragging.current) return;
      target.current = Math.round(target.current / ANGLE) * ANGLE - ANGLE;
    }, 2800);
    return () => clearInterval(id);
  }, [reduced]);

  const snap = () => {
    target.current = Math.round(target.current / ANGLE) * ANGLE;
  };

  const shortestTo = (slot: number) => {
    const base = -slot * ANGLE;
    return ((((base - target.current) % 360) + 540) % 360) - 180;
  };

  // 드래그(스와이프)로 원통 넘기기
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    startX.current = e.clientX;
    lastX.current = e.clientX;
    startRot.current = target.current;
    vel.current = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    const dx = e.clientX - startX.current;
    target.current = startRot.current + dx * DRAG_K;
    vel.current = e.clientX - lastX.current;
    lastX.current = e.clientX;
  };
  const onPointerUp = () => {
    if (!dragging.current) return;
    dragging.current = false;
    target.current += vel.current * DRAG_K * 6; // 플릭 관성
    snap();
  };

  // 탭 클릭 → 해당 카드(두 슬롯 중 가까운 것)를 최단 경로로 정면에
  const goTo = (cardIndex: number) => {
    const a = shortestTo(cardIndex);
    const b = shortestTo(cardIndex + N);
    target.current += Math.abs(a) <= Math.abs(b) ? a : b;
  };

  const activeCard = active % N;

  const tabs = (
    <ul className="mt-10 flex flex-wrap justify-center gap-2 sm:gap-3">
      {CARDS.map((c, i) => {
        const on = i === activeCard;
        return (
          <li key={c.short}>
            <button
              type="button"
              onClick={() => goTo(i)}
              className={`flex items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-bold transition-colors duration-300 sm:px-5 sm:py-3 sm:text-base ${
                on
                  ? "bg-[#222222] text-white"
                  : "border border-fg-faint/30 bg-white/70 text-fg-muted hover:border-brand hover:text-brand"
              }`}
            >
              <span className={on ? "text-white/55" : "text-brand"}>
                {`0${i + 1}`}
              </span>
              {c.short}
            </button>
          </li>
        );
      })}
    </ul>
  );

  const bg = (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
      <Image
        src="/images/what-bg.webp?v=2"
        alt=""
        fill
        unoptimized
        className="object-cover"
      />
    </div>
  );

  // 모션 감소: 3D·드래그 없이 6장을 정적 그리드로 표시
  if (reduced) {
    return (
      <section
        id="what"
        className="relative scroll-mt-20 overflow-hidden bg-bg-soft py-24 sm:py-32"
      >
        {bg}
        <Container className="relative z-10">
          <RevealOnScroll>
            <SectionHeader />
          </RevealOnScroll>
          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {CARDS.map((c, i) => (
              <div key={c.short} className="h-[14rem]">
                <CardFace c={c} num={i + 1} active={false} />
              </div>
            ))}
          </div>
        </Container>
      </section>
    );
  }

  return (
    <section
      id="what"
      className="relative scroll-mt-20 overflow-hidden bg-bg-soft py-20 sm:py-28"
    >
      {bg}

      {/* 상단: 글자 + 메뉴(탭) */}
      <Container className="relative z-10">
        <RevealOnScroll>
          <SectionHeader />
        </RevealOnScroll>
        {tabs}
      </Container>

      {/* 하단: 드래그로 넘기는 가로형 원통 카드 (똑바른 형태) */}
      <div
        className="relative z-10 mt-12 h-[22rem] w-full cursor-grab touch-pan-y select-none active:cursor-grabbing sm:mt-14 sm:h-[26rem]"
        style={{ perspective: `${perspective}px`, perspectiveOrigin: "50% 50%" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {/* 링을 뒤로 밀어 정면 카드를 원근 평면(z=0)에 정렬 → 정면 1:1 선명 */}
        <div
          className="absolute inset-0"
          style={{
            transformStyle: "preserve-3d",
            transform: `translateZ(${-radius}px)`,
          }}
        >
          {/* 회전 링 (기울기 없음) — will-change 미사용: 정지 시 재래스터로 더 선명 */}
          <div
            ref={stageRef}
            className="absolute inset-0"
            style={{ transformStyle: "preserve-3d" }}
          >
            {SLOT_CARDS.map((c, i) => (
            <div
              key={i}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="absolute top-1/2 left-1/2"
              style={{
                width: cardW,
                height: cardH,
                transform: `translate(-50%, -50%) rotateY(${i * ANGLE}deg) translateZ(${radius}px)`,
                pointerEvents: "none",
              }}
            >
              <CardFace c={c} num={(i % N) + 1} active={i === active} />
            </div>
          ))}
          </div>
        </div>

        {/* 드래그 안내 */}
        <p className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 text-sm font-semibold text-fg-muted">
          ← 드래그해서 넘기기 →
        </p>
      </div>
    </section>
  );
}
