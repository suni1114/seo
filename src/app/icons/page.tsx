import { Container } from "@/components/ui/Container";
import { IconSetPreview } from "@/components/icons/glossy/IconSetPreview";

export const metadata = {
  title: "글로시 3D 아이콘 세트",
};

export default function IconsPage() {
  return (
    <main className="py-20 sm:py-28">
      <Container>
        <h1 className="text-2xl font-black tracking-tight text-fg sm:text-4xl">
          글로시 3D 아이콘 세트
        </h1>
        <p className="mt-3 text-fg-muted">
          1024×1024 정사각 · 투명배경 · 공통 토큰. 각 아이콘을 우클릭 → 이미지 저장 또는 SVG로
          export하세요.
        </p>
        <div className="mt-10">
          <IconSetPreview />
        </div>
      </Container>
    </main>
  );
}
