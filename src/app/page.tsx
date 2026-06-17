import { HeroSection } from "@/components/home/sections/HeroSection";
import { WhySection } from "@/components/home/sections/WhySection";
import { ShowcaseBreak } from "@/components/home/sections/ShowcaseBreak";
import { StatsSection } from "@/components/home/sections/StatsSection";
import { WhatSection } from "@/components/home/sections/WhatSection";
import { MoreToolsSection } from "@/components/home/sections/MoreToolsSection";
import { HelpSection } from "@/components/home/sections/HelpSection";
import { CtaBanner } from "@/components/home/sections/CtaBanner";

export default function Home() {
  return (
    <>
      <HeroSection />
      <WhySection />
      <ShowcaseBreak />
      <StatsSection />
      <WhatSection />
      <MoreToolsSection />
      <HelpSection />
      <CtaBanner />
    </>
  );
}
