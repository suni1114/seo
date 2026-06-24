import { GlossyDefs, GLOSSY, type GlossyIconProps } from "./glossyTokens";

// 글로시 3D 컴퓨터 타워(본체)
export function GlossyComputerTowerIcon({ className, size }: GlossyIconProps) {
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
      <GlossyDefs id="tow" />
      <g filter="url(#tow-shadow)">
        {/* 본체 */}
        <rect x="336" y="150" width="352" height="724" rx="52" fill="url(#tow-body)" />
        {/* 좌측 광택 */}
        <rect x="372" y="186" width="92" height="640" rx="46" fill={GLOSSY.white} opacity="0.22" />
        {/* 전원 버튼 */}
        <circle cx="512" cy="252" r="30" fill={GLOSSY.white} opacity="0.92" />
        <circle cx="512" cy="252" r="13" fill={GLOSSY.deep} />
        {/* 드라이브 슬롯 */}
        <rect x="408" y="360" width="208" height="26" rx="13" fill={GLOSSY.white} opacity="0.55" />
        <rect x="408" y="418" width="208" height="26" rx="13" fill={GLOSSY.white} opacity="0.45" />
        {/* 하단 통풍구 */}
        <rect x="408" y="700" width="208" height="14" rx="7" fill={GLOSSY.deepest} opacity="0.3" />
        <rect x="408" y="730" width="208" height="14" rx="7" fill={GLOSSY.deepest} opacity="0.3" />
        <rect x="408" y="760" width="208" height="14" rx="7" fill={GLOSSY.deepest} opacity="0.3" />
      </g>
    </svg>
  );
}
