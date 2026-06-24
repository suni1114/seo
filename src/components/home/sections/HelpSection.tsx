"use client";

import Image from "next/image";
import { Fragment, useRef, useState } from "react";
import { Container } from "@/components/ui/Container";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import RevealOnScroll from "@/components/animations/RevealOnScroll";

const SERVICES = [
  {
    title: "기술 SEO 컨설팅",
    body: "robots.txt, sitemap.xml, 캐노니컬, 스키마, 인덱싱 차단까지. 검색엔진이 우리 사이트를 제대로 읽고 이해할 수 있도록 구조와 시그널을 처음부터 다시 정비합니다.",
    image: "/images/service-tech.webp",
  },
  {
    title: "AEO·GEO 최적화",
    body: "ChatGPT·Perplexity 같은 AI 검색이 우리를 인용하도록, 구글 답변 박스에 채택되도록. FAQ 스키마, 정의 문장, 인용 가능한 구조로 콘텐츠를 다시 설계합니다.",
    image: "/images/service-aeogeo.webp",
  },
  {
    title: "콘텐츠 전략·작성",
    body: "방문자가 실제로 검색하는 키워드를 발견하고, 의도에 맞춰 콘텐츠 캘린더를 짜고, 직접 작성·편집까지. 검색 노출과 전환 두 가지를 동시에 잡습니다.",
    image: "/images/service-content.webp",
  },
  {
    title: "성능·접근성 개선",
    body: "LCP·INP·CLS 등 핵심 웹 지표가 기준선을 넘도록 최적화하고, WCAG 기준에 맞춰 키보드·스크린리더 사용자도 동일한 경험을 받도록 사이트를 다듬습니다.",
    image: "/images/service-perf.webp",
  },
] as const;

const HEADLINE_WORDS = [
  "결과가",
  "안",
  "좋다고,",
  "걱정하지",
  "마세요.",
] as const;

function HeadlineReveal() {
  const ref = useRef<HTMLHeadingElement | null>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const words = el.querySelectorAll("[data-word]");
      if (words.length === 0) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(words, {
          opacity: 0,
          y: 32,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.1,
          scrollTrigger: {
            trigger: el,
            start: "top 82%",
            toggleActions: "play none none none",
          },
        });
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <h2
      ref={ref}
      className="mt-4 break-keep text-3xl font-black tracking-tight text-fg sm:text-5xl"
    >
      {HEADLINE_WORDS.map((word, i) => (
        <Fragment key={i}>
          <span data-word className="mr-[0.25em] inline-block">
            {word}
          </span>
          {word.endsWith(",") && <br />}
        </Fragment>
      ))}
    </h2>
  );
}

function HelpHeading() {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <RevealOnScroll>
        <p className="text-xs uppercase tracking-[0.2em] text-fg-subtle">NEXT</p>
      </RevealOnScroll>

      <HeadlineReveal />

      <RevealOnScroll delay={0.1}>
        <p className="mt-4 break-keep leading-relaxed text-fg-muted">
          진단은 시작일 뿐. 디애드가 검색 노출 개선부터 콘텐츠 제작, 기술 SEO
          구현까지 함께합니다.
        </p>
      </RevealOnScroll>
    </div>
  );
}

