"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { UploadDropzone } from "@/components/ui/upload-dropzone";
import { useToast } from "@/components/ui/toast";

type Props = {
  albumId: string;
  onUploaded: () => void;
};

export function UploadPhotosForm({ albumId, onUploaded }: Props) {
  const { push } = useToast();
  const [files, setFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!files.length) {
      push({ type: "info", title: "Nenhum arquivo", message: "Selecione ao menos uma imagem para enviar." });
      return;
    }

    setIsLoading(true);

    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("files", file));

      const response = await fetch(`/api/admin/albums/${albumId}/upload`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error ?? "Upload failed");
      }

      const payload = (await response.json()) as {
        photos: Array<{ id: string }>;
        warnings?: Array<{ photoId: string; reason: string }>;
      };

      setFiles([]);
      if (payload.warnings?.length) {
        push({
          type: "info",
          title: "Upload concluído com avisos",
          message: `${payload.photos.length} arquivo(s) enviado(s). ${payload.warnings.length} sem embedding facial.`,
        });
      } else {
        push({
          type: "success",
          title: "Upload concluído",
          message: "As fotos foram processadas com sucesso.",
        });
      }
      onUploaded();
    } catch (submitError) {
      push({
        type: "error",
        title: "Falha no upload",
        message: submitError instanceof Error ? submitError.message : "Erro inesperado",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <UploadDropzone
        title="Arraste imagens aqui"
        subtitle="ou clique para selecionar JPG, PNG ou WEBP (max 10MB)"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onFiles={setFiles}
      />
      <Button type="submit" variant="secondary" disabled={isLoading}>
        {isLoading ? "Enviando..." : "Upload"}
      </Button>
    </form>
  );
}
