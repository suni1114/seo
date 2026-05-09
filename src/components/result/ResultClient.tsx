"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { ResultHeader } from "@/components/result/ResultHeader";
import { ScoreGauge } from "@/components/score/ScoreGauge";
import { CategoryCard } from "@/components/score/CategoryCard";
import { DetailList } from "@/components/result/DetailList";
import { Tabs, TabList, Tab, TabPanel } from "@/components/tabs/Tabs";
import HeroIntro from "@/components/animations/HeroIntro";
import RevealOnScroll from "@/components/animations/RevealOnScroll";
import StaggerChildren from "@/components/animations/StaggerChildren";
import { buildMockResult } from "@/lib/mock";
import { getGrade } from "@/lib/score";

export function ResultClient() {
  const params = useSearchParams();
  const router = useRouter();
  const url = params.get("url")?.trim() ?? "";

  const [tab, setTab] = useState<string>("seo");
  const tabsSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!url) {
      router.replace("/");
    }
  }, [url, router]);

  const data = useMemo(() => {
    if (!url) return null;
    return buildMockResult(url);
  }, [url]);

  const counts = useMemo(() => {
    const acc = { pass: 0, warn: 0, fail: 0 };
    if (!data) return acc;
    for (const cat of data.categories) {
      for (const it of cat.items) acc[it.status] += 1;
    }
    return acc;
  }, [data]);

  if (!data) {
    return (
      <Container className="py-20">
        <p className="text-sm text-fg-muted">URL이 누락되어 홈으로 이동합니다…</p>
      </Container>
    );
  }

  const handleSelectCategory = (key: string) => {
    setTab(key);
    requestAnimationFrame(() => {
      tabsSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  const totalItems = counts.pass + counts.warn + counts.fail;
  const passCount = counts.pass;
  const warnCount = counts.warn;
  const failCount = counts.fail;
  const formattedScannedAt = (() => {
    try {
      return new Intl.DateTimeFormat("ko-KR", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(data.scannedAt));
    } catch {
      return data.scannedAt;
    }
  })();

  return (
    <div className="py-10 sm:py-14 lg:py-20">
      <Container>
        <HeroIntro>
          <ResultHeader url={data.url} scannedAt={data.scannedAt} />
        </HeroIntro>

        <section
          aria-label="진단 점수"
          className="mt-10 grid grid-cols-1 gap-6 sm:mt-14 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-8 lg:items-stretch"
        >
          {/* 좌측: 종합 점수 카드 */}
          <RevealOnScroll>
            <div className="flex h-full flex-col items-center justify-center border border-fg-faint/30 bg-white px-6 py-8 sm:px-8 sm:py-10 text-center">
              <p className="text-xs uppercase tracking-widest text-fg-subtle">
                종합 점수
              </p>
              <div className="mt-6 sm:hidden">
                <ScoreGauge
                  score={data.overall.score}
                  grade={data.overall.grade}
                  size={180}
                />
              </div>
              <div className="mt-6 hidden sm:block lg:hidden">
                <ScoreGauge
                  score={data.overall.score}
                  grade={data.overall.grade}
                  size={240}
                />
              </div>
              <div className="mt-6 hidden lg:block">
                <ScoreGauge
                  score={data.overall.score}
                  grade={data.overall.grade}
                  size={200}
                />
              </div>
              <p className="mt-6 text-sm text-fg-muted">
                가중 평균 · 6개 카테고리 · {totalItems}개 항목
              </p>
              <p className="mt-1 text-xs text-fg-subtle">
                검사 시각 {formattedScannedAt}
              </p>
              <dl className="mt-8 grid w-full grid-cols-3 gap-3 text-center sm:gap-6">
                <div>
                  <dt className="text-[11px] uppercase tracking-widest text-fg-subtle">
                    양호
                  </dt>
                  <dd className="mt-1 text-2xl font-black tracking-tight text-success sm:text-3xl">
                    {passCount}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-widest text-fg-subtle">
                    주의
                  </dt>
                  <dd className="mt-1 text-2xl font-black tracking-tight text-warning sm:text-3xl">
                    {warnCount}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-widest text-fg-subtle">
                    위험
                  </dt>
                  <dd className="mt-1 text-2xl font-black tracking-tight text-danger sm:text-3xl">
                    {failCount}
                  </dd>
                </div>
              </dl>
            </div>
          </RevealOnScroll>

          {/* 우측: 카테고리 그리드 */}
          <StaggerChildren
            stagger={0.06}
            y={24}
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3"
          >
            {data.categories.map((c) => (
              <CategoryCard
                key={c.key}
                category={c}
                active={tab === c.key}
                onSelect={handleSelectCategory}
              />
            ))}
          </StaggerChildren>
        </section>

        <section
          ref={tabsSectionRef}
          aria-label="카테고리 상세"
          className="mt-14 sm:mt-20 scroll-mt-24"
        >
          <RevealOnScroll>
            <h2 className="text-xl sm:text-2xl font-bold text-fg">상세 진단</h2>
          </RevealOnScroll>

          <Tabs value={tab} onChange={setTab} className="mt-5">
            <div className="result-tabbar relative -mx-5 sm:mx-0">
              <TabList
                ariaLabel="카테고리 탭"
                className="result-tabbar-list flex gap-2 overflow-x-auto px-5 sm:px-0 sm:gap-3 lg:grid lg:grid-cols-6 lg:gap-2 scroll-smooth"
              >
                {data.categories.map((c) => (
                  <Tab
                    key={c.key}
                    value={c.key}
                    className="shrink-0 lg:shrink whitespace-nowrap rounded-full border px-4 py-2.5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand snap-start lg:text-center"
                    activeClassName="bg-fg text-white border-fg"
                    inactiveClassName="bg-white text-fg-muted border-fg-faint/50 hover:border-fg hover:text-fg"
                  >
                    <span className="inline-flex items-baseline gap-1.5">
                      <span>{c.label}</span>
                      <span className="text-xs font-bold opacity-60">
                        {c.score}
                      </span>
                    </span>
                  </Tab>
                ))}
              </TabList>
            </div>

            <div className="mt-8">
              {data.categories.map((c) => (
                <TabPanel key={c.key} value={c.key}>
                  <header className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-fg-subtle">
                        {c.shortLabel}
                      </p>
                      <h3 className="mt-1 text-2xl sm:text-3xl font-black tracking-tight text-fg">
                        {c.label}
                      </h3>
                      <p className="mt-2 text-sm text-fg-muted max-w-2xl">
                        {c.description}
                      </p>
                    </div>
                    <div className="flex items-baseline gap-2 shrink-0">
                      <span className="text-4xl sm:text-5xl font-black tracking-tight text-fg leading-none">
                        {c.score}
                      </span>
                      <span className="text-sm text-fg-subtle">/ 100</span>
                      <span className="ml-2 text-base font-black text-brand">
                        {getGrade(c.score)}
                      </span>
                    </div>
                  </header>
                  <DetailList items={c.items} />
                </TabPanel>
              ))}
            </div>
          </Tabs>
        </section>
      </Container>
    </div>
  );
}
