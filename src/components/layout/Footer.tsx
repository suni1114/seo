import { Container } from "@/components/ui/Container";

export function Footer() {
  return (
    <footer className="bg-[#222222]">
      <Container>
        <div className="py-12 sm:py-16">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <ul className="space-y-1.5 text-sm text-white/55">
                <li>
                  <span className="font-bold text-white">우리기획</span>
                </li>
                <li>대표자 : 염민섭</li>
                <li>
                  Tel :{" "}
                  <a
                    href="tel:16883363"
                    className="hover:text-white transition-colors"
                  >
                    1688-3363
                  </a>
                </li>
                <li>
                  Address : 부산광역시 해운대구 센텀동로 51 체크독빌딩 2층
                </li>
                <li>
                  E-mail :{" "}
                  <a
                    href="mailto:web@doweb.kr"
                    className="hover:text-white transition-colors"
                  >
                    web@doweb.kr
                  </a>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-6 lg:items-end">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                <a
                  href="http://doweb.kr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/55 hover:text-white transition-colors"
                >
                  doweb.kr ↗
                </a>
              </div>
              <p className="text-xs text-white/40 tracking-wide">
                Copyright © {new Date().getFullYear()}{" "}
                <span className="font-bold text-white">WOORI</span> All Rights
                Reserved.
              </p>
            </div>
          </div>
        </div>
      </Container>
    </footer>
  );
}
