"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FloatingInput } from "@/components/ui/input-floating";
import { useToast } from "@/components/ui/toast";
import Link from "next/link";

type User = {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
};

type Props = {
  initialUser: User;
};

export function SettingsView({ initialUser }: Props) {
  const { push } = useToast();
  const [name, setName] = useState(initialUser.name);
  const [email, setEmail] = useState(initialUser.email);
  const [isLoading, setIsLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("/api/admin/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email }),
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error ?? "Failed to update profile");
      }

      push({
        type: "success",
        title: "Perfil atualizado",
        message: "Suas informações foram salvas com sucesso.",
      });
    } catch (error) {
      push({
        type: "error",
        title: "Falha ao atualizar",
        message: error instanceof Error ? error.message : "Erro inesperado",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-5 py-8">
      <header className="flex gap-2 items-center">
        <div>
          <Link href="/admin">
            <Button variant="secondary">Voltar</Button>
          </Link>
        </div>
        <div>
          <h1 className="text-3xl font-semibold">Configurações</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Atualize seus dados de perfil e conta.
          </p>
        </div>
      </header>

      <Card className="p-6">
        <div className="mb-6 flex items-center gap-3">
          <Avatar name={name} className="h-11 w-11 text-sm" />
          <div>
            <p className="text-sm font-semibold">{name}</p>
            <p className="text-sm text-[var(--text-secondary)]">
              {initialUser.role}
            </p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <FloatingInput
            label="Nome"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
          <FloatingInput
            label="Email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Salvando..." : "Salvar alterações"}
          </Button>
        </form>
      </Card>
    </main>
  );
}
