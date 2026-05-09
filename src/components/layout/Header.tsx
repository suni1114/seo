import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full bg-white/85 backdrop-blur-md">
      <Container>
        <div className="flex h-16 sm:h-20 items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center"
            aria-label="d-ad 홈"
          >
            <Image
              src="/brand/dad-logo.png"
              alt="d-ad"
              width={100}
              height={33}
              priority
              className="h-7 w-auto sm:h-8"
            />
          </Link>
          <div className="flex items-center gap-4">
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
