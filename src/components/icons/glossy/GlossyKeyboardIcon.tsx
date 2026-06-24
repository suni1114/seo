import { GlossyDefs, GLOSSY, type GlossyIconProps } from "./glossyTokens";

// 글로시 3D 키보드
export function GlossyKeyboardIcon({ className, size }: GlossyIconProps) {
  const keys = [];
  for (let r = 0; r < 3; r += 1) {
    for (let col = 0; col < 6; col += 1) {
      keys.push(
        <rect
          key={`${r}-${col}`}
          x={168 + col * 118}
          y={360 + r * 92}
          width="86"
          height="62"
          rx="20"
          fill={GLOSSY.white}
          opacity={0.85 - r * 0.16}
        />,
      );
    }
  }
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
      <GlossyDefs id="kbd" />
      <g filter="url(#kbd-shadow)">
        {/* 본체 */}
        <rect x="112" y="316" width="800" height="392" rx="60" fill="url(#kbd-body)" />
        {/* 상단 광택 */}
        <rect x="150" y="338" width="724" height="80" rx="40" fill="url(#kbd-sheen)" opacity="0.4" />
        {/* 키 */}
        {keys}
        {/* 스페이스바 */}
        <rect x="360" y="636" width="304" height="44" rx="22" fill={GLOSSY.white} opacity="0.5" />
      </g>
    </svg>
  );
}
