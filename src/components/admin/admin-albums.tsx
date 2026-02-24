"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { CreateAlbumForm } from "@/components/admin/create-album-form";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Logo } from "@/components/ui/logo";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";

type Album = {
  id: string;
  title: string;
  description: string | null;
  slug: string;
  createdAt: string;
  coverImage?: string | null;
  photosCount?: number;
};

type Props = {
  initialAlbums: Album[];
  account: {
    name: string;
    email: string;
    plan: string;
    createdAt: string;
  };
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" }).format(
    new Date(value),
  );
}

export function AdminAlbums({ initialAlbums, account }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const { push } = useToast();
  const [albums, setAlbums] = useState<Album[]>(initialAlbums);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  async function loadAlbums() {
    const response = await fetch("/api/admin/albums");
    if (!response.ok) {
      const payload = (await response.json()) as { error?: string };
      push({
        type: "error",
        title: "Falha ao carregar",
        message: payload.error ?? "Erro inesperado",
      });
      return;
    }

    const payload = (await response.json()) as { albums: Album[] };
    setAlbums(payload.albums);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#080d18] text-[var(--text-primary)]">
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-[240px] flex-col border-r border-white/10 bg-[#0c1322] p-5 transition-transform duration-200 lg:translate-x-0 ${
          isMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-8 px-1">
          <Logo />
        </div>
        <nav className="space-y-1.5">
          <Link
            href="/dashboard"
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
              pathname === "/admin" || pathname === "/dashboard"
                ? "bg-white/10 font-medium text-[#a8bbff]"
                : "text-[#aab5cf] hover:bg-white/5"
            }`}
          >
            Dashboard
          </Link>
          <Link
            href="/admin/albums"
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
              pathname === "/admin/albums"
                ? "bg-white/10 font-medium text-[#a8bbff]"
                : "text-[#aab5cf] hover:bg-white/5"
            }`}
          >
            Albuns
          </Link>
          <Link
            href="/admin/settings"
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
              pathname === "/admin/settings"
                ? "bg-white/10 font-medium text-[#a8bbff]"
                : "text-[#aab5cf] hover:bg-white/5"
            }`}
          >
            Configuracao
          </Link>
          <Link
            href="/admin/help"
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
              pathname === "/admin/help"
                ? "bg-white/10 font-medium text-[#a8bbff]"
                : "text-[#aab5cf] hover:bg-white/5"
            }`}
          >
            FAQ
          </Link>
        </nav>
        <div className="mt-auto space-y-3 pt-6">
          <Link
            href="/admin/settings"
            className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3"
          >
            <Avatar name={account.name} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[#f2f5ff]">
                {account.name}
              </p>
              <p className="truncate text-xs text-[#9da8c6]">{account.email}</p>
            </div>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            className="justify-start text-[#9da8c6] hover:bg-white/5 hover:text-white"
            onClick={() => void logout()}
          >
            Logout
          </Button>
        </div>
      </aside>

      <main className="bg-[#090f1d] px-5 py-8 lg:ml-[240px] lg:px-8">
        <div className="mx-auto w-full max-w-6xl space-y-8">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                className="border-white/10 bg-white/5 text-[#dbe4ff] lg:hidden"
                onClick={() => setIsMenuOpen((prev) => !prev)}
              >
                Menu
              </Button>
              <div>
                <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
                  Albuns
                </h1>
                <p className="mt-1 text-sm text-[#9da8c6]">
                  Gerencie os albuns e organize as fotos do evento.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button onClick={() => setIsCreateOpen(true)}>
                + Criar album
              </Button>
            </div>
          </header>

          {albums.length === 0 ? (
            <Card className="rounded-xl border-white/10 bg-[#111a2d] p-10 text-center">
              <h3 className="text-xl font-semibold">Nenhum album criado</h3>
              <p className="mt-2 text-sm text-[#9da8c6]">
                Comece criando seu primeiro album para upload e reconhecimento
                facial.
              </p>
              <Button className="mt-5" onClick={() => setIsCreateOpen(true)}>
                + Criar album
              </Button>
            </Card>
          ) : (
            <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {albums.map((album) => (
                <Card
                  key={album.id}
                  onClick={() => router.push(`/admin/albums/${album.id}`)}
                  className="cursor-pointer overflow-hidden rounded-xl border-white/10 bg-[#111a2d] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(45,86,255,0.18)]"
                >
                  <div className="h-44 overflow-hidden border-b border-white/10 bg-[#0f172a]">
                    {album.coverImage ? (
                      // coverImage e opcional no payload; renderiza se existir.
                      <img
                        src={album.coverImage}
                        alt={`Capa do album ${album.title}`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#90a0c5]">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#a9beff]" />
                        </span>
                        <p className="text-xs">Sem capa</p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 p-4">
                    <div>
                      <h3 className="line-clamp-1 text-lg font-semibold">
                        {album.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-sm text-[#9da8c6]">
                        {album.description || "Sem descricao."}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-xs text-[#8f9dbc]">
                      <span>{`${album.photosCount ?? 0} fotos`}</span>
                      <span>{formatDate(album.createdAt)}</span>
                      <Badge>Público</Badge>
                    </div>
                  </div>
                </Card>
              ))}
            </section>
          )}
        </div>
      </main>

      <Modal
        open={isCreateOpen}
        title="Criar novo album"
        description="Defina nome e descricao para comecar os uploads."
        onClose={() => setIsCreateOpen(false)}
      >
        <CreateAlbumForm
          onCreated={() => void loadAlbums()}
          onDone={() => setIsCreateOpen(false)}
        />
      </Modal>
    </div>
  );
}
