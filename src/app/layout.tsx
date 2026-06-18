import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { QuickLinks } from "@/components/layout/QuickLinks";
import { CursorEye } from "@/components/layout/CursorEye";
import { ContactModalProvider } from "@/contexts/ContactModalContext";
import { SITE_URL, SITE_NAME, SITE_LEGAL_NAME } from "@/lib/seo/site";

const wantedSans = localFont({
  src: "../fonts/WantedSansVariable.woff2",
  variable: "--font-wanted-sans",
  display: "swap",
  weight: "400 1000",
  preload: true,
  fallback: ["system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
});

const SITE_TITLE =
  "SEO·AEO·GEO 통합 진단 도구 — URL 한 줄로 100+ 항목 자동 점검 | 디애드";
const SITE_DESCRIPTION =
  "SEO·AEO·GEO·성능·접근성·콘텐츠 6개 영역을 100개 이상의 목록으로 상세하게 검사합니다. 검색·답변엔진·AI 노출에서 막힌 부분을 3초 만에 확인하고, 디애드와 함께 개선 로드맵을 설계해보세요. 지금 무료로 진단을 시작하세요.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/brand/favicon.webp", type: "image/webp", sizes: "32x32" },
    ],
    apple: "/brand/favicon.webp",
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: SITE_URL,
    siteName: SITE_NAME,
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

const organizationLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_LEGAL_NAME,
  alternateName: "디애드",
  url: SITE_URL,
  logo: `${SITE_URL}/brand/dad-logo.webp`,
  email: "dad@d-ad.co.kr",
  telephone: "+82-1644-5179",
  address: {
    "@type": "PostalAddress",
    streetAddress: "APEC로 17, 2504호",
    addressLocality: "해운대구",
    addressRegion: "부산광역시",
    addressCountry: "KR",
  },
  sameAs: [
    "https://www.instagram.com/dadmkt/",
    "https://blog.naver.com/d-admkt",
    "http://d-ad.co.kr",
  ],
};

const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
  inLanguage: "ko-KR",
  publisher: {
    "@type": "Organization",
    name: SITE_LEGAL_NAME,
  },
};

const softwareApplicationLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: SITE_NAME,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  inLanguage: "ko-KR",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "KRW",
  },
  provider: {
    "@type": "Organization",
    name: SITE_LEGAL_NAME,
    url: SITE_URL,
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
      className={`${wantedSans.variable} h-full`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body
        className="min-h-full flex flex-col antialiased font-sans"
        suppressHydrationWarning
      >
        {/* 새로고침 시 이전 스크롤 위치 복원 방지 → 최상단에서 시작 (해시 앵커는 유지) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `if(history.scrollRestoration){history.scrollRestoration="manual";}if(!location.hash){window.scrollTo(0,0);}`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareApplicationLd) }}
        />
        <ContactModalProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <QuickLinks />
          <CursorEye />
        </ContactModalProvider>
      </body>
    </html>
  );
}
