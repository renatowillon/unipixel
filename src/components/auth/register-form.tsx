"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FloatingInput } from "@/components/ui/input-floating";
import { useToast } from "@/components/ui/toast";

export function RegisterForm() {
  const router = useRouter();
  const { push } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error ?? "Registration failed");
      }

      push({
        type: "success",
        title: "Conta criada",
        message: "Seu acesso foi liberado com sucesso.",
      });
      router.push("/admin");
      router.refresh();
    } catch (submitError) {
      push({
        type: "error",
        title: "Falha no cadastro",
        message: submitError instanceof Error ? submitError.message : "Erro inesperado",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <FloatingInput
        id="name"
        label="Nome completo"
        type="text"
        value={name}
        onChange={(event) => setName(event.target.value)}
        required
      />
      <FloatingInput
        id="email"
        label="Email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />
      <FloatingInput
        id="password"
        label="Senha"
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
      />
      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? "Criando..." : "Criar conta"}
      </Button>
    </form>
  );
}
