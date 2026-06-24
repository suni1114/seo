import { GlossyDefs, GLOSSY, type GlossyIconProps } from "./glossyTokens";

// 글로시 3D AI 스파클(반짝임)
export function GlossyAIIcon({ className, size }: GlossyIconProps) {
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
      <GlossyDefs id="aii" />
      <g filter="url(#aii-shadow)">
        {/* 메인 4점 스파클 */}
        <path
          d="M500 150 C540 392 612 464 854 504 C612 544 540 616 500 858 C460 616 388 544 146 504 C388 464 460 392 500 150 Z"
          fill="url(#aii-body)"
        />
        {/* 중앙 광택 */}
        <ellipse
          cx="430"
          cy="400"
          rx="120"
          ry="70"
          fill={GLOSSY.white}
          opacity="0.5"
          transform="rotate(-30 430 400)"
        />
        {/* 보조 작은 스파클 */}
        <path
          d="M812 196 C824 280 838 294 922 306 C838 318 824 332 812 416 C800 332 786 318 702 306 C786 294 800 280 812 196 Z"
          fill="url(#aii-bodyDeep)"
        />
      </g>
    </svg>
  );
}
