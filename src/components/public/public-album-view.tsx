"use client";

import { useState } from "react";
import Image from "next/image";
import { SelfieSearchForm } from "@/components/public/selfie-search-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs } from "@/components/ui/tabs";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Logo } from "@/components/ui/logo";

type Photo = {
  id: string;
  url: string;
};

type Match = {
  photoId: string;
  photoUrl: string;
  score: number;
};

type GalleryItem = {
  id: string;
  url: string;
  score?: number;
};

type Props = {
  albumSlug: string;
  albumTitle: string;
  albumCoverImage?: string | null;
  photos: Photo[];
};

export function PublicAlbumView({
  albumSlug,
  albumTitle,
  albumCoverImage,
  photos,
}: Props) {
  const [matches, setMatches] = useState<Match[]>([]);
  const [activeTab, setActiveTab] = useState<"search" | "all">("search");
  const [viewerItems, setViewerItems] = useState<GalleryItem[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const matchItems: GalleryItem[] = matches.map((match) => ({
    id: match.photoId,
    url: match.photoUrl,
    score: match.score,
  }));

  const allItems: GalleryItem[] = photos.map((photo) => ({
    id: photo.id,
    url: photo.url,
  }));

  const currentItem = activeIndex !== null ? viewerItems[activeIndex] : null;

  function openViewer(items: GalleryItem[], index: number) {
    setViewerItems(items);
    setActiveIndex(index);
  }

  function closeViewer() {
    setActiveIndex(null);
    setViewerItems([]);
  }

  function showPrev() {
    if (viewerItems.length === 0 || activeIndex === null) {
      return;
    }
    setActiveIndex((activeIndex - 1 + viewerItems.length) % viewerItems.length);
  }

  function showNext() {
    if (viewerItems.length === 0 || activeIndex === null) {
      return;
    }
    setActiveIndex((activeIndex + 1) % viewerItems.length);
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <header className="mb-10 flex flex-wrap items-center justify-between gap-3">
        <Logo />
      </header>

      <section className="mb-8 overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--surface)] shadow-[var(--elevation-1)]">
        <div className="relative h-48 w-full md:h-64">
          {albumCoverImage ? (
            <Image
              src={albumCoverImage}
              alt="Capa do album"
              fill
              className="object-cover"
            />
          ) : (
            <div className="h-full w-full bg-[linear-gradient(120deg,#1e293b,#0f172a)]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/35 to-transparent" />
          <div className="absolute bottom-0 left-0 p-6">
            <Badge>Album publico</Badge>
            <h1 className="mt-3 text-3xl font-semibold text-white md:text-4xl">
              {albumTitle}
            </h1>
            <p className="mt-2 max-w-xl text-sm text-white/85 md:text-base">
              Envie sua selfie para localizar suas fotos automaticamente.
            </p>
          </div>
        </div>
        <div className="p-6">
          <Button onClick={() => setActiveTab("search")}>
            Buscar minhas fotos
          </Button>
        </div>
      </section>

      <div className="mb-4">
        <Tabs
          tabs={[
            { key: "search", label: "Reconhecimento facial" },
            { key: "all", label: "Todas as fotos" },
          ]}
          value={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {activeTab === "search" ? (
        <Card className="mb-8 p-5">
          <SelfieSearchForm albumSlug={albumSlug} onResults={setMatches} />
          <div className="mt-6">
            <h2 className="mb-3 text-lg font-semibold">Resultados</h2>
            {matches.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)]">
                Nenhuma foto encontrada ainda. Envie sua selfie para iniciar a
                busca.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {matchItems.map((item, index) => (
                  <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => openViewer(matchItems, index)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        openViewer(matchItems, index);
                      }
                    }}
                    className="group rounded-xl border border-[var(--border-color)] p-2 text-left transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <Image
                      src={item.url}
                      alt="Foto encontrada"
                      width={400}
                      height={300}
                      className="h-36 w-full rounded-lg object-cover"
                    />
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <p className="text-xs text-[var(--text-secondary)]">
                        Score: {(item.score ?? 0).toFixed(3)}
                      </p>
                      <a
                        href={item.url}
                        download
                        onClick={(event) => event.stopPropagation()}
                        className="rounded-lg bg-[var(--primary)] px-2 py-1 text-[11px] font-medium text-white transition-colors hover:bg-[var(--primary-hover)]"
                      >
                        Salvar
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      ) : null}

      {activeTab === "all" ? (
        <Card className="p-5">
          <h2 className="mb-3 text-lg font-semibold">Galeria completa</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {allItems.map((item, index) => (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => openViewer(allItems, index)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openViewer(allItems, index);
                  }
                }}
                className="group rounded-xl border border-[var(--border-color)] p-2 text-left transition-transform duration-200 hover:-translate-y-0.5"
              >
                <Image
                  src={item.url}
                  alt="Foto do album"
                  width={400}
                  height={300}
                  className="h-36 w-full rounded-lg object-cover"
                />
                <div className="mt-2 flex justify-end">
                  <a
                    href={item.url}
                    download
                    onClick={(event) => event.stopPropagation()}
                    className="rounded-lg bg-[var(--primary)] px-2 py-1 text-[11px] font-medium text-white transition-colors hover:bg-[var(--primary-hover)]"
                  >
                    Salvar
                  </a>
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {currentItem ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <button
            type="button"
            className="absolute inset-0"
            aria-label="Fechar visualizador"
            onClick={closeViewer}
          />
          <div className="relative z-10 w-full max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-black/30 p-4 backdrop-blur-sm">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-white/80">
                {activeIndex !== null ? activeIndex + 1 : 0} /{" "}
                {viewerItems.length}
              </span>
              <a
                href={currentItem.url}
                download
                className="inline-flex h-10 items-center justify-center rounded-xl bg-[var(--primary)] px-4 text-sm font-medium text-white transition-colors hover:bg-[var(--primary-hover)]"
              >
                Salvar foto
              </a>
            </div>
            <div className="relative">
              <Image
                src={currentItem.url}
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
