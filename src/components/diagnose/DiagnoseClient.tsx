"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { startDiagnose } from "@/app/actions/diagnose";

type StepId = "fetch" | "parse" | "psi" | "rules" | "score";

const STEPS: { id: StepId; label: string }[] = [
  { id: "fetch", label: "페이지 가져오는 중" },
  { id: "parse", label: "구조 분석 중" },
  { id: "psi", label: "실측 성능 측정 중" },
  { id: "rules", label: "항목별 점검 중" },
  { id: "score", label: "점수 산출 중" },
];

const PRE_STEP_MS = 2000;
const POST_STEP_MS = 1000;

export function DiagnoseClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawUrl = searchParams.get("url") ?? "";

  const safeUrl = useMemo(() => {
    const trimmed = rawUrl.trim();
    if (!trimmed) return "";
    try {
      return new URL(trimmed).toString();
    } catch {
      return "";
    }
  }, [rawUrl]);

  const [stepIdx, setStepIdx] = useState(0);
  const [done, setDone] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!safeUrl) router.replace("/");
  }, [safeUrl, router]);

  useEffect(() => {
    if (!safeUrl) return;
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];

    // 초기화 — 같은 컴포넌트에서 URL이 변경되는 경우 cover
    timers.push(
      setTimeout(() => {
        if (cancelled) return;
        setStepIdx(0);
        setDone(false);
        setErrorMsg(null);
      }, 0),
    );

    // 0 fetch → 2s 후 parse → 4s 후 psi (응답 대기)
    timers.push(
      setTimeout(() => {
        if (!cancelled) setStepIdx(1);
      }, PRE_STEP_MS),
    );
    timers.push(
      setTimeout(() => {
        if (!cancelled) setStepIdx(2);
      }, PRE_STEP_MS * 2),
    );

    const minPsiArrival = new Promise<void>((resolve) =>
      timers.push(setTimeout(() => resolve(), PRE_STEP_MS * 2)),
    );

    Promise.all([startDiagnose(safeUrl), minPsiArrival])
      .then(([res]) => {
        if (cancelled) return;
        if (!res.ok) {
          setErrorMsg(res.error ?? "진단 중 오류가 발생했습니다.");
          return;
        }
        // 응답 도착: rules → score → navigate
        setStepIdx(3);
        timers.push(
          setTimeout(() => {
            if (cancelled) return;
            setStepIdx(4);
          }, POST_STEP_MS),
        );
        timers.push(
          setTimeout(() => {
            if (cancelled) return;
            setDone(true);
            router.replace(`/result?url=${encodeURIComponent(safeUrl)}`);
          }, POST_STEP_MS * 2),
        );
      })
      .catch((err) => {
        if (cancelled) return;
        setErrorMsg(err instanceof Error ? err.message : "네트워크 오류");
      });

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [safeUrl, router]);

  if (!safeUrl) return null;

  const currentStep = STEPS[Math.min(stepIdx, STEPS.length - 1)];
  const progressPct = errorMsg
    ? 100
    : done
      ? 100
      : Math.round(((stepIdx + 0.5) / STEPS.length) * 100);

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
            디애드 / 진단 진행
          </p>

          <h1 className="mt-4 text-4xl sm:text-6xl font-black tracking-tight text-white">
            {errorMsg ? "진단 실패" : done ? "거의 다 됐어요" : "진단 중"}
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
                {errorMsg ? "오류 발생" : currentStep.label}
                {!errorMsg && !done && (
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
                className="h-full bg-white transition-[width] duration-700 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {errorMsg ? (
              <div
                role="alert"
                className="mt-8 border border-white/30 bg-white/10 p-5 text-sm sm:text-base"
              >
                <p className="font-bold text-white">{errorMsg}</p>
                <p className="mt-2 text-white/70">
                  URL이 올바른지, 외부에서 접근 가능한지 확인 후 다시 시도해
                  주세요.
                </p>
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => router.replace("/")}
                    className="inline-flex items-center justify-center rounded-pill bg-white px-5 py-2.5 text-sm font-bold text-brand transition-opacity hover:opacity-90"
                  >
                    홈으로 돌아가기
                  </button>
                </div>
              </div>
            ) : (
              <ol className="mt-10 space-y-3" aria-label="진단 단계">
                {STEPS.map((step, idx) => {
                  const state =
                    done || idx < stepIdx
                      ? "done"
                      : idx === stepIdx
                        ? "active"
                        : "pending";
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
            )}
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
