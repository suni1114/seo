import { Suspense } from "react";
import { DiagnoseClient } from "@/components/diagnose/DiagnoseClient";
import { Loader } from "@/components/diagnose/Loader";

export const maxDuration = 300;

export const metadata = {
  title: "URL SEO 자동 진단 진행 중 — SEO·AEO·GEO 100+ 항목 점검 | 디애드",
  description:
    "입력한 URL을 SEO·AEO·GEO·성능·접근성·콘텐츠 6개 영역, 100개 이상의 목록으로 상세하게 검사하고 있습니다. 잠시만 기다리시면 검색·답변엔진·AI 노출에서 막힌 부분을 정리한 진단 결과 리포트를 즉시 확인하실 수 있습니다.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/diagnose" },
};

export default function DiagnosePage() {
  return (
    <Suspense fallback={<Loader />}>
      <DiagnoseClient />
    </Suspense>
  );
}
