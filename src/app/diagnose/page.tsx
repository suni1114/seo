import { Suspense } from "react";
import { DiagnoseClient } from "@/components/diagnose/DiagnoseClient";
import { Loader } from "@/components/diagnose/Loader";

export const metadata = {
  title: "진단 중 — d-ad SEO 진단",
};

export default function DiagnosePage() {
  return (
    <Suspense fallback={<Loader />}>
      <DiagnoseClient />
    </Suspense>
  );
}
