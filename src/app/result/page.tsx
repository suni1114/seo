import { redirect } from "next/navigation";
import { ResultClient } from "@/components/result/ResultClient";
import { runDiagnose, getCached, hashUrl } from "@/lib/seo/runner";

export const metadata = {
  title: "검사 결과 — 디애드 SEO 진단",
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
  const result = getCached(key) ?? (await runDiagnose(normalized));

  return <ResultClient result={result} />;
}
