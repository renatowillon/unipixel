"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FloatingInput, FloatingTextarea } from "@/components/ui/input-floating";
import { useToast } from "@/components/ui/toast";

type Props = {
  onCreated: () => void;
  onDone?: () => void;
};

export function CreateAlbumForm({ onCreated, onDone }: Props) {
  const { push } = useToast();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [coverName, setCoverName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("/api/admin/albums", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error ?? "Album creation failed");
      }

      setTitle("");
      setDescription("");
      setCoverName("");
      onCreated();
      onDone?.();
      push({ type: "success", title: "Album criado", message: "Seu album ja esta disponivel no dashboard." });
    } catch (submitError) {
      push({
        type: "error",
        title: "Falha ao criar album",
        message: submitError instanceof Error ? submitError.message : "Erro inesperado",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <FloatingInput
        label="Titulo do album"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        required
      />
      <FloatingTextarea
        label="Descricao (opcional)"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />
      <div className="space-y-2">
        <label htmlFor="cover" className="text-sm text-[var(--text-secondary)]">
          Capa do album (visual)
        </label>
        <input
          id="cover"
          type="file"
          accept="image/*"
          onChange={(event) => setCoverName(event.target.files?.[0]?.name ?? "")}
          className="block w-full rounded-xl border border-[var(--border-color)] bg-[var(--surface-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--primary-soft)] file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-[var(--primary)]"
        />
        {coverName ? <p className="text-xs text-[var(--text-secondary)]">{coverName}</p> : null}
      </div>
      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? "Salvando..." : "Salvar album"}
      </Button>
    </form>
  );
}

