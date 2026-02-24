import { notFound } from "next/navigation";
import { albumService } from "@/services/album.service";
import { AlbumAdminView } from "@/components/admin/album-admin-view";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ albumId: string }>;
};

export default async function AdminAlbumPage({ params }: Props) {
  const { albumId } = await params;
  let album: Awaited<ReturnType<typeof albumService.getAdminAlbumById>>;

  try {
    album = await albumService.getAdminAlbumById(albumId);
  } catch {
    notFound();
  }

  return (
    <AlbumAdminView
      albumId={album.id}
      albumSlug={album.slug}
      albumTitle={album.title}
      albumCoverImage={(album as { coverImage?: string | null }).coverImage ?? null}
      initialPhotos={album.photos.map((photo) => ({
        id: photo.id,
        url: photo.url,
        createdAt: photo.createdAt.toISOString(),
      }))}
    />
  );
}
