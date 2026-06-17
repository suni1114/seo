"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Container } from "@/components/ui/Container";

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [introReady, setIntroReady] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [overDark, setOverDark] = useState(false);

  useEffect(() => {
    if (!isHome) return;
    const onReady = () => setIntroReady(true);
    // 인트로가 이미 끝난 경우(재방문/모션감소)를 대비한 플래그 확인 (effect 본문 외부에서)
    const checkFlag = () => {
      const w = window as unknown as { __voyoHeroReady?: boolean };
      if (w.__voyoHeroReady) setIntroReady(true);
    };
    const onScroll = () => {
      const hero = document.getElementById("hero");
      const heroBottom = hero ? hero.getBoundingClientRect().bottom : 0;
      setPastHero(hero ? heroBottom <= 80 : true);
      // 헤더가 검은 히어로 배경 위(상단 근처)에 있는 구간인지 — 이때 로고/버튼을 흰색으로
      setOverDark(
        isHome &&
          !!hero &&
          heroBottom > 80 &&
          window.scrollY < window.innerHeight * 0.6,
      );
    };
    window.addEventListener("voyo:hero-ready", onReady);
    window.addEventListener("scroll", onScroll, { passive: true });
    const raf1 = requestAnimationFrame(checkFlag);
    const raf2 = requestAnimationFrame(onScroll);
    const safety = setTimeout(() => setIntroReady(true), 6000);
    return () => {
      window.removeEventListener("voyo:hero-ready", onReady);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      clearTimeout(safety);
    };
  }, [isHome]);

  const ready = !isHome || introReady;
  const solid = !isHome || pastHero;
  const dark = overDark && !solid;

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-[background-color,opacity] duration-300 ${
        ready ? "opacity-100" : "pointer-events-none opacity-0"
      } ${solid ? "bg-white/85 backdrop-blur-md" : "bg-transparent"}`}
    >
      <Container>
        <div className="flex h-16 items-center justify-between sm:h-20">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5"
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
            <span className="flex h-9 flex-col justify-between sm:h-10">
              <span
                className={`text-[22px]/[1] font-black tracking-tight transition-colors sm:text-[28px]/[1] ${
                  dark ? "text-white" : "text-fg"
                }`}
              >
                VOYO
              </span>
              <span
                className={`text-[10px]/[1] font-bold uppercase tracking-[0.18em] transition-colors sm:text-[11px]/[1] ${
                  dark ? "text-[#797a8e]" : "text-brand"
                }`}
              >
                Visibility Check
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/#contact"
              className={`inline-flex h-10 items-center justify-center rounded-full border px-5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                dark
                  ? "border-white/50 text-white hover:border-white"
                  : "border-fg-faint/40 text-fg hover:border-brand hover:text-brand"
              }`}
            >
              문의하기
            </Link>
          </div>
        </div>
      </Container>
    </header>
  );
}
