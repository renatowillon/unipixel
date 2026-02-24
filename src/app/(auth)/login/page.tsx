import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";
import { Card } from "@/components/ui/card";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export default function LoginPage() {
  return (
    <main className="min-h-screen px-6 py-8">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <Logo />
        <ThemeToggle />
      </div>
      <div className="mx-auto mt-16 max-w-md">
        <Card className="p-8">
          <header className="mb-6 space-y-1">
            <h1 className="text-3xl font-semibold">Entrar</h1>
            <p className="text-sm text-[var(--text-secondary)]">Acesse seu painel administrativo.</p>
          </header>
          <LoginForm />
          <p className="mt-5 text-sm text-[var(--text-secondary)]">
            Ainda não tem conta?{" "}
            <Link href="/register" className="font-semibold text-[var(--primary)]">
              Criar conta
            </Link>
          </p>
        </Card>
      </div>
    </main>
  );
}
