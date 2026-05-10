import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

const SITE_TITLE = "디애드 — SEO·AEO·GEO 통합 진단";
const SITE_DESCRIPTION =
  "URL 한 줄로 검색엔진·답변엔진·AI 검색·성능·접근성·콘텐츠 6개 영역 60+ 항목을 진단합니다. 결과를 바탕으로 디애드가 다음 단계를 함께 설계합니다.";

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  icons: {
    icon: [
      { url: "/brand/favicon.webp", type: "image/webp", sizes: "32x32" },
    ],
    apple: "/brand/favicon.webp",
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ url: "/images/og.webp", width: 1536, height: 1024 }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/images/og.webp"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className="h-full"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body
        className="min-h-full flex flex-col antialiased font-sans"
        suppressHydrationWarning
      >
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
