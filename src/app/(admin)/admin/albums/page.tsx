import { AdminAlbums } from "@/components/admin/admin-albums";
import { requireAdminUser } from "@/lib/request-auth";
import { prisma } from "@/lib/prisma";
import { albumService } from "@/services/album.service";
import { authService } from "@/services/auth.service";

export const dynamic = "force-dynamic";

export default async function AdminAlbumsPage() {
  const authUser = await requireAdminUser();
  const profile = await authService.getUserById(authUser.sub);
  const albums = await albumService.listAlbums();
  const counts = await prisma.photo.groupBy({
    by: ["albumId"],
    _count: { _all: true },
  });
  const countMap = new Map(counts.map((item) => [item.albumId, item._count._all]));

  const serialized = albums.map((album) => ({
    ...album,
    createdAt: album.createdAt.toISOString(),
    photosCount: countMap.get(album.id) ?? 0,
    coverImage: (album as { coverImage?: string | null }).coverImage ?? null,
  }));

  return (
    <AdminAlbums
      initialAlbums={serialized}
      account={{
        name: profile.name,
        email: profile.email,
        plan: profile.role,
        createdAt: profile.createdAt.toISOString(),
      }}
    />
  );
}
