import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { requireAdminUser } from "@/lib/request-auth";
import { prisma } from "@/lib/prisma";
import { albumService } from "@/services/album.service";
import { authService } from "@/services/auth.service";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authUser = await requireAdminUser();
  const albums = await albumService.listAlbums();
  const profile = await authService.getUserById(authUser.sub);
  const totalPhotos = await prisma.photo.count();
  const serialized = albums.map((album) => ({
    ...album,
    createdAt: album.createdAt.toISOString(),
  }));

  return (
    <AdminDashboard
      initialAlbums={serialized}
      totalAlbums={albums.length}
      totalPhotos={totalPhotos}
      totalVisits={0}
      recentAlbums={serialized.slice(0, 5)}
      account={{
        name: profile.name,
        email: profile.email,
        plan: profile.role,
        createdAt: profile.createdAt.toISOString(),
      }}
    />
  );
}
