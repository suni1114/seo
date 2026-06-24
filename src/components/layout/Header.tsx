"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useContactModal } from "@/contexts/ContactModalContext";

// 흰 눈(유선형)의 회전값(-12°) 기준 상수
const COS12 = 0.97815;
const SIN12 = 0.20791;

const NAV = [
  { href: "#what", label: "점검항목" },
  { href: "#improve", label: "개선사항" },
  { href: "#hero", label: "진단하기" },
] as const;

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { open: openContact } = useContactModal();
  const [introReady, setIntroReady] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  // 스크롤하면 헤더가 둥근 알약(pill) + 글래스로 모핑
  const [scrolled, setScrolled] = useState(false);
  // 로고/버튼/가운데가 각각 검은 배경 위(=흰 눈에 안 덮임)인지 — true면 흰색 텍스트
  const [logoOnDark, setLogoOnDark] = useState(false);
  const [btnOnDark, setBtnOnDark] = useState(false);
  const [centerOnDark, setCenterOnDark] = useState(false);

  const logoRef = useRef<HTMLSpanElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const pastHeroRef = useRef(false);
  const logoOnDarkRef = useRef(false);
  const btnOnDarkRef = useRef(false);
  const centerOnDarkRef = useRef(false);
  const scrolledRef = useRef(false);

  // 스크롤 모핑 감지 (모든 페이지)
  useEffect(() => {
    const onScroll = () => {
      const s = window.scrollY > 12;
      if (s !== scrolledRef.current) {
        scrolledRef.current = s;
        setScrolled(s);
      }
    };
    // 초기 동기 setState 회피
    const raf = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!isHome) return;

    const onReady = () => setIntroReady(true);
    const w = window as unknown as { __voyoHeroReady?: boolean };
    if (w.__voyoHeroReady) setIntroReady(true);

    // 한 점(px,py)이 흰 눈(아몬드)에 덮였는지 판정 — 눈의 실제 렌더 위치/크기/회전 기준
    const isOverWhite = (
      px: number,
      py: number,
      cx: number,
      cy: number,
      ax: number,
      ay: number,
    ) => {
      const dx = px - cx;
      const dy = py - cy;
      // 화면 delta → 눈 로컬 좌표(회전 -12° 역변환)
      const lx = COS12 * dx - SIN12 * dy;
      const ly = SIN12 * dx + COS12 * dy;
      // 아몬드를 타원으로 근사한 내부 판정
      return (lx / ax) ** 2 + (ly / ay) ** 2 <= 1;
    };

    const compute = () => {
      const hero = document.getElementById("hero");
      const heroBottom = hero ? hero.getBoundingClientRect().bottom : 0;
      const past = hero ? heroBottom <= 80 : true;
      if (past !== pastHeroRef.current) {
        pastHeroRef.current = past;
        setPastHero(past);
      }

      let logoDark = false;
      let btnDark = false;
      let centerDark = false;

      const eye = document.getElementById("hero-eye");
      const logoEl = logoRef.current;
      const btnEl = btnRef.current;
      if (!past && eye && logoEl && btnEl) {
        const er = eye.getBoundingClientRect();
        if (er.width > 0) {
          const cx = er.left + er.width / 2;
          const cy = er.top + er.height / 2;
          // 회전된 박스의 AABB 너비에서 회전 전 너비 W 복원 (aspect 1000/600, 회전 12°)
          const wRender = er.width / (COS12 + 0.6 * SIN12);
          const ax = 0.46 * wRender; // 아몬드 가로 반축
          const ay = 0.195 * wRender; // 아몬드 세로 반축
          const lr = logoEl.getBoundingClientRect();
          const br = btnEl.getBoundingClientRect();
          const bandY = lr.top + lr.height / 2; // 헤더 세로 중심 라인
          logoDark = !isOverWhite(
            lr.left + lr.width / 2,
            bandY,
            cx,
            cy,
            ax,
            ay,
          );
          btnDark = !isOverWhite(
            br.left + br.width / 2,
            br.top + br.height / 2,
            cx,
            cy,
            ax,
            ay,
          );
          // 가운데 메뉴/알약 글래스 기준점 (화면 가로 중앙 × 헤더 라인)
          centerDark = !isOverWhite(window.innerWidth / 2, bandY, cx, cy, ax, ay);
        }
      }

      if (logoDark !== logoOnDarkRef.current) {
        logoOnDarkRef.current = logoDark;
        setLogoOnDark(logoDark);
      }
      if (btnDark !== btnOnDarkRef.current) {
        btnOnDarkRef.current = btnDark;
        setBtnOnDark(btnDark);
      }
      if (centerDark !== centerOnDarkRef.current) {
        centerOnDarkRef.current = centerDark;
        setCenterOnDark(centerDark);
      }
    };

    // 눈이 스크롤 scrub로 멈춘 뒤에도 계속 커지므로 매 프레임 추적(변경 시에만 리렌더)
    let rafId = requestAnimationFrame(function loop() {
      compute();
      rafId = requestAnimationFrame(loop);
    });
    const safety = setTimeout(() => setIntroReady(true), 6000);
    window.addEventListener("voyo:hero-ready", onReady);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(safety);
      window.removeEventListener("voyo:hero-ready", onReady);
    };
  }, [isHome]);

  const ready = !isHome || introReady;
  const heroDark = isHome && !pastHero;
  // 흰 눈이 각 요소를 덮는 즉시 검정으로 전환 (per-요소 감지)
  const logoWhite = logoOnDark;
  const btnWhite = btnOnDark;
  // 가운데 메뉴: 스크롤 전 최상단은 항상 흰색(검은 영역), 스크롤 중엔 흰 눈이 가운데를 덮으면 검정
  const navWhite = heroDark && (!scrolled || centerOnDark);
  // 스크롤 알약 글래스: 가운데가 검은 배경 위면 다크 글래스
  const glassDark = centerOnDark;

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-opacity duration-300 ${
        ready ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <div className="flex h-16 items-center sm:h-20">
        <div
          className={`relative mx-auto flex w-full items-center justify-between rounded-full border transition-all duration-300 ease-out ${
            scrolled
              ? `max-w-4xl px-4 py-2 sm:px-6 backdrop-blur-2xl backdrop-saturate-150 ${
                  glassDark
                    ? "border-white/15 bg-white/10 shadow-[0_10px_34px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.25)]"
                    : "border-white/50 bg-white/40 shadow-[0_10px_34px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.7)]"
                }`
              : "max-w-[1320px] border-transparent px-5 sm:px-10"
          }`}
        >
          <Link
            href="/"
            onClick={() => {
              // 이미 홈이면 같은 경로 이동은 무반응 → 맨 위로 스크롤
              if (isHome) window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="relative z-10 inline-flex items-center gap-2.5"
            aria-label="VOYO 홈"
          >
            <Image
              src="/brand/logo.png"
              alt=""
              width={448}
              height={448}
              priority
              className="h-9 w-auto sm:h-10"
            />
            <span ref={logoRef} className="flex h-9 flex-col justify-between sm:h-10">
              <span
                className={`text-[22px]/[1] font-black tracking-tight transition-colors sm:text-[28px]/[1] ${
                  logoWhite ? "text-white" : "text-fg"
                }`}
              >
                VOYO
              </span>
              <span
                className={`text-[10px]/[1] font-bold uppercase tracking-[0.18em] transition-colors sm:text-[11px]/[1] ${
                  logoWhite ? "text-[#797a8e]" : "text-brand"
                }`}
              >
                Visibility Check
              </span>
            </span>
          </Link>
          {/* 가운데 메뉴 */}
          <nav className="relative z-10 hidden items-center gap-8 sm:flex">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`text-sm font-bold transition-colors ${
                  navWhite
                    ? "text-white hover:text-white/75"
                    : "text-fg hover:text-brand"
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="relative z-10 flex items-center gap-4">
            <button
              ref={btnRef}
              type="button"
              onClick={openContact}
              className={`inline-flex h-10 items-center justify-center rounded-full border px-5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                btnWhite
                  ? "border-white/50 text-white hover:border-white"
                  : scrolled
                    ? "border-transparent bg-[#222222] text-white shadow-sm hover:bg-[#333333]"
                    : "border-fg-faint/40 text-fg hover:border-brand hover:text-brand"
              }`}
            >
              문의하기
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
