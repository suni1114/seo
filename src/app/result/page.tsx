import { redirect } from "next/navigation";
import { ResultClient } from "@/components/result/ResultClient";
import { getCached, hashUrl } from "@/lib/seo/runner";

export const maxDuration = 300;

export const metadata = {
  title: "SEO·AEO·GEO 진단 결과 리포트 — 막힌 부분과 개선안 한눈에 | 디애드",
  description:
    "입력한 URL의 SEO·AEO·GEO·성능·접근성·콘텐츠 6개 영역 진단 결과를 점수와 우선순위 개선안으로 정리했습니다. 검색·답변엔진·AI 노출에서 막힌 지점을 확인하고, 디애드와 함께 다음 실행 단계를 설계해보세요.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/result" },
};

interface PageProps {
  searchParams: Promise<{ url?: string }>;
}

export default async function ResultPage({ searchParams }: PageProps) {
  const { url } = await searchParams;
  if (!url) redirect("/");

  let normalized: string;
  try {
    normalized = new URL(url).toString();
  } catch {
    redirect("/");
  }

  const key = hashUrl(normalized);
  const result = getCached(key);
  if (!result) {
    redirect(`/diagnose?url=${encodeURIComponent(normalized)}`);
  }

  return <ResultClient result={result} />;
}
