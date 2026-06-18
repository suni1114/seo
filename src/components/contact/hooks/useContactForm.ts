import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  contactFormSchema,
  type ContactFormData,
} from "@/components/contact/types/ContactTypes";

export function useContactForm() {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    mode: "onSubmit",
    defaultValues: {
      company: "",
      name: "",
      phone: "",
      email: "",
      budget: "",
      homepage: "",
      message: "",
      agree: true,
    },
  });

  const onSubmit = handleSubmit((data) => {
    // TODO: 관리자 게시판 + 슬랙 연동 (추후 구현). 지금은 폼만.
    console.log("[contact] 문의 접수", data);
    setSubmitted(true);
  });

  const resetForm = () => {
    reset();
    setSubmitted(false);
  };

  return { register, errors, isSubmitting, onSubmit, submitted, resetForm };
}
