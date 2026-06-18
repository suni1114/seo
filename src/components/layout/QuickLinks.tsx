"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// 홍보할 홈페이지 — 실제 URL/이름/문구는 여기만 수정하면 됩니다.
// TODO: href를 실제 사이트 주소로 교체하세요. 로고 이미지가 준비되면 icon을 <Image>로 교체.
type QuickLink = {
  name: string;
  href: string;
  label: string; // 호버 시 노출되는 한 줄 문구(어떤 진단인지)
  icon: ReactNode;
};

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 sm:h-7 sm:w-7">
      <defs>
        <linearGradient
          id="ql-search"
          x1="3"
          y1="3"
          x2="21"
          y2="21"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#3f78d4" />
          <stop offset="1" stopColor="#4b1e8a" />
        </linearGradient>
      </defs>
      <circle cx="10.5" cy="10.5" r="6.5" stroke="url(#ql-search)" strokeWidth="2.3" />
      <path
        d="M15.5 15.5 L20.5 20.5"
        stroke="url(#ql-search)"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M8 10.5 L10 12.5 L13.5 8.5"
        stroke="url(#ql-search)"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SparkleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 sm:h-7 sm:w-7">
      <defs>
        <linearGradient
          id="ql-ai"
          x1="3"
          y1="3"
          x2="21"
          y2="21"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#e0162b" />
          <stop offset="1" stopColor="#f2c200" />
        </linearGradient>
      </defs>
      <path
        d="M13 2.5c.4 4 1.4 5.6 5.5 6.5-4.1.9-5.1 2.5-5.5 6.5-.4-4-1.4-5.6-5.5-6.5 4.1-.9 5.1-2.5 5.5-6.5Z"
        fill="url(#ql-ai)"
      />
      <path
        d="M19 14c.2 2 .7 2.8 2.8 3.2-2.1.4-2.6 1.2-2.8 3.3-.2-2.1-.7-2.9-2.8-3.3 2.1-.4 2.6-1.2 2.8-3.2Z"
        fill="url(#ql-ai)"
      />
    </svg>
  );
}

const LINKS: QuickLink[] = [
  {
    name: "AI 코드 보안 진단 (Cerberus)",
    href: "https://cerberus-agent.vercel.app/",
    label: "AI가 짜준 코드, 안전한가?",
    icon: <SearchIcon />,
  },
  {
    name: "네이버 지식iN AI 자동답변 (Pique)",
    href: "https://pique.usefullabs.co.kr/",
    label: "네이버 지식iN AI 자동답변",
    icon: <SparkleIcon />,
  },
];

export function QuickLinks() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  // 위젯이 검은 히어로 위(다크)인지, 흰 콘텐츠 위(라이트)인지
  const [dark, setDark] = useState(isHome);
  // 인트로 재생 중에는 숨겼다가 준비되면 페이드 인 (홈이 아니면 즉시 표시)
  const [ready, setReady] = useState(!isHome);

  const darkRef = useRef(isHome);

  useEffect(() => {
    if (!isHome) {
      // 초기 동기 setState 회피(렌더 직후 1프레임 지연)
      const raf = requestAnimationFrame(() => {
        setReady(true);
        darkRef.current = false;
        setDark(false);
      });
      return () => cancelAnimationFrame(raf);
    }

    const onReady = () => setReady(true);
    const safety = setTimeout(() => setReady(true), 6000);
    window.addEventListener("voyo:hero-ready", onReady);

    // #hero 영역 하단이 위젯(우측 하단)보다 아래에 있으면 아직 검은 배경 위 → 다크
    const compute = () => {
      const hero = document.getElementById("hero");
      const widgetY = window.innerHeight - 80;
      const d = hero ? hero.getBoundingClientRect().bottom > widgetY : false;
      if (d !== darkRef.current) {
        darkRef.current = d;
        setDark(d);
      }
    };
    // 초기 판정/준비 상태도 1프레임 뒤에 적용(effect 본문 동기 setState 회피)
    const raf = requestAnimationFrame(() => {
      const w = window as unknown as { __voyoHeroReady?: boolean };
      if (w.__voyoHeroReady) setReady(true);
      compute();
    });
    window.addEventListener("scroll", compute, { passive: true });
    window.addEventListener("resize", compute);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(safety);
      window.removeEventListener("voyo:hero-ready", onReady);
      window.removeEventListener("scroll", compute);
      window.removeEventListener("resize", compute);
    };
  }, [isHome]);

  const cube = dark
    ? "border-white/25 bg-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.4)]"
    : "border-black/5 bg-white/70 shadow-[0_8px_30px_rgba(34,34,34,0.14)]";
  const tip = dark ? "bg-white text-[#222]" : "bg-[#222] text-white";
  const topGlyph = dark ? "text-white" : "text-[#222]";

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div
      className={`fixed bottom-5 right-5 z-50 flex flex-col items-center gap-3 transition-opacity duration-500 sm:bottom-7 sm:right-7 ${
        ready ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      {LINKS.map((link, i) => (
        <a
          key={link.name}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={link.name}
          style={{ animationDelay: `${i * 0.4}s` }}
          className={`quick-float group relative flex h-12 w-12 items-center justify-center rounded-2xl border backdrop-blur-md transition-[transform,box-shadow,background-color,border-color,color] duration-300 hover:scale-[1.06] hover:[animation-play-state:paused] sm:h-14 sm:w-14 ${cube}`}
        >
          {link.icon}
          <span
            className={`pointer-events-none absolute right-full top-1/2 mr-3 -translate-y-1/2 translate-x-2 whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-bold opacity-0 shadow-lg transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 ${tip}`}
          >
            {link.label}
          </span>
        </a>
      ))}

      {/* 맨 위로 */}
      <button
        type="button"
        onClick={scrollTop}
        aria-label="맨 위로 이동"
        className={`group relative flex h-12 w-12 flex-col items-center justify-center gap-0.5 rounded-2xl border backdrop-blur-md transition-[transform,box-shadow,background-color,border-color,color] duration-300 hover:scale-[1.06] sm:h-14 sm:w-14 ${cube} ${topGlyph}`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-4 w-4 sm:h-[18px] sm:w-[18px]"
        >
          <path
            d="M6 14 L12 8 L18 14"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="text-[9px] font-extrabold leading-none tracking-wide">
          TOP
        </span>
        <span
          className={`pointer-events-none absolute right-full top-1/2 mr-3 -translate-y-1/2 translate-x-2 whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-bold opacity-0 shadow-lg transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 ${tip}`}
        >
          맨 위로
        </span>
      </button>
    </div>
  );
}
