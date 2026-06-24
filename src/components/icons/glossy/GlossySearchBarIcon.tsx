import { GlossyDefs, GLOSSY, type GlossyIconProps } from "./glossyTokens";

// 글로시 3D 검색바
export function GlossySearchBarIcon({ className, size }: GlossyIconProps) {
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
      <GlossyDefs id="srb" />
      <g filter="url(#srb-shadow)">
        {/* 바 본체 */}
        <rect x="96" y="392" width="832" height="240" rx="120" fill="url(#srb-body)" />
        {/* 입력 필드(유리) */}
        <rect x="128" y="424" width="768" height="176" rx="88" fill="url(#srb-glass)" />
        {/* 돋보기 */}
        <circle cx="252" cy="508" r="52" fill="none" stroke={GLOSSY.white} strokeWidth="20" />
        <line x1="292" y1="548" x2="332" y2="588" stroke={GLOSSY.white} strokeWidth="22" strokeLinecap="round" />
        {/* 플레이스홀더 라인 */}
        <rect x="372" y="482" width="300" height="22" rx="11" fill={GLOSSY.white} opacity="0.85" />
        <rect x="372" y="524" width="200" height="20" rx="10" fill={GLOSSY.white} opacity="0.55" />
        {/* 상단 광택 */}
        <rect x="128" y="416" width="768" height="70" rx="35" fill="url(#srb-sheen)" opacity="0.45" />
      </g>
    </svg>
  );
}
