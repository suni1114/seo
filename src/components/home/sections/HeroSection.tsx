"use client";

import { useEffect, useRef, useState } from "react";
import { Container } from "@/components/ui/Container";
import { UrlForm } from "@/components/home/UrlForm";
import { HeroFloatingObjects } from "@/components/home/sections/HeroFloatingObjects";
import { gsap, useGSAP } from "@/lib/gsap";

const CHIPS = ["SEO", "AEO", "GEO", "성능", "접근성", "콘텐츠"] as const;

// 히어로 헤드라인 — 두 문구가 한 글자씩 타이핑 → 지우기 → 다음 문구로 무한 반복
type Phrase = { text: string; highlight: string };
const PHRASES: Phrase[] = [
  { text: "검색이 안되는 브랜드는,\n없는 브랜드입니다.", highlight: "없는 브랜드" },
  { text: "무료 진단으로 지금\n바로 확인해보세요.", highlight: "무료 진단" },
];

// 가장자리당 단일 곡선 = 중앙이 가장 높은 매끈한 아몬드(유선형) 눈 모양.
// (이전 path는 가장자리가 쌍봉이라 중앙이 움푹 들어가 '입술' 처럼 보였음)
const EYE_PATH = "M40 300C240 40 760 40 960 300C760 560 240 560 40 300Z";

// 중앙 빛에서 사방으로 뻗는 반짝 스파크 라인 (블러샘플 참고).
// 결정적(랜덤 미사용) 배열로 각도·길이·굵기를 불규칙하게 변주한다.
const SPARK_RAYS = Array.from({ length: 24 }, (_, i) => {
  const a = i * (360 / 24) + (i % 4) * 5.5; // 약간 불규칙한 각도
  const len = 120 + ((i * 67) % 150); // 120~270px 다양한 길이
  const th = i % 5 === 0 ? 2.6 : i % 2 === 0 ? 1.8 : 1.2; // 굵기 변주
  return { a, len, th };
});

type Seg = { text?: string; brand?: boolean; br?: boolean };

// 보이는 글자수(count)만큼 잘라 줄바꿈/브랜드 강조 구간을 세그먼트로 분해 (단어 끊김 방지)
function buildSegments(
  text: string,
  hStart: number,
  hEnd: number,
  count: number,
): Seg[] {
  const visible = text.slice(0, count);
  const segs: Seg[] = [];
  let buf = "";
  let bufBrand = false;
  const flush = () => {
    if (buf) {
      segs.push({ text: buf, brand: bufBrand });
      buf = "";
    }
  };
  for (let i = 0; i < visible.length; i += 1) {
    const ch = visible[i];
    if (ch === "\n") {
      flush();
      segs.push({ br: true });
      continue;
    }
    const brand = hStart >= 0 && i >= hStart && i < hEnd;
    if (buf && brand !== bufBrand) flush();
    bufBrand = brand;
    buf += ch;
  }
  flush();
  return segs;
}

function TypewriterHeadline({ start }: { start: boolean }) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start) return;
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout>;
    const schedule = (fn: () => void, ms: number) => {
      timeoutId = setTimeout(() => {
        if (!cancelled) fn();
      }, ms);
    };

    // 모션 감소: 첫 문구만 전체 표시(반복 없음)
    if (reduced) {
      schedule(() => {
        setPhraseIndex(0);
        setCount(PHRASES[0].text.length);
      }, 0);
      return () => {
        cancelled = true;
        clearTimeout(timeoutId);
      };
    }

    let i = 0;
    let n = 0;
    let mode: "typing" | "holding" | "deleting" = "typing";

    const run = () => {
      const text = PHRASES[i].text;
      if (mode === "typing") {
        if (n < text.length) {
          n += 1;
          setPhraseIndex(i);
          setCount(n);
          const ch = text[n - 1];
          const delay = ch === "," || ch === "." ? 240 : ch === "\n" ? 280 : 70;
          schedule(run, delay);
        } else {
          mode = "holding";
          schedule(run, 1700); // 완성 후 잠시 머무름
        }
      } else if (mode === "holding") {
        mode = "deleting";
        schedule(run, 0);
      } else {
        if (n > 0) {
          n -= 1;
          setCount(n);
          schedule(run, 32); // 지우기는 빠르게
        } else {
          i = (i + 1) % PHRASES.length; // 다음 문구로
          mode = "typing";
          schedule(run, 360);
        }
      }
    };

    schedule(run, 200);
    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [start]);

  const phrase = PHRASES[phraseIndex];
  const hStart = phrase.highlight ? phrase.text.indexOf(phrase.highlight) : -1;
  const hEnd = hStart >= 0 ? hStart + phrase.highlight.length : -1;
  const segs = buildSegments(phrase.text, hStart, hEnd, count);

  return (
    <h1
      className="min-h-[2.2em] break-keep text-3xl font-black leading-[1.1] tracking-tight text-fg sm:text-5xl lg:text-6xl"
      aria-label={phrase.text.replace("\n", " ")}
    >
      {segs.map((s, idx) =>
        s.br ? (
          <br key={idx} aria-hidden="true" />
        ) : (
          <span
            key={idx}
            aria-hidden="true"
            className={s.brand ? "text-brand" : undefined}
          >
            {s.text}
          </span>
        ),
      )}
      <span
        aria-hidden="true"
        className="ml-[0.06em] inline-block align-[-0.08em] bg-brand animate-[blink_1s_steps(2,end)_infinite]"
        style={{ width: "0.08em", height: "0.95em" }}
      />
    </h1>
  );
}

