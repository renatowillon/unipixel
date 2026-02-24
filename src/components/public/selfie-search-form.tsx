"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { UploadDropzone } from "@/components/ui/upload-dropzone";
import { useToast } from "@/components/ui/toast";

type Match = {
  photoId: string;
  photoUrl: string;
  score: number;
};

type Props = {
  albumSlug: string;
  onResults: (results: Match[]) => void;
};

export function SelfieSearchForm({ albumSlug, onResults }: Props) {
  const { push } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!file) {
      push({ type: "info", title: "Selfie necessária", message: "Selecione uma selfie para buscar as fotos." });
      return;
    }

    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append("selfie", file);

      const response = await fetch(`/api/public/albums/${albumSlug}/search`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error ?? "Search failed");
      }

      const payload = (await response.json()) as { matches: Match[] };
      onResults(payload.matches);
      push({
        type: "success",
        title: "Busca concluída",
        message: `${payload.matches.length} foto(s) encontrada(s).`,
      });
    } catch (submitError) {
      push({
        type: "error",
        title: "Falha na busca facial",
        message: submitError instanceof Error ? submitError.message : "Erro inesperado",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <UploadDropzone
        title="Envie sua selfie"
        subtitle="A busca é processada com segurança e os embeddings não são expostos."
        accept="image/jpeg,image/png,image/webp"
        onFiles={(files) => setFile(files[0] ?? null)}
      />
      <Button type="submit" disabled={isLoading}>
        {isLoading ? "Processando reconhecimento..." : "Buscar minhas fotos"}
      </Button>
    </form>
  );
}
