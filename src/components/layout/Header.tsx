import Link from "next/link";
import { Container } from "@/components/ui/Container";

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full bg-white/85 backdrop-blur-md">
      <Container>
        <div className="flex h-16 sm:h-20 items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-baseline gap-2 text-fg hover:text-brand transition-colors"
            aria-label="d-ad SEO 진단 홈"
          >
            <span className="text-base sm:text-lg font-black tracking-tight text-fg">
              d-ad
            </span>
            <span className="text-xs sm:text-sm font-bold text-fg-subtle tracking-wide uppercase">
              SEO 진단
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="hidden lg:inline text-xs text-fg-subtle tracking-wide uppercase">
              Measure. Improve. Repeat.
            </span>
            <Link
              href="/#contact"
              className="hidden lg:inline-flex items-center justify-center rounded-full h-10 px-5 text-sm font-bold border border-fg-faint/40 text-fg hover:border-brand hover:text-brand transition-colors focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2"
            >
              문의하기
            </Link>
            <Link
              href="/#contact"
              className="lg:hidden inline-flex items-center justify-center rounded-full h-9 px-4 text-xs font-bold border border-fg-faint/40 text-fg hover:border-brand hover:text-brand transition-colors focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2"
            >
              문의하기
            </Link>
          </div>
        </div>
      </Container>
    </header>
  );
}
