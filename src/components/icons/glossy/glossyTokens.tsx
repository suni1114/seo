import type { ReactElement } from "react";

// 글로시 3D(유리/젤리) 아이콘 세트 공통 토큰.
// 모든 아이콘이 동일한 컬러·하이라이트·그림자 정의를 공유한다.

export type GlossyIconProps = {
  className?: string;
  /** 1024 기준 정사각형. 지정 시 width/height 픽셀 고정 (PNG export용) */
  size?: number;
};

// 공통 컬러 토큰
export const GLOSSY = {
  light: "#a9d6ff",
  mid: "#3f86f6",
  deep: "#0a52c8",
  deepest: "#06337f",
  rim: "#cfe8ff",
  white: "#ffffff",
} as const;

// 공통 그라데이션·하이라이트(sheen)·유리(glass)·그림자 정의.
// 아이콘별 고유 prefix(id)로 한 페이지에 여러 개 렌더해도 id가 충돌하지 않는다.
export function GlossyDefs({ id }: { id: string }): ReactElement {
  return (
    <defs>
      {/* 본체 그라데이션 (밝은 하늘 → 메인 블루 → 딥) */}
      <linearGradient id={`${id}-body`} x1="0.12" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stopColor={GLOSSY.light} />
        <stop offset="52%" stopColor={GLOSSY.mid} />
        <stop offset="100%" stopColor={GLOSSY.deep} />
      </linearGradient>
      {/* 측면/깊이용 더 진한 그라데이션 */}
      <linearGradient id={`${id}-bodyDeep`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor={GLOSSY.mid} />
        <stop offset="100%" stopColor={GLOSSY.deepest} />
      </linearGradient>
      {/* 유리/스크린 (반투명 광택) */}
      <radialGradient id={`${id}-glass`} cx="34%" cy="26%" r="90%">
        <stop offset="0%" stopColor={GLOSSY.white} stopOpacity="0.95" />
        <stop offset="48%" stopColor={GLOSSY.rim} stopOpacity="0.5" />
        <stop offset="100%" stopColor={GLOSSY.deep} stopOpacity="0.35" />
      </radialGradient>
      {/* 상단 광택 하이라이트 */}
      <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={GLOSSY.white} stopOpacity="0.85" />
        <stop offset="100%" stopColor={GLOSSY.white} stopOpacity="0" />
      </linearGradient>
      {/* 부드러운 컬러 그림자 (PNG export 시 함께 포함) */}
      <filter id={`${id}-shadow`} x="-40%" y="-30%" width="180%" height="190%">
        <feDropShadow
          dx="0"
          dy="46"
          stdDeviation="44"
          floodColor={GLOSSY.deep}
          floodOpacity="0.3"
        />
      </filter>
    </defs>
  );
}
