import { GlossyDefs, GLOSSY, type GlossyIconProps } from "./glossyTokens";

// 글로시 3D 모니터
export function GlossyMonitorIcon({ className, size }: GlossyIconProps) {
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
      <GlossyDefs id="mon" />
      <g filter="url(#mon-shadow)">
        {/* 스탠드 */}
        <rect x="468" y="640" width="88" height="110" rx="16" fill="url(#mon-bodyDeep)" />
        <rect x="352" y="740" width="320" height="48" rx="24" fill="url(#mon-bodyDeep)" />
        {/* 화면 본체 */}
        <rect x="150" y="180" width="724" height="470" rx="52" fill="url(#mon-body)" />
        {/* 안쪽 스크린 */}
        <rect x="206" y="236" width="612" height="358" rx="30" fill="url(#mon-glass)" />
        {/* 상단 광택 */}
        <rect x="206" y="236" width="612" height="150" rx="30" fill="url(#mon-sheen)" opacity="0.55" />
        {/* 림 라이트 */}
        <rect x="190" y="196" width="644" height="20" rx="10" fill={GLOSSY.white} opacity="0.35" />
      </g>
    </svg>
  );
}
