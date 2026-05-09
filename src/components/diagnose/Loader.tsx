import { Container } from "@/components/ui/Container";

export function Loader() {
  return (
    <section className="bg-brand text-white">
      <Container>
        <div className="min-h-[70vh] py-24 sm:py-32 flex flex-col justify-center">
          <p className="text-xs uppercase tracking-wide text-white/70">
            준비 중
          </p>
          <h1 className="mt-4 text-4xl sm:text-6xl font-black tracking-tight text-white">
            진단을 시작합니다…
          </h1>
        </div>
      </Container>
    </section>
  );
}
