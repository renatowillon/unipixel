"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { UploadPhotosForm } from "@/components/admin/upload-photos-form";
import { useToast } from "@/components/ui/toast";

type Photo = {
  id: string;
  url: string;
  createdAt: string;
};

type Props = {
  albumId: string;
  albumSlug: string;
  albumTitle: string;
  albumCoverImage?: string | null;
  initialPhotos: Photo[];
};

export function AlbumAdminView({ albumId, albumSlug, albumTitle, albumCoverImage, initialPhotos }: Props) {
  const { push } = useToast();
  const router = useRouter();
  const [photos, setPhotos] = useState(initialPhotos);
  const [coverImage, setCoverImage] = useState<string | null>(albumCoverImage ?? null);
  const [publicLink, setPublicLink] = useState(`/albums/${albumSlug}`);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    setPublicLink(`${window.location.origin}/albums/${albumSlug}`);
  }, [albumSlug]);

  async function refreshPhotos() {
    const response = await fetch(`/api/public/albums/${albumSlug}`);
    if (!response.ok) {
      return;
    }

    const payload = (await response.json()) as { photos: Array<{ id: string; url: string; createdAt: string }> };
    setPhotos(payload.photos);
  }

  async function deletePhoto(photoId: string) {
    const response = await fetch(`/api/admin/photos/${photoId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const payload = (await response.json()) as { error?: string };
      push({ type: "error", title: "Falha ao excluir", message: payload.error ?? "Erro inesperado" });
      return;
    }

    setPhotos((prev) => prev.filter((photo) => photo.id !== photoId));
    push({ type: "success", title: "Foto excluida" });
  }

  async function copyLink() {
    await navigator.clipboard.writeText(publicLink);
    push({ type: "success", title: "Link copiado", message: "Link publico copiado para area de transferencia." });
  }

  async function setCover(photo: Photo) {
    const response = await fetch(`/api/admin/albums/${albumId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ photoId: photo.id }),
    });

    if (!response.ok) {
      const payload = (await response.json()) as { error?: string };
      push({ type: "error", title: "Falha ao definir capa", message: payload.error ?? "Erro inesperado" });
      return;
    }

    setCoverImage(photo.url);
    push({ type: "success", title: "Capa atualizada" });
  }

  async function reindexFace() {
    push({ type: "info", title: "Reindexando", message: "Processando embeddings faciais do album..." });
    const response = await fetch(`/api/admin/albums/${albumId}/reindex-face`, {
      method: "POST",
    });

    if (!response.ok) {
      const payload = (await response.json()) as { error?: string };
      push({ type: "error", title: "Falha na reindexacao", message: payload.error ?? "Erro inesperado" });
      return;
    }

    const payload = (await response.json()) as { indexed: number; skipped: number };
    push({
      type: "success",
      title: "Reindexacao concluida",
      message: `${payload.indexed} foto(s) indexada(s), ${payload.skipped} ignorada(s).`,
    });
  }

  async function deleteAlbum() {
    const confirmed = window.confirm("Tem certeza que deseja apagar este album? Esta acao remove fotos e dados relacionados.");
    if (!confirmed) {
      return;
    }

    const response = await fetch(`/api/admin/albums/${albumId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const payload = (await response.json()) as { error?: string };
      push({ type: "error", title: "Falha ao apagar album", message: payload.error ?? "Erro inesperado" });
      return;
    }

    push({ type: "success", title: "Album apagado com sucesso" });
    router.push("/admin/albums");
  }

  const currentPhoto = activeIndex !== null ? photos[activeIndex] : null;

  function openPhoto(index: number) {
    setActiveIndex(index);
  }

  function closeViewer() {
    setActiveIndex(null);
  }

  function showPrev() {
    if (photos.length === 0 || activeIndex === null) {
      return;
    }
    setActiveIndex((activeIndex - 1 + photos.length) % photos.length);
  }

  function showNext() {
    if (photos.length === 0 || activeIndex === null) {
      return;
    }
    setActiveIndex((activeIndex + 1) % photos.length);
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-5 py-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/albums"
            className="mb-2 inline-flex h-9 items-center rounded-lg border border-[var(--border-color)] px-3 text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-secondary)]"
          >
            Voltar para albuns
          </Link>
          <h1 className="text-3xl font-semibold">{albumTitle}</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">Gerencie uploads e conteudo do album.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="danger" onClick={() => void deleteAlbum()}>
            Apagar album
          </Button>
          <Button variant="secondary" onClick={() => void reindexFace()}>
            Reindexar reconhecimento
          </Button>
          <Button variant="secondary" onClick={() => void copyLink()}>
            Copiar link publico
          </Button>
        </div>
      </header>

      <Card className="p-5">
        <h2 className="mb-3 text-lg font-semibold">Upload de fotos</h2>
        <UploadPhotosForm
          albumId={albumId}
          onUploaded={() => {
            void refreshPhotos();
          }}
        />
      </Card>

      <Card className="p-5">
        <h2 className="mb-3 text-lg font-semibold">Fotos do album</h2>
        {photos.length === 0 ? (
          <p className="text-sm text-[var(--text-secondary)]">Nenhuma foto enviada ainda.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {photos.map((photo, index) => (
              <div
                key={photo.id}
                role="button"
                tabIndex={0}
                onClick={() => openPhoto(index)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openPhoto(index);
                  }
                }}
                className="group relative overflow-hidden rounded-xl border border-[var(--border-color)] p-2 text-left transition-transform duration-200 hover:-translate-y-0.5"
              >
                <Image
                  src={photo.url}
                  alt="Foto do album"
                  width={360}
                  height={260}
                  className="h-36 w-full rounded-lg object-cover"
                />
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    void deletePhoto(photo.id);
                  }}
                  className="absolute bottom-3 right-3 rounded-lg bg-red-500 px-2 py-1 text-xs font-medium text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                >
                  Excluir
                </button>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    void setCover(photo);
                  }}
                  className="absolute bottom-3 left-3 rounded-lg bg-[var(--primary)] px-2 py-1 text-xs font-medium text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                >
                  Definir capa
                </button>
                {coverImage === photo.url ? (
                  <span className="absolute left-3 top-3 rounded-lg bg-black/70 px-2 py-1 text-[10px] font-semibold text-white">
                    Capa atual
                  </span>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </Card>

      {currentPhoto ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <button type="button" className="absolute inset-0" aria-label="Fechar visualizador" onClick={closeViewer} />
          <div className="relative z-10 w-full max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-black/30 p-4 backdrop-blur-sm">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-white/80">
                {activeIndex !== null ? activeIndex + 1 : 0} / {photos.length}
              </span>
              <a
                href={currentPhoto.url}
                download
                className="inline-flex h-10 items-center justify-center rounded-xl bg-[var(--primary)] px-4 text-sm font-medium text-white transition-colors hover:bg-[var(--primary-hover)]"
              >
                Salvar foto
              </a>
            </div>
            <div className="relative">
              <Image
                src={currentPhoto.url}
                alt="Visualizacao da foto"
                width={1600}
                height={1100}
                className="max-h-[72vh] w-full rounded-xl object-contain"
              />
              <Button
                variant="secondary"
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/60 text-white hover:bg-black/75"
                onClick={showPrev}
              >
                Anterior
              </Button>
              <Button
                variant="secondary"
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/60 text-white hover:bg-black/75"
                onClick={showNext}
              >
                Proxima
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
