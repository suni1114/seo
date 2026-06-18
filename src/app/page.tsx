import { HeroSection } from "@/components/home/sections/HeroSection";
import { WhySection } from "@/components/home/sections/WhySection";
import { StatsSection } from "@/components/home/sections/StatsSection";
import { WhatSection } from "@/components/home/sections/WhatSection";
import { MoreToolsSection } from "@/components/home/sections/MoreToolsSection";
import { HelpSection } from "@/components/home/sections/HelpSection";
import { CtaBanner } from "@/components/home/sections/CtaBanner";
import SectionRise from "@/components/animations/SectionRise";

export default function Home() {
  return (
    <>
      <HeroSection />
      <SectionRise>
        <WhySection />
      </SectionRise>
      <SectionRise>
        <StatsSection />
      </SectionRise>
      <SectionRise>
        <WhatSection />
      </SectionRise>
      <SectionRise>
        <HelpSection />
      </SectionRise>
      <SectionRise>
        <CtaBanner />
      </SectionRise>
      <SectionRise>
        <MoreToolsSection />
      </SectionRise>
    </>
  );
}
