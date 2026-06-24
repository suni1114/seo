"use client";

import { useEffect, useRef, useState } from "react";

// 마우스를 부드럽게 따라다니는 작은 눈 일러스트 — 눈동자는 커서 방향을 바라봄
export function CursorEye() {
  const elRef = useRef<HTMLDivElement | null>(null);
  const pupilRef = useRef<SVGGElement | null>(null);
  const pos = useRef({ x: 0, y: 0 });
  const target = useRef({ x: 0, y: 0 });
  const shown = useRef(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // 마우스(정밀 포인터) 환경에서만 동작 — 터치 기기는 제외
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const onMove = (e: MouseEvent) => {
      target.current.x = e.clientX;
      target.current.y = e.clientY;
      if (!shown.current) {
        shown.current = true;
        pos.current.x = e.clientX;
        pos.current.y = e.clientY;
        setVisible(true);
      }
    };

    let raf = requestAnimationFrame(function loop() {
      const p = pos.current;
      const t = target.current;
      // 부드러운 추격(lag)
      p.x += (t.x - p.x) * 0.16;
      p.y += (t.y - p.y) * 0.16;
      if (elRef.current) {
        elRef.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
      }
      // 눈동자가 커서 방향을 바라봄
      if (pupilRef.current) {
        const dx = t.x - p.x;
        const dy = t.y - p.y;
        const d = Math.hypot(dx, dy) || 1;
        const amt = Math.min(d, 16) / 16; // 멀수록 더 많이 봄(최대치 제한)
        pupilRef.current.style.transform = `translate(${(dx / d) * 1.7 * amt}px, ${(dy / d) * 1.7 * amt}px)`;
      }
      raf = requestAnimationFrame(loop);
    });

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return (
    <div
      ref={elRef}
      aria-hidden="true"
      className={`pointer-events-none fixed left-0 top-0 z-[60] ml-[22px] -mt-[16px] transition-opacity duration-300 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <svg
        width="30"
        height="30"
        viewBox="0 0 30 30"
        className="cursor-eye drop-shadow-[0_2px_5px_rgba(0,0,0,0.18)]"
      >
        {/* 유선형(아몬드) 눈 — 통통한 눈매 */}
        <path
          d="M2 15 C7 3 23 3 28 15 C23 27 7 27 2 15 Z"
          fill="#ffffff"
          stroke="#dbe4f3"
          strokeWidth="1.5"
        />
        {/* 로고 눈: 페리윙클 동공 + 흰 체크 */}
        <g ref={pupilRef}>
          <circle cx="15" cy="15" r="6.6" fill="#5b63e6" />
          <path
            d="M11.7 15.1 L13.8 17.2 L18.4 12.2"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        {/* 우상단 액센트 점 (로고) */}
        <circle cx="25.2" cy="5.4" r="1.6" fill="#5b63e6" />
      </svg>
    </div>
  );
}
