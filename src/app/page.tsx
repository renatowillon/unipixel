import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <nav className="mb-16 flex items-center justify-between">
        <Logo />
        <ThemeToggle />
      </nav>

      <section className="space-y-8">
        <p className="inline-flex rounded-full border border-[var(--border-color)] bg-[var(--primary-soft)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
          SaaS para eventos
        </p>
        <h1 className="max-w-4xl text-4xl font-semibold leading-tight md:text-6xl">
          Compartilhamento de fotos com busca facial, pronto para escalar.
        </h1>
        <p className="max-w-2xl text-lg text-[var(--text-secondary)]">
          uniPixel conecta fotógrafos e participantes em uma experiência simples, rápida e profissional.
        </p>
      </section>

      <section className="mt-10 flex flex-wrap gap-3">
        <Link href="/register">
          <Button size="lg">Criar conta</Button>
        </Link>
        <Link href="/login">
          <Button size="lg" variant="secondary">
            Entrar
          </Button>
        </Link>
      </section>
    </main>
  );
}
