"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { CreateAlbumForm } from "@/components/admin/create-album-form";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dropdown } from "@/components/ui/dropdown";
import { Logo } from "@/components/ui/logo";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";

type Album = {
  id: string;
  title: string;
  description: string | null;
  slug: string;
  createdAt: string;
};

type Props = {
  initialAlbums: Album[];
  totalAlbums: number;
  totalPhotos: number;
  totalVisits: number;
  recentAlbums: Album[];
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

export function AdminDashboard({
  initialAlbums,
  totalAlbums,
  totalPhotos,
  totalVisits,
  recentAlbums,
  account,
}: Props) {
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

  async function deleteAlbum(albumId: string) {
    const response = await fetch(`/api/admin/albums/${albumId}`, {
      method: "DELETE",
    });
    if (response.ok) {
      setAlbums((prev) => prev.filter((album) => album.id !== albumId));
      push({ type: "success", title: "Album excluido" });
      return;
    }
    const payload = (await response.json()) as { error?: string };
    push({
      type: "error",
      title: "Falha ao excluir",
      message: payload.error ?? "Erro inesperado",
    });
  }

  async function copyLink(slug: string) {
    await navigator.clipboard.writeText(
      `${window.location.origin}/albums/${slug}`,
    );
    push({
      type: "success",
      title: "Link copiado",
      message: "Link publico copiado para compartilhamento.",
    });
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
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#aab5cf] hover:bg-white/5"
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
                  Welcome back, {account.name}
                </h1>
                <p className="mt-1 text-sm text-[#9da8c6]">
                  Here is what is happening across your events today.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Avatar
                name={account.name}
                className="h-10 w-10 border-white/20 bg-white/5 text-sm"
              />
            </div>
          </header>

          <section className="grid gap-4 md:grid-cols-3">
            <Card className="rounded-xl border-white/10 bg-[#111a2d] p-5 shadow-[0_8px_26px_rgba(0,0,0,0.24)]">
              <div className="flex items-start justify-between">
                <p className="text-sm text-[#9da8c6]">Total Events</p>
                <span className="h-2.5 w-2.5 rounded-full bg-[#8fa5ff]" />
              </div>
              <p className="mt-3 text-3xl font-semibold">{totalAlbums}</p>
              <p className="mt-1 text-xs text-[#7784a8]">
                Active albums in your workspace
              </p>
            </Card>
            <Card className="rounded-xl border-white/10 bg-[#111a2d] p-5 shadow-[0_8px_26px_rgba(0,0,0,0.24)]">
              <div className="flex items-start justify-between">
                <p className="text-sm text-[#9da8c6]">Total Photos</p>
                <span className="h-2.5 w-2.5 rounded-full bg-[#8fa5ff]" />
              </div>
              <p className="mt-3 text-3xl font-semibold">{totalPhotos}</p>
              <p className="mt-1 text-xs text-[#7784a8]">
                Uploaded across all events
              </p>
            </Card>
            <Card className="rounded-xl border-white/10 bg-[#111a2d] p-5 shadow-[0_8px_26px_rgba(0,0,0,0.24)]">
              <div className="flex items-start justify-between">
                <p className="text-sm text-[#9da8c6]">Guest Searches</p>
                <span className="h-2.5 w-2.5 rounded-full bg-[#8fa5ff]" />
              </div>
              <p className="mt-3 text-3xl font-semibold">{totalVisits}</p>
              <p className="mt-1 text-xs text-[#7784a8]">
                Facial search requests
              </p>
            </Card>
          </section>

          <section>
            <h2 className="text-lg font-semibold">Quick Actions</h2>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              <Card
                className="cursor-pointer rounded-xl border-white/10 bg-[#111a2d] p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(45,86,255,0.22)]"
                onClick={() => setIsCreateOpen(true)}
              >
                <div className="flex items-center justify-between">
                  <p className="text-base font-medium">Create Event</p>
                  <span className="h-2.5 w-2.5 rounded-full bg-[#8fa5ff]" />
                </div>
                <p className="mt-1 text-sm text-[#9da8c6]">
                  Start a new album and publish it in seconds.
                </p>
              </Card>
              <Card
                className="cursor-pointer rounded-xl border border-[#3e5ec4]/60 bg-[#17223d] p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(45,86,255,0.22)]"
                onClick={() =>
                  document
                    .getElementById("albuns")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                <div className="flex items-center justify-between">
                  <p className="text-base font-medium text-[#c9d7ff]">
                    View Events
                  </p>
                  <span className="h-2.5 w-2.5 rounded-full bg-[#a9beff]" />
                </div>
                <p className="mt-1 text-sm text-[#9da8c6]">
                  Review and manage your existing event albums.
                </p>
              </Card>
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Recent Events</h2>
              <Link
                href="/admin/albums"
                className="text-sm text-[#97adff] hover:text-[#b6c6ff]"
              >
                View all
              </Link>
            </div>
            <Card className="mt-3 rounded-xl border-white/10 bg-[#111a2d] p-4">
              {recentAlbums.length === 0 ? (
                <p className="text-sm text-[#9da8c6]">No events created yet.</p>
              ) : (
                <div className="space-y-3">
                  {recentAlbums.slice(0, 5).map((album) => (
                    <div
                      key={album.id}
                      className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0f172a]/50 px-4 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#1b2a4f] text-[#a9beff]">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#a9beff]" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{album.title}</p>
                          <p className="truncate text-xs text-[#8f9dbc]">{`Codigo: /${album.slug}`}</p>
                        </div>
                      </div>
                      <p className="text-sm text-[#9da8c6]">
                        {formatDate(album.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </section>

          <section>
            <h2 className="text-lg font-semibold">Account</h2>
            <Card className="mt-3 grid rounded-xl border-white/10 bg-[#111a2d] p-4 text-sm md:grid-cols-4">
              <div className="space-y-1 border-b border-white/10 pb-3 md:border-b-0 md:border-r md:pb-0 md:pr-4">
                <p className="text-xs uppercase tracking-wide text-[#7e8aab]">
                  Email
                </p>
                <p className="truncate font-medium">{account.email}</p>
              </div>
              <div className="space-y-1 border-b border-white/10 py-3 md:border-b-0 md:border-r md:px-4 md:py-0">
                <p className="text-xs uppercase tracking-wide text-[#7e8aab]">
                  Full Name
                </p>
                <p className="truncate font-medium">{account.name}</p>
              </div>
              <div className="space-y-1 border-b border-white/10 py-3 md:border-b-0 md:border-r md:px-4 md:py-0">
                <p className="text-xs uppercase tracking-wide text-[#7e8aab]">
                  Plan
                </p>
                <p className="font-medium">{account.plan}</p>
              </div>
              <div className="space-y-1 pt-3 md:pl-4 md:pt-0">
                <p className="text-xs uppercase tracking-wide text-[#7e8aab]">
                  Member Since
                </p>
                <p className="font-medium">{formatDate(account.createdAt)}</p>
              </div>
            </Card>
          </section>

          <section id="albuns">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">Albums</h2>
              <Button onClick={() => setIsCreateOpen(true)}>Criar Album</Button>
            </div>
            {albums.length === 0 ? (
              <Card className="rounded-xl border-white/10 bg-[#111a2d] p-10 text-center">
                <h3 className="text-xl font-semibold">Nenhum album criado</h3>
                <p className="mt-2 text-sm text-[#9da8c6]">
                  Comece criando seu primeiro album para upload e reconhecimento
                  facial.
                </p>
                <Button className="mt-5" onClick={() => setIsCreateOpen(true)}>
                  Criar primeiro album
                </Button>
              </Card>
            ) : (
              <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {albums.map((album) => (
                  <Card
                    key={album.id}
                    className="overflow-hidden rounded-xl border-white/10 bg-[#111a2d]"
                  >
                    <div className="h-28 bg-[linear-gradient(120deg,var(--primary-soft),transparent)]" />
                    <div className="space-y-3 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-semibold">
                            {album.title}
                          </h3>
                          <p className="mt-1 text-sm text-[#9da8c6]">
                            {formatDate(album.createdAt)}
                          </p>
                        </div>
                        <Dropdown
                          trigger={
                            <span className="rounded-lg border border-white/10 px-2 py-1 text-sm text-[#9da8c6]">
                              Acoes
                            </span>
                          }
                          items={[
                            {
                              label: "Abrir album",
                              onClick: () =>
                                (window.location.href = `/admin/albums/${album.id}`),
                            },
                            {
                              label: "Copiar link publico",
                              onClick: () => void copyLink(album.slug),
                            },
                            {
                              label: "Excluir",
                              onClick: () => void deleteAlbum(album.id),
                              danger: true,
                            },
                          ]}
                        />
                      </div>
                      <Badge>{`/${album.slug}`}</Badge>
                    </div>
                  </Card>
                ))}
              </section>
            )}
          </section>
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
