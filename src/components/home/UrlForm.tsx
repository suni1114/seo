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
      <div
        className="
          flex items-center gap-2 rounded-pill border-2 border-fg-faint/40
          bg-white pl-2 pr-2 py-2 shadow-[0_2px_24px_rgba(15,15,15,0.06)]
          transition-all
          focus-within:border-brand
          focus-within:shadow-[0_4px_32px_rgba(27,66,222,0.18)]
          focus-within:ring-4 focus-within:ring-brand/15
          sm:pl-3 sm:pr-3
        "
      >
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
            h-12 min-w-0 flex-1 bg-transparent px-3 text-base text-fg
            placeholder:text-fg-faint
            focus:outline-none
            disabled:opacity-60
            sm:h-14 sm:px-5 sm:text-lg
          "
        />
        <button
          type="submit"
          disabled={submitting}
          className="
            btn-3d relative overflow-hidden
            inline-flex h-12 shrink-0 items-center justify-center gap-2
            whitespace-nowrap rounded-pill px-5
            text-sm font-bold text-white
            transition-transform duration-300 ease-out
            focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
            disabled:cursor-not-allowed disabled:opacity-70
            sm:h-14 sm:px-7 sm:text-base
          "
        >
          <span
            aria-hidden="true"
            className="btn-3d-shimmer pointer-events-none absolute inset-0"
          />
          <span className="relative z-10">
            {submitting ? "이동 중…" : "진단"}
          </span>
          {!submitting && (
            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="relative z-10"
            >
              <path d="m9 6 6 6-6 6" />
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
