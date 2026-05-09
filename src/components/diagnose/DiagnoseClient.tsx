"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Container } from "@/components/ui/Container";

const STEPS = [
  { id: "fetch", label: "페이지 가져오는 중" },
  { id: "parse", label: "구조 분석 중" },
  { id: "check", label: "항목별 점검 중" },
  { id: "score", label: "점수 산출 중" },
  { id: "compose", label: "결과 구성 중" },
] as const;

const STEP_DURATION_MS = 600;

export function DiagnoseClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawUrl = searchParams.get("url") ?? "";

  const safeUrl = useMemo(() => {
    const trimmed = rawUrl.trim();
    if (!trimmed) return "";
    try {
      const parsed = new URL(trimmed);
      return parsed.toString();
    } catch {
      return "";
    }
  }, [rawUrl]);

  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (!safeUrl) {
      router.replace("/");
    }
  }, [safeUrl, router]);

  useEffect(() => {
    if (!safeUrl) return;
    if (stepIndex >= STEPS.length) {
      const t = setTimeout(() => {
        router.replace(`/result?url=${encodeURIComponent(safeUrl)}`);
      }, 200);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      setStepIndex((i) => i + 1);
    }, STEP_DURATION_MS);
    return () => clearTimeout(t);
  }, [stepIndex, safeUrl, router]);

  if (!safeUrl) {
    return null;
  }

  const totalSteps = STEPS.length;
  const completedSteps = Math.min(stepIndex, totalSteps);
  const currentStep =
    stepIndex < totalSteps ? STEPS[stepIndex] : STEPS[totalSteps - 1];
  const progressPct = Math.min(
    100,
    Math.round(((completedSteps + (stepIndex < totalSteps ? 0.5 : 0)) / totalSteps) * 100),
  );

  let displayHost = safeUrl;
  try {
    displayHost = new URL(safeUrl).hostname + new URL(safeUrl).pathname;
  } catch {
    /* noop */
  }

  return (
    <section className="bg-brand text-white">
      <Container>
        <div className="min-h-[80vh] py-20 sm:py-28 flex flex-col justify-center">
          <p className="text-xs uppercase tracking-wide text-white/70">
            d-ad / 진단 진행
          </p>

          <h1 className="mt-4 text-4xl sm:text-6xl font-black tracking-tight text-white">
            {stepIndex < totalSteps ? "진단 중" : "거의 다 됐어요"}
          </h1>

          <p className="mt-4 max-w-2xl text-sm sm:text-base text-white/80">
            <span className="block text-white/60">대상 URL</span>
            <span
              className="mt-1 block truncate text-base sm:text-lg font-bold text-white"
              title={safeUrl}
            >
              {displayHost}
            </span>
          </p>

          <div className="mt-12 max-w-3xl">
            <div className="flex items-baseline justify-between gap-4">
              <p
                className="text-2xl sm:text-3xl font-black tracking-tight"
                aria-live="polite"
                aria-atomic="true"
              >
                {currentStep.label}
                {stepIndex < totalSteps && (
                  <span aria-hidden="true" className="ml-2 inline-block">
                    <DotPulse />
                  </span>
                )}
              </p>
              <p className="text-sm sm:text-base font-bold tabular-nums">
                {progressPct}%
              </p>
            </div>

            <div
              className="mt-5 h-1.5 w-full overflow-hidden rounded-pill bg-white/20"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPct}
              aria-label="전체 진단 진행률"
            >
              <div
                className="h-full bg-white transition-[width] duration-500 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <ol className="mt-10 space-y-3" aria-label="진단 단계">
              {STEPS.map((step, idx) => {
                const state =
                  idx < stepIndex ? "done" : idx === stepIndex ? "active" : "pending";
                return (
                  <li
                    key={step.id}
                    className="flex items-center gap-3 text-sm sm:text-base"
                    aria-current={state === "active" ? "step" : undefined}
                  >
                    <StepIcon state={state} />
                    <span
                      className={
                        state === "done"
                          ? "text-white/70"
                          : state === "active"
                            ? "text-white font-bold"
                            : "text-white/50"
                      }
                    >
                      {step.label}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </Container>
    </section>
  );
}

function StepIcon({ state }: { state: "done" | "active" | "pending" }) {
  if (state === "done") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex size-6 items-center justify-center rounded-full bg-white text-brand"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12.5 10 17.5 19 7.5" />
        </svg>
      </span>
    );
  }
  if (state === "active") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex size-6 items-center justify-center rounded-full border-2 border-white"
      >
        <span className="diagnose-spin block size-2.5 rounded-full bg-white" />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-6 items-center justify-center"
    >
      <span className="block size-2 rounded-full bg-white/40" />
    </span>
  );
}

function DotPulse() {
  return (
    <span aria-hidden="true" className="diagnose-dots inline-flex gap-1">
      <span className="block size-1.5 rounded-full bg-white" />
      <span className="block size-1.5 rounded-full bg-white" />
      <span className="block size-1.5 rounded-full bg-white" />
    </span>
  );
}
