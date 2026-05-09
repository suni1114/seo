import { Suspense } from "react";
import { Container } from "@/components/ui/Container";
import { ResultClient } from "@/components/result/ResultClient";

export const metadata = {
  title: "검사 결과 — d-ad SEO 진단",
};

function ResultFallback() {
  return (
    <Container className="py-20">
      <p className="text-sm text-fg-muted">결과 페이지를 불러오는 중…</p>
    </Container>
  );
}

export default function ResultPage() {
  return (
    <Suspense fallback={<ResultFallback />}>
      <ResultClient />
    </Suspense>
  );
}
