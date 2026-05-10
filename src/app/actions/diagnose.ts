"use server";

import { runDiagnose, hashUrl, getCached } from "@/lib/seo/runner";

export interface DiagnoseStartResult {
  ok: boolean;
  key?: string;
  error?: string;
}

function normalize(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) throw new Error("URL이 비어 있습니다.");
  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  const u = new URL(withScheme);
  if (!u.hostname || !u.hostname.includes(".")) {
    throw new Error("올바른 도메인이 아닙니다.");
  }
  return u.toString();
}

export async function startDiagnose(
  url: string,
): Promise<DiagnoseStartResult> {
  try {
    const normalized = normalize(url);
    const key = hashUrl(normalized);
    if (!getCached(key)) {
      await runDiagnose(normalized);
    }
    return { ok: true, key };
  } catch (err) {
    const message = err instanceof Error ? err.message : "알 수 없는 오류";
    return { ok: false, error: message };
  }
}