export function HeroSection() {
  const rootRef = useRef<HTMLElement | null>(null);
  const eyeGroupRef = useRef<HTMLDivElement | null>(null);
  const eyeShapeRef = useRef<HTMLDivElement | null>(null);
  const lightRef = useRef<HTMLDivElement | null>(null);
  const sparkRef = useRef<HTMLDivElement | null>(null);
  const detailsRef = useRef<HTMLDivElement | null>(null);
  const eyeDotRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [typeStart, setTypeStart] = useState(false);

  useGSAP(
    () => {
      const root = rootRef.current;
      const eyeGroup = eyeGroupRef.current;
      const eyeShape = eyeShapeRef.current;
      const light = lightRef.current;
      const spark = sparkRef.current;
      const details = detailsRef.current;
      const eyeDot = eyeDotRef.current;
      const content = contentRef.current;
      if (
        !root ||
        !eyeGroup ||
        !eyeShape ||
        !light ||
        !spark ||
        !details ||
        !eyeDot ||
        !content
      )
        return;

      const rays = spark.querySelectorAll<HTMLElement>("[data-ray]");

      gsap.set(eyeGroup, { transformOrigin: "50% 50%" });
      gsap.set(eyeShape, { transformOrigin: "50% 50%" });
      gsap.set(light, { transformOrigin: "50% 50%" });

      // 스크롤 시 흰 눈이 더 커져 검은 모서리가 사라짐 (8 → 18)
      const setupScroll = () => {
        gsap.set(eyeShape, { rotation: -12 });
        // .to (fromTo 아님) — 현재 스케일에서 이어서 커지므로 핸드오프 시 튐 없음
        gsap.to(eyeShape, {
          scale: 3.065,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom bottom",
            scrub: 1,
          },
        });
      };

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      // 인트로 생략은 모션 감소 설정 시에만 — 그 외에는 도메인 접속/새로고침 등
      // 모든 진입에서 항상 눈 깜빡임 인트로를 재생한다.
      if (reduced) {
        gsap.set(eyeShape, { scale: 1, rotation: -12, autoAlpha: 1 });
        gsap.set(light, { autoAlpha: 0 });
        gsap.set(spark, { autoAlpha: 0 });
        gsap.set(details, { autoAlpha: 0 });
        gsap.set(eyeDot, { autoAlpha: 0 });
        gsap.set(content, { autoAlpha: 1 });
        setTypeStart(true);
        (window as unknown as { __voyoHeroReady?: boolean }).__voyoHeroReady = true;
        window.dispatchEvent(new Event("voyo:hero-ready"));
        setupScroll();
        return;
      }

      // 초기 상태: 검은 화면 + 눈 심벌(깜빡임 크기 = scale 0.2058, 똑바로 = rotation 0).
      // 박스를 키워 선명도 확보. 콘텐츠 숨김
      gsap.set(eyeGroup, { scaleY: 1 });
      gsap.set(eyeShape, { scale: 0.1752, rotation: 0, autoAlpha: 1 });
      gsap.set(light, { scale: 0.08, autoAlpha: 0 });
      gsap.set(spark, { autoAlpha: 0 });
      gsap.set(rays, { scaleX: 0, opacity: 0, transformOrigin: "0% 50%" });
      gsap.set(details, { autoAlpha: 1, scale: 1 });
      gsap.set(eyeDot, { autoAlpha: 1 });
      gsap.set(content, { autoAlpha: 0 });

      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      // 인트로 중 휠/터치로 스크롤하면 인트로를 빠르게 진행(아래에서 실제 할당)
      let skipIntro: () => void = () => {};

      const tl = gsap.timeline({
        onComplete: () => {
          document.body.style.overflow = prevOverflow;
          window.removeEventListener("wheel", skipIntro);
          window.removeEventListener("touchmove", skipIntro);
          setupScroll();
        },
      });

      // 깜빡 1
      tl.to(eyeGroup, { scaleY: 0.08, duration: 0.16, ease: "power2.inOut" }, 0.4)
        .to(eyeGroup, { scaleY: 1, duration: 0.16, ease: "power2.inOut" }, 0.56);
      // 깜빡 2
      tl.to(eyeGroup, { scaleY: 0.08, duration: 0.16, ease: "power2.inOut" }, 1.0)
        .to(eyeGroup, { scaleY: 1, duration: 0.16, ease: "power2.inOut" }, 1.16);
      // 파랑 눈동자(동공/체크) 사라짐 — 빛이 실제로 커져 덮기 시작하는 시점까지 유지하다 사라짐.
      // (power4.in 빛은 후반 2.2s 부근부터 급격히 커지므로 그에 맞춰 늦게 페이드아웃)
      tl.to(
        details,
        { autoAlpha: 0, scale: 0.85, duration: 0.3, ease: "power1.in" },
        2.1,
      );
      // [2단계] 파랑 눈동자 가운데서 작은 빛이 생겨 바깥으로 "퍼져나감" (otsuka-air 참고)
      // 핵심: 화면 전체가 번쩍이지 않도록 alpha(켜짐)와 scale(확산)을 분리한다.
      //  - 점화: scale 확대(1.55s) 직전에 켜서 눈동자 안에 '작은 빛'이 먼저 보이게 함
      tl.fromTo(
        light,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.25, ease: "power1.out" },
        1.5,
      );
      // 흰 눈(유선형) 확대 — power4.in: 초반은 거의 정지에 가깝게 느리다가 끝에서 폭발적으로 가속
      tl.to(
        eyeShape,
        { scale: 1, duration: 0.95, ease: "power4.in" },
        1.55,
      );
      //  - 확산: 눈동자 크기(scale 0.08)의 '그 작은 빛'이 그대로 커지는 하나의 연속 동작.
      //    유선형 확대와 동일한 start(1.55)·duration(0.95)·ease(power4.in)로 동기화 + 후반 가속 극대화.
      tl.fromTo(
        light,
        { scale: 0.08 },
        { scale: 1.15, duration: 0.95, ease: "power4.in" },
        1.55,
      );
      //  - 스파크: 중앙에서 사방으로 빛줄기가 뻗어나가며(scaleX) 반짝임 (블러샘플 참고)
      tl.to(spark, { autoAlpha: 1, duration: 0.25, ease: "power1.out" }, 1.7);
      tl.to(
        rays,
        {
          scaleX: 1,
          opacity: 1,
          duration: 0.5,
          ease: "power3.out",
          stagger: { each: 0.014, from: "random" },
        },
        1.7,
      );
      // 반짝(트윙클): 일부 라인이 깜빡 — 무작위 yoyo
      tl.to(
        rays,
        {
          opacity: 0.25,
          duration: 0.16,
          ease: "sine.inOut",
          stagger: { each: 0.02, from: "random", yoyo: true, repeat: 1 },
        },
        2.0,
      );
      // 스파크는 콘텐츠 등장 전에 사라짐
      tl.to(spark, { autoAlpha: 0, duration: 0.45, ease: "power1.in" }, 2.35);
      // 열리면서 기울어짐(0° → -12°): 회전을 스케일과 분리하고, 눈이 작은 여는 초반에 몰아
      // 부드럽게 마무리(power2.out) → 큰 눈에서 급회전 스윕이 없어 끊김 방지
      tl.to(
        eyeShape,
        { rotation: -12, duration: 1.0, ease: "power2.out" },
        1.5,
      );
      // 파랑 액센트 점 — 유선형이 커지는 동안에도 유지하다 콘텐츠 등장 직전에 사라짐
      tl.to(eyeDot, { autoAlpha: 0, duration: 0.3, ease: "power1.in" }, 2.0);
      // 빛은 바깥까지 충분히 퍼진 뒤(확산 종료 ~2.65s) 콘텐츠가 들어오며 부드럽게 사라짐
      tl.to(light, { autoAlpha: 0, duration: 0.55, ease: "power1.in" }, 2.5);

      // 히어로 콘텐츠 등장 + 타이핑 시작 — 빛이 다 퍼진 뒤 등장
      tl.add(() => {
        gsap.to(content, { autoAlpha: 1, duration: 0.45, ease: "power2.out" });
        setTypeStart(true);
        (window as unknown as { __voyoHeroReady?: boolean }).__voyoHeroReady = true;
        window.dispatchEvent(new Event("voyo:hero-ready"));
      }, 2.5);

      // 깜빡임 인트로 중 스크롤하면 깜빡임을 건너뛰고 눈 확대 + 콘텐츠 등장으로 빠르게 진행
      skipIntro = () => {
        if (tl.time() < 1.45) tl.seek(1.45);
        tl.timeScale(3.5);
        window.removeEventListener("wheel", skipIntro);
        window.removeEventListener("touchmove", skipIntro);
      };
      window.addEventListener("wheel", skipIntro, { passive: true });
      window.addEventListener("touchmove", skipIntro, { passive: true });

      return () => {
        document.body.style.overflow = prevOverflow;
        window.removeEventListener("wheel", skipIntro);
        window.removeEventListener("touchmove", skipIntro);
      };
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      id="hero"
      className="relative -mt-16 min-h-[130vh] sm:-mt-20"
      style={{ background: "#000000" }}
    >
      <div className="sticky top-0 h-screen overflow-hidden" style={{ background: "#000000" }}>
        {/* 깜빡임 그룹 (흰 눈 + 디테일이 함께 세로로 납작) */}
        <div ref={eyeGroupRef} className="absolute inset-0 will-change-transform">
          {/* 흰 눈 모양 (SVG, 확대되어 마스크 역할) */}
          <div
            ref={eyeShapeRef}
            id="hero-eye"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 will-change-transform"
            style={{ width: "clamp(2300px, 184.4vw, 2500px)", aspectRatio: "1000 / 600" }}
          >
            <svg viewBox="0 0 1000 600" className="block h-full w-full" aria-hidden="true">
              <path d={EYE_PATH} fill="#ffffff" />
            </svg>
          </div>

          {/* 눈 심벌 디테일 (보라 동공 + 흰 체크 + 보라 점) — 확대 전 사라짐 */}
          <div
            ref={detailsRef}
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 will-change-transform"
            style={{ width: "clamp(88px, 9vw, 170px)", height: "clamp(88px, 9vw, 170px)" }}
          >
            <div
              className="relative flex h-full w-full items-center justify-center rounded-full"
              style={{ background: "#0145b3" }}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-1/2 w-1/2"
                fill="none"
                stroke="#ffffff"
                strokeWidth="3.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12.5 L10 17.5 L19 7" />
              </svg>
            </div>
          </div>

          {/* 파랑 액센트 점 — 깜빡임 + 유선형 확대 동안 유지 (콘텐츠 등장 직전 사라짐) */}
          <div
            ref={eyeDotRef}
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 rounded-full opacity-0 will-change-transform"
            style={{
              width: "clamp(23px, 2.34vw, 44px)",
              height: "clamp(23px, 2.34vw, 44px)",
              background: "#0145b3",
              transform:
                "translate(calc(-50% + clamp(50px, 5.13vw, 97px)), calc(-50% - clamp(43px, 4.41vw, 83px)))",
            }}
          />
        </div>

        {/* 중앙에서 피어오르는 빛 (otsuka-air 히어로 참고) — 흰 눈 확대와 함께 번지며,
            radial-gradient의 투명 falloff + blur로 가장자리가 흐릿하게 퍼진다. */}
        <div
          ref={lightRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 z-[5] -translate-x-1/2 -translate-y-1/2 opacity-0 will-change-transform"
          style={{
            width: "150vmax",
            height: "150vmax",
            background:
              "radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(255,255,255,0.9) 8%, rgba(255,255,255,0.5) 22%, rgba(255,255,255,0.15) 38%, rgba(255,255,255,0) 55%)",
            filter: "blur(8px)",
          }}
        />

        {/* 중앙 빛에서 사방으로 뻗는 반짝 스파크 라인 (블러샘플 참고) */}
        <div
          ref={sparkRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[6] opacity-0"
        >
          {SPARK_RAYS.map((r, i) => (
            <span
              key={i}
              className="absolute left-1/2 top-1/2"
              style={{ transform: `rotate(${r.a}deg)`, transformOrigin: "0 0" }}
            >
              <span
                data-ray
                className="block rounded-full"
                style={{
                  width: `${r.len}px`,
                  height: `${r.th}px`,
                  marginTop: `${-r.th / 2}px`,
                  background:
                    "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0) 18%, rgba(255,255,255,0.95) 46%, rgba(255,255,255,0) 100%)",
                  boxShadow: "0 0 6px rgba(255,255,255,0.7)",
                  filter: "blur(0.6px)",
                }}
              />
            </span>
          ))}
        </div>

        {/* 히어로 콘텐츠 (흰 면 위) */}
        <div
          ref={contentRef}
          className="absolute inset-0 z-10 flex items-center justify-center opacity-0"
        >
          {/* 트렌디한 오로라(mesh) 배경 — 중앙(글자)은 비우고 상·하·좌·우 가장자리 중앙에만 은은하게.
              검은 대각 코너와 겹치지 않도록 모서리 대신 가장자리 중앙에 배치 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <span className="absolute left-[-7%] top-1/2 h-[30rem] w-[30rem] -translate-y-1/2 rounded-full bg-[#0145b3]/14 blur-[90px]" />
            <span className="absolute right-[-7%] top-1/2 h-[28rem] w-[28rem] -translate-y-1/2 rounded-full bg-[#4b1e8a]/14 blur-[90px]" />
            <span className="absolute left-1/2 top-[-12%] h-72 w-[36rem] -translate-x-1/2 rounded-full bg-[#3f78d4]/12 blur-[80px]" />
            <span className="absolute bottom-[-14%] left-1/2 h-80 w-[38rem] -translate-x-1/2 rounded-full bg-[#0145b3]/10 blur-[90px]" />
            {/* 추가 오로라 — 풍성하게 */}
            <span className="absolute left-[9%] top-[12%] h-72 w-[26rem] rounded-full bg-[#3f78d4]/12 blur-[85px]" />
            <span className="absolute right-[7%] top-[16%] h-64 w-[24rem] rounded-full bg-[#4b1e8a]/12 blur-[85px]" />
            <span className="absolute bottom-[8%] left-[12%] h-72 w-[28rem] rounded-full bg-[#0145b3]/11 blur-[90px]" />
            <span className="absolute bottom-[14%] right-[10%] h-56 w-[22rem] rounded-full bg-[#22d3ee]/9 blur-[85px]" />
          </div>

          {/* 떠다니는 글로시 3D 오브젝트 — 양쪽 가장자리(가운데 글자와 겹치지 않음) */}
          <HeroFloatingObjects />
          <Container>
            <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-2 text-center sm:gap-8">
              <TypewriterHeadline start={typeStart} />
              <p className="mx-auto max-w-xl break-keep text-base leading-relaxed text-fg-muted sm:text-lg">
                URL 한 줄로, 어디가 막혀 있는지 3초 만에 확인하세요.
              </p>
              <div className="w-full">
                <UrlForm />
              </div>
              <ul className="flex flex-wrap justify-center gap-2" aria-label="진단 영역">
                {CHIPS.map((chip) => (
                  <li key={chip}>
                    <span className="inline-flex items-center rounded-full border border-fg-faint/40 px-3.5 py-1.5 text-xs text-fg-muted sm:text-sm">
                      #{chip}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Container>

          {/* 스크롤 유도 — 마우스 + 화살표 (동적) */}
          <div
            aria-hidden="true"
            className="scroll-hint-bounce pointer-events-none absolute bottom-7 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2 text-[#5b8cf0]"
          >
            <span className="flex h-10 w-6 justify-center rounded-full border-2 border-current pt-2">
              <span className="scroll-wheel-dot h-1.5 w-1 rounded-full bg-current" />
            </span>
            <svg
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
