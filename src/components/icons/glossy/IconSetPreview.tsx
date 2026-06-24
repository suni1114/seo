import type { ComponentType } from "react";
import { GlossyMonitorIcon } from "./GlossyMonitorIcon";
import { GlossyMouseIcon } from "./GlossyMouseIcon";
import { GlossyKeyboardIcon } from "./GlossyKeyboardIcon";
import { GlossyComputerTowerIcon } from "./GlossyComputerTowerIcon";
import { GlossyMagnifierIcon } from "./GlossyMagnifierIcon";
import { GlossySearchBarIcon } from "./GlossySearchBarIcon";
import { GlossyChatBubbleIcon } from "./GlossyChatBubbleIcon";
import { GlossyAIIcon } from "./GlossyAIIcon";
import type { GlossyIconProps } from "./glossyTokens";

const ICONS: { name: string; Comp: ComponentType<GlossyIconProps> }[] = [
  { name: "GlossyMonitorIcon", Comp: GlossyMonitorIcon },
  { name: "GlossyMouseIcon", Comp: GlossyMouseIcon },
  { name: "GlossyKeyboardIcon", Comp: GlossyKeyboardIcon },
  { name: "GlossyComputerTowerIcon", Comp: GlossyComputerTowerIcon },
  { name: "GlossyMagnifierIcon", Comp: GlossyMagnifierIcon },
  { name: "GlossySearchBarIcon", Comp: GlossySearchBarIcon },
  { name: "GlossyChatBubbleIcon", Comp: GlossyChatBubbleIcon },
  { name: "GlossyAIIcon", Comp: GlossyAIIcon },
];

// 아이콘 세트 미리보기 — 각 아이콘을 1024 캔버스 비율로 표시(투명배경 체크무늬)
export function IconSetPreview() {
  return (
    <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
      {ICONS.map(({ name, Comp }) => (
        <div
          key={name}
          className="flex flex-col items-center gap-4 rounded-2xl border border-fg-faint/30 bg-bg-soft p-6"
        >
          <div className="aspect-square w-full">
            <Comp className="h-full w-full" />
          </div>
          <span className="break-all text-center text-xs text-fg-muted">{name}</span>
        </div>
      ))}
    </div>
  );
}
