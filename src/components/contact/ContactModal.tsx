"use client";

import { useContactForm } from "@/components/contact/hooks/useContactForm";
import { useModalBehavior } from "@/components/contact/hooks/useModalBehavior";

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FIELDS = [
  { name: "company", label: "회사명", required: true, placeholder: "회사명을 입력해 주세요." },
  { name: "name", label: "성함", required: true, placeholder: "성함을 입력해 주세요." },
  { name: "phone", label: "연락처", required: true, placeholder: "연락처를 입력해 주세요." },
  { name: "email", label: "이메일", required: true, placeholder: "예)example@dad.co.kr" },
  { name: "budget", label: "예산 비용", required: true, placeholder: "예산 비용을 입력해 주세요." },
  { name: "homepage", label: "홈페이지 URL", required: false, placeholder: "홈페이지 URL을 입력해 주세요." },
] as const;

export function ContactModal({ isOpen, onClose }: ContactModalProps) {
  const { register, errors, isSubmitting, onSubmit, submitted, resetForm } =
    useContactForm();
  useModalBehavior(isOpen, onClose);

  if (!isOpen) return null;

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex justify-center overflow-y-auto bg-black/50 p-4 sm:p-6"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="문의하기"
    >
      <div
        className="relative my-auto w-full max-w-3xl rounded-2xl bg-white p-6 shadow-2xl sm:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="닫기"
          className="absolute right-5 top-5 text-fg-subtle transition-colors hover:text-fg"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M6 6 L18 18 M18 6 L6 18" />
          </svg>
        </button>

        {submitted ? (
          <div className="py-16 text-center">
            <h2 className="text-2xl font-black tracking-tight text-fg sm:text-3xl">
              문의가 접수되었습니다.
            </h2>
            <p className="mt-3 break-keep text-fg-muted">
              빠른 시일 내에 회신드리겠습니다. 감사합니다.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-8 inline-flex h-12 items-center justify-center bg-[#222222] px-10 text-sm font-bold text-white transition-colors hover:bg-black"
            >
              닫기
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate>
            <div className="flex flex-wrap items-end gap-x-4 gap-y-1">
              <h2 className="text-4xl font-black tracking-tight text-fg sm:text-5xl">
                Contact Us.
              </h2>
              <p className="mb-1.5 text-sm font-bold text-fg">
                디애드는 결과물로 증명합니다.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
              {FIELDS.map((field) => (
                <div key={field.name}>
                  <label
                    htmlFor={`contact-${field.name}`}
                    className="block text-sm font-bold text-fg"
                  >
                    {field.label}
                    {field.required && (
                      <span className="ml-0.5 text-danger">*</span>
                    )}
                  </label>
                  <input
                    id={`contact-${field.name}`}
                    type="text"
                    placeholder={field.placeholder}
                    {...register(field.name)}
                    className={`mt-3 w-full border-0 border-b bg-transparent pb-2 text-fg placeholder:text-fg-subtle focus:outline-none ${
                      errors[field.name]
                        ? "border-danger"
                        : "border-fg-faint/50 focus:border-fg"
                    }`}
                  />
                  {errors[field.name] && (
                    <p className="mt-1.5 text-xs text-danger">
                      {errors[field.name]?.message}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6">
              <label
                htmlFor="contact-message"
                className="block text-sm font-bold text-fg"
              >
                문의 내용
              </label>
              <textarea
                id="contact-message"
                rows={5}
                placeholder="문의 내용을 입력해 주세요."
                {...register("message")}
                className="mt-3 w-full resize-y rounded-md border border-fg-faint/40 bg-transparent p-3 text-fg placeholder:text-fg-subtle focus:border-fg focus:outline-none"
              />
            </div>

            <label className="mt-6 flex items-center gap-2 text-sm text-fg">
              <input
                type="checkbox"
                {...register("agree")}
                className="size-4 accent-brand"
              />
              개인정보 수집 및 이용 정책에 동의합니다.
            </label>
            {errors.agree && (
              <p className="mt-1.5 text-xs text-danger">{errors.agree.message}</p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-8 inline-flex h-12 items-center justify-center bg-[#222222] px-12 text-sm font-bold text-white transition-colors hover:bg-black disabled:opacity-60"
            >
              문의하기
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