export function HelpSection() {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  // 스크롤 진행도 → 활성 스텝 (데스크톱만)
  useGSAP(
    () => {
      const el = scrollRef.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const st = ScrollTrigger.create({
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            const idx = Math.min(
              SERVICES.length - 1,
              Math.floor(self.progress * SERVICES.length),
            );
            if (idx !== activeRef.current) {
              activeRef.current = idx;
              setActive(idx);
            }
          },
        });
        return () => st.kill();
      });
      return () => mm.revert();
    },
    { scope: scrollRef },
  );

  const scrollToStep = (i: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const top = window.scrollY + el.getBoundingClientRect().top;
    const range = el.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: top + (range * (i + 0.5)) / SERVICES.length,
      behavior: "smooth",
    });
  };

  return (
    <section id="improve" className="scroll-mt-20 bg-bg">
      {/* 데스크톱: 스크롤리텔링 — 타이틀·메뉴·이미지가 함께 고정되었다가 끝나면 같이 올라감 */}
      <div
        ref={scrollRef}
        className="relative mb-24 hidden sm:mb-32 lg:block"
        style={{ height: `${SERVICES.length * 66}vh` }}
      >
        <div className="sticky top-0 pt-24">
          <div className="mx-auto w-full max-w-[1760px] px-6 sm:px-10">
            <HelpHeading />
            <div className="mt-12 grid grid-cols-[minmax(220px,260px)_1fr] items-start gap-12 xl:gap-16">
              {/* 좌측 메뉴 — 시작점을 이미지 속 흰색 박스(top-8)에 맞춤 */}
              <nav className="pt-8">
                <ul>
                  {SERVICES.map((s, i) => {
                    const on = i === active;
                    return (
                      <li key={s.title}>
                        <button
                          type="button"
                          onClick={() => scrollToStep(i)}
                          className={`flex w-full items-start gap-4 border-l-2 py-5 pl-5 text-left transition-colors duration-300 ${
                            on ? "border-brand" : "border-fg-faint/25"
                          }`}
                        >
                          <span
                            className={`text-sm font-bold tabular-nums transition-colors duration-300 ${
                              on ? "text-brand" : "text-fg-subtle"
                            }`}
                          >
                            {`0${i + 1}`}
                          </span>
                          <span
                            className={`text-lg font-bold leading-snug transition-colors duration-300 ${
                              on ? "text-fg" : "text-fg-subtle"
                            }`}
                          >
                            {s.title}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* 우측 대형 이미지 — 아래에서 올라와 이전 이미지를 덮는 슬라이드 */}
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[32px] bg-bg-soft shadow-[0_30px_80px_-40px_rgba(0,0,0,0.4)]">
                {SERVICES.map((s, i) => (
                  <div
                    key={s.title}
                    className="absolute inset-0 transition-transform duration-700 ease-out"
                    style={{
                      transform:
                        i <= active ? "translateY(0)" : "translateY(100%)",
                      zIndex: i,
                    }}
                  >
                    <Image
                      src={s.image}
                      alt=""
                      fill
                      unoptimized
                      sizes="60vw"
                      className="object-cover"
                    />
                    {/* 이미지 상단의 흰색 설명 박스 */}
                    <div className="absolute inset-x-6 top-6 sm:inset-x-8 sm:top-8">
                      <div className="rounded-2xl bg-white/95 px-6 py-10 shadow-[0_14px_44px_-18px_rgba(0,0,0,0.35)] backdrop-blur sm:px-7 sm:py-14">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex h-9 shrink-0 items-center rounded-full bg-[#16233f] px-4 text-base font-extrabold tracking-wider text-[#38bdf8]">
                            {`0${i + 1}`}
                          </span>
                          <h3 className="text-3xl font-extrabold tracking-tight text-fg">
                            {s.title}
                          </h3>
                        </div>
                        <p className="mt-3 break-keep text-lg leading-relaxed text-fg-muted">
                          {s.body}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 모바일: 세로 스택 */}
      <Container className="pb-24 pt-24 sm:pb-32 sm:pt-32 lg:hidden">
        <HelpHeading />
        <div className="mt-12 flex flex-col gap-12">
          {SERVICES.map((s) => (
            <article key={s.title}>
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl bg-bg-soft">
                <Image
                  src={s.image}
                  alt=""
                  fill
                  unoptimized
                  sizes="100vw"
                  className="object-cover"
                />
              </div>
              <h3 className="mt-5 text-2xl font-black tracking-tight text-fg">
                {s.title}
              </h3>
              <p className="mt-3 break-keep text-base leading-relaxed text-fg-muted">
                {s.body}
              </p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
