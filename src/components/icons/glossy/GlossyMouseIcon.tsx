import { GlossyDefs, GLOSSY, type GlossyIconProps } from "./glossyTokens";

// 글로시 3D 마우스
export function GlossyMouseIcon({ className, size }: GlossyIconProps) {
  return (
    <svg
      viewBox="0 0 1024 1024"
      width={size}
      height={size}
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <GlossyDefs id="mou" />
      <g filter="url(#mou-shadow)">
        {/* 본체 */}
        <rect x="356" y="150" width="312" height="724" rx="156" fill="url(#mou-body)" />
        {/* 좌측 광택 */}
        <rect x="392" y="190" width="120" height="300" rx="60" fill={GLOSSY.white} opacity="0.3" />
        {/* 버튼 분할선 */}
        <line x1="512" y1="166" x2="512" y2="430" stroke={GLOSSY.deepest} strokeOpacity="0.35" strokeWidth="8" />
        {/* 스크롤 휠 */}
        <rect x="488" y="250" width="48" height="120" rx="24" fill={GLOSSY.white} opacity="0.92" />
        <line x1="512" y1="278" x2="512" y2="342" stroke={GLOSSY.deep} strokeWidth="12" strokeLinecap="round" />
      </g>
    </svg>
  );
}
