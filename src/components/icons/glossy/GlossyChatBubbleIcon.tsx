import { GlossyDefs, GLOSSY, type GlossyIconProps } from "./glossyTokens";

// 글로시 3D 말풍선
export function GlossyChatBubbleIcon({ className, size }: GlossyIconProps) {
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
      <GlossyDefs id="cht" />
      <g filter="url(#cht-shadow)">
        {/* 꼬리 */}
        <path d="M300 640 L300 858 L486 648 Z" fill="url(#cht-bodyDeep)" />
        {/* 본체 */}
        <rect x="150" y="176" width="724" height="500" rx="120" fill="url(#cht-body)" />
        {/* 점 3개 */}
        <circle cx="400" cy="426" r="44" fill={GLOSSY.white} />
        <circle cx="512" cy="426" r="44" fill={GLOSSY.white} opacity="0.85" />
        <circle cx="624" cy="426" r="44" fill={GLOSSY.white} opacity="0.7" />
        {/* 상단 광택 */}
        <rect x="190" y="200" width="644" height="120" rx="60" fill="url(#cht-sheen)" opacity="0.4" />
      </g>
    </svg>
  );
}
