import Image from "next/image";
import { Container } from "@/components/ui/Container";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-fg-faint/30 bg-bg">
      <Container>
        <div className="py-12 sm:py-16">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <Image
                src="/brand/dad-logo-footer.webp"
                alt="디애드"
                width={155}
                height={50}
                className="h-10 w-auto"
              />
              <ul className="mt-6 space-y-1.5 text-sm text-fg-muted">
                <li>
                  <span className="font-bold text-fg">㈜ 디애드</span>
                </li>
                <li>대표자 : 오 택</li>
                <li>Business Number : 552-86-00204</li>
                <li>
                  Tel :{" "}
                  <a
                    href="tel:16445179"
                    className="hover:text-fg transition-colors"
                  >
                    1644-5179
                  </a>
                </li>
                <li>
                  Address : 부산광역시 해운대구 APEC로 17 2504호 디애드
                </li>
                <li>
                  E-mail :{" "}
                  <a
                    href="mailto:dad@d-ad.co.kr"
                    className="hover:text-fg transition-colors"
                  >
                    dad@d-ad.co.kr
                  </a>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-6 lg:items-end">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                <a
                  href="https://www.instagram.com/dadmkt/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-fg-muted hover:text-fg transition-colors"
                >
                  인스타그램
                </a>
                <a
                  href="https://blog.naver.com/d-admkt"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-fg-muted hover:text-fg transition-colors"
                >
                  블로그
                </a>
                <a
                  href="http://d-ad.co.kr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-fg-muted hover:text-fg transition-colors"
                >
                  d-ad.co.kr ↗
                </a>
              </div>
              <p className="text-xs text-fg-faint tracking-wide">
                Copyright © {new Date().getFullYear()}{" "}
                <span className="font-bold text-fg">DAD</span> All Rights
                Reserved.
              </p>
            </div>
          </div>
        </div>
      </Container>
    </footer>
  );
}
