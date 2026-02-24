import Link from "next/link";
import { RegisterForm } from "@/components/auth/register-form";
import { Card } from "@/components/ui/card";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export default function RegisterPage() {
  return (
    <main className="min-h-screen px-6 py-8">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <Logo />
        <ThemeToggle />
      </div>
      <div className="mx-auto mt-16 max-w-md">
        <Card className="p-8">
          <header className="mb-6 space-y-1">
            <h1 className="text-3xl font-semibold">Criar conta</h1>
            <p className="text-sm text-[var(--text-secondary)]">Crie o acesso inicial do seu workspace.</p>
          </header>
          <RegisterForm />
          <p className="mt-5 text-sm text-[var(--text-secondary)]">
            Já possui conta?{" "}
            <Link href="/login" className="font-semibold text-[var(--primary)]">
              Fazer login
            </Link>
          </p>
        </Card>
      </div>
    </main>
  );
}
