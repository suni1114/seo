import { z } from "zod";

export const contactFormSchema = z.object({
  company: z.string().min(1, "회사명을 입력해 주세요"),
  name: z.string().min(1, "성함을 입력해 주세요"),
  phone: z.string().min(1, "연락처를 입력해 주세요"),
  email: z
    .string()
    .min(1, "이메일을 입력해 주세요")
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "올바른 이메일 형식이 아닙니다"),
  budget: z.string().min(1, "예산 비용을 입력해 주세요"),
  homepage: z.string().optional(),
  message: z.string().optional(),
  agree: z.boolean().refine((v) => v === true, {
    message: "개인정보 수집 및 이용에 동의해 주세요",
  }),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;
