import { GlossyDefs, GLOSSY, type GlossyIconProps } from "./glossyTokens";

// 글로시 3D 돋보기
export function GlossyMagnifierIcon({ className, size }: GlossyIconProps) {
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
      <GlossyDefs id="mag" />
      <g filter="url(#mag-shadow)">
        {/* 손잡이 */}
        <rect
          x="690"
          y="630"
          width="120"
          height="300"
          rx="60"
          transform="rotate(45 750 780)"
          fill="url(#mag-bodyDeep)"
        />
        {/* 렌즈 유리 */}
        <circle cx="430" cy="430" r="282" fill="url(#mag-glass)" />
        {/* 렌즈 테 */}
        <circle cx="430" cy="430" r="282" fill="none" stroke="url(#mag-body)" strokeWidth="82" />
        {/* 광택 */}
        <ellipse
          cx="340"
          cy="318"
          rx="112"
          ry="58"
          fill={GLOSSY.white}
          opacity="0.6"
          transform="rotate(-32 340 318)"
        />
      </g>
    </svg>
  );
}
