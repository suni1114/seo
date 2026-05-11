/**
 * QA 스모크: 실제 URL을 엔진에 통과시켜 카테고리별 점수와 항목 결과를 stdout에 출력.
 * 사용: pnpm exec tsx scripts/qa-smoke.mts [url1] [url2] ...
 */
import { runDiagnose } from "../src/lib/seo/runner";

const DEFAULT_URLS = [
  "https://example.com",
  "https://www.iana.org/help/example-domains",
  "https://nextjs.org",
  "https://en.wikipedia.org/wiki/Search_engine_optimization",
  "https://developer.mozilla.org/en-US/docs/Web/HTML",
  "https://www.naver.com",
];

async function main() {
  const urls = process.argv.slice(2);
  const targets = urls.length > 0 ? urls : DEFAULT_URLS;

  for (const url of targets) {
    const start = Date.now();
    const result = await runDiagnose(url);
    const elapsed = Date.now() - start;

    console.log("\n" + "=".repeat(80));
    console.log(`URL: ${url}`);
    console.log(
      `종합: ${result.overall.score} (${result.overall.grade}) · ${elapsed}ms`,
    );
    for (const cat of result.categories) {
      const counts = cat.items.reduce(
        (acc, it) => {
          acc[it.status] += 1;
          return acc;
        },
        { pass: 0, warn: 0, fail: 0, na: 0 },
      );
      console.log(
        `  ${cat.shortLabel.padEnd(12)} ${String(cat.score).padStart(3)} · pass ${counts.pass} / warn ${counts.warn} / fail ${counts.fail} / na ${counts.na}`,
      );
    }
    // 실패/경고 항목 모두 노출 (검증용)
    for (const cat of result.categories) {
      const issues = cat.items.filter((it) => it.status !== "pass");
      if (issues.length === 0) continue;
      console.log(`  --- ${cat.label} 이슈 ---`);
      for (const it of issues) {
        console.log(`    [${it.status.toUpperCase()}] ${it.label}: ${it.message}`);
      }
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
