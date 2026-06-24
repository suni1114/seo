"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

// 흰 히어로 배경 하단을 따라 떠다니는 글로시 3D 오브젝트 (사용자 제작 PNG, codle 참고).
// 가운데 글자/스크롤 힌트와 겹치지 않도록 좌우 가장자리·하단에 크게 배치.

type ObjProps = {
  src: string;
  className?: string; // 위치 + 폭
  rot?: number;
  dur?: number;
  delay?: number;
  sizes?: string;
};

// 위치 = 바깥 div, 둥실 떠오름(translateY) = 가운데 div, 기울기 = 안쪽 div
function FloatObj({ src, className, rot = 0, dur = 6, delay = 0, sizes = "20vw" }: ObjProps) {
  return (
    <div className={`absolute ${className ?? ""}`}>
      <div
        className="hero-float"
        style={{ animationDuration: `${dur}s`, animationDelay: `${delay}s` }}
      >
        <div style={{ transform: `rotate(${rot}deg)` }}>
          <Image
            src={src}
            alt=""
            width={0}
            height={0}
            sizes={sizes}
            unoptimized
            className="h-auto w-full drop-shadow-[0_18px_30px_rgba(10,82,200,0.18)]"
          />
        </div>
      </div>
    </div>
  );
}

const B = "/images/hero";

// 히어로 눈(아몬드) 모양 마스크 — HeroSection의 EYE_PATH와 동일하되 실제 눈처럼 -12° 회전.
// viewBox는 1000×600 박스를 -12° 회전했을 때의 AABB(약 1103×795)에 맞춰, getBoundingClientRect(AABB)
// 크기로 마스크를 깔면 실제 흰 눈과 모양·방향·위치가 정확히 일치한다.
const EYE_MASK =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1103 795'%3E%3Cg transform='translate(551.5 397.5) rotate(-12) translate(-500 -300)'%3E%3Cpath d='M40 300C240 40 760 40 960 300C760 560 240 560 40 300Z' fill='%23fff'/%3E%3C/g%3E%3C/svg%3E\")";

export function HeroFloatingObjects() {
  const rootRef = useRef<HTMLDivElement | null>(null);

  // 마스크(아몬드) 크기를 실시간 흰 눈(#hero-eye) 크기에 동기화.
  // → 스크롤로 눈이 커지면 마스크도 커져 아이콘이 보이고, 검은 코너에선 가려진다.
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const el = rootRef.current;
      const eye = document.getElementById("hero-eye");
      if (el && eye) {
        const r = eye.getBoundingClientRect();
        if (r.width > 0) {
          const size = `${r.width}px ${r.height}px`;
          el.style.maskSize = size;
          el.style.setProperty("-webkit-mask-size", size);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        // 흰 눈(아몬드) 모양 그대로 마스킹 — eyeShape와 동일한 크기/위치(JS로 크기 동기화).
        // → 흰 눈 안에서만 아이콘이 보이고, 바깥(검은 배경)에서는 완전히 사라짐.
        WebkitMaskImage: EYE_MASK,
        maskImage: EYE_MASK,
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
        WebkitMaskSize: "clamp(2300px, 184.4vw, 2500px) 60vw",
        maskSize: "clamp(2300px, 184.4vw, 2500px) 60vw",
      }}
    >
      {/* 좌측 하단 — 모니터(세트의 뒤쪽, 위로) */}
      <FloatObj src={`${B}/monitor.png`} className="bottom-[7%] left-[1%] w-[19rem] sm:w-[27rem]" rot={-6} dur={6.6} delay={0} sizes="(min-width:640px) 27rem, 19rem" />
      {/* 우측 하단 — AI 스파클 */}
      <FloatObj src={`${B}/ai.png`} className="bottom-[-3%] right-[-1%] w-[13rem] sm:w-[19rem]" rot={8} dur={6.9} delay={0.3} sizes="(min-width:640px) 19rem, 13rem" />

      {/* 마우스 — 키보드 바로 옆 (위로 50px) */}
      <FloatObj src={`${B}/mouse.png`} className="bottom-[calc(2%_+_50px)] left-[24%] w-[7rem] sm:w-[10rem]" rot={-8} dur={6.3} delay={1.0} sizes="(min-width:640px) 10rem, 7rem" />
      {/* 우측 — 돋보기 (마우스와 위치 교체) */}
      <FloatObj src={`${B}/magnifier.png`} className="bottom-[14%] right-[13%] w-[7.5rem] sm:w-[10.5rem]" rot={9} dur={7.2} delay={0.8} sizes="(min-width:640px) 10.5rem, 7.5rem" />

      {/* 검색창 — 모니터 윗쪽 (아래 90px, 오른쪽 170px, PC만) */}
      <FloatObj src={`${B}/searchbar.png`} className="bottom-[calc(54%_-_90px)] left-[calc(4%_+_170px)] hidden w-[13rem] sm:block" rot={-2} dur={6.8} delay={1.5} sizes="13rem" />
      {/* 키보드 (세트의 앞·아래) */}
      <FloatObj src={`${B}/keyboard.png`} className="bottom-[-2%] left-[6%] w-[15rem] sm:w-[19rem]" rot={-3} dur={7.0} delay={1.2} sizes="(min-width:640px) 19rem, 15rem" />
      {/* 우중앙 하단 — 말풍선 (PC만) */}
      <FloatObj src={`${B}/chat.png`} className="bottom-[2%] right-[26%] hidden w-[11rem] sm:block" rot={5} dur={7.4} delay={0.6} sizes="11rem" />
      {/* 우측 위 — 폰 */}
      <FloatObj src={`${B}/phone.png`} className="bottom-[22%] right-[1%] w-[6rem] sm:w-[9rem]" rot={10} dur={6.5} delay={1.3} sizes="(min-width:640px) 9rem, 6rem" />
    </div>
  );
}
