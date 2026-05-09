"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";

function normalizeUrl(
  input: string,
): { ok: true; url: string } | { ok: false; error: string } {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, error: "URL을 입력해 주세요." };
  }
  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    if (!parsed.hostname || !parsed.hostname.includes(".")) {
      return { ok: false, error: "올바른 도메인을 입력해 주세요." };
    }
    return { ok: true, url: parsed.toString() };
  } catch {
    return { ok: false, error: "URL 형식이 올바르지 않습니다." };
  }
}

export function UrlForm() {
  const router = useRouter();
  const inputId = useId();
  const errorId = useId();
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    const result = normalizeUrl(url);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(null);
    setSubmitting(true);
    router.push(`/diagnose?url=${encodeURIComponent(result.url)}`);
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="mx-auto w-full max-w-2xl"
      aria-label="진단할 URL 입력"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:gap-3">
        <label htmlFor={inputId} className="sr-only">
          진단할 웹사이트 URL
        </label>
        <input
          id={inputId}
          type="url"
          inputMode="url"
          autoComplete="url"
          spellCheck={false}
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            if (error) setError(null);
          }}
          placeholder="https://example.com"
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? errorId : undefined}
          disabled={submitting}
          className="
            h-14 min-w-0 flex-1 rounded-pill border border-fg-faint/40
            bg-white px-6 text-base text-fg
            placeholder:text-fg-faint
            focus:border-brand focus:outline-2 focus:outline-brand/40
            disabled:opacity-60
            sm:h-16 sm:px-8 sm:text-lg
            transition-colors
          "
        />
        <button
          type="submit"
          disabled={submitting}
          className="
            inline-flex h-14 items-center justify-center gap-2
            whitespace-nowrap rounded-pill bg-brand px-8
            text-base font-bold text-white
            hover:bg-brand-deep
            focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand
            active:translate-y-px
            disabled:cursor-not-allowed disabled:opacity-70
            sm:h-16 sm:px-10
            transition-colors
          "
        >
          <span>{submitting ? "이동 중…" : "진단 시작"}</span>
          {!submitting && (
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14" />
              <path d="m13 5 7 7-7 7" />
            </svg>
          )}
        </button>
      </div>
      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-3 text-center text-sm text-danger"
        >
          {error}
        </p>
      )}
      <p className="mt-3 text-center text-xs text-fg-subtle">
        도메인만 입력해도 자동으로 https:// 를 붙입니다.
      </p>
    </form>
  );
}
