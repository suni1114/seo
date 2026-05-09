import Link from "next/link";
import { Container } from "@/components/ui/Container";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-fg-faint/30 bg-bg">
      <Container>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-8">
          <p className="text-xs text-fg-subtle tracking-wide">
            <span className="font-black text-fg">d-ad</span>
            <span className="mx-2 text-fg-faint">·</span>
            SEO·AEO·GEO 진단 도구
          </p>
          <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-3 sm:gap-6">
            <div className="flex items-center gap-4">
              <Link
                href="/#contact"
                className="text-sm text-fg-muted hover:text-fg transition-colors"
              >
                문의하기
              </Link>
              <a
                href="http://d-ad.co.kr"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-fg-muted hover:text-fg transition-colors"
              >
                d-ad.co.kr ↗
              </a>
            </div>
            <p className="text-xs text-fg-faint">
              © {new Date().getFullYear()} d-ad. All rights reserved.
            </p>
          </div>
        </div>
      </Container>
    </footer>
  );
}
