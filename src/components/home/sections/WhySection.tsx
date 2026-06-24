"use client";

import Image from "next/image";
import { Container } from "@/components/ui/Container";
import RevealOnScroll from "@/components/animations/RevealOnScroll";
import StaggerChildren from "@/components/animations/StaggerChildren";

type Tone = {
  card: string;
  rotation: string;
  tape: string;
};

// 포스트잇 색 + 카드 기울기(손으로 붙인 듯 불규칙) + 상단 테이프 기울기
const TONES: Tone[] = [
  { card: "bg-[#FFF7D6]", rotation: "rotate-[-3deg]", tape: "rotate-[-5deg]" },
  { card: "bg-white", rotation: "rotate-[2deg]", tape: "rotate-[3deg]" },
  { card: "bg-[#F1ECFF]", rotation: "rotate-[-1.2deg]", tape: "rotate-[-2deg]" },
  { card: "bg-[#E3F3FF]", rotation: "rotate-[3.5deg]", tape: "rotate-[6deg]" },
  { card: "bg-[#E8F1EE]", rotation: "rotate-[-2.4deg]", tape: "rotate-[-4deg]" },
  { card: "bg-[#FFE5DD]", rotation: "rotate-[1.3deg]", tape: "rotate-[2deg]" },
];

const TESTIMONIALS = [
  {
    quote:
      "검색해도 우리 회사가 안 떠요. 도메인 등록한 지 한참인데, 정작 우리 이름을 검색하면 첫 페이지에도 안 보입니다.",
    surname: "김",
    role: "1인 창업자",
    avatar: "/profiles/avatar-1.webp",
  },
  {
    quote:
      "ChatGPT한테 우리 분야 서비스 추천해달라고 하면 다른 회사만 알려주더라고요. AI 검색 시대라는데, 우리만 빠져있는 느낌이에요.",
    surname: "박",
    role: "마케팅 매니저",
    avatar: "/profiles/avatar-2.webp",
  },
  {
    quote:
      "블로그 글을 매주 한 편씩 1년 넘게 썼어요. 그런데 유입 데이터를 보면 처음과 거의 같습니다. 어디서부터 잘못된 건지 모르겠어요.",
    surname: "이",
    role: "콘텐츠 에디터",
    avatar: "/profiles/avatar-3.webp",
  },
  {
    quote:
      "AEO·GEO가 중요하다는 말은 자꾸 듣는데, 검색해봐도 글마다 답이 달라요. 결국 우리 사이트엔 뭘 적용해야 하는지 갈피가 안 잡힙니다.",
    surname: "최",
    role: "그로스 매니저",
    avatar: "/profiles/avatar-4.webp",
  },
  {
    quote:
      "같은 키워드로 검색하면 경쟁사는 첫 줄에 뜨는데, 우리는 흔적도 없어요. 비슷한 사이트인데 뭘 다르게 하고 있는지 정말 궁금합니다.",
    surname: "정",
    role: "스타트업 대표",
    avatar: "/profiles/avatar-5.webp",
  },
  {
    quote:
      "디자인 리뉴얼하고 한 달 만에 자연 유입이 절반으로 줄었습니다. 개발자도 마케팅도 원인을 못 찾고 있어서, 매일 대시보드만 들여다보고 있어요.",
    surname: "한",
    role: "브랜드 매니저",
    avatar: "/profiles/avatar-6.webp",
  },
] as const;

export function WhySection() {
  return (
    <section className="relative overflow-hidden bg-bg-soft pt-24 pb-36 sm:pt-32 sm:pb-48">
      {/* 배경 이미지 — public/images/why-bg.webp 에 파일을 넣으세요 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        <Image
          src="/images/why-bg.webp"
          alt=""
          fill
          unoptimized
          className="object-cover"
        />
      </div>
      <Container className="relative z-10">
        <RevealOnScroll>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs uppercase tracking-[0.2em] text-fg-subtle">
              PROBLEM
            </p>
            <h2 className="mt-4 break-keep text-3xl font-black tracking-tight text-fg sm:text-5xl">
              혹시 이런 고민, 해보셨나요?
            </h2>
            <p className="mt-4 break-keep text-fg-muted">
              막막한 SEO, 사실은 모두가 헤매고 있습니다.
            </p>
          </div>
        </RevealOnScroll>

        <StaggerChildren className="relative z-10 mt-16 grid auto-rows-fr grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {TESTIMONIALS.map((t, i) => {
            const tone = TONES[i % TONES.length];
            return (
              <div key={t.surname + i} className="h-full">
                <article
                  className={`relative flex h-full flex-col rounded-[3px] px-6 pb-9 pt-9 shadow-[0_2px_4px_rgba(0,0,0,0.08),0_14px_26px_-12px_rgba(0,0,0,0.28)] transition-[rotate,scale] duration-300 ease-out hover:rotate-[5deg] hover:scale-[1.05] sm:px-7 sm:pb-[42px] sm:pt-10 ${tone.card} ${tone.rotation}`}
                >
                {/* 상단 워시 테이프 (붙인 느낌) */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-1/2 top-0 h-6 w-24 -translate-x-1/2 -translate-y-1/2 rounded-[2px] bg-gradient-to-b from-white/55 to-white/20 shadow-[0_1px_3px_rgba(0,0,0,0.12)] ${tone.tape}`}
                />
                <p className="flex-1 break-keep text-base font-medium leading-relaxed text-fg sm:text-lg">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="mt-6 flex items-center gap-3">
                  <Image
                    src={t.avatar}
                    alt=""
                    width={48}
                    height={48}
                    unoptimized
                    className="size-12 shrink-0 rounded-full object-cover"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-fg">
                      {t.surname}
                      <span className="ml-0.5 text-fg-subtle">**</span>
                    </p>
                    <p className="text-xs text-fg-subtle truncate">{t.role}</p>
                  </div>
                </div>
                </article>
              </div>
            );
          })}
        </StaggerChildren>
      </Container>
    </section>
  );
}
